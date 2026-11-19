import asyncio
import decky
import os

class Plugin:  # A normal method. It can be called from the TypeScript side using @decky/api.
    server_proc = None

    async def start_server(self):
        decky.logger.info("Starting server...")
        try:
            bin_path = os.path.join(decky.DECKY_PLUGIN_DIR, "bin", "jolly-con-rs")
            env = os.environ.copy()
            env["DECKY_PLUGIN_DIR"] = decky.DECKY_PLUGIN_DIR
            env["SERVER_PORT"] = "8080"

            self.server_proc = await asyncio.create_subprocess_exec(
                bin_path,
                env=env,
                start_new_session=True,
                stdout=asyncio.subprocess.DEVNULL,
                stderr=asyncio.subprocess.DEVNULL,
            )

            decky.logger.info("Server process successfully spawned.")
        except Exception as e:
            decky.logger.error(f"Error starting server: {e}")

    async def stop_server(self):
        decky.logger.info("Stopping server...")
        if self.server_proc and self.server_proc.returncode is None:
            self.server_proc.terminate()
            await self.server_proc.wait()
            decky.logger.info("Server stopped")

    # Asyncio-compatible long-running code, executed in a task when the plugin is loaded
    async def _main(self):
        self.loop = asyncio.get_event_loop()
        decky.logger.info("Hello World!")

    # Function called first during the unload process, utilize this to handle your plugin being removed
    async def _unload(self):
        await self.stop_server()
