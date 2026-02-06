import { Request, Response } from 'express';
import pool from '../config/database';
import { RdvValidationService } from '../services/rdvValidation.service';

// Obtenir tous les rendez-vous avec détails
export const getAllRendezVous = async (req: Request, res: Response) => {
  try {
    const { statut, type_visite } = req.query;
    
    let query = `
      SELECT 
        rv.*,
        p.nom as patient_nom,
        p.prenom as patient_prenom,
        m.nom as medecin_nom,
        m.prenom as medecin_prenom,
        m.specialite as medecin_specialite
      FROM rendez_vous rv
      JOIN patients p ON rv.patient_id = p.id
      JOIN medecins m ON rv.medecin_id = m.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    
    if (statut) {
      params.push(statut);
      query += ` AND rv.statut = $${params.length}`;
    }
    
    if (type_visite) {
      params.push(type_visite);
      query += ` AND rv.type_visite = $${params.length}`;
    }
    
    query += ' ORDER BY rv.date_rdv ASC';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur getAllRendezVous:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir un rendez-vous par ID
export const getRendezVousById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT 
        rv.*,
        p.nom as patient_nom,
        p.prenom as patient_prenom,
        p.email as patient_email,
        m.nom as medecin_nom,
        m.prenom as medecin_prenom,
        m.specialite as medecin_specialite
      FROM rendez_vous rv
      JOIN patients p ON rv.patient_id = p.id
      JOIN medecins m ON rv.medecin_id = m.id
      WHERE rv.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur getRendezVousById:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Créer un rendez-vous avec validation des règles métier
export const createRendezVous = async (req: Request, res: Response) => {
  try {
    let { patient_id, medecin_id, date_rdv, type_visite, notes } = req.body;
    
    // Si l'utilisateur est un patient, utiliser son propre patient_id
    if ((req as any).user?.role === 'patient' && (req as any).user?.patientId) {
      patient_id = (req as any).user.patientId;
    }

    // Validation des champs requis
    if (!patient_id || !medecin_id || !date_rdv || !type_visite) {
      return res.status(400).json({
        error: 'Validation échouée',
        details: ['Tous les champs obligatoires doivent être remplis (médecin, date, type de visite)'],
      });
    }
    
    // Validation des règles métier
    const validation = await RdvValidationService.validateNewRdv(
      patient_id,
      medecin_id,
      new Date(date_rdv),
      type_visite
    );

    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation échouée',
        details: validation.errors,
      });
    }

    // Créer le RDV si validation OK
    const result = await pool.query(
      `INSERT INTO rendez_vous (patient_id, medecin_id, date_rdv, type_visite, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [patient_id, medecin_id, date_rdv, type_visite, notes]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erreur createRendezVous:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Mettre à jour un rendez-vous
export const updateRendezVous = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { patient_id, medecin_id, date_rdv, type_visite, statut, notes } = req.body;
    
    const result = await pool.query(
      `UPDATE rendez_vous 
       SET patient_id = COALESCE($1, patient_id),
           medecin_id = COALESCE($2, medecin_id),
           date_rdv = COALESCE($3, date_rdv),
           type_visite = COALESCE($4, type_visite),
           statut = COALESCE($5, statut),
           notes = COALESCE($6, notes)
       WHERE id = $7
       RETURNING *`,
      [patient_id, medecin_id, date_rdv, type_visite, statut, notes, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur updateRendezVous:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir les statistiques
export const getStats = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total_rdv,
        COUNT(*) FILTER (WHERE statut = 'planifie') as rdv_planifies,
        COUNT(*) FILTER (WHERE statut = 'termine') as rdv_termines,
        (SELECT COUNT(DISTINCT id) FROM patients) as total_patients
      FROM rendez_vous
    `);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur getStats:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir les patients
export const getAllPatients = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM patients ORDER BY nom, prenom');
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur getAllPatients:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir les médecins
export const getAllMedecins = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM medecins ORDER BY nom, prenom');
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur getAllMedecins:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir les rendez-vous d'un patient spécifique (pour l'interface patient)
export const getPatientRendezVous = async (req: Request, res: Response) => {
  try {
    const patientId = (req as any).user?.patientId;
    
    if (!patientId) {
      return res.status(403).json({ error: 'Patient non identifié' });
    }

    const result = await pool.query(
      `SELECT 
        rv.*,
        m.nom as medecin_nom,
        m.prenom as medecin_prenom,
        m.specialite as medecin_specialite
      FROM rendez_vous rv
      JOIN medecins m ON rv.medecin_id = m.id
      WHERE rv.patient_id = $1
      ORDER BY rv.date_rdv DESC`,
      [patientId]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur getPatientRendezVous:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir les rendez-vous d'un médecin spécifique (pour l'interface médecin)
export const getMedecinRendezVous = async (req: Request, res: Response) => {
  try {
    const medecinId = (req as any).user?.medecinId;
    
    if (!medecinId) {
      return res.status(403).json({ error: 'Médecin non identifié' });
    }

    const result = await pool.query(
      `SELECT 
        rv.*,
        p.nom as patient_nom,
        p.prenom as patient_prenom,
        p.email as patient_email,
        p.telephone as patient_telephone
      FROM rendez_vous rv
      JOIN patients p ON rv.patient_id = p.id
      WHERE rv.medecin_id = $1
      ORDER BY rv.date_rdv ASC`,
      [medecinId]
    );
    
    // Restructurer pour inclure un objet patient
    const rdvWithPatient = result.rows.map(row => {
      const { patient_nom, patient_prenom, patient_email, patient_telephone, ...rdvData } = row;
      return {
        ...rdvData,
        patient: {
          nom: patient_nom,
          prenom: patient_prenom,
          email: patient_email,
          telephone: patient_telephone
        }
      };
    });
    
    res.json(rdvWithPatient);
  } catch (error) {
    console.error('Erreur getMedecinRendezVous:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Déplacer un rendez-vous (avec traçabilité)
export const moveRendezVous = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { new_date, motif } = req.body;

    // Récupérer les infos du RDV original
    const rdvOriginal = await pool.query(
      `SELECT patient_id, medecin_id, date_rdv, type_visite, notes 
       FROM rendez_vous 
       WHERE id = $1`,
      [id]
    );

    if (rdvOriginal.rows.length === 0) {
      return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    }

    const { patient_id, medecin_id, type_visite, notes } = rdvOriginal.rows[0];

    // Valider le déplacement
    const validation = await RdvValidationService.validateRdvMove(
      parseInt(id),
      new Date(new_date),
      patient_id,
      medecin_id
    );

    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Déplacement impossible',
        details: validation.errors,
      });
    }

    // Transaction: marquer l'ancien comme 'deplace' et créer le nouveau
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Marquer l'ancien RDV comme déplacé
      await client.query(
        `UPDATE rendez_vous 
         SET statut = 'deplace', 
             notes = COALESCE(notes || E'\n', '') || 'Déplacé le ' || NOW()::date || ': ' || $2
         WHERE id = $1`,
        [id, motif || 'Demande de déplacement']
      );

      // Créer le nouveau RDV avec référence au parent
      const newRdv = await client.query(
        `INSERT INTO rendez_vous 
         (patient_id, medecin_id, date_rdv, type_visite, notes, rdv_parent_id, statut)
         VALUES ($1, $2, $3, $4, $5, $6, 'planifie')
         RETURNING *`,
        [
          patient_id,
          medecin_id,
          new_date,
          type_visite,
          (notes || '') + `\nRDV déplacé depuis le ${rdvOriginal.rows[0].date_rdv}`,
          id,
        ]
      );

      await client.query('COMMIT');

      res.json({
        message: 'Rendez-vous déplacé avec succès',
        oldRdv: { id, statut: 'deplace' },
        newRdv: newRdv.rows[0],
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erreur moveRendezVous:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir les statistiques de validation pour un patient
export const getPatientRdvStats = async (req: Request, res: Response) => {
  try {
    const { patientId } = req.params;
    const stats = await RdvValidationService.getPatientRdvStats(parseInt(patientId));
    res.json(stats);
  } catch (error) {
    console.error('Erreur getPatientRdvStats:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};