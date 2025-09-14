-- Script de inicialização para criar o banco de dados do Keycloak
-- Este script é executado automaticamente quando o container PostgreSQL é iniciado pela primeira vez

-- Criar o banco de dados keycloak
CREATE DATABASE keycloak;

-- Garantir que o usuário postgres tenha acesso ao banco keycloak
GRANT ALL PRIVILEGES ON DATABASE keycloak TO postgres;