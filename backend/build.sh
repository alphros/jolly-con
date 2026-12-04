#!/bin/sh

# Build web frontend for rust-embed

# if ! type "~/.local/share/pnpm/bin/pnpm" > /dev/null; then
#     curl -fsSL https://get.pnpm.io | sh -
# fi
# ~/.local/share/pnpm/bin/pnpm runtime set node lts -g
# ~/.local/share/pnpm/bin/pnpm --dir "web" build

# Build rust

rustup update
cargo build --release
mkdir -p ./out
cp --preserve=mode ./target/release/jolly-con-rs ./out/.
# cp --preserve=mode ./web/dist ./out/.