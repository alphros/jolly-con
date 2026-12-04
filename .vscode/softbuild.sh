#!/usr/bin/env bash
echo "Building plugin in $(pwd)"

rm -rf out/Jolly-Con
mkdir -p out/Jolly-Con
mkdir -p out/Jolly-Con/bin

cd backend
cargo build --release
cd -

pnpm build
pnpm --dir "web" build

echo "Performing copy..."
cp -f backend/target/release/jolly-con-rs out/Jolly-Con/bin/.
cp -rf py_modules out/Jolly-Con/.
cp -rf dist out/Jolly-Con/.
cp -rf defaults/. out/Jolly-Con/.
cp -rf LICENSE out/Jolly-Con/.
cp -rf main.py out/Jolly-Con/.
cp -rf package.json out/Jolly-Con/.
cp -rf plugin.json out/Jolly-Con/.
cp -rf README.md out/Jolly-Con/.

echo "Zipping..."
cd out
rm -f Jolly-Con.zip
zip -r0 Jolly-Con.zip Jolly-Con
rm -rf Jolly-Con
cd -