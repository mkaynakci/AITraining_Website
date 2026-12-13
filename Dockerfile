# CodeEvals website: static site served by nginx
#
# Build:  docker build -t codeevals-web .
# Run:    docker run --rm -p 8080:8080 codeevals-web
# Open:   http://localhost:8080
#
# Uses the unprivileged nginx image: the server runs as a non-root user
# and listens on port 8080. For production, pin the base image by digest,
# e.g. nginxinc/nginx-unprivileged:stable-alpine@sha256:<digest>

FROM nginxinc/nginx-unprivileged:stable-alpine

LABEL org.opencontainers.image.title="codeevals-web" \
      org.opencontainers.image.description="CodeEvals marketing website (static HTML/CSS/JS)" \
      org.opencontainers.image.vendor="Seyhan Ltd"

# Server config: security headers, caching, gzip, health check
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf

# Site files only (docs, README and build files are excluded via .dockerignore)
COPY --chown=nginx:nginx *.html /usr/share/nginx/html/
COPY --chown=nginx:nginx assets/ /usr/share/nginx/html/assets/

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
