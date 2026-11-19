#!/usr/bin/env bash
echo "Building plugin in $(pwd)"
pnpm build

rm -r out/Jolly-Con
mkdir out/Jolly-Con

echo "Performing copy..."
cp -r py_modules out/Jolly-Con/.
cp -r dist out/Jolly-Con/.
cp -r defaults/. out/Jolly-Con/.
cp -r LICENSE out/Jolly-Con/.
cp -r main.py out/Jolly-Con/.
cp -r package.json out/Jolly-Con/.
cp -r plugin.json out/Jolly-Con/.
cp -r README.md out/Jolly-Con/.

echo "Zipping..."
cd out
rm Jolly-Con.zip
zip -r0 Jolly-Con.zip Jolly-Con
rm -r Jolly-Con
cd -