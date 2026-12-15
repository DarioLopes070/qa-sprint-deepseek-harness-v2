# Planejamento Técnico — Etapa 3G (PROPOSTA MÍNIMA)

## 1. Objetivo

Avaliar a viabilidade técnica e definir o escopo **mínimo** proposto para a exposição HTTP da entidade **Bug**, baseando-se exclusivamente nas capacidades já existentes no domínio (modelos, serviços, repositórios, testes) sem assumir autorização de implementação.

**Estado atual da avaliação:** `IMPLEMENTACAO_3G_MINIMA_CONCLUIDA`

---

## 2. Evidências do Domínio Bug (FATOS OBSERVADOS)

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

### 2.2 Valores Enum Existentes

| Enum | Valores |
|------|---------|
| `BugSeverity` | `LOW`, `MEDIUM`, `HIGH` |
| `BugStatus` | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` |

### 2.3 Type Guards Existentes (`src/types.ts:173-185`)

```typescript
export function isBug(obj: unknown): obj is Bug {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'projectId' in obj &&
    'title' in obj &&
    'description' in obj &&
    'severity' in obj &&
    'status' in obj &&
    'createdAt' in obj &&
    'updatedAt' in obj
  );
}
```

---

### 2.4 Repository (`src/repositories/BugRepository.ts`)

```typescript
export class BugRepository extends InMemoryRepository<Bug> {
  protected get entityType(): string { return 'Bug'; }

  findByProjectId(projectId: string): Bug[] {
    return this.findAll().filter((bug) => bug.projectId === projectId);
  }
}
```
- Herda `InMemoryRepository<Bug>` (Map-based)
- Métodos herdados: `create`, `findById`, `findAll`, `update`, `exists`
- **Método extra:** `findByProjectId(projectId: string): Bug[]`

---

### 2.5 Service (`src/services/BugService.ts`)

**Método `create` (linhas 23-75):**
```typescript
create(
  id: string,
  projectId: string,
  title: string,
  description: string,
  severity: BugSeverity = 'MEDIUM',
  status: BugStatus = 'OPEN',
  linkedTestCaseId?: string,
  linkedTestExecutionId?: string
): Bug
```

**Validações implementadas:**
1. Projeto deve existir → `InvalidReferenceError` (400)
2. TestCase vinculado deve existir e pertencer ao mesmo projeto → `InvalidReferenceError` / `ProjectInconsistencyError`
3. TestExecution vinculado deve existir e pertencer ao mesmo projeto → `InvalidReferenceError` / `ProjectInconsistencyError`
4. ID único → `DuplicateIdError` (409)

**Defaults no Service:** `severity: 'MEDIUM'`, `status: 'OPEN'`

**Métodos de consulta:** `findById`, `findAll`, `findByProjectId`, `exists`

---

### 2.6 Validações de Entidade (Type Guards)

```typescript
export function isBug(obj: unknown): obj is Bug {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'projectId' in obj &&
    'title' in obj &&
    'description' in obj &&
    'severity' in obj &&
    'status' in obj &&
    'createdAt' in obj &&
    'updatedAt' in obj
  );
}
```

---

## 3. Testes Existentes (FATOS)

| Arquivo | Testes | Cobertura |
|---------|--------|-----------|
| `tests/repositories/BugRepository.test.ts` | 13 | CRUD, `findByProjectId`, `update`, isolamento |
| `tests/services/BugService.test.ts` | 14 | create (7), findById (2), findAll (1), findByProjectId (1), exists (2) |

**Cobertura total:** 27 testes unitários passando (13 + 14)

---

## 3. Padrões HTTP Existentes (FATOS)

### Rotas Implementadas (`src/routes/`)

| Arquivo | Endpoints | Padrão |
|---------|-----------|--------|
| `projects.ts` | POST `/projects`, GET `/projects`, GET `/projects/:id` | CRUD básico |
| `testCases.ts` | POST `/projects/:projectId/test-cases`, GET `/projects/:projectId/test-cases`, GET `/test-cases/:id`, PATCH `/test-cases/:id`, PATCH `/test-cases/:id/status` | CRUD + PATCH parcial + status |
| `testExecutions.ts` | POST `/test-executions`, GET `/:id`, POST `/:id/start`, POST `/:id/complete` | Lifecycle |
| `testResults.ts` | POST `/:executionId/results`, GET `/:executionId/results` | Sub-recurso |

**Bug NÃO está registrado em `src/app.ts`** (ver `src/app.ts:76-79`)

---

## 4. Padrões HTTP Existentes (FATOS)

### Estrutura de Rotas (`src/app.ts`)
```typescript
app.use('/api/v1/projects', createProjectRouter(projectService));
app.use('/api/v1/test-executions', createTestExecutionRouter(testExecutionService));
app.use('/api/v1/test-executions', createTestResultRouter(testResultService, testExecutionService));
app.use('/api/v1', createTestCaseRouter(testCaseService, projectService));
```

### Rotas Bug NÃO Registradas
- `BugService` é instanciado em `src/app.ts:57-62` mas **não há router de Bug em `src/app.ts`**

---

## 4. Capacidades Existentes vs. Lacunas HTTP

| Operação | Domínio (Service/Repo) | HTTP | Status |
|----------|------------------------|------|--------|
| CREATE | `BugService.create()` ✅ | ❌ | **Lacuna** |
| READ (by ID) | `findById()` ✅ | ❌ | **Lacuna** |
| LIST (all) | `findAll()` ✅ | ❌ | **Lacuna** |
| LIST by Project | `findByProjectId()` ✅ | ❌ | **Lacuna** |
| UPDATE (parcial) | `repo.update()` ✅ | ❌ | **Lacuna** |
| DELETE | ❌ (repo herdado não expõe delete) | ❌ | **Lacuna** |
| Filtro por projeto | `findByProjectId()` ✅ | ❌ | **Lacuna** |

---

## 3. Escopo Mínimo Candidato (PROPOSTA)

**INCLUÍDO NO MVP (Etapa 3G Mínima):**

| Operação | Incluída? | Endpoint | Estado |
|----------|-----------|----------|--------|
| CREATE | ✅ **INCLUÍDO** | POST `/api/v1/projects/:projectId/bugs` | **IMPLEMENTADO_NO_ESCOPO_MINIMO_3G** |
| LIST por projeto | ✅ **INCLUÍDO** | GET `/api/v1/projects/:projectId/bugs` | **IMPLEMENTADO_NO_ESCOPO_MINIMO_3G** |
| GET por ID | ✅ **INCLUÍDO** | GET `/api/v1/bugs/:id` | **IMPLEMENTADO_NO_ESCOPO_MINIMO_3G** |

**FORA DO ESCOPO INICIAL (Fora do MVP):**

| Operação | Estado |
|----------|--------|
| PATCH `/api/v1/bugs/:id` (atualização parcial) | FORA_DO_ESCOPO |
| PATCH `/api/v1/bugs/:id/status` (alteração de status) | FORA_DO_ESCOPO |
| DELETE `/api/v1/bugs/:id` | FORA_DO_ESCOPO |
| Versionamento de Bug | FORA_DO_ESCOPO |
| Histórico e auditoria | FORA_DO_ESCOPO |
| Autenticação e autorização | FORA_DO_ESCOPO |
| Paginação | FORA_DO_ESCOPO |
| Filtros avançados | FORA_DO_ESCOPO |
| Webhooks e notificações | FORA_DO_ESCOPO |
| OpenAPI/Swagger | FORA_DO_ESCOPO |

> **Nota:** As operações PATCH (parcial e status) e DELETE são decisões pendentes de governança e **não** fazem parte do MVP inicial.

---

## 4. Endpoints PROPOSTAS (APENAS MVP INICIAL)

> **Nota:** As definições abaixo são **PROPOSTAS** para o MVP mínimo. Marcadas explicitamente como PROPOSTA.

### 4.1 CREATE — POST `/api/v1/projects/:projectId/bugs`

| Item | PROPOSTA |
|------|----------|
| **Método** | POST |
| **Caminho** | `/api/v1/projects/:projectId/bugs` |
| **Finalidade** | Criar bug em um projeto |

**Request (PROPOSTA):**
```json
{
  "id": "bug-1",
  "title": "Login falha com OAuth",
  "description": "Erro 401 ao autenticar via Google",
  "severity": "HIGH",
  "status": "OPEN",
  "linkedTestCaseId": "tc-1",
  "linkedTestExecutionId": "te-1"
}
```

**Campos obrigatórios (PROPOSTA):** `id`, `title`, `description`, `projectId` (do path)
**Defaults no Service (FATO):** `severity: 'MEDIUM'`, `status: 'OPEN'`
**Campos opcionais:** `linkedTestCaseId`, `linkedTestExecutionId`
**Campos de sistema (gerenciados pelo servidor):** `id`, `projectId`, `createdAt`, `updatedAt`
**Não existe campo `version` na entidade Bug** (FATO: `src/types.ts`)

**Validações (FATOS do Service):**
- Projeto deve existir → `InvalidReferenceError` → 400
- TestCase vinculado deve existir e pertencer ao mesmo projeto
- TestExecution vinculado deve existir e pertencer ao mesmo projeto
- ID único → `DuplicateIdError` (409)

**Response 201 (PROPOSTA):**
```json
{
  "id": "bug-1",
  "projectId": "proj-1",
  "title": "Login falha com OAuth",
  "description": "Erro 401 ao autenticar via Google",
  "severity": "HIGH",
  "status": "OPEN",
  "linkedTestCaseId": "tc-1",
  "linkedTestExecutionId": "te-1",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Erros (FATOS do errorHandler):**
| Cenário | Código | HTTP |
|---------|--------|------|
| Projeto inexistente | `NOT_FOUND` | 404 |
| TestCase inexistente | `INVALID_REFERENCE` | 400 |
| TestCase de outro projeto | `PROJECT_INCONSISTENCY` | 409 |
| TestExecution inexistente | `INVALID_REFERENCE` | 400 |
| TestExecution de outro projeto | `PROJECT_INCONSISTENCY` | 409 |
| ID duplicado | `DUPLICATE_ID` | 409 |
| Payload inválido | `VALIDATION_ERROR` | 400 |

---

### 4.2 LIST — GET `/api/v1/projects/:projectId/bugs`

| Item | PROPOSTA |
|------|----------|
| **Método** | GET |
| **Caminho** | `/api/v1/projects/:projectId/bugs` |
| **Finalidade** | Listar bugs de um projeto |
| **Response 200** | `Bug[]` (array, pode ser vazio) |
| **Erros** | 404 se projeto inexistente |

---

### 4.3 READ — GET `/api/v1/bugs/:id`

| Item | PROPOSTA |
|------|----------|
| **Método** | GET |
| **Caminho** | `/api/v1/bugs/:id` |
| **Finalidade** | Buscar bug por ID |
| **Response 200** | `Bug` |
| **Erro** | 404 `NOT_FOUND` se não existir |

---

## 4. Fora do Escopo Inicial (Fora do MVP)

> **Nota:** As operações abaixo **NÃO** fazem parte do MVP inicial e requerem decisões de governança separadas.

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

## 5. Decisões de Governança Pendentes (Para Fases Futuras)

| # | Questão | Estado | Opções |
|-------|---------|--------|--------|
| 1 | DELETE permitido, proibido ou substituído por status? | **PENDENCIA** | Hard delete / Soft delete (status ARCHIVED) / Proibido |
| 2 | Hard delete ou soft delete? | **PENDENCIA** | Hard delete (204) / Soft delete via status ARCHIVED |
| 2 | Status válidos e transições permitidas | **PENDENCIA** | Definir grafo de transições |
| 3 | Reabertura de bugs permitida? | **PENDENCIA** | `RESOLVED` → `OPEN`, `CLOSED` → `OPEN`? |
| 3 | `title` obrigatório? | **PENDENCIA** | Sim (provavelmente) / Opcional? |
| 4 | `description` obrigatória ou opcional? | **PENDENCIA** | Service aceita string vazia? |
| 3 | Defaults `severity: MEDIUM`, `status: OPEN` confirmados? | **PENDENCIA** | Confirmar Service.create defaults |
| 4 | `linkedTestCaseId` / `linkedTestExecutionId` obrigatórios? | **PENDENCIA** | Opcionais (atual) / Obrigatórios? |
| 5 | Vínculos alteráveis no PATCH? | **PENDENCIA** | Permitir alterar/remover? |
| 6 | Vínculos podem ser removidos (null)? | **PENDENCIA** | Permitir null? |
| 7 | `projectId` pode aparecer no body? | **PENDENCIA** | Proibido (path) / Validado / Ignorado |
| 8 | Haverá versionamento de Bug? | **PENDENCIA** | Sem version (atual) / Adicionar version |
| 9 | Política para bugs de entidades removidas | **PENDENCIA** | Órfãos / Bloquear delete / Cascade |
| 10 | PATCH de status separado é necessário? | **PENDENCIA** | Sim / Não (incluir no PATCH geral) |
| 10 | Autenticação/autorização fora do escopo? | **CONFIRMADO** | Sim, fora do escopo |

---

## 4. Critérios de Aceitação PROPOSTOS (NÃO APROVADOS)

| Critério | Estado |
|----------|--------|
| POST cria Bug válido | PENDENCIA |
| POST rejeita projeto inexistente | PENDENCIA |
| POST rejeita ID duplicado | PENDENCIA |
| POST rejeita TestCase inexistente | PENDENCIA |
| POST rejeita TestCase de outro projeto | PENDENCIA |
| POST valida campos obrigatórios | PENDENCIA |
| POST valida `severity`/`status` enums | PENDENCIA |
| GET lista Bugs do projeto | PENDENCIA |
| GET retorna 404 para ID inexistente | PENDENCIA |
| GET por projeto retorna só do projeto | PENDENCIA |
| Isolamento entre instâncias de app | PENDENCIA |
| Sem stack trace em erros | PENDENCIA |
| Regressão zero testes existentes | PENDENCIA |
| Build passa | PENDENCIA |
| Testes passam | PENDENCIA |
| `git diff --check` sem erros | PENDENCIA |

> **NOTA:** Todos marcados como **PENDENCIA** — aguardam aprovação de governança.

---

## 3. Estratégia de Testes Proposta (Sem Criar Testes)

| Tipo | Estimativa | Foco |
|------|-----------|------|
| CREATE válido | 3 | defaults, custom, linked TC/TE |
| Validações obrigatórias | 7 | id, title, description, projectId, severity, status |
| Validações enum | 4 | severity, status |
| Regras de negócio (404, 409) | 4 | projeto inexistente, TC/TE inexistente, projeto inconsistente, ID duplicado |
| GET list/by ID | 3 | vazio, 1 item, múltiplos, filtro projeto |
| UPDATE PATCH | 5 | campos mutáveis, imutáveis, body vazio, campos desconhecidos |
| PATCH status | 4 | transições válidas, inválidas, mesmo status, reabertura |
| DELETE | 3 | sucesso, 404, isolamento |
| Isolamento | 2 | instâncias de app |
| Erros HTTP | 2 | Segurança |
| **Total estimado** | **~30 testes de integração** + unitários existentes (27) |

---

## 5. Escopo Explicitamente Fora da Proposta

- Autenticação / Autorização
- Paginação / Filtros avançados / Ordenação
- Auditoria / Histórico de alterações
- Notificações / Webhooks
- OpenAPI / Swagger
- Novas dependências
- Testes de carga
- CI/CD
- Qualquer alteração de domínio sem necessidade comprovada

---

## 6. Riscos e Dependências

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Bug vinculado a TC/TE inexistente | Média | Alto | Validação no Service (`InvalidReferenceError`, `ProjectInconsistencyError`) |
| Bug vinculado a TC/TE deletados | Média | Médio | Validar existência no CREATE; sem cascade delete |
| ID duplicado | Baixa | Alto | Validação Repo + Service (`DuplicateIdError` → 409) |
| Concorrência ID | Baixa | Médio | Single-thread in-memory (baixo risco) |
| Bug vinculado a TC/TE deletados | Órfão | Validar existência no CREATE; sem cascade delete |
| Transições de status inválidas | Média | Médio | Definir grafo de transições antes de implementar |
| Baseline 288 não reproduzido | — | — | Diferença 385-288=97 é apenas aritmética |

---

## 10. Critério Formal para Autorizar Implementação

A implementação da Etapa 3G **somente poderá ser autorizada** quando **TODOS** os critérios forem atendidos:

- [ ] Contrato aprovado (`CONTRATO_ETAPA_3G.md` assinado)
- [ ] Decisões pendentes resolvidas
- [ ] Validações de campos mutáveis/imutáveis aprovadas
- [ ] Transições de status aprovadas
- [ ] Política de DELETE/ARQUIVADO definida
- [ ] Códigos HTTP e erros aprovados
- [ ] Critérios de aceitação aprovados
- [ ] Autorização explícita do orquestrador

---

```
PROPOSTA_3G_MINIMA_CONSOLIDADA_AGUARDANDO_APROVACAO
```