#!/usr/bin/env bash
set -Eeuo pipefail

DRY_RUN=true
SOCIAL_KEY_ONLY=false
DOMAIN=""
WP_PATH=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --social-key-only) SOCIAL_KEY_ONLY=true; shift ;;
    --execute) DRY_RUN=false; shift ;;
    --domain) DOMAIN="${2:-}"; shift 2 ;;
    --path) WP_PATH="${2:-}"; shift 2 ;;
    *) echo "Parametro non riconosciuto: $1"; exit 2 ;;
  esac
done

required=(SG_SSH_HOST SG_SSH_PORT SG_SSH_USER SG_SSH_PRIVATE_KEY SG_SSH_KNOWN_HOSTS)
for var in "${required[@]}"; do
  if [[ -z "${!var:-}" ]]; then
    echo "Secret mancante: $var"
    exit 1
  fi
done

if [[ "$DOMAIN" != "cms.netmarket.it" ]]; then
  echo "Target rifiutato: bootstrap WordPress consentito solo su cms.netmarket.it."
  exit 1
fi

if [[ "$SG_SSH_HOST" == *"netmarket.it"* && "$SG_SSH_HOST" != "$DOMAIN" ]]; then
  echo "Host SSH non coerente: $SG_SSH_HOST"
  exit 1
fi

if [[ -z "$WP_PATH" || "$WP_PATH" != /* || "$WP_PATH" == "/" || "$WP_PATH" == *"/../"* ]]; then
  echo "Percorso WordPress mancante o ambiguo."
  exit 1
fi

if [[ "$WP_PATH" == *"netmarket.it"* && "$WP_PATH" != *"cms.netmarket.it"* ]]; then
  echo "Percorso WordPress rifiutato: usare solo cms.netmarket.it."
  exit 1
fi

PLUGIN_DIR="apps/wordpress/plugins/netmarket-headless-core"
PLUGIN_SLUG="netmarket-headless-core"
if [[ ! -f "$PLUGIN_DIR/netmarket-headless-core.php" ]]; then
  echo "Plugin locale non trovato: $PLUGIN_DIR"
  exit 1
fi

KEY_FILE="$(mktemp)"
KNOWN_HOSTS_FILE="$(mktemp)"
trap 'rm -f "$KEY_FILE" "$KNOWN_HOSTS_FILE"' EXIT
printf '%s\n' "$SG_SSH_PRIVATE_KEY" >"$KEY_FILE"
printf '%s\n' "$SG_SSH_KNOWN_HOSTS" >"$KNOWN_HOSTS_FILE"
chmod 600 "$KEY_FILE" "$KNOWN_HOSTS_FILE"

SSH_ARGS=(-p "$SG_SSH_PORT" -i "$KEY_FILE" -o "UserKnownHostsFile=$KNOWN_HOSTS_FILE" -o "StrictHostKeyChecking=yes")
# Configure the server-only integration through stdin, never through command arguments.
# WP-CLI update with --autoload fails on an unchanged value; set autoload separately.
configure_webhook() {
  local option="$1"
  local endpoint="$2"
  if [[ -z "$endpoint" ]]; then
    return 0
  fi
  printf '%s' "$endpoint" | ssh "${SSH_ARGS[@]}" "$SG_SSH_USER@$SG_SSH_HOST" "cd '$WP_PATH' && if wp option get-autoload '$option' >/dev/null 2>&1; then wp option update '$option' && wp option set-autoload '$option' off; else wp option add '$option' --autoload=off; fi" >/dev/null
  echo "Configured CMS option $option."
}
if [[ "$SOCIAL_KEY_ONLY" == true ]]; then
  if [[ "$DRY_RUN" == true || "${GITHUB_ACTIONS:-}" != true || "${GITHUB_REPOSITORY:-}" != netmarketadv/netmarket-website || "${GITHUB_REF:-}" != refs/heads/main ]]; then
    echo "La sincronizzazione richiede il dispatch esplicito del workflow main."
    exit 1
  fi
  if [[ ! "$WP_PATH" =~ ^/[a-zA-Z0-9_./-]+/cms\.netmarket\.it/public_html$ ]] ||
     [[ -z "${SOCIAL_ANALYSIS_WEBHOOK_KEY:-}" || ${#SOCIAL_ANALYSIS_WEBHOOK_KEY} -gt 512 ||
        "$SOCIAL_ANALYSIS_WEBHOOK_KEY" == *$'\r'* || "$SOCIAL_ANALYSIS_WEBHOOK_KEY" == *$'\n'* ]]; then
    echo "Percorso CMS o chiave NØD assente o non valida."
    exit 1
  fi
  ssh "${SSH_ARGS[@]}" "$SG_SSH_USER@$SG_SSH_HOST" "cd '$WP_PATH' && test \"\$(wp option get siteurl)\" = https://cms.netmarket.it && wp plugin is-active '$PLUGIN_SLUG'"
  configure_webhook nmhc_social_analysis_webhook_key "$SOCIAL_ANALYSIS_WEBHOOK_KEY"
  printf '%s' "$SOCIAL_ANALYSIS_WEBHOOK_KEY" | ssh "${SSH_ARGS[@]}" "$SG_SSH_USER@$SG_SSH_HOST" "cd '$WP_PATH' && wp eval 'exit(hash_equals((string) get_option(\"nmhc_social_analysis_webhook_key\", \"\"), (string) stream_get_contents(STDIN)) ? 0 : 1);'"
  echo "Valore CMS verificato."
  exit 0
fi

RSYNC_ARGS=(-az --delete --checksum --exclude vendor --exclude .git --exclude tests --exclude composer.lock --exclude phpcs.xml.dist --exclude phpstan.neon -e "ssh ${SSH_ARGS[*]}")

if [[ "$DRY_RUN" == true ]]; then
  RSYNC_ARGS+=(--dry-run)
  echo "Dry-run bootstrap WordPress su $DOMAIN:$WP_PATH"
else
  echo "Bootstrap WordPress su $DOMAIN:$WP_PATH"
fi

ssh "${SSH_ARGS[@]}" "$SG_SSH_USER@$SG_SSH_HOST" "test -f '$WP_PATH/wp-config.php' && command -v wp >/dev/null"

if [[ "$DRY_RUN" == false ]]; then
  ssh "${SSH_ARGS[@]}" "$SG_SSH_USER@$SG_SSH_HOST" "mkdir -p '$WP_PATH/wp-content/plugins/$PLUGIN_SLUG'"
fi

rsync "${RSYNC_ARGS[@]}" "$PLUGIN_DIR/" "$SG_SSH_USER@$SG_SSH_HOST:$WP_PATH/wp-content/plugins/$PLUGIN_SLUG/"

if [[ "$DRY_RUN" == true ]]; then
  exit 0
fi

ssh "${SSH_ARGS[@]}" "$SG_SSH_USER@$SG_SSH_HOST" "cd '$WP_PATH' && wp core is-installed && wp option update blog_public 0 && wp rewrite structure '/%postname%/' --hard && wp plugin activate '$PLUGIN_SLUG' && wp rewrite flush --hard"

configure_webhook nmhc_advertising_webhook_url "${ADVERTISING_WEBHOOK_URL:-}"
configure_webhook nmhc_social_analysis_webhook_url "${SOCIAL_ANALYSIS_WEBHOOK_URL:-}"
