import pool from '../config/database';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Service de validation des règles métier pour les rendez-vous
 * Contexte : Médecine du travail / Prévention
 */
export class RdvValidationService {
  /**
   * Vérifie toutes les règles métier pour un nouveau RDV
   */
  static async validateNewRdv(
    patientId: number,
    medecinId: number,
    dateRdv: Date,
    typeVisite: string
  ): Promise<ValidationResult> {
    const errors: string[] = [];

    // Règle 1: Maximum 3 RDV futurs actifs par patient
    const futursCount = await this.countFutureActiveRdv(patientId);
    if (futursCount >= 3) {
      errors.push('Maximum 3 rendez-vous futurs autorisés par patient');
    }

    // Règle 2: 1 seul RDV par jour par patient
    const sameDayExists = await this.hasRdvOnSameDay(patientId, dateRdv);
    if (sameDayExists) {
      errors.push('Un rendez-vous existe déjà ce jour-là');
    }

    // Règle 3: 1 RDV actif par spécialité
    const specialiteConflict = await this.hasActiveRdvForSpecialite(patientId, medecinId);
    if (specialiteConflict.hasConflict) {
      errors.push(
        `Un rendez-vous actif existe déjà pour la spécialité ${specialiteConflict.specialite}`
      );
    }

    // Règle 4: Vérifier que le créneau n'est pas indisponible
    const creneauIndisponible = await this.isCreneauIndisponible(medecinId, dateRdv);
    if (creneauIndisponible.isIndisponible) {
      errors.push(
        `Le médecin n'est pas disponible à cette date (${creneauIndisponible.motif})`
      );
    }

    // Règle 5: Vérifier les chevauchements horaires pour le médecin
    const hasOverlap = await this.hasTimeOverlap(medecinId, dateRdv);
    if (hasOverlap) {
      errors.push('Un autre rendez-vous est déjà prévu à cet horaire pour ce médecin');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Compte le nombre de RDV futurs actifs (planifié ou confirmé)
   */
  private static async countFutureActiveRdv(patientId: number): Promise<number> {
    const result = await pool.query(
      `SELECT COUNT(*) as count 
       FROM rendez_vous 
       WHERE patient_id = $1 
       AND date_rdv > NOW() 
       AND statut IN ('planifie', 'confirme')`,
      [patientId]
    );
    return parseInt(result.rows[0].count);
  }

  /**
   * Vérifie si un RDV existe déjà le même jour
   */
  private static async hasRdvOnSameDay(
    patientId: number,
    dateRdv: Date
  ): Promise<boolean> {
    const result = await pool.query(
      `SELECT COUNT(*) as count 
       FROM rendez_vous 
       WHERE patient_id = $1 
       AND DATE(date_rdv) = DATE($2::timestamp)
       AND statut IN ('planifie', 'confirme')`,
      [patientId, dateRdv]
    );
    return parseInt(result.rows[0].count) > 0;
  }

  /**
   * Vérifie si un RDV actif existe pour la même spécialité
   */
  private static async hasActiveRdvForSpecialite(
    patientId: number,
    medecinId: number
  ): Promise<{ hasConflict: boolean; specialite?: string }> {
    const result = await pool.query(
      `SELECT m.specialite
       FROM rendez_vous r
       JOIN medecins m ON r.medecin_id = m.id
       WHERE r.patient_id = $1
       AND r.date_rdv > NOW()
       AND r.statut IN ('planifie', 'confirme')
       AND m.specialite = (SELECT specialite FROM medecins WHERE id = $2)
       LIMIT 1`,
      [patientId, medecinId]
    );

    return {
      hasConflict: result.rows.length > 0,
      specialite: result.rows[0]?.specialite,
    };
  }

  /**
   * Vérifie si le créneau est indisponible (congés, absence médecin)
   */
  private static async isCreneauIndisponible(
    medecinId: number,
    dateRdv: Date
  ): Promise<{ isIndisponible: boolean; motif?: string }> {
    const result = await pool.query(
      `SELECT motif 
       FROM creneaux_indisponibles 
       WHERE medecin_id = $1 
       AND $2::timestamp BETWEEN date_debut AND date_fin
       LIMIT 1`,
      [medecinId, dateRdv]
    );

    return {
      isIndisponible: result.rows.length > 0,
      motif: result.rows[0]?.motif,
    };
  }

  /**
   * Vérifie les chevauchements horaires (+/-30 minutes)
   */
  private static async hasTimeOverlap(
    medecinId: number,
    dateRdv: Date
  ): Promise<boolean> {
    const result = await pool.query(
      `SELECT COUNT(*) as count 
       FROM rendez_vous 
       WHERE medecin_id = $1 
       AND statut IN ('planifie', 'confirme')
       AND (
         -- Chevauchement : +/- 30 minutes
         (date_rdv >= $2::timestamp - INTERVAL '30 minutes' 
          AND date_rdv < $2::timestamp + INTERVAL '30 minutes')
       )`,
      [medecinId, dateRdv]
    );
    return parseInt(result.rows[0].count) > 0;
  }

  /**
   * Valide un déplacement de RDV
   */
  static async validateRdvMove(
    rdvId: number,
    newDate: Date,
    patientId: number,
    medecinId: number
  ): Promise<ValidationResult> {
    const errors: string[] = [];

    // Vérifier que le RDV original existe et est actif
    const rdv = await pool.query(
      `SELECT statut FROM rendez_vous WHERE id = $1`,
      [rdvId]
    );

    if (rdv.rows.length === 0) {
      errors.push('Rendez-vous introuvable');
      return { isValid: false, errors };
    }

    if (!['planifie', 'confirme'].includes(rdv.rows[0].statut)) {
      errors.push('Seuls les rendez-vous planifiés ou confirmés peuvent être déplacés');
      return { isValid: false, errors };
    }

    // Valider la nouvelle date avec les règles métier
    // On exclut le RDV actuel des vérifications
    const sameDayCount = await pool.query(
      `SELECT COUNT(*) as count 
       FROM rendez_vous 
       WHERE patient_id = $1 
       AND DATE(date_rdv) = DATE($2::timestamp)
       AND statut IN ('planifie', 'confirme')
       AND id != $3`,
      [patientId, newDate, rdvId]
    );

    if (parseInt(sameDayCount.rows[0].count) > 0) {
      errors.push('Un autre rendez-vous existe déjà ce jour-là');
    }

    // Vérifier créneau indisponible
    const creneauCheck = await this.isCreneauIndisponible(medecinId, newDate);
    if (creneauCheck.isIndisponible) {
      errors.push(`Le médecin n'est pas disponible (${creneauCheck.motif})`);
    }

    // Vérifier chevauchement
    const overlapCount = await pool.query(
      `SELECT COUNT(*) as count 
       FROM rendez_vous 
       WHERE medecin_id = $1 
       AND statut IN ('planifie', 'confirme')
       AND id != $3
       AND (date_rdv >= $2::timestamp - INTERVAL '30 minutes' 
            AND date_rdv < $2::timestamp + INTERVAL '30 minutes')`,
      [medecinId, newDate, rdvId]
    );

    if (parseInt(overlapCount.rows[0].count) > 0) {
      errors.push('Un autre rendez-vous est déjà prévu à cet horaire');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Récupère les statistiques de validation pour un patient
   */
  static async getPatientRdvStats(patientId: number) {
    const stats = await pool.query(
      `SELECT 
        COUNT(*) FILTER (WHERE date_rdv > NOW() AND statut IN ('planifie', 'confirme')) as futurs_actifs,
        COUNT(*) FILTER (WHERE statut = 'termine') as historique,
        COUNT(*) FILTER (WHERE statut = 'annule') as annules,
        COUNT(*) FILTER (WHERE statut = 'deplace') as deplaces
       FROM rendez_vous 
       WHERE patient_id = $1`,
      [patientId]
    );

    return stats.rows[0];
  }
}
