use std::io;

// use actix_cors::Cors;
use actix_cors::Cors;
use actix_web::{
    App, HttpRequest, HttpResponse, HttpServer, Responder,
    error::ErrorNotFound,
    get,
    http::{self},
    web::{self},
};
use mime_guess;
use rust_embed::Embed;
use serde::Serialize;
use serde_json;
mod device;
mod websocket;

#[derive(Embed)]
#[folder = "web/dist/"]
struct Asset;

#[derive(Serialize)]
struct EventPayload {
    event: String,
    msg: String,
    terminate: bool,
}

// const DEFAULT_PORT: u16 = 8384;
const DEFAULT_IP: &str = "127.0.0.1";

#[get("/")]
async fn index() -> impl Responder {
    match Asset::get("index.html") {
        Some(content) => match std::str::from_utf8(content.data.as_ref()) {
            Ok(html) => HttpResponse::Ok()
                .content_type("text/html; charset=utf-8")
                .body(html.to_string()),
            Err(_) => HttpResponse::InternalServerError().body("Invalid UTF-8 in index.html"),
        },
        None => HttpResponse::NotFound().body("index.html not found"),
    }
}

#[get("/assets/{filename:.*}")]
async fn asset(req: HttpRequest) -> actix_web::Result<impl Responder> {
    let filename = req.match_info().query("filename");
    let path = "assets/".to_string() + filename;
    match Asset::get(path.as_str()) {
        Some(content) => {
            let mime = mime_guess::from_path(path.as_str()).first_or_octet_stream();
            Ok(HttpResponse::Ok()
                .content_type(mime.as_ref())
                .body(content.data.into_owned()))
        }
        None => Err(ErrorNotFound("Asset not found")),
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
    }
}

async fn start_server() -> io::Result<()> {
    // let device = device::Device::new("Jolly-Con Controller");
    // let device2 = device::Device::new("Jolly-Con Controller");

    let port = std::env::var("SERVER_PORT")
        .ok()
        .and_then(|val| val.parse::<u16>().ok())
        .unwrap_or_else(|| {
            print_error("Invalid port number specified.".to_string());
            0
        });

    if (port <= 0) {
        print_error("Invalid port number specified.".to_string());
    }

    let ip = match std::env::var("SERVER_IP") {
        Ok(val) => val.to_owned(),
        Err(_) => DEFAULT_IP.to_string(),
    };

    let server = HttpServer::new(|| {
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
            .service(index)
            .service(asset)
            .route("/ws", web::get().to(websocket::handler))
    })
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
            print_error("Port is already in use. Please specify a different port.".to_string());
        } else {
            print_error(err.to_string());
        }

        std::process::exit(1);
    }
}
