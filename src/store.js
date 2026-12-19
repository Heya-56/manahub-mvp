// Couche de portabilité : tout le code parle à `env.DB`, `env.PRIVE` et `env.MEDIA`
// à travers ces adaptateurs, jamais directement au fournisseur cloud.
//
// Aujourd'hui : Cloudflare D1 (SQLite) et R2, offres gratuites.
// Demain (ex. OVHcloud) : on remplace UNIQUEMENT ce fichier par un adaptateur
//   - SQL   → PostgreSQL managé, en gardant la même interface :
//             db.prepare(sql).bind(...args).first() / .all() / .run(), db.batch([...])
//   - Médias → stockage objet compatible S3 (OVH Object Storage), même interface :
//             put(key, body, opts) / get(key) / delete(key)
// Les routes (src/index.js) ne changent pas.
//
// Points SQL propres à SQLite à adapter lors d'une migration vers PostgreSQL
// (tous regroupés dans les migrations et dans src/index.js) :
//   - strftime('%Y-%m-%dT%H:%M:%fZ','now')  → to_char(now() at time zone 'utc', ...)
//   - INSERT OR IGNORE                       → INSERT ... ON CONFLICT DO NOTHING
//   - MAX(a, b) à deux arguments             → GREATEST(a, b)
//   - paramètres ?1 / ?                      → $1, $2 (l'adaptateur peut les traduire)

// Adaptateur SQL : D1 a déjà l'interface cible, on la transmet telle quelle.
function sqlD1(binding) {
  if (!binding) return null;
  return {
    prepare: (sql) => binding.prepare(sql),
    batch: (stmts) => binding.batch(stmts),
  };
}

// Adaptateur médias : R2 a déjà l'interface cible.
function objetsR2(bucket) {
  if (!bucket) return null;
  return {
    put: (key, body, opts) => bucket.put(key, body, opts),
    get: (key) => bucket.get(key),
    delete: (key) => bucket.delete(key),
  };
}

// Point d'entrée unique : à appeler une fois par requête.
export function stockage(env) {
  return {
    ...env,
    DB: sqlD1(env.DB),          // réseau social (public)
    PRIVE: sqlD1(env.PRIVE),    // données privées des acheteurs (adresses…), base séparée
    MEDIA: objetsR2(env.MEDIA),
  };
}
