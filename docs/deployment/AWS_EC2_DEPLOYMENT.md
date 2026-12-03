# AWS EC2 Deployment Guide (Docker Compose + Nginx)

## 1. Provision EC2 Instance
1. Launch an Ubuntu 24.04 LTS EC2 instance (recommended: `t3.small` or `t3.medium`, 20GB gp3 volume).
2. Configure EC2 Security Group inbound rules:
   - `22` (SSH) from your IP only
   - `80` (HTTP) from `0.0.0.0/0`
   - `443` (HTTPS) from `0.0.0.0/0`

## 2. Install Docker & Docker Compose on EC2
```bash
sudo apt-get update && sudo apt-get install -y ca-certificates curl gnupg
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
newgrp docker
docker compose version
```

## 3. Configure Environment Variables
Clone the repository and create a `.env` file alongside `docker-compose.yml` (never commit `.env` to Git):

```bash
git clone https://github.com/Balram000/Interview-Preparation-Platform.git
cd Interview-Preparation-Platform

cat << 'EOF' > .env
JWT_SECRET=replace_with_64_char_random_hex
JWT_EXPIRE=30d
CLIENT_URL=http://YOUR_EC2_PUBLIC_IP_OR_DOMAIN
GROQ_API_KEY=your_groq_key_optional
GROQ_MODEL=llama-3.1-8b-instant
OPENAI_API_KEY=your_openai_key_optional
OPENAI_MODEL=gpt-4o-mini
EOF
```

## 4. Build & Start Production Stack
```bash
docker compose up -d --build
```

Verify containers and health checks:
```bash
docker compose ps
curl -f http://localhost:8080/api/v1/health
```

The `server` container automatically runs idempotent question seeding (`node seedQuestions.js`) on boot before starting Express. To seed an admin account once:
```bash
docker compose exec server npm run seed:admin
```

## 5. HTTPS with Host Nginx + Certbot (Recommended)
1. Point your domain `A` record to the EC2 Elastic IP.
2. Map client container port in `docker-compose.yml` to `127.0.0.1:8080:80` and terminate TLS on the host Nginx via Let's Encrypt (`certbot --nginx -d yourdomain.com`) proxying to `http://127.0.0.1:8080`.
