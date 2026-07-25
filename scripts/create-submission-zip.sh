#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUTPUT_DIR="$(dirname "$ROOT_DIR")"
ZIP_NAME="SDET-UI-Testing-Assignment-Vaibhav-Singh.zip"

cd "$ROOT_DIR"

zip -r "$OUTPUT_DIR/$ZIP_NAME" . \
  -x "node_modules/*" \
  -x "node_modules/**/*" \
  -x ".auth/*" \
  -x ".auth/**/*" \
  -x "reports/*" \
  -x "reports/**/*" \
  -x "test-results/*" \
  -x "test-results/**/*" \
  -x ".git/*" \
  -x ".git/**/*" \
  -x ".env" \
  -x ".DS_Store" \
  -x "**/.DS_Store"

echo "Created: $OUTPUT_DIR/$ZIP_NAME"
