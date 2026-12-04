use std::fs;
use std::path::Path;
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

use crate::websocket::Sessions;
// mod device;
mod websocket;

#[cfg(debug_assertions)]
#[derive(vite_rs::Embed)]
#[root = "../web"]
#[output = "dist"]
struct Asset;

#[derive(Serialize)]
struct EventPayload {
    event: String,
    msg: String,
    terminate: bool,
}

#[cfg(debug_assertions)]
fn get_asset(path: &str) -> Option<(Vec<u8>, String)> {
    Asset::get(path).map(|file| (file.bytes, file.content_type.to_string()))
}

#[cfg(not(debug_assertions))]
fn get_asset(path: &str) -> Option<(Vec<u8>, String)> {
    let plugin_path = std::env::var("DECKY_PLUGIN_DIR").unwrap();
    let web_path = format!("{plugin_path}/dist/web/");

    let file_path = Path::new(&web_path).join(path);

    let data = fs::read(&file_path).ok()?;

    let content_type = mime_guess::from_path(&file_path)
        .first_or_octet_stream()
        .to_string();

    Some((data, content_type))
}

const DEFAULT_PORT: u16 = 8080;
const DEFAULT_IP: &str = "127.0.0.1";

#[get("/{path:.*}")]
async fn http_path(req: HttpRequest) -> actix_web::Result<impl Responder> {
    let raw_path = req.match_info().query("path");

    let lookup_path = if raw_path.is_empty() {
        "index.html"
    } else {
        raw_path
    };

    let file = get_asset(lookup_path).or_else(|| {
        let prefixed = format!("assets/{lookup_path}");
        get_asset(&prefixed)
    });

    match file {
        Some((bytes, mime)) => Ok(HttpResponse::Ok().content_type(mime).body(bytes)),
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
