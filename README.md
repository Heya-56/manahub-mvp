# ManaHub

Le réseau social local du fenua : les gens, les artisans et les boutiques de Polynésie.
Cloudflare Workers + D1 + R2, rendu côté serveur, sans framework.

- Code : `src/` · Base : `migrations/` · Icônes : `public/` · Ancien prototype statique : `Manahub/`
- Connexion : boutique ManaShop (jeton signé, secret partagé `MANASHOP_SSO_SECRET`) ou Google (OAuth).
- Inscription : pseudo, île, « 18 ans ou plus » et charte obligatoires.
- Fil : Pour moi / Mon île / Fenua, textes + photos (R2), j'aime, réponses, signalement, modération `/admin`, infos officielles épinglées.

## En local
```
npx wrangler d1 migrations apply DB --local --env test
npx wrangler dev --env test --port 8810
BASE=http://localhost:8810 bash test/smoke.sh
```
`.dev.vars` (non versionné) : `SESSION_SECRET=…` et `MANASHOP_SSO_SECRET=…`.

## Mise en ligne (compte Cloudflare ManaHub)
1. Créer la base D1 `manahub` et le bucket R2 `manahub-media`, puis mettre l'identifiant de la base dans `wrangler.toml`.
2. Secrets, posés par la propriétaire uniquement : `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MANASHOP_SSO_SECRET`.
3. `npx wrangler d1 migrations apply DB --remote` puis `npx wrangler deploy`.
