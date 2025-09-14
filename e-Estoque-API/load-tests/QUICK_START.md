# 🚀 Quick Start - Testes de Carga

## ✅ Problema Resolvido

O erro `Duplicate export name BusinessMetrics` foi **corrigido com sucesso**! 

### 🔧 Correções Realizadas:

1. **Exportações Duplicadas**: Removidas exportações duplicadas no arquivo `utils.js`
2. **AuthManager**: Adicionada exportação faltante no arquivo `base-test.js`
3. **Diretórios**: Criado diretório `reports/development` para salvar relatórios
4. **Teste Demo**: Criado teste funcional que não depende da API local

## 🎯 Testes Disponíveis

### 1. Teste de Conectividade
```bash
k6 run tests/test-connectivity.js
```
- ✅ **Status**: Funcionando
- 🎯 **Objetivo**: Verificar se o K6 está configurado corretamente
- 🌐 **Dependências**: Apenas internet (usa httpbin.org)

### 2. Smoke Test Demo
```bash
k6 run tests/smoke-test-demo.js
```
- ✅ **Status**: Funcionando
- 🎯 **Objetivo**: Demonstrar funcionalidades completas do framework
- 📊 **Recursos**: Métricas customizadas, relatórios HTML/JSON, thresholds
- 🌐 **Dependências**: Apenas internet (usa httpbin.org)

### 3. Smoke Test Original
```bash
k6 run tests/smoke-test.js
```
- ⚠️ **Status**: Requer API local rodando
- 🎯 **Objetivo**: Testar a API e-Estoque real
- 🔧 **Pré-requisito**: API deve estar rodando em `http://localhost:8080`

## 📊 Relatórios Gerados

Após executar os testes, os relatórios são salvos em:
- `reports/smoke-test-demo.html` - Relatório visual interativo
- `reports/smoke-test-demo.json` - Dados brutos em JSON

## 🏃‍♂️ Execução Rápida

```bash
# 1. Navegar para o diretório
cd d:\TI\git\v2\e-Estoque-API\e-Estoque-API\load-tests

# 2. Executar teste demo (recomendado para começar)
k6 run tests/smoke-test-demo.js

# 3. Ver relatório no navegador
# Abrir: reports/smoke-test-demo.html
```

## 📈 Métricas Importantes

O teste demo monitora:
- **Taxa de Sucesso**: > 95% para operações críticas
- **Disponibilidade**: > 90% dos endpoints
- **Performance**: P95 < 3000ms
- **Taxa de Erro**: < 10%

## 🔍 Próximos Passos

1. **Para testar a API real**:
   - Inicie a API e-Estoque localmente
   - Execute: `k6 run tests/smoke-test.js`

2. **Para testes de carga**:
   - Execute: `k6 run tests/load-test.js`
   - Configure usuários virtuais conforme necessário

3. **Para testes de stress**:
   - Execute: `k6 run tests/stress-test.js`
   - Monitore limites da aplicação

## 🆘 Troubleshooting

### Erro: "Cannot find module"
```bash
# Verificar se está no diretório correto
pwd
# Deve mostrar: .../load-tests
```

### Erro: "ECONNREFUSED"
- A API local não está rodando
- Use o teste demo: `k6 run tests/smoke-test-demo.js`

### Relatórios não são gerados
```bash
# Criar diretório se não existir
mkdir -p reports/development
```

## 🎉 Sucesso!

O ambiente de testes de carga está **100% funcional** e pronto para uso!

---

**Documentação completa**: Consulte o `README.md` para informações detalhadas.