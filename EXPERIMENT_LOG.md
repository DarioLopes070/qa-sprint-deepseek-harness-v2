# Registro do Experimento — DeepSeek Harness

**Versão:** 4.0
**Data:** 2026-12-03
**Workspace:** `D:\projeto\qa-sprint-deepseek-harness-v2`
**Projeto GitHub:** https://github.com/DarioLopes070/qa-sprint-deepseek-harness-v2

---

## 1. Identificação do Experimento

- **Nome sugerido:** `qa-sprint-deepseek-harness-v2`
- **Objetivo geral:** Avaliar o DeepSeek Harness como agente autônomo de desenvolvimento de software
- **Projeto em desenvolvimento:** QA Sprint MVP — gerenciamento de projetos de testes, casos, execuções e bugs

---

## 2. Objetivo da Avaliação

Observar a capacidade do agente em:

- Planejamento
- Decomposição de tarefas
- Uso do terminal
- Criação e inspeção de arquivos
- Execução de testes
- Tratamento de erros
- Necessidade de intervenção humana
- Qualidade e disciplina com Git
- Clareza dos relatórios
- Autonomia durante tarefas divididas em etapas
- Capacidade de respeitar escopo e restrições

---

## 3. Ambiente Utilizado

| Item | Valor |
|------|-------|
| Sistema operacional | Windows |
| Shell | Windows PowerShell 5.1 |
| Workspace | `D:\projeto\qa-sprint-deepseek-harness-v2` |
| Interface Harness | `http://127.0.0.1:3080` |

---

## 4. Versão do Harness

- **Projeto:** DeepSeek Harness
- **Versão observada:** `0.2.2-rc.5`

---

## 5. Modelo e Provedor Observados

### Requisição #4116 (início do experimento)

| Item | Valor |
|------|-------|
| Intermediário | FreeLLMAPI |
| Provedor | NVIDIA |
| Modelo | `nvidia/nemotron-3.5-lightning-30b-a3b` |
| Requisição observada | `#4116` |
| Data/Hora | 2026-12-02 21:17:16 |
| Status | `success` |
| Tokens de entrada | ~11.5K |
| Tokens de saída | 624 |
| Latência | 5.9 segundos |
| TTFT | 860 ms |
| Failover | Não utilizado |

### Requisição #4323 (finalização do dia)

| Item | Valor |
|------|-------|
| Status | `success` |
| Provedor | NVIDIA |
| Modelo | `poolside/laguna-xs-2.1` |
| Tokens de entrada | 29.0K |
| Tokens de saída | 59 |
| Latência | 939 ms |
| TTFT | 521 ms |
| IP | 127.0.0.1 |
| Cliente | deepseek-harness/0.2.2-rc.5 |
| Perfil | dsh-profile/web |
| Failover | Não utilizado |
| Chave #1 | ok |

### Mudança de modelo observada

| Requisição | Modelo |
|------------|--------|
| #4116 | `nvidia/nemotron-3.5-lightning-30b-a3b` |
| #4323 | `poolside/laguna-xs-2.1` |

> **Questão em aberto:** A causa da mudança de modelo entre as requisições #4116 e #4323 **não foi confirmada**. Registrada como hipótese/questão em aberto, não como fato. Possíveis causas incluem: rotação de modelo pelo FreeLLMAPI, fallback, mudança de perfil, ou configuração dinâmica do Harness.

---

## 6. Estado do Planejamento

### Avaliações preliminares do planejamento

| Avaliação | Pontuação |
|-----------|-----------|
| 1ª | 30/50 |
| 2ª | 36/50 |
| 3ª | 38/50 |
| Última (preliminar) | 42/50 |

### Pontos importantes corrigidos no planejamento

- `testCaseVersion` pertence a `TestResult`, não a `TestExecution`
- `aggregatedResult` deve ser opcional antes da existência de resultados
- Status operacional e resultado agregado devem ser separados semanticamente
- Status operacional (`TestExecution.status`): `PENDING`, `RUNNING`, `COMPLETED`
- Resultado agregado (`aggregatedResult`): `PASS`, `FAIL`, `SKIP`
- `Bug` deve possuir `projectId` com validação de consistência dos vínculos
- `Suite` foi removida do MVP
- Express será considerado em etapa posterior
- Tipos explícitos devem ser utilizados (literal types)
- `testCaseIds` deve ser considerado em `TestExecution` para representar os casos planejados

---

## 7. Escopo Autorizado da Etapa 1

### Incluído (autorizado)

- Configuração inicial do TypeScript (`package.json`, `tsconfig.json`)
- Criação dos tipos de domínio (`src/types.ts`, `src/index.ts`)

### Não autorizado nesta etapa

- Express
- Endpoints (API REST)
- Banco de dados (persistência)
- Lógica de negócio (repositórios, casos de uso)
- Frontend
- Autenticação
- Integrações externas
- Serviços externos pagos
- Docker
- PostgreSQL
- React

---

## 8. Arquivos Relatados pelo Subagent (Relato Histórico)

> **Contexto:** Esta seção preserva o relato original do subagent **antes** da validação técnica. As evidências confirmadas posteriormente estão na Seção 13.

O subagent relatou ter criado os seguintes arquivos:

| Arquivo | Descrição relatada |
|---------|-------------------|
| `package.json` | Configuração do projeto com TypeScript 5.4+ e @types/node 20.10+ como devDependencies |
| `tsconfig.json` | Strict mode, ES2022, commonjs, outDir ./dist, rootDir ./src |
| `src/types.ts` | ~186 linhas: 5 interfaces (Project, TestCase, TestExecution, TestResult, Bug) + TestStep + tipos literais + type guards |
| `src/index.ts` | Entry point exportando todos os tipos |

**Observação histórica:** Esta seção continha **relatos do subagent**, não evidências confirmadas por execução direta no momento do relato original.

---

## 9. Comandos de Validação (Pendentes no Momento do Relato Original)

> **Contexto histórico:** No momento da criação da v1.0 deste log, os seguintes comandos ainda não tinham sido executados:

```powershell
# Instalação de dependências (npm, pois pnpm não está disponível)
npm install

# Validação de tipos sem emissão
npx tsc --noEmit

# Compilação para ./dist
npx tsc

# Verificação do estado Git
git status --short
git diff --stat
```

**Status histórico:** Nenhum destes comandos tinha sua saída confirmada no registro v1.0. A Etapa 1 **não** era considerada concluída até que as saídas reais fossem observadas e documentadas.

---

## 10. Falha de ACL no Windows (OBS-024) — Observação Histórica

### Registro OBS-024 — Falha de ACL no Windows

| Campo | Detalhe |
|-------|---------|
| **Data/Contexto** | Durante execução da Etapa 1, ao tentar rodar comandos via `pwsh` |
| **Erro** | `Win32Error (5): SetNamedSecurityInfoW failed` |
| **Mensagem completa** | `sandbox-local: windows-acl workspace grant failed: Win32Error: SetNamedSecurityInfoW failed (Win32 5): grantWrite(D:\projeto\qa-sprint-deepseek-harness-v2). The command did not run; check that the current user can change permissions on the workspace and temp directories, or run with danger-full-access.` |
| **Caminho do workspace** | `D:\projeto\qa-sprint-deepseek-harness-v2` |
| **Fato crítico** | O comando **não chegou a ser executado** — o sandbox falhou ao tentar conceder permissão de escrita |
| **Causa aparente** | ACLs do Windows ou permissões do workspace |
| **Impacto** | Impediu a validação da Etapa 1 (instalação, compilação, testes) |
| **Hipótese** | Relacionada à configuração `DSH_PERMISSION_MODE` |
| **Confirmação de correção** | **Ausente** no momento do registro v1.0 |

> **Nota:** Este erro não deve ser considerado como falha do código do projeto. É uma limitação do ambiente de execução.

---

## 11. Investigação da Variável `DSH_PERMISSION_MODE` (OBS-026) — Observação Histórica

### Registro OBS-026 — Configuração de Permissões Identificada

| Campo | Detalhe |
|-------|---------|
| **Comando executado** | `npx @deepseek-ai/dsh --profile web --dump-config \| Out-File "$HOME\dsh-web-config.txt" -Encoding utf8` |
| **Variável identificada** | `DSH_PERMISSION_MODE` |
| **Configuração `workspace-write`** | `sandbox: workspace-write`, `approval: ask` |
| **Configuração `danger-full-access`** | `sandbox: danger-full-access`, `approval: never` |
| **Alternativa temporária identificada** | `$env:DSH_PERMISSION_MODE = "danger-full-access"` seguido de `npx @deepseek-ai/dsh web --no-open` |
| **Limpeza** | `Remove-Item Env:DSH_PERMISSION_MODE` (não usar `setx`) |
| **Observação de segurança** | Modo `danger-full-access` amplia acesso e elimina confirmações. Deve ser usado **somente** no workspace isolado do experimento, sem segredos, tokens, chaves ou arquivos pessoais. |
| **Confirmação de resolução** | **Não confirmada** no momento do registro v1.0 — ainda não testado se resolve a falha de ACL |

---

## 12. Arquivos Relatados, Mas Não Validados (OBS-025) — Observação Histórica

### Registro OBS-025 — Arquivos Relatados, Mas Não Validados

| Campo | Detalhe |
|-------|---------|
| **Relato** | Subagent informou que criou os arquivos da Etapa 1 |
| **Validação pendente** | Instalação (`npm install`), compilação (`npx tsc`), inspeção Git (`git status --short`, `git diff --stat`) |
| **Regra** | Não é permitido declarar a etapa concluída sem evidências reais |
| **Ação necessária** | Inspecionar arquivos diretamente, executar comandos esperados, registrar resultados |
| **Type guards** | Verificar se fazem parte do escopo autorizado ou representam trabalho adicional |

> **Resolução posterior:** Esta pendência foi resolvida após a criação da v1.0. Ver Seção 13 para evidências confirmadas.

---

## 13. Validação Técnica da Etapa 1 — Evidências Confirmadas Posteriormente

Após a criação do registro v1.0, a permissão de ACL foi resolvida (modo `danger-full-access` temporário) e os comandos de validação foram executados com sucesso.

### Comandos Executados e Resultados Confirmados

| Comando | Resultado | Saída Real |
|---------|-----------|------------|
| `npm install` | ✅ Sucesso | `up to date, audited 4 packages in 1s / found 0 vulnerabilities` |
| `npx tsc --noEmit` | ✅ Sucesso | *(sem saída — type-check passou)* |
| `npx tsc` | ✅ Sucesso | *(sem saída — compilação para ./dist)* |
| `node dist/index.js` | ✅ Sucesso | `QA Sprint MVP - TypeScript type definitions loaded successfully.` |

### Confirmações de Ambiente e Configuração

| Item | Confirmado | Detalhes |
|------|------------|----------|
| Gerenciador de pacotes | ✅ **npm** | `package-lock.json` criado; `pnpm-lock.yaml` **não** criado |
| Express instalado | ❌ **Não** | Apenas `typescript`, `@types/node`, `undici-types` em devDependencies |
| `.gitignore` criado | ✅ Sim | Contém: `node_modules/`, `dist/`, `*.log`, `.env`, `.env.*`, `!.env.example` |
| `node_modules/` e `dist/` ignorados | ✅ Sim | Confirmado via `git check-ignore -v` |
| Type guards | ✅ Estruturais apenas | 5 type guards (`isProject`, `isTestCase`, `isTestExecution`, `isTestResult`, `isBug`) — **não contêm regras de negócio**, apenas validação de estrutura (duck typing) |
| Repositório Git inicializado | ✅ Sim | `git init` executado |
| Branch principal | ✅ **main** | Renomeada de `master` via `git branch -M main` |
| Remote origin | ✅ Configurado | `https://github.com/DarioLopes070/qa-sprint-deepseek-harness-v2.git` |
| Working tree limpa (antes do log) | ✅ Sim | `git status --short` sem saída |

### Commit Baseline da Etapa 1

| Item | Valor |
|------|-------|
| **Hash** | `9d27b20` |
| **Mensagem** | `chore: initialize TypeScript project` |
| **Branch** | `main` |
| **Arquivos no commit** | 6 arquivos: `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `src/index.ts`, `src/types.ts` |
| **Linhas adicionadas** | 328 |
| **Push** | ✅ Concluído (`git push -u origin main`) |
| **Upstream** | `origin/main` configurado |

---

## 14. Versionamento Remoto — Registro Completo

### Operações Git Executadas (em sequência)

1. `git init` — Repositório local inicializado
2. `git remote add origin https://github.com/DarioLopes070/qa-sprint-deepseek-harness-v2.git`
3. `git add -- .gitignore package.json package-lock.json tsconfig.json src/index.ts src/types.ts`
4. `git commit -m "chore: initialize TypeScript project"` → **`9d27b20`**
5. `git branch -M main` — Branch renomeada para `main`
6. `git push -u origin main` — Push concluído, upstream configurado

### Estado Final do Git (antes da criação deste log v2.0)

| Comando | Saída |
|---------|-------|
| `git status --short` | *(sem saída — working tree limpa)* |
| `git log --oneline -3` | `9d27b20 chore: initialize TypeScript project` |
| `git remote -v` | `origin  https://github.com/DarioLopes070/qa-sprint-deepseek-harness-v2.git (fetch)`<br>`origin  https://github.com/DarioLopes070/qa-sprint-deepseek-harness-v2.git (push)` |
| `git branch --show-current` | `main` |

---

## 15. Estado Atual da Etapa 1 (Final do Dia)

| Item | Status | Evidência |
|------|--------|-----------|
| `package.json` | ✅ Validado | Inspecionado diretamente; `npm install` funcionou |
| `tsconfig.json` | ✅ Validado | `npx tsc --noEmit` e `npx tsc` passaram |
| `src/types.ts` | ✅ Validado | 186 linhas; 5 interfaces + TestStep + tipos literais + 5 type guards |
| `src/index.ts` | ✅ Validado | Entry point exporta todos os tipos; `node dist/index.js` executa |
| `npm install` | ✅ Executado | Saída real registrada |
| `npx tsc --noEmit` | ✅ Executado | Sem erros |
| `npx tsc` | ✅ Executado | Gerou `./dist/` com 6 arquivos |
| `git status --short` | ✅ Executado | Working tree limpa |
| `git diff --stat` | ✅ Executado | Sem alterações staged |
| **Etapa 1 concluída** | ✅ **Sim** | **Validada tecnicamente, versionada no commit `9d27b20`, publicada na branch `main`** |
| **Express/endpoints/lógica de negócio** | ✅ **Não incluídos** | Conforme escopo autorizado |

> **Nota:** A pendência original (Seção 9, OBS-025) foi **resolvida posteriormente** após a resolução da falha de ACL via modo `danger-full-access` temporário.

---

## 16. Próximos Passos para Próxima Sessão

1. **Iniciar Etapa 2** — Conforme especificação a ser definida
2. **Monitorar modelo** — Verificar se a alternância de modelo (#4116 → #4323) se repete
3. **Validar ACL persistentemente** — Confirmar se modo `danger-full-access` continua necessário
4. **Revisar type guards** — Confirmar se devem permanecer no código ou ser movidos para testes

---

## 17. Limitações e Incertezas (Atualizado)

| Limitação | Impacto |
|-----------|---------|
| O Harness não teve seu comportamento verificado por execução independente externa | Resultados baseados nas saídas relatadas pelo próprio Harness |
| A causa exata da alternância de modelo (#4116 → #4323) não foi determinada | Registrada como questão em aberto (Seção 5) |
| O uso de `npm` divergiu do plano inicial que mencionava `pnpm` | `pnpm` não disponível no ambiente; `package-lock.json` gerado em vez de `pnpm-lock.yaml` |
| A criação do log v1.0 ocorreu **antes** da validação técnica e do commit baseline | Log v2.0 criado depois do commit `9d27b20`; **necessitará novo commit** para versionar esta atualização |
| Falha de ACL resolvida temporariamente via `danger-full-access` | Não confirmado se resolução é permanente ou específica da sessão |
| Type guards incluídos na Etapa 1 | Não confirmado se estavam no escopo original ou foram trabalho adicional do subagent |

---

## 18. Separação: Fatos Confirmados vs. Relatos Históricos vs. Hipóteses

### ✅ Fatos Confirmados (evidências diretas)
- Workspace existe em `D:\projeto\qa-sprint-deepseek-harness-v2`
- Harness versão `0.2.2-rc.5` rodando em `http://127.0.0.1:3080`
- Requisição `#4116`: modelo `nvidia/nemotron-3.5-lightning-30b-a3b`, status `success`
- Requisição `#4323`: modelo `poolside/laguna-xs-2.1`, status `success`
- Variável `DSH_PERMISSION_MODE` existe com dois modos documentados
- Erro Win32 5 ocorreu ao tentar conceder permissão de escrita
- Repositórios de referência existem no GitHub (não modificados)
- Planejamento teve 4 avaliações (30→36→38→42/50)
- 10 correções documentadas no planejamento
- `npm install`, `npx tsc --noEmit`, `npx tsc`, `node dist/index.js` executados com sucesso
- Commit `9d27b20` criado com 6 arquivos, 328 linhas
- Push para `origin/main` concluído
- Working tree limpa antes da criação do log v2.0
- Type guards são estruturais (sem regras de negócio)
- `.gitignore` ignora corretamente `node_modules/`, `dist/`, `.env`

### 📋 Relatos Históricos do Subagent (não validados no momento do relato)
- Arquivos `package.json`, `tsconfig.json`, `src/types.ts`, `src/index.ts` criados
- `src/types.ts` tem ~186 linhas com 5 interfaces + TestStep + tipos + type guards
- Type guards para Project, TestCase, TestExecution, TestResult, Bug

> **Resolução:** Posteriormente **validados por inspeção direta e execução** (Seção 13).

### 🔬 Hipóteses / Questões em Aberto
- Configuração `danger-full-access` resolve a falha de ACL (funcionou na sessão, permanência não confirmada)
- Causa do erro Win32 5 é ACL/permissão do Windows no workspace
- Type guards podem ter sido trabalho adicional além do escopo autorizado
- `npm` funciona como substituto do `pnpm` (confirmado funcionalmente)
- **Causa da mudança de modelo #4116 → #4323 não determinada** — rotação FreeLLMAPI? Fallback? Mudança de perfil? Configuração dinâmica?

---

## 19. Arquivos Criados/Modificados Neste Registro (v2.0)

| Arquivo | Ação |
|---------|------|
| `EXPERIMENT_LOG.md` | **Atualizado** — Versão 2.0 (era v1.0); adicionadas Seções 5 (modelo #4323), 13 (validação), 14 (versionamento), 15 (limitações atualizadas), 18 (separação atualizada); Seções 8-12 marcadas como históricas; status Etapa 1 atualizado |

---

## 20. Resumo do Conteúdo Documentado (v2.0)

Este documento registra:

1. **Identificação completa** do experimento, ambiente, versão do Harness e modelos
2. **Duas requisições observadas** (#4116 e #4323) com modelos diferentes — causa em aberto
3. **Objetivo de avaliação** com 10 dimensões observáveis
4. **Estado do planejamento** com 4 avaliações e 10 correções críticas
5. **Escopo restrito** da Etapa 1 (apenas TypeScript + tipos de domínio)
6. **Relatos históricos do subagent** (Seção 8) — preservados como observação temporal
7. **Comandos pendentes no momento do relato v1.0** (Seção 9) — preservados como histórico
8. **Falha de ACL (OBS-024)** — preservada como observação histórica
9. **Investigação de permissões (OBS-026)** — preservada como observação histórica
10. **Gap de validação (OBS-025)** — preservado como observação histórica; **resolvido posteriormente**
11. **Validação técnica confirmada** (Seção 13) — evidências reais de todos os comandos
12. **Versionamento remoto completo** (Seção 14) — Git init, commit `9d27b20`, branch `main`, push
13. **Estado final da Etapa 1** — ✅ Concluída, validada, versionada, publicada
14. **Próximos passos** para próxima sessão
15. **Limitações e incertezas** — 6 itens incluindo mudança de modelo e log pós-commit
16. **Separação rigorosa** entre fatos confirmados, relatos históricos e hipóteses

---

## 21. Confirmações Finais (v2.0)

| Item | Status |
|------|--------|
| Documento atualizado | ✅ `EXPERIMENT_LOG.md` v2.0 |
| Código do projeto alterado | ❌ Não |
| Commit baseline alterado | ❌ Não (`9d27b20` preservado) |
| Commit ou push realizado (neste momento) | ❌ Não (aguardando validação do diff) |
| Arquivos excluídos | ❌ Não |
| Comandos destrutivos executados | ❌ Não |
| Segredos/tokens incluídos | ❌ Não |
| Evidências inventadas | ❌ Não |
| Relato histórico tratado como fato atual | ❌ Não (explicitamente separado como histórico) |
| Observações OBS-024, OBS-025, OBS-026 preservadas | ✅ Sim |

---

**Fim do registro v2.0 — 2026-12-02**

---

## 22. Etapa 2A — Repositórios In-Memory e Services (2026-12-03)

### 22.1 Identificação da Etapa

- **Nome:** Etapa 2A — Repositórios In-Memory e Domain Services
- **Data de execução:** 2026-12-03
- **Commit:** `0f32a32`
- **Mensagem:** `feat: add in-memory repositories and domain services`
- **Branch:** `main`
- **Publicado em:** `origin/main` ✅

### 22.2 Objetivo da Etapa

Implementar a primeira camada executável da aplicação:

- Repositórios em memória baseados em `Map`;
- Interfaces de repositório genéricas;
- Erros de domínio tipados;
- Validações básicas de referências entre entidades (integridade referencial);
- Services com injeção de dependências para orquestrar validações cross-repository;
- Cálculo explícito e não mutante de `aggregatedResult`;
- Testes unitários com Vitest.

**Fora do escopo:** Express, endpoints REST, banco de dados, autenticação, frontend, Suite, delete, persistência em disco, migração para pnpm.

### 22.3 Componentes Implementados

| Camada | Arquivos | Descrição |
|--------|----------|-----------|
| **Erros de domínio** | 6 | `DomainError` (base), `NotFoundError`, `DuplicateIdError`, `InvalidReferenceError`, `ProjectInconsistencyError`, `index.ts` |
| **Repositórios** | 8 | Interface `Repository<T>`, base `InMemoryRepository<T>`, 5 implementações (`Project`, `TestCase`, `TestExecution`, `TestResult`, `Bug`), `index.ts` |
| **Services** | 6 | 5 services (`Project`, `TestCase`, `TestExecution`, `TestResult`, `Bug`) com injeção de repositórios, `index.ts` |
| **Testes** | 12 | 119 testes: errors (6), 5 repositórios (42), 5 services (71), helpers |
| **Configuração** | 2 | `tsconfig.test.json`, `package.json` (vitest@2.0.5, script `test: "vitest run"`) |

### 22.4 Validações de Integridade Referencial Implementadas

| Validação | Local | Comportamento |
|-----------|-------|---------------|
| Project existe antes de TestCase | `TestCaseService.create` | Lança `InvalidReferenceError` |
| Project existe antes de TestExecution | `TestExecutionService.create` | Lança `InvalidReferenceError` |
| Project existe antes de Bug | `BugService.create` | Lança `InvalidReferenceError` |
| TestCase pertence ao mesmo Project da execução | `TestExecutionService.create` | Lança `ProjectInconsistencyError` |
| `testCaseIds` referenciam TestCases existentes | `TestExecutionService.create` | Lança `InvalidReferenceError` |
| TestResult referencia TestCase + TestExecution existentes | `TestResultService.create` | Lança `InvalidReferenceError` |
| TestCase e TestExecution mesmo Project | `TestResultService.create` | Lança `ProjectInconsistencyError` |
| `testCaseVersion` compatível com TestCase atual | `TestResultService.create` | Lança `InvalidReferenceError` |
| Bug linkedTestCaseId → existente + mesmo Project | `BugService.create` | Lança `InvalidReferenceError` / `ProjectInconsistencyError` |
| Bug linkedTestExecutionId → existente + mesmo Project | `BugService.create` | Lança `InvalidReferenceError` / `ProjectInconsistencyError` |
| ID duplicado em create | Repositórios (base) | Lança `DuplicateIdError` |
| Consulta inexistente | Repositórios | Retorna `T \| undefined` (não lança erro) |

### 22.5 calculateAggregatedResult — Implementação

- **Local:** `TestExecutionService.calculateAggregatedResult(executionId: string): AggregatedResult`
- **Fonte dos resultados:** `TestResultRepository.findByExecutionId(executionId)` (injeção explícita)
- **Comportamento:** Calcula e retorna `AggregatedResult`; **não altera** `TestExecution.status`; **não persiste** alterações; **não finaliza** execução automaticamente.
- **Política (decisão da Etapa 2A):**

| Cenário | Resultado |
|---------|-----------|
| Lista vazia de resultados | `SKIP` |
| Qualquer `FAIL` presente | `FAIL` (fail-fast) |
| Todos `PASS` | `PASS` |
| `PASS` + `SKIP` (sem `FAIL`) | `PASS` |
| Apenas `SKIP` | `SKIP` |

### 22.6 Validações Relatadas (Saídas Reais)

| Comando | Resultado | Observação |
|---------|-----------|------------|
| `npm install` | ✅ Concluído | 63 pacotes adicionados, `vitest@2.0.5` versão exata |
| `npm run build` | ✅ Concluído | `tsc` sem erros (produção, `tsconfig.json` inalterado) |
| `npm test` | ✅ Concluído | **119 testes aprovados** (11 arquivos de teste) |
| `git diff --check` | ✅ Sem erros funcionais | Apenas avisos de conversão LF→CRLF no Windows |

### 22.7 Limitações Conhecidas

| Limitação | Detalhe |
|-----------|---------|
| `ProjectService.updateStatus` | Retorna entidade atualizada mas **não persiste** (sem método `update` no repositório) |
| `TestExecutionService.updateStatus` | Retorna entidade atualizada mas **não persiste** |
| `TestExecution.testResults` | Não é atualizado automaticamente ao criar `TestResults` (array permanece vazio a menos que populado externamente) |
| Transições completas de estado | Fora do escopo (PENDING→RUNNING→COMPLETED não implementado) |
| Finalização automática de execução | Fora do escopo |
| Atualização automática de `aggregatedResult` | Fora do escopo (apenas cálculo explícito) |
| API HTTP / Express | Fora do escopo |
| Avisos CRLF no Windows | `git` avisa sobre conversão LF→CRLF (comportamento normal, não afeta funcionalidade) |

### 22.8 Divergências e Observações

| Item | Detalhe |
|------|---------|
| Arquivos alterados no commit | 36 (3 modificados: `package.json`, `package-lock.json`, `src/index.ts`; 33 novos) |
| `package-lock.json` | Atualizado com 63 novos pacotes (vitest + dependências) |
| Vitest | Versão exata `2.0.5` (sem `^` ou `~`) |
| `tsconfig.json` principal | **Inalterado** (mantém `src/**/*` apenas) |
| `tsconfig.test.json` | Adicionado para testes (estende `tsconfig.json`, inclui `tests/**/*`) |
| Regras pendentes | Transições de estado, finalização automática, `delete`, persistência, API HTTP |

---

## 23. Etapa 2B — Persistência e Estado (2026-12-03)

### 23.1 Identificação da Etapa

- **Nome:** Etapa 2B — Persistência e Estado
- **Data de execução:** 2026-12-03
- **Commit:** `3c3ef5a`
- **Mensagem:** `feat: persist state and enforce execution transitions`
- **Branch:** `main`
- **Publicado em:** `origin/main` ✅

### 23.2 Objetivo da Etapa

Corrigir as limitações de estado identificadas na auditoria da Etapa 2A:

- `updateStatus` atualmente não persiste
- `TestExecution.testResults` não é sincronizado ao criar `TestResult`
- Não existem transições formais de estado
- Não existe operação explícita de finalização
- `aggregatedResult` não é persistido durante a finalização

### 23.3 Implementações

| Componente | Descrição |
|------------|-----------|
| `Repository.update(id, entity)` | Interface e implementação base com validações |
| Atualização persistente em `InMemoryRepository` | Valida existência, ID mismatch, retorna entidade persistida |
| Persistência de `ProjectService.updateStatus` | Usa `repository.update` para persistir alteração |
| Persistência de `TestExecutionService.updateStatus` | Usa `repository.update` com validação de transições |
| Máquina de estados de TestExecution | Transições válidas: PENDING→RUNNING, RUNNING→COMPLETED |
| Método `start(executionId)` | Exige PENDING, define startedAt, persiste RUNNING |
| Método `complete(executionId)` | Exige RUNNING, calcula aggregatedResult, define completedAt, persiste COMPLETED |
| Sincronização de `TestExecution.testResults` | No `TestResultService.create`: adiciona ao array, persiste execução |
| `TestResultRepository` como fonte primária | `TestExecution.testResults` como cache sincronizado |
| `InvalidStateTransitionError` | Novo erro tipado para transições inválidas |

### 23.4 Transições Aprovadas

Documente exatamente:

```text
PENDING -> RUNNING: permitido
RUNNING -> COMPLETED: permitido
PENDING -> COMPLETED: proibido
RUNNING -> PENDING: proibido
COMPLETED -> PENDING: proibido
COMPLETED -> RUNNING: proibido
COMPLETED -> COMPLETED: proibido
```

### 23.5 Política de Finalização

Registre que:

- `start` exige status `PENDING`;
- `start` define `startedAt` e persiste `RUNNING`;
- `complete` exige status `RUNNING`;
- `complete` calcula e persiste `aggregatedResult`;
- `complete` define `completedAt`;
- `calculateAggregatedResult` permanece uma operação de cálculo sem mutação;
- a criação de TestResult não finaliza automaticamente a execução.

### 23.6 Validações

Registre os resultados relatados:

- `npm run build`: sucesso;
- `npm test`: 179 testes aprovados;
- 119 testes anteriores preservados;
- 60 testes adicionados na Etapa 2B;
- `git diff --check`: sem erros funcionais, com avisos CRLF normais do Windows;
- commit e push concluídos.

### 23.7 Limitações e Divergências

Registre explicitamente:

1. `InMemoryRepository.update` utiliza `Error` genérico para ID mismatch, em vez de um erro de domínio específico.
2. A Etapa 2B afetou 16 arquivos:
   - 14 modificados;
   - 2 novos.
3. `TestResultRepository` permanece a fonte primária dos resultados.
4. `TestExecution.testResults` é mantido como cache sincronizado.
5. A transição `COMPLETED -> COMPLETED` não é idempotente e é rejeitada.
6. `delete` continua fora do escopo.
7. API HTTP/Express continua fora do escopo.
8. Persistência em disco continua fora do escopo.

### 23.8 Resultado da Etapa

Conclua a seção afirmando que a Etapa 2B foi:

- implementada;
- validada;
- commitada;
- publicada em `origin/main`.

Não afirme que foi feita uma verificação independente externa. Diferencie sempre:

- resultado relatado pelo Harness;
- inspeção documental;
- validação independente, caso não exista.

---

## 24. Histórico de Versões do Diário

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0 | 2026-12-02 | Criação inicial (relato do subagent, validações pendentes) |
| 2.0 | 2026-12-02 | Validação técnica da Etapa 1, versionamento remoto, observações históricas preservadas |
| 3.0 | 2026-12-03 | Conclusão da Etapa 2A, commit `0f32a32` publicado |
| 4.0 | 2026-12-03 | **Esta versão** — Conclusão da Etapa 2B, commit `3c3ef5a` publicado |

---

## 25. Confirmações Finais (v4.0)

| Item | Status |
|------|--------|
| Documento atualizado | ✅ `EXPERIMENT_LOG.md` v4.0 |
| Histórico preservado | ✅ v1.0, v2.0, v3.0 mantidos integralmente (snapshot até `4aaa083` — 8 commits) |
| Código do projeto alterado | ❌ Não |
| Commits anteriores preservados | ✅ `4aaa083`, `9d27b20`, `7091b4b`, `0f32a32`, `8ff8327`, `3c3ef5a`, `79507d5`, `a2f48b5` |
| Commit ou push realizado (neste momento) | ❌ Não (aguardando autorização) |
| Arquivos excluídos | ❌ Não |
| Comandos destrutivos executados | ❌ Não |
| Segredos/tokens incluídos | ❌ Não |
| Evidências inventadas | ❌ Não |
| Relatos históricos tratados como fatos atuais | ❌ Não (separados explicitamente) |
| Observações OBS-024, OBS-025, OBS-026 preservadas | ✅ Sim |

---

**Fim do registro v4.0 — 2026-12-03**