# Guia para agentes — `web-admin` (FIAP X)

Front SPA React do backoffice do sistema FIAP X. Org [`fiap-x-vcosta`](https://github.com/fiap-x-vcosta).

## Antes de mudar código

1. Não inventar requisito fora do [`docs`](https://github.com/fiap-x-vcosta/docs) + decisões já publicadas na org.
2. **Git:** nunca commit/push direto em `main` — branch → PR → merge humano (ver [`.cursor/rules/git-workflow.mdc`](.cursor/rules/git-workflow.mdc)).
3. Naming: proibida a string que combina o produto com “videos” em camel/kebab/snake. Preferir `fiap-x`, `processamento`, `midia`, `frames`, `web-admin`.
4. README autocontido na org — sem links para material fora do Git da org (ver [`.cursor/rules/org-only-canon.mdc`](.cursor/rules/org-only-canon.mdc)).
5. Canon de produto: [`fiap-x-vcosta/docs`](https://github.com/fiap-x-vcosta/docs).
6. O front consome **somente** o `bff-admin`; não chamar `autenticacao`, `assinatura` ou `upload` direto.

## Layout

| Peça | Papel |
|------|--------|
| `src/api` | Cliente HTTP do `bff-admin` |
| `src/auth` | JWT em `localStorage` + guard de rotas |
| `src/pages` | Login, usuários, planos |
| `src/components` | Layout e UI |
| `src/lib` | Base URL |
| `src/styles` | Tokens FIAP (dark + magenta), alinhados ao `web` |
| `public/` | Assets estáticos do build |
| `Dockerfile` / `nginx.conf` | Build estático + nginx unprivileged `:8080` (`/health`, SPA, proxy `/bff-admin/` no compose) |
| `terraform/` | Bucket + HTTPS LB/CDN + DNS `admin` |
| `.github/workflows/` | CI (`build` + `ci-terraform`); `tf-apply` / `tf-destroy` / `publish-gcs` manuais |
| `.cursor/rules/` | Regras obrigatórias para agentes |

## Regras canônicas (resumo)

- Superfície pública HTML/JS separada da API (`RNF04` / `RNF06`)
- Identidade visual FIAP (dark + magenta) nas telas de produto
- Autorização sempre no `bff-admin`; o front só oculta o que o papel não permite
- Apply/destroy/publish GCP só com confirmação humana
- Smoke canônico via [`e2e`](https://github.com/fiap-x-vcosta/e2e)

## Comandos

```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview

cd terraform
terraform fmt -check
terraform init -backend=false
terraform validate
```
