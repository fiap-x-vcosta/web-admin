# web-admin

Front SPA (React + Vite) do backoffice do sistema FIAP X. Org [`fiap-x-vcosta`](https://github.com/fiap-x-vcosta).

Canon de produto: [`docs`](https://github.com/fiap-x-vcosta/docs) (RF25–RF28, RNF04, RNF06, [ADR 009](https://github.com/fiap-x-vcosta/docs/blob/main/adrs/009-backoffice-bff-dedicado.md)).

## Escopo

- SPA estática: login de administrador, listagem de usuários com plano, atribuição de plano, CRUD de planos e limites
- Consome **somente** o `bff-admin` (`/bff-admin`)
- Tokens visuais do [`web`](https://github.com/fiap-x-vcosta/web) (dark + magenta)
- Hosting GCP (`admin.vcosta-fiap.online`): Cloud Storage + HTTPS LB/CDN no Terraform deste repo
- **Sem smoke próprio** — smoke via orquestração [`e2e`](https://github.com/fiap-x-vcosta/e2e)

## Stack

| Peça | Valor |
|------|--------|
| Runtime | Vite + React + TypeScript (Node **26.15.0** LTS — ver `.nvmrc`) |
| API | `bff-admin` em PathBase `/bff-admin` |
| Hosting (GCP) | GCS + HTTPS LB + Cloud CDN; DNS `admin` |
| CI | `npm` (lint/test/build) + `ci-terraform` |

## Desenvolvimento local

```bash
cp .env.example .env
npm ci
npm run dev
```

Com o `bff-admin` em `http://localhost:8089`, o proxy do Vite encaminha `/bff-admin` para o BFF. Telas: login, usuários (busca, pager, troca de plano) e planos (criar, editar, excluir).

```bash
npm test
npm run lint
npm run build
npm run preview
```

`VITE_BFF_BASE_URL` (default `/bff-admin`): em GCP use `https://api.vcosta-fiap.online/bff-admin`.

## Docker (estático + nginx)

Imagem multi-stage: build Vite → `nginxinc/nginx-unprivileged` (porta 8080). No compose, o nginx faz proxy de `/bff-admin/` para o serviço `bff-admin` (mesma origem no browser). O `docker-compose.yml` deste repo publica a SPA na porta **8090**; o proxy só resolve o BFF quando os dois serviços compartilham a rede (orquestração [`e2e`](https://github.com/fiap-x-vcosta/e2e)).

```bash
docker build -t web-admin:local --build-arg VITE_BFF_BASE_URL=/bff-admin .
docker compose up --build
```

Health: `GET /health` → `OK` (container escuta em `8080`; compose mapeia `8090`).

## Terraform (hosting GCP)

Root module em `terraform/` (pin **1.16.1**, state `fiap-x-vcosta-tfstate` / prefix `web-admin`):

- Bucket `fiap-x-web-admin-static` (+ logs; website `index.html` + SPA `not_found_page`; `force_destroy` para a demo)
- Backend bucket + Cloud CDN
- HTTPS LB global + IP + cert managed (`admin.vcosta-fiap.online`)
- URL map: HTTP → HTTPS
- DNS A (`admin`) na zona do [`infra-bootstrap`](https://github.com/fiap-x-vcosta/infra-bootstrap)

Apply/destroy **manuais** (`workflow_dispatch`): Actions → `tf-apply` / `tf-destroy`. Só com confirmação explícita (LB tem custo fixo enquanto existir).

Publish dos artefatos Vite → GCS: Actions → **`publish-gcs`** (`workflow_dispatch`; WIF → build → `gsutil rsync` → invalidação CDN). Exige o TF já aplicado. **Não** usa `build-push` / `deploy` de imagem.

```bash
cd terraform
terraform fmt -check
terraform init -backend=false
terraform validate
```

## Fora de escopo

Código de microsserviços, manifests Kubernetes de API e BDD UI (Playwright).
