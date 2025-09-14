// Script de autenticação para testes k6
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas customizadas para autenticação
export const authFailureRate = new Rate('auth_failure_rate');
export const authDuration = new Trend('auth_duration');

// Cache de tokens para evitar múltiplas autenticações
let tokenCache = new Map();
let tokenExpiry = new Map();

/**
 * Classe para gerenciar autenticação
 */
export class AuthManager {
  constructor(config) {
    this.config = config;
    this.baseUrl = config.authUrl || config.baseUrl;
    this.realm = config.auth.realm;
    this.clientId = config.auth.clientId;
    this.clientSecret = config.auth.clientSecret;
    this.grantType = config.auth.grantType || 'password';
    this.scope = config.auth.scope || 'openid profile email';
  }

  /**
   * Autentica um usuário e retorna o token
   */
  authenticate(username, password, forceRefresh = false) {
    const cacheKey = `${username}:${password}`;
    const now = Date.now();
    
    // Verificar se temos um token válido em cache
    if (!forceRefresh && tokenCache.has(cacheKey)) {
      const expiry = tokenExpiry.get(cacheKey);
      if (expiry && now < expiry) {
        return {
          success: true,
          token: tokenCache.get(cacheKey),
          fromCache: true
        };
      }
    }

    const startTime = Date.now();
    
    try {
      // Preparar dados da requisição
      const tokenUrl = `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;
      
      const payload = {
        grant_type: this.grantType,
        client_id: this.clientId,
        client_secret: this.clientSecret,
        username: username,
        password: password,
        scope: this.scope
      };

      const params = {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        timeout: '30s'
      };

      // Fazer requisição de autenticação
      const response = http.post(tokenUrl, payload, params);
      
      const duration = Date.now() - startTime;
      authDuration.add(duration);

      // Verificar resposta
      const authSuccess = check(response, {
        'auth status is 200': (r) => r.status === 200,
        'auth response has access_token': (r) => {
          try {
            const body = JSON.parse(r.body);
            return body.access_token !== undefined;
          } catch (e) {
            return false;
          }
        },
        'auth response time < 5s': (r) => duration < 5000
      });

      authFailureRate.add(!authSuccess);

      if (!authSuccess) {
        console.error(`Falha na autenticação para ${username}: ${response.status} - ${response.body}`);
        return {
          success: false,
          error: `Authentication failed: ${response.status}`,
          response: response
        };
      }

      const tokenData = JSON.parse(response.body);
      const accessToken = tokenData.access_token;
      const expiresIn = tokenData.expires_in || 300; // 5 minutos padrão
      
      // Calcular tempo de expiração (com margem de segurança de 30 segundos)
      const expiryTime = now + ((expiresIn - 30) * 1000);
      
      // Armazenar no cache
      tokenCache.set(cacheKey, accessToken);
      tokenExpiry.set(cacheKey, expiryTime);

      return {
        success: true,
        token: accessToken,
        expiresIn: expiresIn,
        refreshToken: tokenData.refresh_token,
        fromCache: false
      };

    } catch (error) {
      const duration = Date.now() - startTime;
      authDuration.add(duration);
      authFailureRate.add(1);
      
      console.error(`Erro durante autenticação para ${username}:`, error);
      return {
        success: false,
        error: error.message || 'Authentication error'
      };
    }
  }

  /**
   * Refresh token usando refresh_token
   */
  refreshToken(refreshToken) {
    const startTime = Date.now();
    
    try {
      const tokenUrl = `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;
      
      const payload = {
        grant_type: 'refresh_token',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken
      };

      const params = {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        timeout: '30s'
      };

      const response = http.post(tokenUrl, payload, params);
      
      const duration = Date.now() - startTime;
      authDuration.add(duration);

      const refreshSuccess = check(response, {
        'refresh status is 200': (r) => r.status === 200,
        'refresh response has access_token': (r) => {
          try {
            const body = JSON.parse(r.body);
            return body.access_token !== undefined;
          } catch (e) {
            return false;
          }
        }
      });

      if (!refreshSuccess) {
        return {
          success: false,
          error: `Token refresh failed: ${response.status}`
        };
      }

      const tokenData = JSON.parse(response.body);
      return {
        success: true,
        token: tokenData.access_token,
        expiresIn: tokenData.expires_in,
        refreshToken: tokenData.refresh_token
      };

    } catch (error) {
      authDuration.add(Date.now() - startTime);
      return {
        success: false,
        error: error.message || 'Token refresh error'
      };
    }
  }

  /**
   * Logout do usuário
   */
  logout(refreshToken) {
    try {
      const logoutUrl = `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/logout`;
      
      const payload = {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken
      };

      const params = {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: '15s'
      };

      const response = http.post(logoutUrl, payload, params);
      
      return {
        success: response.status === 204 || response.status === 200,
        status: response.status
      };

    } catch (error) {
      return {
        success: false,
        error: error.message || 'Logout error'
      };
    }
  }

  /**
   * Limpar cache de tokens
   */
  clearCache() {
    tokenCache.clear();
    tokenExpiry.clear();
  }

  /**
   * Obter headers de autorização
   */
  getAuthHeaders(token) {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  /**
   * Verificar se token está válido
   */
  isTokenValid(username, password) {
    const cacheKey = `${username}:${password}`;
    const now = Date.now();
    
    if (!tokenCache.has(cacheKey)) {
      return false;
    }
    
    const expiry = tokenExpiry.get(cacheKey);
    return expiry && now < expiry;
  }
}

/**
 * Função helper para autenticação rápida
 */
export function quickAuth(config, username, password) {
  const authManager = new AuthManager(config);
  return authManager.authenticate(username, password);
}

/**
 * Função helper para obter token válido
 */
export function getValidToken(config, username, password) {
  const authResult = quickAuth(config, username, password);
  
  if (!authResult.success) {
    throw new Error(`Falha na autenticação: ${authResult.error}`);
  }
  
  return authResult.token;
}

/**
 * Função helper para fazer requisição autenticada
 */
export function authenticatedRequest(method, url, config, username, password, payload = null) {
  const token = getValidToken(config, username, password);
  
  const params = {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    timeout: config.timeouts?.http || '30s'
  };

  switch (method.toUpperCase()) {
    case 'GET':
      return http.get(url, params);
    case 'POST':
      return http.post(url, payload ? JSON.stringify(payload) : null, params);
    case 'PUT':
      return http.put(url, payload ? JSON.stringify(payload) : null, params);
    case 'DELETE':
      return http.del(url, null, params);
    case 'PATCH':
      return http.patch(url, payload ? JSON.stringify(payload) : null, params);
    default:
      throw new Error(`Método HTTP não suportado: ${method}`);
  }
}

/**
 * Função para setup de autenticação no início do teste
 */
export function setupAuth(config) {
  console.log('🔐 Configurando autenticação...');
  
  // Testar conectividade com servidor de autenticação
  const healthUrl = `${config.authUrl}/realms/${config.auth.realm}`;
  
  try {
    const response = http.get(healthUrl, { timeout: '10s' });
    
    const healthCheck = check(response, {
      'auth server is reachable': (r) => r.status === 200,
      'auth server response time < 3s': (r) => r.timings.duration < 3000
    });
    
    if (!healthCheck) {
      console.error('❌ Servidor de autenticação não está acessível');
      return false;
    }
    
    console.log('✅ Servidor de autenticação está acessível');
    return true;
    
  } catch (error) {
    console.error('❌ Erro ao verificar servidor de autenticação:', error);
    return false;
  }
}

/**
 * Função para teardown de autenticação no final do teste
 */
export function teardownAuth() {
  console.log('🔐 Limpando cache de autenticação...');
  tokenCache.clear();
  tokenExpiry.clear();
  console.log('✅ Cache de autenticação limpo');
}

export default AuthManager;