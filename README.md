# Jolly-Con

<img width="1200" height="600" alt="image" src="https://github.com/user-attachments/assets/6f69142c-6150-4c5c-a4fb-efd22ccd6dd9" />

## About

A "better-than-nothing" way to play local couch multiplayer games on your Steam Deck without needing extra physical controllers.
This Decky plugin lets you turn any device with a modern web browser into a virtual gamepad.

The name "Jolly-Con" is derived from the name of that famous handheld controller. Unfortunately, "Jolly" is probably the opposite of what your mental state will be when using this plugin. Not recommended for fast-paced, quick reaction gameplay.

Runs locally. No cloud services, no external servers.

## Usage

1. Install and open Jolly-Con.
2. Modify configurations as required. Select a local network and ensure that provided port number is not in use.
3. Enable the plugin, a QR and URL will be shown once the server is up.
4. Access the URL using a device with modern web browser. Your device needs to be connected to the same network as selected in step 2.
5. Once opened, your steam deck should display a notification for a new connected device. 
6. For further customisation/calibration, navigate to "Settings->Controller" and look for devices named "Jolly-Con". 

## Commands

Install Dependencies
```sh
# Python 
pip install --no-cache-dir --target=py_modules -r requirements.txt
# PNPM
pnpm i && pnpm --dir web i
```
Build
```sh
# With Decky CLI
./.vscode/build.sh
# Without Decky CLI
./.vscode/softbuild.sh
```
Run
```sh
# For testing backend with HMR
cd backend
cargo run
```

## License

BSD 3-Clause, refer to [LICENSE](LICENSE)
