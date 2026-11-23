from json.decoder import JSONDecoder
from json import JSONEncoder
import psutil
import asyncio
import decky
import os
import signal

BIN_NAME = "jolly-con-rs"

CONFIG_DEFAULT = {"address": "", "port": "8084"}


class Plugin:
    config = CONFIG_DEFAULT

    server_proc = None
    running_proc: list[psutil.Process] = []

    async def set_config(self, key, value):
        self.config[key] = value
        await decky.emit(f"config_{key}", self.config[key])

    async def get_config(self, key):
        return self.config[key]

    async def log(self, input):
        decky.logger.info(input)

    async def fetch_processes(self) -> int:
        self.running_proc = []
        for proc in psutil.process_iter(["pid", "name"]):
            if proc.name() == BIN_NAME:
                self.running_proc.append(proc)

        return len(self.running_proc)

    # async def logfetch_iplist(self) -> None:
    #     try:
    #         addr_map = psutil.net_if_addrs()
    #         addr_list: list[str] = []
    #         for key in addr_map.keys():
    #             tmp = addr_map[key][0].address
    #             if "." in tmp:
    #                 addr_list.append(tmp)
    #         decky.logger.info(addr_list)

    #     except Exception as e:
    #         decky.logger.info(e)

    async def fetch_iplist(self) -> list[str]:
        try:
            addr_map = psutil.net_if_addrs()
            addr_list: list[str] = []
            for key in addr_map.keys():
                tmp = addr_map[key][0].address
                if "." in tmp and tmp != "127.0.0.1":
                    addr_list.append(tmp)
            return addr_list

        except Exception as e:
            decky.logger.error(e)
            return []

    async def stop_processes(self, processes: list[psutil.Process]) -> None:
        tasks = []

        for proc in processes:
            pid = proc.pid
            try:
                os.kill(pid, signal.SIGTERM)
            except ProcessLookupError:
                continue

            tasks.append(asyncio.create_task(self.check_process(proc, pid, delay=5.0)))

        if tasks:
            await asyncio.gather(*tasks)

    async def check_process(
        self, proc: psutil.Process, pid: int, delay: float = 5.0
    ) -> None:
        dlc = delay
        while dlc > 0:
            dcr = min(0.1, dlc)
            try:
                if proc.status() in [psutil.STATUS_DEAD, psutil.STATUS_ZOMBIE]:
                    break
            except psutil.NoSuchProcess:
                return

            await asyncio.sleep(dcr)
            if getattr(proc, "returncode", None) is not None:
                return
            dlc -= dcr

        try:
            if proc.name == BIN_NAME:
                decky.logger.info("Force kill running server")
                os.kill(pid, signal.SIGKILL)
        except ProcessLookupError:
            return

    async def handle_stdout(self, msg: asyncio.StreamReader | None) -> None:
        if not msg:
            return
        while True:
            line = await msg.readline()
            if not line:  # EOF when process exits
                break
            try:
                text = line.decode(errors="ignore").rstrip("\r\n")

                obj = JSONDecoder().decode(text)

                if obj and "event" in obj:
                    if obj["event"] == "log" and "msg" in obj:
                        decky.logger.info(obj["msg"])

                    if obj["event"] == "server_status" and "msg" in obj:
                        await decky.emit("server_status", obj["msg"])

                    if obj["event"] == "error":
                        decky.logger.error(obj["msg"])
                        await decky.emit("server_error", obj["msg"])
                        await self.stop_server()

            except Exception as e:
                # if text.lower().find("error") > -1:
                #     decky.logger.error(text)
                # else:
                decky.logger.info(f"{e} {text}")

    async def start_server(self):
        try:
            await decky.emit("server_status", "starting")
            await self.stop_server(False)

            bin_path = os.path.join(decky.DECKY_PLUGIN_DIR, "bin", BIN_NAME)
            env = os.environ.copy()

            env["SERVER_PORT"] = self.config["port"]
            env["SERVER_IP"] = self.config["address"]
            env["BINARY_NAME"] = BIN_NAME

            decky.logger.info(f"Starting server from {env["SERVER_PORT"]}...")

            for prop in dir(decky):
                if prop.startswith("DECKY"):
                    env[prop] = getattr(decky, prop)

            self.server_proc = await asyncio.create_subprocess_exec(
                bin_path,
                env=env,
                start_new_session=True,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )

            decky.logger.info("Server process spawned.")

            stdout_task = asyncio.create_task(
                self.handle_stdout(self.server_proc.stdout)
            )
            stderr_task = asyncio.create_task(
                self.handle_stdout(self.server_proc.stderr)
            )
            return_code = await self.server_proc.wait()
            await stderr_task
            await stdout_task

        except Exception as e:
            decky.logger.error(f"Error starting server: {e}")
            await self.stop_server()

    async def stop_server(self, emit=True):
        if emit:
            await decky.emit("server_status", "stopping")

        if await self.fetch_processes() > 0:
            decky.logger.info("Stopping existing server...")
            await self.stop_processes(self.running_proc)
            decky.logger.info("Server stopped.")
        self.running_proc = []

        if emit:
            await decky.emit("server_status", "stopped")

        # if self.server_proc and self.server_proc.returncode is None:
        #     self.server_proc.terminate()
        #     await self.server_proc.wait()

    # Asyncio-compatible long-running code, executed in a task when the plugin is loaded
    async def _main(self):
        self.loop = asyncio.get_event_loop()
        decky.logger.info("Plugin initialized.")

    # Function called first during the unload process, utilize this to handle your plugin being removed
    async def _unload(self):
        await self.stop_server(False)
