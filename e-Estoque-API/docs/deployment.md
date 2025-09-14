# 🚀 Guia de Implantação - e-Estoque-API

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Pré-requisitos](#pré-requisitos)
3. [Configuração do Ambiente](#configuração-do-ambiente)
4. [Deploy Local com Docker](#deploy-local-com-docker)
5. [Deploy em Produção](#deploy-em-produção)
6. [Configurações de Segurança](#configurações-de-segurança)
7. [Monitoramento e Observabilidade](#monitoramento-e-observabilidade)
8. [Backup e Recuperação](#backup-e-recuperação)
9. [Troubleshooting](#troubleshooting)
10. [Manutenção](#manutenção)

## 🎯 Visão Geral

O e-Estoque-API é uma aplicação .NET 8 containerizada que utiliza uma arquitetura de microsserviços com múltiplas instâncias para alta disponibilidade. A aplicação inclui:

- **3 instâncias da API** com load balancer Nginx
- **PostgreSQL** como banco de dados principal
- **Redis** para cache distribuído
- **RabbitMQ** para mensageria
- **Keycloak** para autenticação e autorização
- **Stack de observabilidade** completa (Prometheus, Grafana, Loki, Tempo, Jaeger)

### **Arquitetura de Deploy**

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Load Balancer │    │   Observability │    │   Authentication│
│     (Nginx)     │    │     Stack       │    │   (Keycloak)    │
│    Port: 5000   │    │                 │    │   Port: 8080    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Instance  │    │   Prometheus    │    │   PostgreSQL    │
│       #1        │    │   Port: 9090    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Instance  │    │    Grafana      │    │    RabbitMQ     │
│       #2        │    │   Port: 3000    │    │   Port: 5672    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Instance  │    │     Jaeger      │    │     Redis       │
│       #3        │    │   Port: 16686   │    │   Port: 6379    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔧 Pré-requisitos

### **Requisitos de Sistema**

#### **Desenvolvimento**
- **CPU**: 4 cores mínimo (8 cores recomendado)
- **RAM**: 8GB mínimo (16GB recomendado)
- **Disco**: 20GB livres mínimo
- **SO**: Windows 10/11, macOS, ou Linux

#### **Produção**
- **CPU**: 8 cores mínimo (16 cores recomendado)
- **RAM**: 16GB mínimo (32GB recomendado)
- **Disco**: 100GB livres mínimo (SSD recomendado)
- **SO**: Linux (Ubuntu 20.04+ ou CentOS 8+ recomendado)

### **Software Necessário**

#### **Obrigatório**
- **Docker**: 24.0+ 
- **Docker Compose**: 2.20+
- **Git**: 2.30+

#### **Opcional (para desenvolvimento)**
- **.NET SDK**: 8.0+
- **Visual Studio 2022** ou **VS Code**
- **pgAdmin** (para administração do banco)

### **Verificação dos Pré-requisitos**

```bash
# Verificar Docker
docker --version
docker compose version

# Verificar recursos do sistema
docker system info

# Verificar conectividade de rede
ping google.com
```

## ⚙️ Configuração do Ambiente

### **1. Clonar o Repositório**

```bash
git clone https://github.com/seu-usuario/e-Estoque-API.git
cd e-Estoque-API
```

### **2. Configurar Variáveis de Ambiente**

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar variáveis de ambiente
nano .env  # ou seu editor preferido
```

### **3. Arquivo .env - Configurações Essenciais**

```bash
# =============================================================================
# CONFIGURAÇÕES DE BANCO DE DADOS
# =============================================================================
POSTGRES_DB=eestoque_db
POSTGRES_USER=eestoque_user
POSTGRES_PASSWORD=SenhaSegura123!
POSTGRES_HOST=postgres
POSTGRES_PORT=5432

# =============================================================================
# CONFIGURAÇÕES DO PGADMIN
# =============================================================================
PGADMIN_DEFAULT_EMAIL=admin@eestoque.com
PGADMIN_DEFAULT_PASSWORD=AdminPassword123!

# =============================================================================
# CONFIGURAÇÕES DO REDIS
# =============================================================================
REDIS_PASSWORD=RedisPassword123!

# =============================================================================
# CONFIGURAÇÕES DO RABBITMQ
# =============================================================================
RABBITMQ_DEFAULT_USER=eestoque_user
RABBITMQ_DEFAULT_PASS=RabbitPassword123!

# =============================================================================
# CONFIGURAÇÕES DO KEYCLOAK
# =============================================================================
KEYCLOAK_ADMIN=admin
KEYCLOAK_ADMIN_PASSWORD=KeycloakAdmin123!
KC_DB=postgres
KC_DB_URL_HOST=postgres
KC_DB_URL_DATABASE=keycloak_db
KC_DB_USERNAME=keycloak_user
KC_DB_PASSWORD=KeycloakDB123!
KC_DB_SCHEMA=public

# =============================================================================
# CONFIGURAÇÕES DO GRAFANA
# =============================================================================
GF_SECURITY_ADMIN_USER=admin
GF_SECURITY_ADMIN_PASSWORD=GrafanaAdmin123!
GF_SECURITY_SECRET_KEY=grafana_secret_key_super_secure_2024

# =============================================================================
# CONFIGURAÇÕES DE LOG
# =============================================================================
LOG_LEVEL=info

# =============================================================================
# CONFIGURAÇÕES DE AMBIENTE
# =============================================================================
ASPNETCORE_ENVIRONMENT=Production
TZ=America/Sao_Paulo
```

### **4. Configurações de Segurança**

#### **Gerar Senhas Seguras**

```bash
# Gerar senhas aleatórias (Linux/macOS)
openssl rand -base64 32

# Ou usar PowerShell (Windows)
[System.Web.Security.Membership]::GeneratePassword(32, 8)
```

#### **Configurar Certificados SSL (Produção)**

```bash
# Criar diretório para certificados
mkdir -p ./certs

# Gerar certificado auto-assinado (desenvolvimento)
openssl req -x509 -newkey rsa:4096 -keyout ./certs/key.pem -out ./certs/cert.pem -days 365 -nodes

# Para produção, use certificados válidos (Let's Encrypt, etc.)
```

## 🐳 Deploy Local com Docker

### **1. Deploy Completo**

```bash
# Construir e iniciar todos os serviços
docker compose up -d

# Verificar status dos serviços
docker compose ps

# Acompanhar logs
docker compose logs -f
```

### **2. Deploy Seletivo**

```bash
# Apenas infraestrutura (banco, cache, mensageria)
docker compose up -d postgres redis rabbitmq

# Apenas observabilidade
docker compose up -d prometheus grafana loki tempo jaeger

# Apenas API
docker compose up -d e-estoque-api-1 e-estoque-api-2 e-estoque-api-3 nginx
```

### **3. Verificação de Saúde**

```bash
# Verificar health checks
docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"

# Testar conectividade da API
curl -f http://localhost:5000/health

# Verificar logs de uma instância específica
docker compose logs e-estoque-api-1
```

### **4. Acesso aos Serviços**

| Serviço | URL | Credenciais |
|---------|-----|-------------|
| **API Principal** | http://localhost:5000 | Token JWT |
| **Swagger/OpenAPI** | http://localhost:5000/swagger | - |
| **Grafana** | http://localhost:3000 | admin / GrafanaAdmin123! |
| **Prometheus** | http://localhost:9090 | - |
| **Jaeger** | http://localhost:16686 | - |
| **RabbitMQ Management** | http://localhost:15672 | eestoque_user / RabbitPassword123! |
| **pgAdmin** | http://localhost:15432 | admin@eestoque.com / AdminPassword123! |
| **Keycloak** | http://localhost:8080 | admin / KeycloakAdmin123! |

## 🌐 Deploy em Produção

### **1. Preparação do Servidor**

#### **Configuração do Sistema (Ubuntu/Debian)**

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependências
sudo apt install -y curl wget git htop nano ufw fail2ban

# Configurar firewall
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 5000  # API
sudo ufw allow 3000  # Grafana
sudo ufw --force enable

# Configurar fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

#### **Instalação do Docker**

```bash
# Remover versões antigas
sudo apt remove docker docker-engine docker.io containerd runc

# Adicionar repositório oficial
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Configurar usuário
sudo usermod -aG docker $USER
newgrp docker

# Verificar instalação
docker --version
docker compose version
```

### **2. Configuração de Produção**

#### **Arquivo docker-compose.prod.yml**

```yaml
# Sobrescrever configurações para produção
version: '3.8'

services:
  nginx:
    ports:
      - '80:80'
      - '443:443'
    volumes:
      - ./nginx/nginx.prod.conf:/etc/nginx/conf.d/default.conf:ro
      - ./certs:/etc/nginx/certs:ro
    environment:
      - NGINX_HOST=seu-dominio.com

  e-estoque-api-1:
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ASPNETCORE_URLS=https://+:8081;http://+:8080
      - ASPNETCORE_Kestrel__Certificates__Default__Path=/app/certs/cert.pfx
      - ASPNETCORE_Kestrel__Certificates__Default__Password=${CERT_PASSWORD}
    volumes:
      - ./certs:/app/certs:ro

  # Repetir para e-estoque-api-2 e e-estoque-api-3

  postgres:
    volumes:
      - /var/lib/postgresql/data:/var/lib/postgresql/data
    environment:
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD_PROD}

  grafana:
    volumes:
      - /var/lib/grafana:/var/lib/grafana
    environment:
      - GF_SERVER_ROOT_URL=https://monitoring.seu-dominio.com
      - GF_SECURITY_ADMIN_PASSWORD=${GF_ADMIN_PASSWORD_PROD}
```

#### **Deploy em Produção**

```bash
# Clonar repositório
git clone https://github.com/seu-usuario/e-Estoque-API.git
cd e-Estoque-API

# Configurar variáveis de produção
cp .env.example .env.prod
nano .env.prod

# Deploy com configurações de produção
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod up -d

# Verificar status
docker compose ps
```

### **3. Configuração de Proxy Reverso (Nginx)**

#### **nginx.prod.conf**

```nginx
upstream api_backend {
    least_conn;
    server e-estoque-api-1:8080 max_fails=3 fail_timeout=30s;
    server e-estoque-api-2:8080 max_fails=3 fail_timeout=30s;
    server e-estoque-api-3:8080 max_fails=3 fail_timeout=30s;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name seu-dominio.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS Configuration
server {
    listen 443 ssl http2;
    server_name seu-dominio.com;

    # SSL Configuration
    ssl_certificate /etc/nginx/certs/cert.pem;
    ssl_certificate_key /etc/nginx/certs/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # API Proxy
    location /api/ {
        proxy_pass http://api_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # Health Check
    location /health {
        proxy_pass http://api_backend/health;
        access_log off;
    }

    # Static Files (se houver)
    location /static/ {
        alias /var/www/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### **4. Configuração de SSL/TLS**

#### **Usando Let's Encrypt (Certbot)**

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obter certificado
sudo certbot --nginx -d seu-dominio.com -d api.seu-dominio.com

# Configurar renovação automática
sudo crontab -e
# Adicionar linha:
0 12 * * * /usr/bin/certbot renew --quiet
```

## 🔒 Configurações de Segurança

### **1. Configurações de Rede**

```bash
# Configurar iptables
sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 80 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 443 -j ACCEPT
sudo iptables -A INPUT -j DROP

# Salvar regras
sudo iptables-save > /etc/iptables/rules.v4
```

### **2. Configurações do Docker**

```bash
# Configurar daemon do Docker
sudo nano /etc/docker/daemon.json
```

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "live-restore": true,
  "userland-proxy": false,
  "no-new-privileges": true
}
```

### **3. Backup de Segurança**

```bash
# Script de backup
#!/bin/bash
# backup.sh

BACKUP_DIR="/backup/eestoque/$(date +%Y%m%d_%H%M%S)"
mkdir -p $BACKUP_DIR

# Backup do banco de dados
docker compose exec postgres pg_dump -U eestoque_user eestoque_db > $BACKUP_DIR/database.sql

# Backup dos volumes
docker run --rm -v eestoque_postgresql_data:/data -v $BACKUP_DIR:/backup alpine tar czf /backup/postgresql_data.tar.gz -C /data .
docker run --rm -v eestoque_grafana-storage:/data -v $BACKUP_DIR:/backup alpine tar czf /backup/grafana_data.tar.gz -C /data .

# Backup das configurações
cp -r ./nginx $BACKUP_DIR/
cp -r ./grafana $BACKUP_DIR/
cp .env.prod $BACKUP_DIR/

echo "Backup concluído em: $BACKUP_DIR"
```

## 📊 Monitoramento e Observabilidade

### **1. Dashboards do Grafana**

O sistema inclui dashboards pré-configurados para:

- **Application Metrics**: Performance da API, requests/segundo, latência
- **Infrastructure Metrics**: CPU, memória, disco, rede
- **Database Metrics**: Conexões, queries, performance
- **Business Metrics**: Vendas, produtos, usuários

### **2. Alertas Configurados**

```yaml
# grafana/alerts.yml
groups:
  - name: eestoque-api
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Alta taxa de erro na API"
          description: "Taxa de erro acima de 10% nos últimos 5 minutos"

      - alert: HighResponseTime
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Alto tempo de resposta"
          description: "95% das requisições levam mais de 1 segundo"

      - alert: DatabaseConnectionsHigh
        expr: pg_stat_database_numbackends > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Muitas conexões com o banco"
          description: "Número de conexões com o banco está alto"
```

### **3. Logs Centralizados**

Todos os logs são coletados pelo Loki e podem ser consultados no Grafana:

```bash
# Consultar logs da API
{container_name="e-estoque-api-1"} |= "ERROR"

# Consultar logs de autenticação
{container_name="keycloak"} |= "login"

# Consultar logs de performance
{container_name=~"e-estoque-api-.*"} |= "slow query"
```

## 💾 Backup e Recuperação

### **1. Estratégia de Backup**

#### **Backup Automático Diário**

```bash
# Crontab para backup automático
0 2 * * * /opt/eestoque/scripts/backup.sh
0 3 * * 0 /opt/eestoque/scripts/backup-weekly.sh
```

#### **Script de Backup Completo**

```bash
#!/bin/bash
# backup-complete.sh

set -e

BACKUP_BASE="/backup/eestoque"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="$BACKUP_BASE/$DATE"
RETENTION_DAYS=30

echo "Iniciando backup em: $BACKUP_DIR"
mkdir -p $BACKUP_DIR

# 1. Backup do banco de dados
echo "Fazendo backup do banco de dados..."
docker compose exec -T postgres pg_dump -U eestoque_user -h localhost eestoque_db | gzip > $BACKUP_DIR/database.sql.gz

# 2. Backup dos volumes Docker
echo "Fazendo backup dos volumes..."
docker run --rm \
  -v eestoque_postgresql_data:/source:ro \
  -v $BACKUP_DIR:/backup \
  alpine tar czf /backup/postgresql_data.tar.gz -C /source .

docker run --rm \
  -v eestoque_grafana-storage:/source:ro \
  -v $BACKUP_DIR:/backup \
  alpine tar czf /backup/grafana_data.tar.gz -C /source .

# 3. Backup das configurações
echo "Fazendo backup das configurações..."
tar czf $BACKUP_DIR/configs.tar.gz nginx/ grafana/ prometheus/ .env.prod docker-compose*.yml

# 4. Backup dos certificados
if [ -d "certs" ]; then
  tar czf $BACKUP_DIR/certs.tar.gz certs/
fi

# 5. Limpeza de backups antigos
echo "Limpando backups antigos..."
find $BACKUP_BASE -type d -mtime +$RETENTION_DAYS -exec rm -rf {} +

# 6. Verificação do backup
echo "Verificando integridade do backup..."
if [ -f "$BACKUP_DIR/database.sql.gz" ] && [ -f "$BACKUP_DIR/configs.tar.gz" ]; then
  echo "✅ Backup concluído com sucesso: $BACKUP_DIR"
  echo "Tamanho total: $(du -sh $BACKUP_DIR | cut -f1)"
else
  echo "❌ Erro no backup!"
  exit 1
fi
```

### **2. Procedimento de Recuperação**

#### **Recuperação Completa**

```bash
#!/bin/bash
# restore.sh

BACKUP_DIR="$1"

if [ -z "$BACKUP_DIR" ]; then
  echo "Uso: $0 <diretório_do_backup>"
  exit 1
fi

echo "Iniciando recuperação do backup: $BACKUP_DIR"

# 1. Parar serviços
echo "Parando serviços..."
docker compose down

# 2. Restaurar configurações
echo "Restaurando configurações..."
tar xzf $BACKUP_DIR/configs.tar.gz

# 3. Restaurar certificados
if [ -f "$BACKUP_DIR/certs.tar.gz" ]; then
  tar xzf $BACKUP_DIR/certs.tar.gz
fi

# 4. Iniciar apenas o banco de dados
echo "Iniciando banco de dados..."
docker compose up -d postgres
sleep 30

# 5. Restaurar banco de dados
echo "Restaurando banco de dados..."
zcat $BACKUP_DIR/database.sql.gz | docker compose exec -T postgres psql -U eestoque_user -d eestoque_db

# 6. Restaurar volumes
echo "Restaurando volumes..."
docker run --rm \
  -v eestoque_grafana-storage:/target \
  -v $BACKUP_DIR:/backup \
  alpine sh -c "cd /target && tar xzf /backup/grafana_data.tar.gz"

# 7. Iniciar todos os serviços
echo "Iniciando todos os serviços..."
docker compose up -d

echo "✅ Recuperação concluída!"
echo "Aguarde alguns minutos para todos os serviços ficarem prontos."
```

#### **Recuperação Apenas do Banco**

```bash
# Restaurar apenas o banco de dados
BACKUP_FILE="/backup/eestoque/20240115_020000/database.sql.gz"

# Parar API temporariamente
docker compose stop e-estoque-api-1 e-estoque-api-2 e-estoque-api-3

# Restaurar banco
zcat $BACKUP_FILE | docker compose exec -T postgres psql -U eestoque_user -d eestoque_db

# Reiniciar API
docker compose start e-estoque-api-1 e-estoque-api-2 e-estoque-api-3
```

## 🔧 Troubleshooting

### **1. Problemas Comuns**

#### **API não responde**

```bash
# Verificar status dos containers
docker compose ps

# Verificar logs da API
docker compose logs e-estoque-api-1

# Verificar health checks
docker compose exec e-estoque-api-1 curl -f http://localhost:8080/health

# Reiniciar instância específica
docker compose restart e-estoque-api-1
```

#### **Banco de dados inacessível**

```bash
# Verificar status do PostgreSQL
docker compose exec postgres pg_isready -U eestoque_user

# Verificar logs do banco
docker compose logs postgres

# Verificar conexões ativas
docker compose exec postgres psql -U eestoque_user -d eestoque_db -c "SELECT count(*) FROM pg_stat_activity;"

# Reiniciar banco (cuidado!)
docker compose restart postgres
```

#### **Problemas de memória**

```bash
# Verificar uso de recursos
docker stats

# Verificar logs do sistema
dmesg | grep -i "killed process"

# Limpar containers não utilizados
docker system prune -f

# Limpar volumes órfãos
docker volume prune -f
```

#### **Problemas de rede**

```bash
# Verificar rede Docker
docker network ls
docker network inspect ob-network

# Testar conectividade entre containers
docker compose exec e-estoque-api-1 ping postgres
docker compose exec e-estoque-api-1 ping redis

# Verificar portas em uso
netstat -tulpn | grep LISTEN
```

### **2. Comandos de Diagnóstico**

```bash
# Script de diagnóstico completo
#!/bin/bash
# diagnostics.sh

echo "=== DIAGNÓSTICO DO SISTEMA E-ESTOQUE-API ==="
echo "Data: $(date)"
echo

echo "=== STATUS DOS CONTAINERS ==="
docker compose ps
echo

echo "=== USO DE RECURSOS ==="
docker stats --no-stream
echo

echo "=== HEALTH CHECKS ==="
for service in e-estoque-api-1 e-estoque-api-2 e-estoque-api-3 postgres redis rabbitmq; do
  echo "Testando $service..."
  docker compose exec $service echo "OK" 2>/dev/null || echo "FALHA"
done
echo

echo "=== CONECTIVIDADE DA API ==="
curl -s -o /dev/null -w "Status: %{http_code}, Tempo: %{time_total}s\n" http://localhost:5000/health
echo

echo "=== ESPAÇO EM DISCO ==="
df -h
echo

echo "=== LOGS RECENTES (ÚLTIMAS 10 LINHAS) ==="
docker compose logs --tail=10 e-estoque-api-1
```

### **3. Monitoramento Contínuo**

```bash
# Script de monitoramento
#!/bin/bash
# monitor.sh

while true; do
  clear
  echo "=== MONITORAMENTO E-ESTOQUE-API ==="
  echo "$(date)"
  echo
  
  # Status dos serviços
  echo "Status dos Containers:"
  docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
  echo
  
  # Health da API
  echo "Health Check da API:"
  curl -s http://localhost:5000/health | jq . 2>/dev/null || echo "API indisponível"
  echo
  
  # Uso de recursos
  echo "Uso de CPU e Memória:"
  docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
  echo
  
  sleep 30
done
```

## 🔄 Manutenção

### **1. Atualizações**

#### **Atualização da Aplicação**

```bash
# 1. Backup antes da atualização
./scripts/backup.sh

# 2. Baixar nova versão
git pull origin main

# 3. Reconstruir imagens
docker compose build --no-cache

# 4. Atualização rolling (sem downtime)
docker compose up -d --no-deps e-estoque-api-1
sleep 30
docker compose up -d --no-deps e-estoque-api-2
sleep 30
docker compose up -d --no-deps e-estoque-api-3

# 5. Verificar saúde
curl http://localhost:5000/health
```

#### **Atualização de Dependências**

```bash
# Atualizar imagens base
docker compose pull

# Reiniciar serviços com novas imagens
docker compose up -d
```

### **2. Limpeza Periódica**

```bash
# Script de limpeza semanal
#!/bin/bash
# cleanup.sh

echo "Iniciando limpeza do sistema..."

# Limpar containers parados
docker container prune -f

# Limpar imagens não utilizadas
docker image prune -f

# Limpar volumes órfãos
docker volume prune -f

# Limpar redes não utilizadas
docker network prune -f

# Limpar logs antigos
journalctl --vacuum-time=7d

# Limpar cache do sistema
sync && echo 3 > /proc/sys/vm/drop_caches

echo "Limpeza concluída!"
```

### **3. Rotação de Logs**

```bash
# Configurar logrotate
sudo nano /etc/logrotate.d/docker
```

```
/var/lib/docker/containers/*/*.log {
  rotate 7
  daily
  compress
  size=1M
  missingok
  delaycompress
  copytruncate
}
```

### **4. Checklist de Manutenção Mensal**

- [ ] Verificar e aplicar atualizações de segurança
- [ ] Revisar logs de erro e performance
- [ ] Verificar espaço em disco e limpeza
- [ ] Testar procedimentos de backup e restore
- [ ] Revisar métricas de performance no Grafana
- [ ] Verificar certificados SSL (renovação)
- [ ] Atualizar documentação se necessário
- [ ] Revisar configurações de segurança
- [ ] Testar alertas e notificações
- [ ] Verificar integridade dos dados

---

## 📞 Suporte

Para suporte técnico:

- **Documentação**: Consulte os outros arquivos em `/docs`
- **Logs**: Sempre inclua logs relevantes ao reportar problemas
- **Monitoramento**: Use o Grafana para análise de performance
- **Backup**: Sempre faça backup antes de mudanças importantes

**Próximos Passos**:
- Consulte o [Guia de Uso](./usage-guide.md) para utilizar a API
- Veja a [Documentação da API](./api-documentation.md) para detalhes dos endpoints
- Confira o [Guia de Observabilidade](./observability.md) para monitoramento avançado