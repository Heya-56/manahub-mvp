-- ManaHub : réseau social local (Cloudflare D1).
CREATE TABLE utilisateurs (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  pseudo TEXT NOT NULL UNIQUE,
  ile TEXT NOT NULL DEFAULT 'Tahiti',
  bio TEXT,
  avatar TEXT,
  source TEXT NOT NULL,                 -- google | manashop | dev
  verifie INTEGER NOT NULL DEFAULT 0,   -- patenté vérifié par ManaShop
  boutique_url TEXT,
  majeur_le TEXT NOT NULL,              -- déclaration « 18 ans ou plus »
  charte_le TEXT NOT NULL,              -- acceptation de la charte
  suspendu INTEGER NOT NULL DEFAULT 0,
  cree_le TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  auteur_id TEXT NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  texte TEXT NOT NULL,
  photos_json TEXT NOT NULL DEFAULT '[]',
  ile TEXT NOT NULL,
  parent_id TEXT REFERENCES posts(id) ON DELETE CASCADE,
  nb_likes INTEGER NOT NULL DEFAULT 0,
  nb_reponses INTEGER NOT NULL DEFAULT 0,
  masque INTEGER NOT NULL DEFAULT 0,    -- masqué par la modération
  cree_le TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX posts_fil ON posts (parent_id, masque, cree_le DESC);
CREATE INDEX posts_ile ON posts (ile, cree_le DESC);
CREATE INDEX posts_auteur ON posts (auteur_id, cree_le DESC);
CREATE TABLE abonnements (
  suiveur_id TEXT NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  suivi_id TEXT NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  cree_le TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (suiveur_id, suivi_id)
);
CREATE TABLE likes (
  user_id TEXT NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, post_id)
);
CREATE TABLE signalements (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  auteur_id TEXT NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  motif TEXT NOT NULL,
  traite INTEGER NOT NULL DEFAULT 0,
  cree_le TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (post_id, auteur_id)
);
-- Infos officielles épinglées par l'équipe (coupures, alertes météo…).
CREATE TABLE infos (
  id TEXT PRIMARY KEY,
  texte TEXT NOT NULL,
  ile TEXT,                              -- NULL = tout le fenua
  fin TEXT NOT NULL,                     -- date de fin d'affichage
  cree_le TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
