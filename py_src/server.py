from flask import Flask, render_template
from flask_cors import CORS
from flask_socketio import SocketIO, emit

import decky

app = Flask(
    __name__,
    template_folder=f"{decky.DECKY_PLUGIN_DIR}/dist/web/",
    static_folder=f"{decky.DECKY_PLUGIN_DIR}/dist/web/assets/",
)
app.config["CACHE_TYPE"] = "null"
CORS(app)
socketio = SocketIO(app)
port = 7123


# CORS Headers
@app.after_request
def after_request(response):
    response.headers.add(
        "Access-Control-Allow-Headers", "Content-Type,Authorization,true"
    )
    response.headers.add("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS")
    return response


@app.route("/")
def index():
    return render_template("index.html")


@socketio.on("my event")
def test_message(message):
    emit("my response", {"data": "got it!"})


def start():
    try:
        socketio.run(app, host="0.0.0.0", port=port, log_output=True, allow_unsafe_werkzeug=True)
        decky.logger.info(f"{__name__}: Server started on port {port}")
    except Exception as e:
        decky.logger.info(f"{__name__}: Server failed to start - {e}")


def stop():
    try:
        if socketio:
            decky.logger.info("Stopping server...")
            socketio.stop()
            decky.logger.info(f"{__name__}: Server stopped")
    except Exception as e:
        decky.logger.info(f"{__name__}: Server failed to stop - {e}")


def add(left: int, right: int) -> int:
    return left + right


if __name__ == "__main__":
    start()
