#!/usr/bin/env bash
# Builds the static site exactly like the GitHub Pages workflow does.
set -e
export MSYS_NO_PATHCONV=1
export NEXT_PUBLIC_BASE_PATH=/ecoshops
export NEXT_PUBLIC_DEMO_MODE=true
export NEXT_PUBLIC_HOST=https://jbusodev.github.io
npx -y pnpm@10 build
