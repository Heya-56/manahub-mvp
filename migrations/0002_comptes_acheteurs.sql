-- Comptes acheteurs / partenaires internationaux + langue + consentement géolocalisation.
ALTER TABLE utilisateurs ADD COLUMN type_compte TEXT NOT NULL DEFAULT 'acheteur'; -- acheteur | partenaire | commercant
ALTER TABLE utilisateurs ADD COLUMN langue TEXT;                                   -- fr | en (NULL = selon le navigateur)
ALTER TABLE utilisateurs ADD COLUMN geoloc_ok_le TEXT;                             -- date du consentement, NULL = refusé
UPDATE utilisateurs SET type_compte = 'commercant' WHERE source = 'manashop';
