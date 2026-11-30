use std::{collections::HashMap, io, sync::Arc};

// use actix_cors::Cors;
use actix_cors::Cors;
use actix_web::{
    App, HttpRequest, HttpResponse, HttpServer, Responder,
    error::ErrorNotFound,
    get,
    http::{self},
    web::{self},
};
// use mime_guess;
use serde::Serialize;
use serde_json;
use tokio::sync::Mutex;
use vite_rs::Embed;

use crate::websocket::Sessions;
// mod device;
mod websocket;

#[derive(Embed)]
#[root = "./web"]
#[output = "dist"]
struct Asset;

#[derive(Serialize)]
struct EventPayload {
    event: String,
    msg: String,
    terminate: bool,
}

const DEFAULT_PORT: u16 = 8080;
const DEFAULT_IP: &str = "0.0.0.0";

#[get("/{path:.*}")]
async fn http_path(req: HttpRequest) -> actix_web::Result<impl Responder> {
    let raw_path = req.match_info().query("path");
    let lookup_path = if raw_path.is_empty() {
        "index.html"
    } else {
        raw_path
    };

    let file = Asset::get(lookup_path).or_else(|| {
        let prefixed = format!("assets/{lookup_path}");
        Asset::get(&prefixed)
    });

    match file {
        Some(content) => {
            let mime = content.content_type;

            Ok(HttpResponse::Ok().content_type(mime).body(content.bytes))
        }
        None => Err(ErrorNotFound("Not found")),
    }
}

fn print_error(error: String) {
    let err_obj = EventPayload {
        event: "error".to_string(),
        msg: error,
        terminate: true,
    };

    if let Ok(err_str) = serde_json::to_string(&err_obj) {
        eprintln!("{}", err_str);

        #[cfg(not(debug_assertions))]
        std::process::exit(1);
    }
}

async fn start_server() -> io::Result<()> {
    // let device = device::Device::new("Jolly-Con Controller");
    // let device2 = device::Device::new("Jolly-Con Controller");
    let sessions: Sessions = Arc::new(Mutex::new(HashMap::new()));

    #[cfg(debug_assertions)]
    let _guard = Asset::start_dev_server(true);

    let port = std::env::var("SERVER_PORT")
        .ok()
        .and_then(|val| val.parse::<u16>().ok())
        .unwrap_or_else(|| {
            print_error("Invalid port number specified.".to_string());
            DEFAULT_PORT
        });

    if port <= 0 {
        print_error("Invalid port number specified.".to_string());
    }

    let ip = match std::env::var("SERVER_IP") {
        Ok(val) => val.to_owned(),
        Err(_) => DEFAULT_IP.to_string(),
    };

    let server = HttpServer::new(move || {
        let cors = Cors::default()
            .allowed_headers(vec![
                http::header::CONTENT_TYPE,
                http::header::AUTHORIZATION,
                http::header::ACCEPT,
            ])
            .allowed_methods(vec!["GET", "POST"])
            .allow_any_origin();

        App::new()
            .wrap(cors)
            // .route("/ws", web::get().to(websocket::handler))
            .app_data(web::Data::new(sessions.clone()))
            .service(websocket::ws)
            .service(http_path)
    })
    .tcp_nodelay(true)
    .keep_alive(None)
    .bind((ip, port))?;

    let status = EventPayload {
        event: "server_status".to_string(),
        msg: "started".to_string(),
        terminate: false,
    };
    let log = EventPayload {
        event: "log".to_string(),
        msg: format!("Server started on port {}.", port).to_string(),
        terminate: false,
    };
    println!("{}", serde_json::to_string(&status)?);
    println!("{}", serde_json::to_string(&log)?);

    server.run().await
}

#[actix_web::main]
async fn main() {
    if let Err(err) = start_server().await {
        if err.kind() == io::ErrorKind::AddrInUse {
            print_error("Port is already in use.".to_string());
        } else if err.kind() == io::ErrorKind::PermissionDenied {
            print_error("Try different port/address.".to_string());
        } else {
            print_error(format!("{} {}", err.kind().to_string(), err.to_string()));
        }

        std::process::exit(1);
    }
}
