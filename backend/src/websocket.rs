use std::{collections::HashMap, sync::Arc, time::Duration};

use actix_web::{HttpResponse, get, web};
use actix_ws::{AggregatedMessage, WebSocket};
use tokio::{sync::Mutex, task::spawn_local, time::interval};
use unique_id::{Generator, string::StringGenerator};

use crate::websocket::device::DeviceTrait;

mod device;

pub type Sessions = Arc<Mutex<HashMap<String, device::Device>>>;

#[get("/ws")]
async fn ws(
    sessions: web::Data<Sessions>,
    WebSocket {
        response,
        mut session,
        mut stream,
    }: WebSocket,
) -> HttpResponse {
    let sessions = sessions.get_ref().clone();

    spawn_local(async move {
        let id = StringGenerator::default().next_id();
        let mut interval = interval(Duration::from_secs(5));

        {
            let mut map = sessions.lock().await;
            map.insert(id.clone(), device::Device::new("Jolly-Con").unwrap());
        }

        run_session(&sessions, &id, &mut session, &mut stream, &mut interval).await;

        let mut map = sessions.lock().await;
        map.remove(&id);
    });

    response
}

async fn run_session(
    sessions: &Sessions,
    id: &str,
    session: &mut actix_ws::Session,
    stream: &mut actix_ws::AggregatedMessageStream,
    interval: &mut tokio::time::Interval,
) {
    loop {
        let message = tokio::select! {
            message = stream.recv() => message,
            _ = interval.tick() => {
                if session.ping(b"").await.is_err() {
                    return;
                }
                continue;
            }
        };

        let Some(Ok(message)) = message else {
            break;
        };

        match message {
            AggregatedMessage::Text(text) => {
                let reply = {
                    let mut map = sessions.lock().await;
                    if let Some(dev) = map.get_mut(id) {
                        format!("[{id}] {}: {text}", dev.name)
                    } else {
                        return;
                    }
                };

                if session.text(reply).await.is_err() {
                    return;
                }
            }

            AggregatedMessage::Binary(bin) => {
                {
                    let mut map = sessions.lock().await;
                    if let Some(dev) = map.get_mut(id) {
                        dev.parse_bytes(bin.clone()).unwrap();
                        let _ = dev;
                    }
                }

                if session.binary(bin).await.is_err() {
                    return;
                }
            }

            AggregatedMessage::Ping(bytes) => {
                let _ = session.pong(&bytes).await;
            }

            AggregatedMessage::Close(reason) => {
                let _ = session.clone().close(reason).await;
                return;
            }

            _ => {}
        }
    }

    let _ = session.clone().close(None).await;
}
