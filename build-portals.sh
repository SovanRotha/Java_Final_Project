#!/bin/zsh
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "Building admin-frontend (/admin/)..."
cd "$ROOT/admin-frontend"
npm run build
rm -rf "$ROOT/backend/src/main/resources/static/admin"
mkdir -p "$ROOT/backend/src/main/resources/static/admin"
cp -R dist/* "$ROOT/backend/src/main/resources/static/admin/"

echo "Building user-frontend (/customer/)..."
cd "$ROOT/user-frontend"
npm run build
rm -rf "$ROOT/backend/src/main/resources/static/customer"
mkdir -p "$ROOT/backend/src/main/resources/static/customer"
cp -R dist/* "$ROOT/backend/src/main/resources/static/customer/"

echo "Portals copied into backend/src/main/resources/static/{admin,customer}."
