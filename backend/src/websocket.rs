use std::{collections::HashMap, sync::Arc, time::Duration};

use actix_web::{HttpResponse, get, web};
use actix_ws::{AggregatedMessage, WebSocket};
use tokio::{
    sync::{Mutex, mpsc},
    task::spawn_local,
    time::interval,
};
use unique_id::{Generator, string::StringGenerator};

// For debugging
use std::time::Instant;

use crate::websocket::device::DeviceTrait;

mod device;

pub type Sessions = Arc<Mutex<HashMap<String, Arc<Mutex<device::Device>>>>>;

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
        // let (tx, mut rx) = mpsc::channel::<bytes::Bytes>(128);
        let (tx, mut rx) = mpsc::channel::<(bytes::Bytes, Instant)>(128);

        {
            let mut map = sessions.lock().await;
            map.insert(
                id.clone(),
                Arc::new(Mutex::new(device::Device::new("Jolly-Con").unwrap())),
            );
        }

        let writer_sessions = sessions.clone();
        let writer_id = id.clone();
        let writer_handle = spawn_local(async move {
            while let Some(frame) = rx.recv().await {
                let dev = {
                    let map = writer_sessions.lock().await;
                    map.get(&writer_id).cloned()
                };

                if let Some(dev) = dev {
                    let mut dev = dev.lock().await;

                    if let Err(err) = dev.parse_bytes(frame.0) {
                        eprintln!("Device input error: {err}");
                    }
                }

                // let _processing_time = start.elapsed();

                // println!(
                //     "Queue delay: {:?}, processing: {:?}",
                //     _queue_delay, _processing_time
                // );
            }
        });

        run_session(
            &sessions,
            &id,
            &tx,
            &mut session,
            &mut stream,
            &mut interval,
        )
        .await;

        // Close sender so the writer task exits cleanly when the session ends
        drop(tx);
        let _ = writer_handle.await;

        let mut map = sessions.lock().await;
        map.remove(&id);
    });

    response
}

async fn run_session(
    sessions: &Sessions,
    id: &str,
    tx: &tokio::sync::mpsc::Sender<(bytes::Bytes, Instant)>,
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
                    let dev = {
                        let map = sessions.lock().await;
                        map.get(id).cloned()
                    };

                    if let Some(dev) = dev {
                        let dev = dev.lock().await;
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
                    let received_at = Instant::now();

                    if tx.try_send((bin.clone(), received_at)).is_err() {
                        eprintln!("Input queue full or writer stopped");
                    }

                    if session.binary(bin).await.is_err() {
                        return;
                    }

                    // match tx.try_send(bin) {
                    //     Ok(()) => {}

                    //     Err(mpsc::error::TrySendError::Full(_)) => {
                    //         eprintln!("WARNING: Input queue full!");
                    //     }

                    //     Err(mpsc::error::TrySendError::Closed(_)) => {
                    //         eprintln!("WARNING: Input writer stopped!");
                    //     }
                    // }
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
