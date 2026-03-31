#!/usr/bin/env bash
set -euo pipefail

if rg -n '"axios"|axios@' package.json apps/**/package.json packages/**/package.json >/dev/null; then
  echo "❌ axios dependency detected in package manifest. Remove axios due to security policy."
  exit 1
fi

echo "✅ No axios dependency declared in package manifests."
