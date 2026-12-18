FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY LICENSE index.html portable.mjs tsconfig.json vite.config.ts ./
COPY src ./src
COPY public/maps ./public/maps
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD wget -q -O - http://127.0.0.1:8080/ | grep -q AEGISCOM || exit 1
