import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RdvService } from '../../services/rdv.service';
import { RendezVousDetail } from '../../models/rdv.model';
import { RdvEditDialogComponent } from '../rdv-edit-dialog/rdv-edit-dialog.component';

@Component({
  selector: 'app-rdv-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './rdv-detail.component.html',
  styleUrl: './rdv-detail.component.css'
})
export class RdvDetailComponent implements OnInit {
  rdv: RendezVousDetail | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private rdvService: RdvService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadRdv(parseInt(id));
    }
  }

  loadRdv(id: number) {
    this.loading = true;
    this.rdvService.getRendezVousById(id).subscribe({
      next: (data) => {
        this.rdv = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement RDV:', err);
        this.loading = false;
        this.snackBar.open('Erreur de chargement', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        this.router.navigate(['/rendez-vous']);
      }
    });
  }

  openEditDialog() {
    if (!this.rdv) return;
    // Empêcher modification si terminé
    if (this.rdv.statut === 'termine') {
      this.snackBar.open('⚠️ Impossible de modifier un RDV terminé', 'Fermer', {
        duration: 3000
      });
      return;
    }

    const dialogRef = this.dialog.open(RdvEditDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { rdv: this.rdv },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.snackBar.open('Rendez-vous modifié avec succès !', 'Fermer', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        // Recharger les données
        if (this.rdv) {
          this.loadRdv(this.rdv.id);
        }
      } else if (result?.success === false && result?.error) {
        this.snackBar.open('Erreur lors de la modification', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }
  getStatutClass(statut: string): string {
    switch (statut) {
      case 'planifie': return 'statut-planifie';
      case 'termine': return 'statut-termine';
      case 'annule': return 'statut-annule';
      default: return '';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'planifie': return 'Planifié';
      case 'termine': return 'Terminé';
      case 'annule': return 'Annulé';
      default: return statut;
    }
  }

  getTypeLabel(type: string): string {
    switch (type) {
      case 'consultation': return 'Consultation';
      case 'prevention': return 'Prévention';
      case 'suivi': return 'Suivi';
      default: return type;
    }
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'consultation': return 'medical_services';
      case 'prevention': return 'health_and_safety';
      case 'suivi': return 'assignment';
      default: return 'event';
    }
  }

  goBack() {
    this.router.navigate(['/rendez-vous']);
  }
}


