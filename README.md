# web-admin

Front SPA (React + Vite) do backoffice do sistema FIAP X. Org [`fiap-x-vcosta`](https://github.com/fiap-x-vcosta).

Canon de produto: [`docs`](https://github.com/fiap-x-vcosta/docs) (RF25–RF28, RNF04, RNF06, [ADR 009](https://github.com/fiap-x-vcosta/docs/blob/main/adrs/009-backoffice-bff-dedicado.md)).

## Escopo

- SPA estática: login de administrador, listagem de usuários com plano, atribuição de plano, CRUD de planos e limites
- Consome **somente** o `bff-admin` (`/bff-admin`)
- Tokens visuais do [`web`](https://github.com/fiap-x-vcosta/web) (dark + magenta)
- Hosting GCP (`admin.vcosta-fiap.online`): Cloud Storage + HTTPS LB/CDN no Terraform deste repo
- **Sem smoke próprio** — smoke via orquestração [`e2e`](https://github.com/fiap-x-vcosta/e2e)

A SPA, o hosting e o pipeline de publish entram nos PRs seguintes deste repositório.

## Stack

| Peça | Valor |
|------|--------|
| Runtime | Vite + React + TypeScript (Node **26.15.0** LTS — ver `.nvmrc`) |
| API | `bff-admin` em PathBase `/bff-admin` |
| Hosting (GCP) | GCS + HTTPS LB + Cloud CDN; DNS `admin` |
| CI | `npm` (lint/test/build) + `ci-terraform` |

## Fora de escopo

Código de microsserviços, manifests Kubernetes de API e BDD UI (Playwright).
