import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RdvService } from '../../services/rdv.service';
import { Patient, Medecin } from '../../models/rdv.model';

@Component({
  selector: 'app-rdv-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule
  ],
  templateUrl: './rdv-create.component.html',
  styleUrl: './rdv-create.component.css'
})
export class RdvCreateComponent implements OnInit {
  rdvForm: FormGroup;
  patients: Patient[] = [];
  medecins: Medecin[] = [];
  loading = false;
  minDate = new Date();

  constructor(
    private fb: FormBuilder,
    private rdvService: RdvService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.rdvForm = this.fb.group({
      patient_id: ['', Validators.required],
      medecin_id: ['', Validators.required],
      date: ['', Validators.required],
      heure: ['', [Validators.required, Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)]],
      type_visite: ['', Validators.required],
      notes: ['']
    });
  }

  ngOnInit() {
    this.loadPatients();
    this.loadMedecins();
  }

  loadPatients() {
    this.rdvService.getAllPatients().subscribe({
      next: (data) => this.patients = data,
      error: (err) => console.error('Erreur patients:', err)
    });
  }

  loadMedecins() {
    this.rdvService.getAllMedecins().subscribe({
      next: (data) => this.medecins = data,
      error: (err) => console.error('Erreur médecins:', err)
    });
  }

  onSubmit() {
    if (this.rdvForm.valid) {
      this.loading = true;

      const formValue = this.rdvForm.value;
      const dateRdv = new Date(formValue.date);
      const [hours, minutes] = formValue.heure.split(':');
      dateRdv.setHours(parseInt(hours), parseInt(minutes), 0);

      const rdvData = {
        patient_id: formValue.patient_id,
        medecin_id: formValue.medecin_id,
        date_rdv: dateRdv.toISOString(),
        type_visite: formValue.type_visite,
        notes: formValue.notes || ''
      };

      this.rdvService.createRendezVous(rdvData).subscribe({
        next: (response) => {
          this.snackBar.open('Rendez-vous créé avec succès !', 'Fermer', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/rendez-vous', response.id]);
        },
        error: (err) => {
          console.error('Erreur création RDV:', err);
          this.snackBar.open('Erreur lors de la création', 'Fermer', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
          this.loading = false;
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/rendez-vous']);
  }
}
