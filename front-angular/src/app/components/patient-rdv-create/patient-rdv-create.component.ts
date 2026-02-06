import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RdvService } from '../../services/rdv.service';
import { AuthService } from '../../services/auth.service';
import { Medecin } from '../../models/rdv.model';

@Component({
  selector: 'app-patient-rdv-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './patient-rdv-create.component.html',
  styleUrls: ['./patient-rdv-create.component.css']
})
export class PatientRdvCreateComponent implements OnInit {
  rdvForm: FormGroup;
  medecins: Medecin[] = [];
  loading = false;
  minDate = new Date();

  constructor(
    private fb: FormBuilder,
    private rdvService: RdvService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.rdvForm = this.fb.group({
      medecin_id: ['', Validators.required],
      date_rdv: ['', Validators.required],
      time: ['', Validators.required],
      type_visite: ['consultation', Validators.required],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.loadMedecins();
  }

  loadMedecins(): void {
    this.rdvService.getAllMedecins().subscribe({
      next: (data) => {
        this.medecins = data;
      },
      error: (error) => {
        console.error('Erreur chargement médecins:', error);
        this.snackBar.open('Erreur lors du chargement des médecins', 'Fermer', { duration: 3000 });
      }
    });
  }

  onSubmit(): void {
    if (this.rdvForm.invalid) {
      return;
    }

    const patientId = this.authService.currentUserValue?.patient_id;
    if (!patientId) {
      this.snackBar.open('Erreur: Patient non identifié', 'Fermer', { duration: 3000 });
      return;
    }

    this.loading = true;
    const formValue = this.rdvForm.value;

    // Combiner date et heure
    const dateRdv = new Date(formValue.date_rdv);
    const [hours, minutes] = formValue.time.split(':');
    dateRdv.setHours(parseInt(hours), parseInt(minutes));

    const rdvData = {
      patient_id: patientId,
      medecin_id: formValue.medecin_id,
      date_rdv: dateRdv.toISOString(),
      type_visite: formValue.type_visite,
      notes: formValue.notes || null
    };

    this.rdvService.createRendezVous(rdvData).subscribe({
      next: () => {
        this.snackBar.open('Rendez-vous créé avec succès !', 'Fermer', { duration: 3000 });
        this.router.navigate(['/patient/dashboard']);
      },
      error: (error) => {
        this.loading = false;
        console.error('Erreur création RDV:', error);
        this.snackBar.open('Erreur lors de la création du rendez-vous', 'Fermer', { duration: 5000 });
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/patient/dashboard']);
  }
}
