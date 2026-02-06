import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { Router, RouterModule } from '@angular/router';
import { StatsService } from '../../services/stats.service';
import { RdvService } from '../../services/rdv.service';
import { Stats, RendezVousDetail } from '../../models/rdv.model';
import { PatientsDialogComponent } from '../patients-dialog/patients-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    RouterModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  stats: Stats | null = null;
  upcomingRdv: RendezVousDetail[] = [];

  constructor(
    private statsService: StatsService,
    private rdvService: RdvService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadStats();
    this.loadUpcomingRdv();
  }

  loadStats() {
    this.statsService.getStats().subscribe({
      next: (data) => this.stats = data,
      error: (err) => console.error('Erreur stats:', err)
    });
  }

  loadUpcomingRdv() {
    this.rdvService.getAllRendezVous({ statut: 'planifie' }).subscribe({
      next: (data) => {
        this.upcomingRdv = data
          .filter(rdv => new Date(rdv.date_rdv) > new Date())
          .sort((a, b) => new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime())
          .slice(0, 5);
      },
      error: (err) => console.error('Erreur RDV:', err)
    });
  }

  // Navigation vers la liste avec filtres
  navigateToAllRdv() {
    this.router.navigate(['/rendez-vous']);
  }

  navigateToPlanifies() {
    this.router.navigate(['/rendez-vous'], {
      queryParams: { statut: 'planifie' }
    });
  }

  navigateToTermines() {
    this.router.navigate(['/rendez-vous'], {
      queryParams: { statut: 'termine' }
    });
  }

  // Ouvrir modale patients
  showPatients() {
    this.rdvService.getAllPatients().subscribe({
      next: (patients) => {
        this.dialog.open(PatientsDialogComponent, {
          width: '600px',
          data: { patients }
        });
      },
      error: (err) => console.error('Erreur patients:', err)
    });
  }
}
