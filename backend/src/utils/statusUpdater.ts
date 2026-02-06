import pool from '../config/database';

/**
 * Met à jour automatiquement le statut des rendez-vous passés
 * Convertit les RDV avec statut 'planifie' dont la date est passée en 'termine'
 */
export async function updatePastRendezVousStatus(): Promise<void> {
  try {
    const result = await pool.query(
      `UPDATE rendez_vous 
       SET statut = 'termine' 
       WHERE date_rdv < CURRENT_TIMESTAMP 
       AND statut = 'planifie'
       RETURNING id`
    );
    
    if (result.rowCount && result.rowCount > 0) {
      console.log(`${result.rowCount} rendez-vous passés mis à jour automatiquement`);
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour des RDV passés:', error);
  }
}

/**
 * Planifie une tâche périodique pour mettre à jour les statuts
 * Exécute la mise à jour toutes les heures
 */
export function scheduleStatusUpdate(): void {
  // Mise à jour immédiate au démarrage
  updatePastRendezVousStatus();
  
  // Mise à jour toutes les heures (3600000 ms)
  setInterval(() => {
    updatePastRendezVousStatus();
  }, 3600000); // 1 heure
  
  console.log('Mise à jour automatique des statuts RDV planifiée (toutes les heures)');
}
