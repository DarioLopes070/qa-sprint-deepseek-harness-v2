# Contrato Técnico — Etapa 3G (PROPOSTA MÍNIMA)

## 1. Status e Natureza do Documento

Este documento é uma **proposta de contrato técnico mínimo** para a Etapa 3G, submetida para avaliação e aprovação do orquestrador.

- **Tipo**: proposta de contrato técnico mínimo (MVP)
- **Implementação autorizada**: não (aguarda aprovação)
- **Commit autorizado**: não
- **Push autorizado**: não
- **Baseline**: 4eb61ac9b15d05b7ede1918ca776f4a15e99e66d

---

## 2. Baseline e Evidências

```text
HEAD: 4eb61ac9b15d05b7ede1918ca776f4a15e99e66d
origin/main: 4eb61ac9b15d05b7ede1918ca776f4a15e99e66d
Branch: main
Testes: 385 passando em 17 arquivos
Build: passando (tsc sem erros)
```

---

## 3. Objetivo do Contrato (MVP Mínimo)

Este documento registra a **proposta mínima** de decisões técnicas para a Etapa 3G, que define os contratos para:

- Operação de criação de Bug (CREATE)
- Operação de listagem de Bugs por projeto (LIST)
- Operação de consulta de Bug por ID (READ)

**Fora do escopo desta proposta:** PATCH parcial, PATCH de status, DELETE, versionamento, políticas de DEPRECATED/ARQUIVADO, histórico, auditoria.

**A implementação FOI AUTORIZADA E CONCLUÍDA NESTA EXECUÇÃO.** Commit e push continuam não autorizados.

---

## 4. Decisões Encerradas de Etapas Anteriores

As seguintes decisões funcionais foram **encerradas nas Etapas 3B-3F** e não serão reabertas:

1. POST de Project publicado (`POST /api/v1/projects`);
2. POST de TestCase publicado (`POST /api/v1/projects/:projectId/test-cases`);
3. POST de TestExecution publicado (`POST /api/v1/test-executions`);
4. POST de TestResult publicado (`POST /api/v1/test-executions/:executionId/results`);
5. GET de Project, TestCase, TestExecution, TestResult publicados;
5. `projectId` do path é a fonte da associação;
6. `projectId` ausente no body é aceito;
7. `projectId` divergente entre body e path retorna `400 VALIDATION_ERROR`;
6. GET de TestCases por projeto publicado;
6. GET de TestCase por ID publicado;
6. Projeto inexistente no GET por projeto retorna 404;
6. TestCase inexistente no GET por ID retorna 404;
6. Defaults atuais de criação preservados (`status: ACTIVE`, `priority: MEDIUM`, `version: 1`);

**Regra de governança documental:** Contratos das Etapas 3B-3F não serão reabertos na Etapa 3G.

---

## 2. Capacidades e Limitações Atuais

### 2.1 Entidade Bug (`src/types.ts:99-110`)

```typescript
export interface Bug {
  id: string;
  projectId: string;
  title: string;
  description: string;
  severity: BugSeverity;      // 'LOW' | 'MEDIUM' | 'HIGH'
  status: BugStatus;          // 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  linkedTestExecutionId?: string;
  linkedTestCaseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type BugSeverity = 'LOW' | 'MEDIUM' | 'HIGH';
export type BugStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
```

**Campos obrigatórios (conforme Service.create):** `id`, `projectId`, `title`, `description`
**Campos com default no Service.create:** `severity: 'MEDIUM'`, `status: 'OPEN'`
**Campos opcionais:** `linkedTestExecutionId`, `linkedTestCaseId`
**Campos de sistema (gerenciados pelo servidor):** `id`, `projectId`, `createdAt`, `updatedAt`
**Não existe campo `version` na entidade Bug.**

### 2.2 Serviço Atual (`BugService`)

| Método | Status |
|--------|--------|
| `create(id, projectId, title, description, severity?, status?, linkedTestCaseId?, linkedTestExecutionId?)` | ✅ Implementado |
| `findById(id)` | ✅ Implementado |
| `findAll()` | ✅ Implementado |
| `findByProjectId(projectId)` | ✅ Implementado |
| `exists(id)` | ✅ Implementado |
| `update(...)` | ❌ **Não existe** |
| `updateStatus(id, status)` | ❌ **Não existe** |
| `delete(id)` | ❌ **Não existe** |

**Validações no `create`:**
1. Projeto deve existir → `InvalidReferenceError` (400)
2. ID não duplicado → `DuplicateIdError` (409)
3. TestCase vinculado deve existir e pertencer ao mesmo projeto
4. TestExecution vinculado deve existir e pertencer ao mesmo projeto

**Defaults no `create`:** `severity: 'MEDIUM'`, `status: 'OPEN'`

### 2.3 Repository Atual (`BugRepository`)

| Método | Status |
|--------|--------|
| `create` | ✅ (herdado) |
| `findById` | ✅ (herdado) |
| `findAll` | ✅ (herdado) |
| `findByProjectId` | ✅ Implementado |
| `update` | ✅ (herdado) |
| `exists` | ✅ (herdado) |

### 2.4 Endpoints HTTP Existentes

```text
POST /api/v1/projects/:projectId/test-cases   (CREATE)
GET  /api/v1/projects/:projectId/test-cases   (LIST por projeto)
GET  /api/v1/test-cases/:id                   (READ por ID)
PATCH /api/v1/test-cases/:id                  (UPDATE parcial)
PATCH /api/v1/test-cases/:id/status           (STATUS)
```

**Não existem:** PUT, PATCH, DELETE para Bug.

---

## 3. Operação de Criação (Proposta Mínima)

### D1 — Operação Escolhida: POST `/api/v1/projects/:projectId/bugs`

**Semântica:** Criação de Bug em um projeto. O `projectId` vem do path (não do body).

### Campos Obrigatórios no CREATE

| Campo | Tipo | Obrigatório | Observação |
|-------|------|-------------|------------|
| `id` | string | ✅ | Fornecido pelo cliente |
| `title` | string | ✅ | Não vazio |
| `description` | string | ✅ | Obrigatório (Service exige) |
| `projectId` | string | ✅ | Vem do path (não do body) |
| `severity` | BugSeverity | ❌ | Default: `MEDIUM` |
| `status` | BugStatus | ❌ | Default: `OPEN` |
| `linkedTestCaseId` | string | ❌ | Opcional |
| `linkedTestExecutionId` | string | ❌ | Opcional |

**Campos obrigatórios (conforme Service.create):** `id`, `title`, `description`, `projectId` (do path)
**Defaults no Service.create:** `severity: 'MEDIUM'`, `status: 'OPEN'`
**Campos opcionais:** `linkedTestExecutionId`, `linkedTestCaseId`
**Campos de sistema (gerenciados pelo servidor):** `id`, `projectId`, `createdAt`, `updatedAt`
**Não existe campo `version` na entidade Bug.**

### Validações no CREATE (FATOS do Service)

| Cenário | Erro | HTTP |
|---------|------|------|
| Projeto inexistente | `InvalidReferenceError` | 400 |
| ID duplicado | `DuplicateIdError` | 409 |
| TestCase inexistente | `InvalidReferenceError` | 400 |
| TestCase de outro projeto | `ProjectInconsistencyError` | 409 |
| TestExecution inexistente | `InvalidReferenceError` | 400 |
| TestExecution de outro projeto | `ProjectInconsistencyError` | 409 |
| Payload inválido | `VALIDATION_ERROR` | 400 |

---

## 4. Listagem e Consulta (MVP)

### LIST por Projeto

```
GET /api/v1/projects/:projectId/bugs
```
- Retorna `Bug[]` (array, pode ser vazio)
- 404 se projeto inexistente

### GET por ID

```
GET /api/v1/bugs/:id
```
- Retorna `Bug` (200)
- 404 `NOT_FOUND` se não existir

---

## 4. Operações FORA DO ESCOPO INICIAL (MVP)

As seguintes operações **NÃO** fazem parte do MVP inicial e requerem decisões de governança separadas:

| Operação | Estado |
|----------|--------|
| PATCH `/api/v1/bugs/:id` (atualização parcial) | FORA_DO_ESCOPO |
| PATCH `/api/v1/bugs/:id/status` | FORA_DO_ESCOPO |
| DELETE `/api/v1/bugs/:id` | FORA_DO_ESCOPO |
| Versionamento de Bug | FORA_DO_ESCOPO |
| Histórico e auditoria | FORA_DO_ESCOPO |
| Autenticação e autorização | FORA_DO_ESCOPO |
| Paginação | FORA_DO_ESCOPO |
| Filtros avançados | FORA_DO_ESCOPO |
| Webhooks e notificações | FORA_DO_ESCOPO |
| OpenAPI/Swagger | FORA_DO_ESCOPO |

---

## 3. Operação de Atualização (Fora do Escopo Inicial)

| ID | Decisão | Estado |
|----|---------|--------|
| D1 | Operação de atualização: **NÃO INCLUÍDA NO MVP** | CONSOLIDADA |
| D2 | Campos mutáveis: **NÃO INCLUÍDO NO MVP** | CONSOLIDADA |
| D3 | Campos imutáveis: **NÃO INCLUÍDO NO MVP** | CONSOLIDADA |
| D4 | `projectId` imutável (400 se enviado) | CONSOLIDADA |
| D5 | Body vazio retorna 400 | CONSOLIDADA |
| D6 | Campos desconhecidos retornam 400 | CONSOLIDADA |
| D7 | Versionamento: **FORA DO ESCOPO INICIAL** | CONSOLIDADA |
| D8 | `updatedAt` gerenciado pelo servidor | CONSOLIDADA |
| D9 | PATCH `/status` **FORA DO ESCOPO INICIAL** | CONSOLIDADA |
| D10 | Transição ACTIVE → CLOSED (irreversível) | CONSOLIDADA (fora do escopo) |
| D11 | ARCHIVED/CLOSED bloqueia novas associações | CONSOLIDADA (fora do escopo) |
| D12 | Validação no `TestExecutionService` | CONSOLIDADA (fora do escopo) |
| D13 | Compatibilidade TestResult: version imutável, testCaseVersion preservado | CONSOLIDADA (fora do escopo) |
| D14 | **Sem DELETE público; encerramento via status** | CONSOLIDADA (fora do escopo) |
| D15 | Histórico e integridade referencial preservados | CONSOLIDADA (fora do escopo) |
| D16 | Recurso inexistente retorna 404 | CONSOLIDADA |
| D17 | 409 CONFLICT só se houver mecanismo comprovável | CONSOLIDADA |
| D17 | Erros: 400, 404, 409; demais só se suportados | CONSOLIDADA |
| D18 | Escopo futuro: PATCH update, PATCH status, validações, repository, testes | CONSOLIDADA (fora do escopo) |
| D19 | Testes: sucesso, validações, status, versionamento, DEPRECATED, regressão | CONSOLIDADA (fora do escopo) |
| D21 | Implementação autorizada e realizada | **IMPLEMENTADA_NO_ESCOPO_MINIMO_3G** |

---

## 4. Decisões de Governança Pendentes (Para Fases Futuras)

| # | Questão | Estado | Opções |
|-------|---------|--------|--------|
| 1 | DELETE permitido, proibido ou substituído por status? | **PENDENCIA** | Hard delete / Soft delete (status ARCHIVED) / Proibido |
| 2 | Hard delete ou soft delete? | **PENDENCIA** | Hard delete (204) / Soft delete via status ARCHIVED |
| 2 | Status válidos e transições permitidas | **PENDENCIA** | Definir grafo de transições |
| 3 | Reabertura de bugs permitida? | **PENDENCIA** | `RESOLVED` → `OPEN`, `CLOSED` → `OPEN`? |
| 3 | `title` obrigatório? | **PENDENCIA** | Sim (provavelmente) / Opcional? |
| 4 | `description` obrigatória ou opcional? | **PENDENCIA** | Obrigatória (Service aceita string vazia?) |
| 3 | Defaults `severity: MEDIUM`, `status: OPEN` confirmados? | **PENDENCIA** | Confirmar Service.create defaults |
| 4 | Campos `linkedTestCaseId` e `linkedTestExecutionId` obrigatórios? | **PENDENCIA** | Opcionais (atual) / Obrigatórios? |
| 5 | Esses vínculos podem ser alterados no PATCH? | **PENDENCIA** | Permitir alterar/remover? |
| 6 | Vínculos podem ser removidos enviando null? | **PENDENCIA** | Permitir null? |
| 7 | `projectId` pode aparecer no body? | **PENDENCIA** | Proibido (path) / Validado / Ignorado |
| 8 | Haverá versionamento de Bug? | **PENDENCIA** | Sem version (atual) / Adicionar version |
| 9 | Política para bugs de entidades removidas | **PENDENCIA** | Órfãos / Bloquear delete / Cascade |
| 10 | PATCH de status separado é necessário? | **PENDENCIA** | Sim / Não (incluir no PATCH geral) |
| 11 | Autenticação/autorização fora do escopo? | **CONFIRMADO** | Sim, fora do escopo |

---

## 5. Critérios de Aceitação (VALIDADOS NA IMPLEMENTAÇÃO)

| Critério | Estado |
|----------|--------|
| POST cria Bug válido | **IMPLEMENTADO_E_VALIDADO** |
| POST rejeita projeto inexistente | **IMPLEMENTADO_E_VALIDADO** |
| POST rejeita ID duplicado | **IMPLEMENTADO_E_VALIDADO** |
| POST rejeita TestCase inexistente | **IMPLEMENTADO_E_VALIDADO** |
| POST rejeita TestCase de outro projeto | **IMPLEMENTADO_E_VALIDADO** |
| POST valida campos obrigatórios | **IMPLEMENTADO_E_VALIDADO** |
| POST valida `severity`/`status` enums | **IMPLEMENTADO_E_VALIDADO** |
| GET lista Bugs do projeto | **IMPLEMENTADO_E_VALIDADO** |
| GET retorna 404 para ID inexistente | **IMPLEMENTADO_E_VALIDADO** |
| GET por projeto retorna só do projeto | **IMPLEMENTADO_E_VALIDADO** |
| Isolamento entre instâncias de app | **IMPLEMENTADO_E_VALIDADO** |
| Sem stack trace em erros | **IMPLEMENTADO_E_VALIDADO** |
| Regressão zero testes existentes | **IMPLEMENTADO_E_VALIDADO** |
| Build passa | **IMPLEMENTADO_E_VALIDADO** |
| Testes passam | **IMPLEMENTADO_E_VALIDADO** |
| `git diff --check` sem erros | **IMPLEMENTADO_E_VALIDADO** |

---

### 7. Estratégia de Testes Proposta (Sem Criar Testes)

| Tipo | Estimativa | Foco |
|------|-----------|------|
| CREATE válido | 3 | Happy path |
| Validações de campos obrigatórios | 7 | Validação |
| Validações de enum | 4 | Validação |
| Regras de negócio (404, 409) | 4 | Regras de negócio |
| GET list por projeto | 3 | Listagem |
| GET por ID | 2 | Consulta |
| Isolamento entre apps | 2 | Isolamento |
| Erros HTTP | 2 | Segurança |
| **Total estimado** | **~30 testes de integração** + unitários existentes (27) |

---

## 5. Escopo Explicitamente Fora da Proposta

- Autenticação / Autorização
- Paginação / Filtros / Ordenação
- Auditoria / Histórico
- Notificações / Webhooks
- OpenAPI / Swagger
- Novas dependências
- Testes de carga
- CI/CD
- Qualquer alteração de domínio sem necessidade comprovada

---

## 5. Critério Formal para Autorizar Implementação

A implementação da Etapa 3G **somente poderá ser autorizada** quando **TODOS** os critérios forem atendidos:

- [ ] Contrato aprovado (`CONTRATO_ETAPA_3G.md` assinado)
- [ ] Decisões pendentes resolvidas
- [ ] Validações de campos mutáveis/imutáveis aprovadas
- [ ] Transições de status aprovadas
- [ ] Política de DELETE/ARQUIVADO definida
- [ ] Códigos HTTP e erros aprovados
- [ ] Critérios de aceitação aprovados
- [ ] Autorização explícita para implementação

---

```
IMPLEMENTACAO_3G_MINIMA_CONCLUIDA
```

---

**Arquivos gerados/atualizados nesta execução:**
- `PLANO_ETAPA_3G_PROPOSTA.md` ✅ (atualizado para escopo mínimo + marcado implementado)
- `CONTRATO_ETAPA_3G_PROPOSTA.md` ✅ (atualizado para escopo mínimo + marcado implementado)
- `MATRIZ_DECISOES_3G.md` (documento de apoio)

**Arquivos criados nesta implementação:**
- `src/routes/bugs.ts` ✅ (novo router para Bug)
- `tests/integration/bugs.test.ts` ✅ (22 testes de integração)

**Arquivos modificados nesta implementação:**
- `src/app.ts` ✅ (registro do bug router)

**Arquivos NÃO modificados:**
- `PLANO_ETAPA_3D.md`, `PLANO_ETAPA_3E.md`, `PLANO_ETAPA_3F.md` — inalterados
- `CONTRATO_ETAPA_3F.md` — inalterado
- `src/` (exceto app.ts e novo bugs.ts), `tests/` (exceto novo bugs.test.ts), `package.json` — inalterados
- Nenhum `git add`, `commit`, `push`, `reset`, `clean` ou `checkout` executado
- `package.json` inalterado

**Exit codes dos comandos de validação final:**
- `npm test`: 0 (407 testes passando: 385 originais + 22 novos)
- `npm run build`: 0
- `git diff --check`: 0 (warnings CRLF apenas)

---

```
IMPLEMENTACAO_3G_MINIMA_CONCLUIDA
```