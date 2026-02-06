import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth.service';
import { PatientService } from '../../services/patient.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-patient-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatSnackBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './patient-profile.component.html',
  styleUrls: ['./patient-profile.component.css']
})
export class PatientProfileComponent implements OnInit {
  profileForm!: FormGroup;
  patientInfo: any = null;
  currentUser: any = null;
  loading = false;
  editMode = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private patientService: PatientService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadProfile();
  }

  initForm(): void {
    this.profileForm = this.fb.group({
      nom: [{ value: '', disabled: true }, Validators.required],
      prenom: [{ value: '', disabled: true }, Validators.required],
      email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      telephone: ['', [Validators.pattern(/^\d{10}$/)]],
      date_naissance: ['']
    });
  }

  loadProfile(): void {
    this.loading = true;
    this.patientService.getProfile().subscribe({
      next: (response) => {
        this.patientInfo = response.profile;

        this.profileForm.patchValue({
          nom: this.patientInfo.nom,
          prenom: this.patientInfo.prenom,
          email: this.patientInfo.email,
          telephone: this.patientInfo.telephone || '',
          date_naissance: this.patientInfo.date_naissance || ''
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement profil:', error);
        this.snackBar.open('Erreur lors du chargement du profil', 'Fermer', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  toggleEditMode(): void {
    this.editMode = !this.editMode;

    if (this.editMode) {
      this.profileForm.get('telephone')?.enable();
      this.profileForm.get('date_naissance')?.enable();
    } else {
      this.profileForm.get('telephone')?.disable();
      this.profileForm.get('date_naissance')?.disable();
      this.loadProfile(); // Recharger pour annuler les changements
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      this.loading = true;

      const updateData = {
        telephone: this.profileForm.get('telephone')?.value || '',
        date_naissance: this.profileForm.get('date_naissance')?.value || ''
      };

      this.patientService.updateProfile(updateData).subscribe({
        next: (response) => {
          this.snackBar.open(response.message, 'Fermer', { duration: 3000 });
          this.editMode = false;
          this.loading = false;
          this.loadProfile();
        },
        error: (error) => {
          console.error('Erreur mise à jour profil:', error);
          this.snackBar.open(error.error?.error || 'Erreur lors de la mise à jour', 'Fermer', { duration: 3000 });
          this.loading = false;
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/patient/dashboard']);
  }

  getInitials(): string {
    if (this.patientInfo?.prenom && this.patientInfo?.nom) {
      return `${this.patientInfo.prenom[0]}${this.patientInfo.nom[0]}`.toUpperCase();
    }
    return 'P';
  }
}
