import deckyPlugin from "@decky/rollup";

import { spawn } from "node:child_process";
import { cp } from "node:fs/promises";

function run(command, args, options = {}) {
	return new Promise((resolve, reject) => {
		const child = spawn(command, args, {
			stdio: "inherit",
			...options,
		});

		child.on("error", reject);

		child.on("close", (code) => {
			if (code === 0) {
				resolve();
			} else {
				reject(new Error(`${command} exited with code ${code}`));
			}
		});
	});
}

export default deckyPlugin({
	plugins: [
		{
			name: "build-web",

			async writeBundle() {
				console.log("Running web build...");

				await run("pnpm", ["build"], {
					cwd: "web",
				});

				await cp("web/dist", "dist/web", {
					recursive: true,
				});

				console.log("Web build completed!");
			},
		},
	],
});