
-- ******************************************************************************
-- MEDIRDV v2.1 - Script de création et seed de la base de données
-- ******************************************************************************
-- Ce script crée toutes les tables nécessaires et insère les données de test
-- Exécution : sudo -u postgres psql -d medirdv -f seed-medirdv.sql
-- ******************************************************************************

-- Suppression des tables existantes (CASCADE pour les dépendances)
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS user_medecins CASCADE;
DROP TABLE IF EXISTS user_patients CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS rendez_vous CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS medecins CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- ******************************************************************************
-- SECTION 1: CRÉATION DES TABLES
-- ******************************************************************************

-- Table des rôles
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Patients
CREATE TABLE patients (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(30) NOT NULL,
    prenom VARCHAR(30) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    telephone VARCHAR(20),
    date_naissance DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Médecins
CREATE TABLE medecins (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(30) NOT NULL,
    prenom VARCHAR(30) NOT NULL,
    specialite VARCHAR(30),
    email VARCHAR(150) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des utilisateurs (authentification)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    oauth_provider VARCHAR(50),
    oauth_id VARCHAR(255),
    role_id INTEGER REFERENCES roles(id),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table de liaison users-patients
CREATE TABLE user_patients (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, patient_id)
);

-- Table de liaison users-médecins
CREATE TABLE user_medecins (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    medecin_id INTEGER REFERENCES medecins(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, medecin_id)
);

-- Table des sessions (refresh tokens)
CREATE TABLE sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Rendez-vous
CREATE TABLE rendez_vous (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
    medecin_id INTEGER REFERENCES medecins(id) ON DELETE CASCADE,
    date_rdv TIMESTAMP NOT NULL,
    type_visite VARCHAR(50) NOT NULL,
    statut VARCHAR(20) DEFAULT 'planifie' CHECK (statut IN ('planifie', 'confirme', 'termine', 'annule', 'deplace')),
    notes TEXT,
    rdv_parent_id INTEGER REFERENCES rendez_vous(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des créneaux indisponibles (congés, absences des médecins)
CREATE TABLE creneaux_indisponibles (
    id SERIAL PRIMARY KEY,
    medecin_id INTEGER REFERENCES medecins(id) ON DELETE CASCADE,
    date_debut TIMESTAMP NOT NULL,
    date_fin TIMESTAMP NOT NULL,
    motif VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (date_fin > date_debut)
);

-- *******************************
-- SECTION 2: INDEX ET FONCTIONS
-- *******************************

-- Index pour améliorer les performances
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_oauth ON users(oauth_provider, oauth_id);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(refresh_token);
CREATE INDEX idx_rendez_vous_patient ON rendez_vous(patient_id);
CREATE INDEX idx_rendez_vous_medecin ON rendez_vous(medecin_id);
CREATE INDEX idx_rendez_vous_date ON rendez_vous(date_rdv);
CREATE INDEX idx_rendez_vous_statut ON rendez_vous(statut);
CREATE INDEX idx_rendez_vous_parent ON rendez_vous(rdv_parent_id);
CREATE INDEX idx_creneaux_medecin ON creneaux_indisponibles(medecin_id);
CREATE INDEX idx_creneaux_dates ON creneaux_indisponibles(date_debut, date_fin);

-- Fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers pour updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medecins_updated_at BEFORE UPDATE ON medecins
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rendez_vous_updated_at BEFORE UPDATE ON rendez_vous
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Fonction pour mettre à jour automatiquement le statut des RDV passés
CREATE OR REPLACE FUNCTION update_rdv_statut_if_passed()
RETURNS TRIGGER AS $$
BEGIN
    -- Si le RDV est dans le passé et a le statut 'planifie' ou 'confirme', le passer à 'termine'
    IF NEW.date_rdv < CURRENT_TIMESTAMP AND NEW.statut IN ('planifie', 'confirme') THEN
        NEW.statut := 'termine';
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger qui s'exécute avant insertion ou mise à jour d'un rendez-vous
CREATE TRIGGER check_rdv_statut_on_save BEFORE INSERT OR UPDATE ON rendez_vous
    FOR EACH ROW EXECUTE FUNCTION update_rdv_statut_if_passed();

-- Mise à jour immédiate de tous les RDV passés existants
UPDATE rendez_vous 
SET statut = 'termine' 
WHERE date_rdv < CURRENT_TIMESTAMP AND statut = 'planifie';

-- *****************************************
-- SECTION 3: INSERTION DES DONNÉES DE TEST
-- *****************************************

-- Insérer les rôles de base
INSERT INTO roles (nom, description) VALUES
('admin', 'Administrateur du système'),
('medecin', 'Médecin - Accès complet à la gestion des rendez-vous'),
('patient', 'Patient - Peut prendre et consulter ses rendez-vous');

-- Données de test - Médecins
INSERT INTO medecins (nom, prenom, specialite, email) VALUES
('Durand', 'Alexandre', 'Médecine du travail', 'alexandre.durand@prototype.test'),
('Lefevre', 'Camille', 'Médecine générale', 'camille.lefevre@prototype.test'),
('Moreau', 'Sophie', 'Ergonomie', 'sophie.moreau@prototype.test'),
('Bernard', 'Julien', 'Ergonomie', 'julien.bernard@prototype.test'),
('Rousseau', 'Clara', 'Prévention santé', 'clara.rousseau@prototype.test');
-- Données de test - Patients
INSERT INTO patients (nom, prenom, email, telephone, date_naissance) VALUES
('Patient', 'Alpha', 'alpha.patient@prototype.test', '0600000001', '1992-04-12'),
('Patient', 'Beta', 'beta.patient@prototype.test', '0600000002', '1988-09-30'),
('Patient', 'Gamma', 'gamma.patient@prototype.test', '0600000003', '1995-01-18'),
('Patient', 'Delta', 'delta.patient@prototype.test', '0600000004', '1990-06-07'),
('Patient', 'Epsilon', 'epsilon.patient@prototype.test', '0600000005', '1985-11-22'),
('Patient', 'Zeta', 'zeta.patient@prototype.test', '0600000006', '1998-02-03');
-- Données de test - Créneaux indisponibles (congés médecins)
INSERT INTO creneaux_indisponibles (medecin_id, date_debut, date_fin, motif) VALUES
-- Dr Durand en congés de Noël
(1, '2025-12-24 00:00:00', '2026-01-02 23:59:59', 'Congés annuels'),
-- Dr Martin en formation
(2, '2025-12-16 00:00:00', '2025-12-17 23:59:59', 'Formation continue'),
-- Dr Bernard absent
(3, '2026-01-06 00:00:00', '2026-01-10 23:59:59', 'Absence maladie');

-- Données de test - Rendez-vous avec scénarios réalistes
-- Note: Les RDV avec date passée seront automatiquement marqués 'termine' par le trigger
INSERT INTO rendez_vous (patient_id, medecin_id, date_rdv, type_visite, statut, notes, rdv_parent_id) VALUES
-- Patient Alpha (ID=1) : historique riche + scénarios variés
(1, 1, '2025-08-12 09:00:00', 'consultation', 'termine', 'Visite périodique réglementaire', NULL),
(1, 3, '2025-10-05 14:00:00', 'prevention', 'termine', 'Sensibilisation ergonomique', NULL),
(1, 1, '2025-12-20 10:30:00', 'consultation', 'confirme', 'Visite de suivi confirmée par patient', NULL),

-- Patient Beta (ID=2) : RDV déplacé (traçabilité)
(2, 2, '2025-09-15 11:00:00', 'consultation', 'termine', 'Consultation de prévention', NULL),
(2, 4, '2025-12-15 09:30:00', 'consultation', 'deplace', 'RDV initial déplacé par patient', NULL),
(2, 4, '2026-01-08 09:30:00', 'consultation', 'planifie', 'RDV déplacé - nouvelle date', 5),

-- Patient Gamma (ID=3) : 2 RDV futurs différentes spécialités
(3, 5, '2025-12-18 15:00:00', 'prevention', 'confirme', 'Dépistage collectif confirmé', NULL),
(3, 2, '2026-01-15 10:00:00', 'consultation', 'planifie', 'Consultation cardiologie', NULL),

-- Patient Delta (ID=4) : uniquement historique
(4, 1, '2025-07-22 10:00:00', 'consultation', 'termine', 'Visite initiale', NULL),
(4, 3, '2025-09-10 14:00:00', 'suivi', 'termine', 'Suivi ergonomique', NULL),

-- Patient Epsilon (ID=5) : 3 RDV futurs (limite atteinte)
(5, 3, '2025-12-22 09:00:00', 'consultation', 'confirme', 'Visite annuelle confirmée', NULL),
(5, 3, '2026-02-10 14:30:00', 'suivi', 'planifie', 'Suivi ergonomique', NULL),
(5, 5, '2026-03-05 11:00:00', 'prevention', 'planifie', 'Prévention auditive', NULL),

-- Patient Zeta (ID=6) : RDV annulé + nouveau RDV
(6, 1, '2025-11-20 10:00:00', 'consultation', 'annule', 'Annulé par patient (maladie)', NULL),
(6, 1, '2025-12-28 14:00:00', 'consultation', 'planifie', 'Nouveau RDV après annulation', NULL);

-- *********************************************
-- SECTION 4: CRÉATION DES COMPTES UTILISATEURS
-- *********************************************

-- Hash bcrypt pour le mot de passe "password123" (10 salt rounds)
-- Généré avec : bcrypt.hash('password123', 10)
DO $$
DECLARE
    v_password_hash VARCHAR(255) := '$2b$10$wW68f1oInoSKvgOh7R.luOP6Hq7aQkLtrCmKaxogQzis53dB5ds5i';
    v_role_medecin INTEGER;
    v_role_patient INTEGER;
    v_role_admin INTEGER;
    v_user_id INTEGER;
BEGIN
    -- Récupérer les IDs des rôles
    SELECT id INTO v_role_medecin FROM roles WHERE nom = 'medecin';
    SELECT id INTO v_role_patient FROM roles WHERE nom = 'patient';
    SELECT id INTO v_role_admin FROM roles WHERE nom = 'admin';

    -- Créer les comptes médecins et les lier
    FOR i IN 1..5 LOOP
        INSERT INTO users (email, password_hash, role_id, is_active)
        SELECT email, v_password_hash, v_role_medecin, TRUE
        FROM medecins WHERE id = i
        RETURNING id INTO v_user_id;
        
        INSERT INTO user_medecins (user_id, medecin_id)
        VALUES (v_user_id, i);
    END LOOP;

    -- Créer les comptes patients et les lier
    FOR i IN 1..6 LOOP
        INSERT INTO users (email, password_hash, role_id, is_active)
        SELECT email, v_password_hash, v_role_patient, TRUE
        FROM patients WHERE id = i
        RETURNING id INTO v_user_id;
        
        INSERT INTO user_patients (user_id, patient_id)
        VALUES (v_user_id, i);
    END LOOP;

    -- Créer le compte administrateur
    INSERT INTO users (email, password_hash, role_id, is_active)
    VALUES ('admin@medirdv.com', v_password_hash, v_role_admin, TRUE);

END $$;

-- ============================================================================
-- SECTION 5: MESSAGE DE CONFIRMATION
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '====================================================================';
    RAISE NOTICE '           Base de données MediRDV v2.1 initialisée avec succès !';
    RAISE NOTICE '====================================================================';
    RAISE NOTICE '';
    RAISE NOTICE '  STATISTIQUES :';
    RAISE NOTICE '   * 9 tables créées avec relations CASCADE pour intégrité référentielle';
    RAISE NOTICE '   * 11 index pour optimisation des requêtes';
    RAISE NOTICE '   * 5 triggers pour mise à jour automatique';
    RAISE NOTICE '   * 12 utilisateurs créés (5 médecins + 6 patients + 1 admin)';
    RAISE NOTICE '   * 16 rendez-vous de test avec scénarios variés';
    RAISE NOTICE '   * 3 créneaux indisponibles (congés, formations)';
    RAISE NOTICE '';
    RAISE NOTICE '   COMPTES DE TEST (mot de passe : password123) :';
    RAISE NOTICE '';
    RAISE NOTICE '   ADMINISTRATEUR :';
    RAISE NOTICE '      * admin@medirdv.com';
    RAISE NOTICE '';
    RAISE NOTICE '   MÉDECINS (5 comptes) :';
    RAISE NOTICE '      * alexandre.durand@prototype.test - Dr Alexandre Durand (Médecine du travail)';
    RAISE NOTICE '      * camille.lefevre@prototype.test - Dr Camille Lefevre (Médecine générale)';
    RAISE NOTICE '      * sophie.moreau@prototype.test - Dr Sophie Moreau (Ergonomie)';
    RAISE NOTICE '      * julien.bernard@prototype.test - Dr Julien Bernard (Ergonomie)';
    RAISE NOTICE '      * clara.rousseau@prototype.test - Dr Clara Rousseau (Prévention santé)';
    RAISE NOTICE '';
    RAISE NOTICE '    PATIENTS (6 comptes) :';
    RAISE NOTICE '      * alpha.patient@prototype.test - Patient Alpha';
    RAISE NOTICE '      * beta.patient@prototype.test - Patient Beta';
    RAISE NOTICE '      * gamma.patient@prototype.test - Patient Gamma';
    RAISE NOTICE '      * delta.patient@prototype.test - Patient Delta';
    RAISE NOTICE '      * epsilon.patient@prototype.test - Patient Epsilon';
    RAISE NOTICE '      * zeta.patient@prototype.test - Patient Zeta';
    RAISE NOTICE '';
    RAISE NOTICE ' APPLICATION :';
    RAISE NOTICE '   * Backend API : http://localhost:3000';
    RAISE NOTICE '   * Frontend React : http://localhost:5173';
    RAISE NOTICE '====================================================================';
    RAISE NOTICE '';
END $$;


-- Commande pour exécuter ce script :
-- sudo -u postgres psql -d medirdv -f seed-medirdv.sql 