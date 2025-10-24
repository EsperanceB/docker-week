# docker-wee-checklist-app

A Dockerized PHP (php-fpm) + Nginx app that serves a multi-section, color-coded Docker best practices checklist. Secure by default with strict headers and least-privilege containers.

## What’s inside
- php-fpm (PHP 8.3, non-root) for server-side runtime
- nginx (1.27 alpine) reverse proxy with security headers and CSP
- Multi-stage Dockerfile, healthchecks, and dev-friendly bind mounts
- Frontend-only checklist UI (no inline JS/CSS; CSP-compliant)

## Run (dev)
- Prereqs: Docker Desktop (Compose v2)
- From the project root:

```powershell
# Start (builds if needed)
docker compose up -d

# App
start http://localhost:8080/

# Health
Invoke-WebRequest http://localhost:8080/healthz -UseBasicParsing | Select-Object -ExpandProperty Content
```

Dev bind mounts are enabled:
- ./src -> php-fpm:/var/www/html:ro
- ./src/public -> nginx:/var/www/html/public:ro
- ./nginx.conf -> nginx:/etc/nginx/nginx.conf:ro

## Security posture
- Nginx: CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy
- Containers: read-only rootfs, tmpfs for writable dirs, cap_drop: [ALL], no-new-privileges
- php-fpm runs as non-root (www-data)

## Production notes
- Use image-only deployment (no bind mounts); bake assets in image
- Keep localhost-only ports for dev; expose only what you need
- Consider seccomp/apparmor profiles and image scanning (Trivy/Grype)

## Project structure
```
.
├─ compose.yml
├─ Dockerfile
├─ nginx.conf
└─ src/
   └─ public/
      ├─ index.php
      ├─ app.js
      └─ styles.css
```

## License
MIT (suggested). See LICENSE.
