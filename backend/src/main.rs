// use actix_cors::Cors;
use actix_web::{
    App, HttpRequest, HttpResponse, HttpServer, Responder, error::ErrorNotFound, get,
    http::KeepAlive, post, web,
};
use mime_guess;
use rust_embed::Embed;
mod websocket;

#[derive(Embed)]
#[folder = "web/dist/"]
struct Asset;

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
    // let cors = Cors::default()
    //     .allowed_origin("https://app.example.com")
    //     .allowed_methods(vec!["GET", "POST"]);

    HttpServer::new(|| {
        App::new()
            .service(index)
            .service(asset)
            .route("/ws", web::get().to(websocket::handler))
    })
    .keep_alive(KeepAlive::Os)
    .bind(("0.0.0.0", 7123))?
    .run()
    .await
}
