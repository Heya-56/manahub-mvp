-- Base PRIVÉE des acheteurs (séparée du réseau social) : adresses de livraison.
-- Aucune donnée de carte bancaire ici : les cartes restent chez le prestataire de paiement.
CREATE TABLE adresses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,          -- id du compte dans la base ManaHub (pas de clé étrangère entre bases)
  libelle TEXT NOT NULL,
  destinataire TEXT NOT NULL,
  ligne1 TEXT NOT NULL,
  ligne2 TEXT,
  cp TEXT,
  ville TEXT NOT NULL,
  pays TEXT NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX adresses_user ON adresses (user_id, cree_le);
