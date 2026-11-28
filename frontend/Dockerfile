# Build React assets.
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm install
COPY index.html ./
COPY vite.config.js ./
COPY src ./src
RUN npm run build

# Serve static assets and reverse-proxy API requests.
FROM nginx:1.28-alpine
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
