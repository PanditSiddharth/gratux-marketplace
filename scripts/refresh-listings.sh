#!/usr/bin/env bash
# refresh-listings.sh - website ki dono app listings (text + icon) aaj ki jaankari se update karo.
#
#   bash gratux-marketplace/scripts/refresh-listings.sh
#   bash gratux-marketplace/scripts/refresh-listings.sh "<Play Store link>"   # Play link badalna / pehli baar
#
# .env wale database me likhta hai (live site). APK, releases aur signing certificate ko NAHI chhoota.
set -Eeuo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
SITE="https://gratux.studic.in"
PLAY_URL="${1:-}"

grep -qs '^MONGODB_URI=' .env .env.local || { echo ".env me MONGODB_URI nahi mila, kuchh nahi badla" >&2; exit 1; }

# Nayi listing banate waqt use hone wale default text bhi theek karo (purana "API 28" / "API 30").
node -e '
const fs = require("fs");
const fix = (file, from, to) => {
  const s = fs.readFileSync(file, "utf8");
  if (from.test(s)) { fs.writeFileSync(file, s.replace(from, to)); console.log("default text theek kiya:", file); }
};
fix("scripts/publish-app.mts", /This website edition targets API 28[^"]*?restricted linker-launch model\./,
  "This edition targets Android API 37, runs on Android 11 and newer, and is distributed outside Google Play.");
fix("scripts/publish-store-app.mts", /targets Android 11\+ \(API 30\) and uses/,
  "targets Android API 37, runs on Android 11 and newer, and uses");
'

failed=0
echo "== Gratux Pro"
npm run publish:store-app -- --id gratux-pro --package-id com.gtxpro \
  --description "Gratux with Android device access, a Kotlin engine and Pro extensions. Direct APK." \
  --long-description "Gratux Pro has everything in Gratux: code editor, Linux terminal, Git, language servers, extensions and AI. It adds Android permissions, app install and management, SMS, calls, contacts and notifications from the terminal, a Kotlin engine and Pro-only extensions.

It targets Android API 37 and runs on Android 11 and newer. It installs next to Gratux (package com.gtxpro) and updates itself from this website." \
  --icon "$SITE/gratux-pro-icon.webp" || failed=1

echo "== Gratux (Google Play)"
ARGS=(--id gratux --package-id com.gratux
  --description "Mobile IDE with a Linux terminal, code editor, extensions and AI. The Google Play edition."
  --long-description "Gratux is a mobile IDE with a real Linux terminal, code editor, file explorer, Git, extensions and AI.

It targets Android API 37 and runs on Android 11 and newer. Install and update it through Google Play."
  --icon "$SITE/gratux/icon-512.png")
[ -z "$PLAY_URL" ] || ARGS+=(--play-store-url "$PLAY_URL")
npm run publish:store-app -- "${ARGS[@]}" || failed=1

[ "$failed" = 0 ] && echo "Done: $SITE/apps" || { echo "Upar wala error dekho." >&2; exit 1; }
