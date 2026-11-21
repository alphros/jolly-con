// use actix_cors::Cors;
use actix_cors::Cors;
use actix_web::{
    App, HttpRequest, HttpResponse, HttpServer, Responder,
    error::ErrorNotFound,
    get,
    http::{self},
    web,
};
use mime_guess;
use rust_embed::Embed;
mod device;
mod websocket;

#[derive(Embed)]
#[folder = "web/dist/"]
struct Asset;

const DEFAULT_PORT: u16 = 8384;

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

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    // let device = device::Device::new("Jolly-Con Controller");
    // let device2 = device::Device::new("Jolly-Con Controller");

    let port = match std::env::var("SERVER_PORT") {
        Ok(val) => val.parse().unwrap_or(DEFAULT_PORT),
        Err(_) => DEFAULT_PORT,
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
    .bind(("0.0.0.0", port))?;

    println!(
        r#"{{"event":"server_status","msg":"started","port":{}}}"#,
        port
    );
    println!(
        r#"{{"event":"log","msg":"Server started on port {}."}}"#,
        port
    );

    server.run().await
}
