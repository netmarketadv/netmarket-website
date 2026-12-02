#!/usr/bin/env bash
set -Eeuo pipefail

URL=""
BASIC_AUTH=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --url) URL="${2:-}"; shift 2 ;;
    --basic-auth) BASIC_AUTH="${2:-}"; shift 2 ;;
    *) echo "Parametro non riconosciuto: $1"; exit 2 ;;
  esac
done

if [[ "$URL" != "https://cms.netmarket.it/wp-json/netmarket/v1/health" ]]; then
  echo "URL health check rifiutato: $URL"
  exit 1
fi

echo "Health check configurato per $URL."

CURL_ARGS=(--fail --location --silent --show-error --max-time 10)
if [[ -n "$BASIC_AUTH" ]]; then
  CURL_ARGS+=(-u "$BASIC_AUTH")
elif [[ -n "${CMS_BASIC_AUTH_USER:-}" && -n "${CMS_BASIC_AUTH_PASSWORD:-}" ]]; then
  CURL_ARGS+=(-u "$CMS_BASIC_AUTH_USER:$CMS_BASIC_AUTH_PASSWORD")
fi

BODY="$(curl "${CURL_ARGS[@]}" "$URL")"
if ! grep -q '"status"[[:space:]]*:[[:space:]]*"ok"' <<<"$BODY"; then
  echo "CMS non valido: health endpoint proprietario non risponde status ok."
  exit 1
fi
