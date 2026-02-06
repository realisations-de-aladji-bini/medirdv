import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/database';

// Récupérer le profil du patient connecté
export const getPatientProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const patientId = (req as any).user?.patientId;

    if (!userId || !patientId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    // Récupérer les informations du patient
    const patientResult = await pool.query(
      `SELECT p.id, p.nom, p.prenom, p.email, p.telephone, p.date_naissance, p.created_at,
              u.last_login
       FROM patients p
       JOIN user_patients up ON p.id = up.patient_id
       JOIN users u ON up.user_id = u.id
       WHERE p.id = $1 AND u.id = $2`,
      [patientId, userId]
    );

    if (patientResult.rows.length === 0) {
      return res.status(404).json({ error: 'Profil patient non trouvé' });
    }

    const patient = patientResult.rows[0];

    // Compter les rendez-vous du patient
    const statsResult = await pool.query(
      `SELECT 
         COUNT(*) as total_rdv,
         COUNT(*) FILTER (WHERE statut = 'planifie') as rdv_planifies,
         COUNT(*) FILTER (WHERE statut = 'termine') as rdv_termines,
         COUNT(*) FILTER (WHERE statut = 'annule') as rdv_annules
       FROM rendez_vous
       WHERE patient_id = $1`,
      [patientId]
    );

    const stats = statsResult.rows[0];

    // Récupérer les informations de l'utilisateur avec son rôle
    const userResult = await pool.query(
      `SELECT u.email, r.nom as role 
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1`,
      [userId]
    );

    const user = userResult.rows[0];

    res.json({
      patient: {
        id: patient.id,
        nom: patient.nom,
        prenom: patient.prenom,
        email: patient.email,
        telephone: patient.telephone,
        date_naissance: patient.date_naissance,
      },
      user: {
        email: user.email,
        role: user.role,
      },
      stats: {
        total_rdv: parseInt(stats.total_rdv) || 0,
        rdv_a_venir: parseInt(stats.rdv_planifies) || 0,
        rdv_termines: parseInt(stats.rdv_termines) || 0,
        rdv_annules: parseInt(stats.rdv_annules) || 0,
      }
    });
  } catch (error) {
    console.error('Erreur getPatientProfile:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Mettre à jour le profil du patient
export const updatePatientProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const patientId = (req as any).user?.patientId;

    if (!userId || !patientId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    const { telephone, date_naissance } = req.body;

    // Validation
    if (telephone && !/^[0-9]{10}$/.test(telephone)) {
      return res.status(400).json({ error: 'Le téléphone doit contenir exactement 10 chiffres' });
    }

    if (date_naissance && !/^\d{4}-\d{2}-\d{2}$/.test(date_naissance)) {
      return res.status(400).json({ error: 'Format de date invalide (YYYY-MM-DD)' });
    }

    // Construire la requête de mise à jour dynamiquement
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (telephone !== undefined) {
      updates.push(`telephone = $${paramIndex++}`);
      values.push(telephone);
    }

    if (date_naissance !== undefined) {
      updates.push(`date_naissance = $${paramIndex++}`);
      values.push(date_naissance);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Aucune donnée à mettre à jour' });
    }

    // Ajouter l'ID du patient
    values.push(patientId);

    const query = `
      UPDATE patients
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramIndex}
      RETURNING id, nom, prenom, email, telephone, date_naissance, created_at
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur updatePatientProfile:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Changer le mot de passe
export const changePassword = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    const { currentPassword, newPassword } = req.body;

    // Validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Mot de passe actuel et nouveau mot de passe requis' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 8 caractères' });
    }

    // Récupérer l'utilisateur
    const userResult = await pool.query(
      'SELECT id, password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    const user = userResult.rows[0];

    if (!user.password_hash) {
      return res.status(400).json({ error: 'Impossible de changer le mot de passe pour un compte OAuth' });
    }

    // Vérifier le mot de passe actuel
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
    }

    // Hasher le nouveau mot de passe
    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    // Mettre à jour le mot de passe
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newPasswordHash, userId]
    );

    // Invalider toutes les sessions actives
    await pool.query(
      'DELETE FROM sessions WHERE user_id = $1',
      [userId]
    );

    res.json({
      success: true,
      message: 'Mot de passe modifié avec succès. Veuillez vous reconnecter.'
    });
  } catch (error) {
    console.error('Erreur changePassword:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Exporter les données du patient (RGPD)
export const exportPatientData = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const patientId = (req as any).user?.patientId;

    if (!userId || !patientId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    // Récupérer toutes les données du patient
    const patientResult = await pool.query(
      'SELECT * FROM patients WHERE id = $1',
      [patientId]
    );

    const userResult = await pool.query(
      'SELECT id, email, role_id, is_active, last_login, created_at, updated_at FROM users WHERE id = $1',
      [userId]
    );

    const rdvResult = await pool.query(
      `SELECT rv.*, m.nom as medecin_nom, m.prenom as medecin_prenom, m.specialite
       FROM rendez_vous rv
       LEFT JOIN medecins m ON rv.medecin_id = m.id
       WHERE rv.patient_id = $1
       ORDER BY rv.date_rdv DESC`,
      [patientId]
    );

    const exportData = {
      export_date: new Date().toISOString(),
      user: userResult.rows[0] || {},
      patient: patientResult.rows[0] || {},
      rendez_vous: rdvResult.rows || [],
      summary: {
        total_rendez_vous: rdvResult.rows.length,
        membre_depuis: patientResult.rows[0]?.created_at
      }
    };

    // Définir les en-têtes pour le téléchargement
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="medirdv-export-${patientId}-${Date.now()}.json"`);
    
    res.json(exportData);
  } catch (error) {
    console.error('Erreur exportPatientData:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer le compte patient
export const deletePatientAccount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const patientId = (req as any).user?.patientId;

    if (!userId || !patientId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: 'Mot de passe requis pour confirmation' });
    }

    // Vérifier le mot de passe
    const userResult = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    const user = userResult.rows[0];

    if (!user.password_hash) {
      return res.status(400).json({ error: 'Impossible de supprimer un compte OAuth directement' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Mot de passe incorrect' });
    }

    // Commencer une transaction pour supprimer toutes les données liées
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Supprimer les rendez-vous du patient
      await client.query('DELETE FROM rendez_vous WHERE patient_id = $1', [patientId]);

      // Supprimer le lien user_patients
      await client.query('DELETE FROM user_patients WHERE user_id = $1', [userId]);

      // Supprimer les sessions
      await client.query('DELETE FROM sessions WHERE user_id = $1', [userId]);

      // Supprimer le patient
      await client.query('DELETE FROM patients WHERE id = $1', [patientId]);

      // Supprimer l'utilisateur
      await client.query('DELETE FROM users WHERE id = $1', [userId]);

      await client.query('COMMIT');

      res.json({
        success: true,
        message: 'Compte supprimé avec succès'
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erreur deletePatientAccount:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la suppression du compte' });
  }
};
