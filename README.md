# Industry Docker Practice — E-commerce starter

A complete, runnable multi-container practice project:

- React + Vite frontend
- Nginx reverse proxy
- Spring Boot REST API (Java 21)
- MySQL 8.4 with a persistent named volume
- Redis service
- Docker Compose health checks, restart policies and isolated networks

## Requirements

Install Docker Engine and the Docker Compose plugin. You do not need to install Java,
Maven, Node.js, MySQL or Redis on the host; Docker builds/runs them.

## Start

```bash
cp .env.example .env
# Edit .env and replace all example passwords.
docker compose config
docker compose up --build -d
docker compose ps
```

Open `http://YOUR_EC2_PUBLIC_IP:8080` (or `http://localhost:8080` locally).
For EC2, allow inbound TCP 8080 in the instance security group from your own IP.
Do not open MySQL or Redis ports; they are intentionally not published.

API endpoints:
- `GET /api/products`
- `POST /api/products` with JSON: `{"name":"Monitor","price":199.99,"stock":5}`
- `GET /actuator/health`

Example API test:

```bash
curl http://localhost:8080/api/products
curl -X POST http://localhost:8080/api/products \
  -H 'Content-Type: application/json' \
  -d '{"name":"Monitor","price":199.99,"stock":5}'
```

Useful commands:

```bash
docker compose logs -f
docker compose logs -f backend
docker compose exec mysql mysql -u"$DB_USER" -p ecommerce
docker compose down
```

`docker compose down` keeps named volumes. `docker compose down -v` deletes the
database and Redis data permanently. Use the latter only when you intentionally
want a clean reset.

## Notes

- The frontend is built in a Node stage and served by Nginx in the final image.
- The backend is compiled in a Maven/JDK stage and runs on a JRE image as a non-root user.
- Nginx forwards `/api/...` to the backend over the Compose network.
- The backend reaches MySQL and Redis by service DNS names (`mysql`, `redis`).
- The `data` network is internal and is not directly reachable from outside Docker.
- This is a learning baseline, not a fully hardened production deployment. For production,
  add TLS, managed secrets, image pinning by digest, vulnerability scanning, backups,
  resource limits, observability, and a deployment strategy appropriate to your platform.
