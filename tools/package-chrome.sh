#!/bin/sh
# Builds dist/cookie-decliner-<version>-chrome.zip for the Chrome Web Store.
# Same allow-listed contents as the Firefox package (see package-firefox.sh).
set -eu
cd "$(dirname "$0")/.."
xpi=$(sh tools/package-firefox.sh)
zip="${xpi%.xpi}-chrome.zip"
mv "$xpi" "$zip"
echo "$zip"
