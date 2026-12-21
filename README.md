# ManaHub

Le réseau social local du fenua : les gens, les artisans et les boutiques de Polynésie.
Cloudflare Workers + D1 + R2, rendu côté serveur, sans framework.

- Code : `src/` · Base : `migrations/` · Icônes : `public/` · Ancien prototype statique : `Manahub/`
- Connexion : boutique ManaShop (jeton signé, secret partagé `MANASHOP_SSO_SECRET`) ou Google (OAuth).
- Inscription : pseudo, île, « 18 ans ou plus » et charte obligatoires.
- Fil : Pour moi / Mon île / Fenua, textes + photos (R2), j'aime, réponses, signalement, modération `/admin`, infos officielles épinglées.
- Comptes : commerçant (via ManaShop), acheteur ou partenaire (Google). Île ou « Hors Polynésie » pour les acheteurs du monde entier.
- Langues : français et anglais (`src/i18n.js`) — réglage du compte, sinon langue du navigateur.
- Mon compte (`/compte`) : type de compte, langue, consentement à la géolocalisation, adresses de livraison.
- Données privées des acheteurs (adresses) dans une base séparée `manahub_prive` (liaison `PRIVE`). Aucune carte bancaire n'est stockée : elles resteront chez le prestataire de paiement.

## Portabilité (Cloudflare aujourd'hui, OVHcloud demain)
Tout accès à la base et aux médias passe par `src/store.js`. Pour migrer vers un plus gros cloud (ex. OVH : PostgreSQL managé + Object Storage S3),
on remplace uniquement ce fichier par des adaptateurs ayant la même interface ; les routes ne changent pas. Les quelques tournures propres à SQLite à adapter sont listées en tête de `src/store.js`.

## En local
```
npx wrangler d1 migrations apply DB --local --env test
npx wrangler d1 migrations apply PRIVE --local --env test
npx wrangler dev --env test --port 8810
BASE=http://localhost:8810 bash test/smoke.sh
```
`.dev.vars` (non versionné) : `SESSION_SECRET=…` et `MANASHOP_SSO_SECRET=…`.

## Mise en ligne (compte Cloudflare ManaHub)
1. Créer la base D1 `manahub` et le bucket R2 `manahub-media`, puis mettre l'identifiant de la base dans `wrangler.toml`.
2. Secrets, posés par la propriétaire uniquement : `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MANASHOP_SSO_SECRET`.
3. `npx wrangler d1 migrations apply DB --remote`, `npx wrangler d1 migrations apply PRIVE --remote`, puis `npx wrangler deploy`.
   La base `manahub_prive` existe déjà sur le compte ManaHub (créée le 19/12/2026), ses tables restent à créer avec la commande ci-dessus.
