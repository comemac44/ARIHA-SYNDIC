-- ============================================================
-- SYNDIC RÉSIDENCE ARIHA — Schéma Supabase
-- Exécutez ce script dans l'éditeur SQL de Supabase
-- ============================================================

-- TABLE: copropietaires
CREATE TABLE IF NOT EXISTS copropietaires (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  numero_appartement TEXT NOT NULL,
  nom_proprietaire TEXT NOT NULL,
  telephone TEXT,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: cotisations
CREATE TABLE IF NOT EXISTS cotisations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  annee INTEGER NOT NULL UNIQUE,
  montant_total NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: paiements
CREATE TABLE IF NOT EXISTS paiements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cotisation_id UUID REFERENCES cotisations(id) ON DELETE CASCADE,
  copropietaire_id UUID REFERENCES copropietaires(id) ON DELETE CASCADE,
  montant NUMERIC(10,2) NOT NULL,
  date DATE NOT NULL,
  type_paiement TEXT CHECK (type_paiement IN ('avance', 'partiel', 'complet')) DEFAULT 'partiel',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: depenses
CREATE TABLE IF NOT EXISTS depenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  categorie TEXT NOT NULL,
  montant NUMERIC(10,2) NOT NULL,
  description TEXT DEFAULT '',
  statut TEXT CHECK (statut IN ('payé', 'non payé')) DEFAULT 'payé',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- SÉCURITÉ ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Activer RLS sur toutes les tables
ALTER TABLE copropietaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE cotisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE paiements ENABLE ROW LEVEL SECURITY;
ALTER TABLE depenses ENABLE ROW LEVEL SECURITY;

-- Politique: accès public en lecture/écriture (app privée sans auth)
-- Si vous voulez ajouter une authentification plus tard, modifiez ces politiques

CREATE POLICY "allow_all_copropietaires" ON copropietaires FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_cotisations" ON cotisations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_paiements" ON paiements FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_depenses" ON depenses FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- DONNÉES DE DÉMONSTRATION (optionnel — supprimez si non souhaité)
-- ============================================================

INSERT INTO copropietaires (numero_appartement, nom_proprietaire, telephone, email) VALUES
  ('A01', 'Ahmed Benali', '0661234567', 'ahmed@email.com'),
  ('A02', 'Fatima Zohra', '0662345678', NULL),
  ('B01', 'Karim Tazi', NULL, 'karim@email.com'),
  ('B02', 'Nadia Mansouri', '0664567890', NULL),
  ('C01', 'Youssef El Amrani', '0665678901', NULL)
ON CONFLICT DO NOTHING;

INSERT INTO cotisations (annee, montant_total) VALUES
  (2026, 2000.00)
ON CONFLICT (annee) DO NOTHING;

INSERT INTO depenses (date, categorie, montant, description, statut) VALUES
  ('2026-01-20', 'Eau', 450.00, 'Facture LYDEC Janvier', 'payé'),
  ('2026-01-20', 'Électricité', 320.00, 'Facture ONE Janvier', 'payé'),
  ('2026-02-01', 'Femme de ménage', 800.00, 'Salaire Février', 'payé'),
  ('2026-03-10', 'Réparation', 600.00, 'Réparation ascenseur', 'non payé');
