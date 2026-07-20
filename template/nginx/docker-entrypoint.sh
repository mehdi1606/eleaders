#!/bin/sh
# Nginx entrypoint — picks HTTP or HTTPS config at container startup.
# Controlled by two environment variables:
#   SSL_ENABLED=true  → HTTPS mode (requires Let's Encrypt certs at /etc/letsencrypt/live/${DOMAIN}/)
#   SSL_ENABLED=false → HTTP-only mode (default; works with any domain or IP)
set -e

CONF_DIR=/etc/nginx/conf.d

if [ "${SSL_ENABLED}" = "true" ]; then
    if [ -z "${DOMAIN}" ]; then
        echo "ERROR: SSL_ENABLED=true but DOMAIN is not set. Aborting."
        exit 1
    fi
    echo "Nginx → HTTPS mode (domain: ${DOMAIN})"
    envsubst '${DOMAIN}' < "${CONF_DIR}/nginx.conf.template" > "${CONF_DIR}/default.conf"
else
    echo "Nginx → HTTP-only mode"
    cp "${CONF_DIR}/nginx-http.conf" "${CONF_DIR}/default.conf"
fi

exec nginx -g 'daemon off;'
