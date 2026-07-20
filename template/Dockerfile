# ══════════════════════════════════════════════════════
#  Stage 1 — Build the React app
# ══════════════════════════════════════════════════════
FROM node:20-alpine AS build
WORKDIR /app

# Build-time arguments (baked into the JS bundle)
ARG REACT_APP_API_URL
ARG REACT_APP_WS_URL
ARG REACT_APP_NAME=Academy
ARG REACT_APP_MUX_ENV_KEY

ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV REACT_APP_WS_URL=$REACT_APP_WS_URL
ENV REACT_APP_NAME=$REACT_APP_NAME
ENV REACT_APP_MUX_ENV_KEY=$REACT_APP_MUX_ENV_KEY

# Install dependencies (cached unless package-lock changes)
COPY package*.json ./
RUN npm ci --silent

# Build production bundle
COPY . .
RUN npm run build

# ══════════════════════════════════════════════════════
#  Stage 2 — Serve with Nginx (reverse proxy + SPA)
# ══════════════════════════════════════════════════════
FROM nginx:1.27-alpine

# Runtime defaults — override in docker-compose environment:
#   DOMAIN      = the public hostname (e.g. example.com or 192.168.1.10)
#   SSL_ENABLED = true → HTTPS via Let's Encrypt; false → HTTP only (default)
ENV DOMAIN=localhost \
    SSL_ENABLED=false

# Nginx config files (entrypoint picks the right one at startup)
COPY nginx/nginx.conf.template /etc/nginx/conf.d/nginx.conf.template
COPY nginx/nginx-http.conf     /etc/nginx/conf.d/nginx-http.conf

# Startup script
COPY nginx/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Copy built React files
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80 443

ENTRYPOINT ["/docker-entrypoint.sh"]
