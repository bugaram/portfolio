<h1 align="center">portfolio <sub>v1.0.0</sub></h1>

<p align="center">Portfólio em tela única com API local, presença Discord/Spotify e temas próprios.</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-EDEDED?style=flat-square&labelColor=0A0A0A" />
  <img alt="version" src="https://img.shields.io/badge/version-v1.0.0-A5834F?style=flat-square&labelColor=0A0A0A" />
  <img alt="status" src="https://img.shields.io/badge/status-stable-9DB8A2?style=flat-square&labelColor=0A0A0A" />
  <img alt="stars" src="https://img.shields.io/badge/stars-0-989AA3?style=flat-square&labelColor=0A0A0A" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-82%25-3178C6?style=flat-square&labelColor=0A0A0A" />
</p>

<p align="center"><img src="./assets/hero.svg" alt="portfolio" width="100%" /></p>

<p align="center"><img src="./assets/pulse.svg" alt="portfolio pulse" width="100%" /></p>

<p align="center">
  <img src="./assets/desktop.png" alt="portfolio desktop" width="100%" />
</p>

<p align="center">
  <img src="./assets/mobile.png" alt="portfolio mobile" width="45%" />
</p>

## About

Home de portfólio em tela única: perfil GitHub, presença do Discord e do Spotify, skill rail com tooltips, projetos embutidos com deep link /projetos/:owner/:repo e barra inferior em U. A API local em server.mjs serve o site e agrega GitHub, Last.fm, Lanyard e Spotify com cache e SPA fallback.

<p align="center"><img src="./assets/profile.svg" alt="portfolio profile" width="100%" /></p>

## Como funciona

O portfólio roda em uma única tela: a API local em `server.mjs` entrega o site e os dados agregados. As quatro etapas abaixo mostram como o conteúdo chega à interface.

| Etapa | Entrada | O que acontece | Saída |
|:--|:--|:--|:--|
| 1. Importar | URL do GitHub ou texto | Lê metadados, licença, linguagens, README, árvore e arquivos relevantes | `Project` |
| 2. Escanear | Arquivos do projeto | Detecta rotas HTTP, host/porta, comandos, stack, versão e findings | Dados estruturados |
| 3. Compor | `Project` | Monta Markdown com seções explicativas, Mermaid, badges e SVGs na paleta mono | README + assets |
| 4. Publicar | Artefatos | Grava `README.md` e os previews em `assets/` no repositório | Documentação no GitHub |

Fontes usadas na varredura: `src/App.tsx`, `src/components/ProjectsPage.tsx`, `src/themes.ts`, `server.mjs`, `railway.json`.

## Quick start

**Dev**

```sh
npm run dev
```

**API local**

```sh
npm run api
```

**Build**

```sh
npm run build
```

**Preview**

```sh
npm run api:build
```

<p align="center"><img src="./assets/terminal.svg" alt="terminal" width="100%" /></p>

## Languages

<p align="center"><img src="./assets/languages.svg" alt="languages" width="100%" /></p>

| Language | Share |
|:--|--:|
| TypeScript | 82.0% |
| CSS | 12.0% |
| JavaScript | 6.0% |

## Card

```text
┌ portfolio@bugaram ───────────────────────────────────┐
│ repo       bugaram/portfolio                         │
│ lang       TypeScript 82%                            │
│ stack      TypeScript · React · Vite · Tailwind C    │
│ api        10 rotas                                  │
│ listen     0.0.0.0:8787                              │
│ version    v1.0.0                                    │
│ license    MIT                                       │
├──────────────────────────────────────────────────────┤
│ $ npm run dev                                        │
└──────────────────────────────────────────────────────┘
```

## Metrics

<p align="center"><img src="./assets/stats.svg" alt="metrics" width="100%" /></p>

| Metric | Value | Note |
|:--|:--|:--|
| Rotas | **10** | API local |
| Temas | **9** | claro e escuro |
| Domínio | **bugs.lat** | Railway |

## Stack

`TypeScript` · `React` · `Vite` · `Tailwind CSS` · `Node.js`

## API

Cada rota abaixo foi detectada no código-fonte, não escrita à mão. Use a tabela como índice e a seção de detalhes para entender entrada, saída e grupo de cada uma.

| Método | Rota | Descrição | Grupo |
|:--|:--|:--|:--|
| GET | `/api/health` | Healthcheck do serviço | health |
| GET | `/api/state` | Presença agregada: now playing, letras, Discord e Last.fm | state |
| GET | `/api/now-playing` | Faixa atual e letras sincronizadas | state |
| GET | `/api/discord` | Presença do Discord via Lanyard | presence |
| GET | `/api/lastfm` | Perfil, top tracks, artists e albums do Last.fm | music |
| GET | `/api/lyrics` | Letras por artista e faixa, Musixmatch e LRCLib | music |
| GET | `/api/github/profile` | Perfil do GitHub | github |
| GET | `/api/github/pinned` | Repositórios fixados | github |
| GET | `/api/github/repos` | Repositórios públicos | github |
| GET | `/api/github/repo/{owner}/{repo}` | Detalhe, README e árvore de um repositório | github |

### Detalhes das rotas

#### `GET /api/health`

Healthcheck do serviço

- **Grupo:** `health`
- **Uso:** Verificação de disponibilidade; não exige autenticação e responde rapidamente.

#### `GET /api/state`

Presença agregada: now playing, letras, Discord e Last.fm

- **Grupo:** `state`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/now-playing`

Faixa atual e letras sincronizadas

- **Grupo:** `state`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/discord`

Presença do Discord via Lanyard

- **Grupo:** `presence`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/lastfm`

Perfil, top tracks, artists e albums do Last.fm

- **Grupo:** `music`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/lyrics`

Letras por artista e faixa, Musixmatch e LRCLib

- **Grupo:** `music`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/github/profile`

Perfil do GitHub

- **Grupo:** `github`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/github/pinned`

Repositórios fixados

- **Grupo:** `github`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/github/repos`

Repositórios públicos

- **Grupo:** `github`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

#### `GET /api/github/repo/{owner}/{repo}`

Detalhe, README e árvore de um repositório

- **Grupo:** `github`
- **Uso:** Leitura de um recurso; use query params para filtrar quando necessário.

## Configuração

A configuração do documento é feita pelo objeto `Project` enviado a `/api/generate`. O fluxo de geração é determinístico e não depende de gateway externo.

### Identidade

| Campo | Tipo | Descrição |
|:--|:--|:--|
| `name` | string | Nome do projeto |
| `owner` | string | Organização ou autor |
| `version` | string | Versão exibida nos badges e no título |
| `license` | string | Licença exibida no badge |
| `status` | string | `stable`, `beta` ou `experimental` |
| `tagline` | string | Resumo curto abaixo do título |
| `description` | string | Descrição principal |
| `repoURL` | string | Link do repositório |
| `homepage` | string | Site ou documentação |
| `topics` | string[] | Tags do projeto |

### Visual

| Campo | Tipo | Descrição |
|:--|:--|:--|
| `accentPreset` | string | `indigo`, `sage`, `amber`, `steel`, `clay`, `graphite`, `ember`, `matrix`, `sand`, `mono` |
| `customTheme.accent` | string | Cor principal |
| `customTheme.accent2` | string | Cor secundária |
| `customTheme.canvas` | string | Fundo |
| `customTheme.surface` | string | Superfície de cards |
| `customTheme.text` | string | Texto |
| `customTheme.ok` | string | Estado positivo |
| `customTheme.warn` | string | Estado de atenção |
| `customTheme.err` | string | Estado de erro |
| `customTheme.font` | string | Família tipográfica |
| `customTheme.iconStyle` | string | Estilo de ícones |
| `customTheme.radius` | number | Raio de borda |
| `customTheme.glow` | number | Intensidade de brilho |

### Conteúdo e operação

| Campo | Tipo | Descrição |
|:--|:--|:--|
| `stack` | string[] | Tecnologias principais |
| `secondaryLanguages` | object[] | Linguagens com `name`, `percent`, `color` |
| `commands` | object[] | Comandos com `label` e `command` |
| `apiRoutes` | object[] | Rotas com `method`, `path`, `summary`, `group` |
| `listen` | object | `host`, `port`, `protocol` |
| `traffic` | object[] | Arestas com `from`, `to`, `label` |
| `metrics` | object[] | Métricas com `label`, `value`, `hint` |
| `findings` | object[] | Achados com `severity`, `title`, `detail`, `confidence` |
| `sourceContext.files` | string[] | Arquivos relevantes usados na varredura |

### Tema atual

| Campo | Valor |
|:--|:--|
| `accentPreset` | `mono` |
| `accent` | `#EDEDED` |
| `accent2` | `#FFFFFF` |
| `canvas` | `#0A0A0A` |
| `surface` | `#141414` |
| `text` | `#F5F5F5` |
| `font` | — |
| `iconStyle` | — |
| `radius` | `0` |
| `glow` | `0` |

## Rede

<p align="center"><img src="./assets/runtime.svg" alt="runtime" width="100%" /></p>

Host: `0.0.0.0:8787/http`

Endereço de escuta encontrado no código. Clientes e agentes chegam por aqui; cada aresta do diagrama mostra quem chama quem e com qual operação.

```mermaid
flowchart LR
  browser -->|GET| _api_state
  browser -->|GET| _api_github_repos
  browser -->|GET| _api_github_repo__owner___repo
  server_mjs -->|WS| api_lanyard_rest
  server_mjs -->|HTTPS| api_github_com
  server_mjs -->|HTTPS| ws_audioscrobbler_com
  server_mjs -->|HTTPS| api_spotify_com
```

## Findings

<p align="center"><img src="./assets/findings.svg" alt="findings" width="100%" /></p>

## Arquitetura

Diagrama gerado a partir das rotas e fontes detectadas. `cliente` representa consumidores e agentes, `api` a camada HTTP, `core` as regras de domínio e `docs` os artefatos publicados.

```mermaid
flowchart LR
  client[Cliente/IA]
  api[API HTTP]
  core[Core]
  g_github[github]
  g_health[health]
  g_music[music]
  g_presence[presence]
  g_state[state]
  src[Fontes]
  gh[GitHub]
  net[Rede]
  docs[README/API/Rede]
  client -->|HTTP/JSON| api
  api --> core
  api --> g_github
  api --> g_health
  api --> g_music
  api --> g_presence
  api --> g_state
  src --> core
  core --> gh
  core --> net
  core --> docs
```

---
<sub>readkit.project/v1 · MIT © bugaram · <a href="https://bugs.lat">bugs.lat</a> · <a href="https://github.com/bugaram/portfolio">repo</a></sub>


