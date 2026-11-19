import asyncio
import threading
import subprocess
import os
import decky
import server

class Plugin:  # A normal method. It can be called from the TypeScript side using @decky/api.
    async def start_server(self):
        server.stop()
        decky.logger.info("Starting server...")
        try:
            # Run Flask-SocketIO in a separate background daemon thread
            server_thread = threading.Thread(target=server.start, daemon=True)
            server_thread.start()
            decky.logger.info("Server thread successfully spawned.")
        except Exception as e:
            decky.logger.error(f"Error starting server: {e}")
            

    async def add(self, left: int, right: int) -> int:
        decky.logger.info("Add")
        return server.add(left, right)

    async def long_running(self):
        decky.logger.info("LR")
        await asyncio.sleep(15)
        # Passing through a bunch of random data, just as an example
        await decky.emit("timer_event", "Hello from the backend!", True, 2)

    async def start_timer(self):
        self.loop.create_task(self.long_running())
        
    # Asyncio-compatible long-running code, executed in a task when the plugin is loaded
    async def _main(self):
        self.loop = asyncio.get_event_loop()
        decky.logger.info("Hello World!")

    # Function called first during the unload process, utilize this to handle your plugin being removed
    async def _unload(self):
        server.stop()
