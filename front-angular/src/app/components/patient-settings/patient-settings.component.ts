import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../services/auth.service';
import { PatientService } from '../../services/patient.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-patient-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatSelectModule,
    MatDividerModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './patient-settings.component.html',
  styleUrls: ['./patient-settings.component.css']
})
export class PatientSettingsComponent implements OnInit {
  passwordForm!: FormGroup;
  notificationSettings: any = {
    emailNotifications: true,
    smsNotifications: false,
    reminderNotifications: true,
    newsletterNotifications: false
  };

  preferences: any = {
    language: 'fr',
    timezone: 'Europe/Paris',
    dateFormat: 'dd/MM/yyyy'
  };

  loading = false;
  currentUser: any = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private patientService: PatientService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.initPasswordForm();
    this.loadSettings();
  }

  initPasswordForm(): void {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');

    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  loadSettings(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Charger les paramètres depuis le localStorage
    const savedNotifications = localStorage.getItem('notificationSettings');
    if (savedNotifications) {
      this.notificationSettings = JSON.parse(savedNotifications);
    }

    const savedPreferences = localStorage.getItem('userPreferences');
    if (savedPreferences) {
      this.preferences = JSON.parse(savedPreferences);
    }
  }

  changePassword(): void {
    if (this.passwordForm.valid) {
      this.loading = true;

      const passwordData = {
        currentPassword: this.passwordForm.get('currentPassword')?.value,
        newPassword: this.passwordForm.get('newPassword')?.value
      };

      this.patientService.changePassword(passwordData).subscribe({
        next: (response) => {
          this.snackBar.open(response.message, 'Fermer', { duration: 4000 });
          this.passwordForm.reset();
          this.loading = false;
          // Déconnecter l'utilisateur après 3 secondes
          setTimeout(() => {
            this.authService.logout();
          }, 3000);
        },
        error: (error) => {
          console.error('Erreur changement mot de passe:', error);
          this.snackBar.open(error.error?.error || 'Erreur lors du changement de mot de passe', 'Fermer', { duration: 3000 });
          this.loading = false;
        }
      });
    }
  }

  saveNotificationSettings(): void {
    localStorage.setItem('notificationSettings', JSON.stringify(this.notificationSettings));
    this.snackBar.open('Paramètres de notification enregistrés', 'Fermer', { duration: 2000 });
  }

  savePreferences(): void {
    localStorage.setItem('userPreferences', JSON.stringify(this.preferences));
    this.snackBar.open('Préférences enregistrées', 'Fermer', { duration: 2000 });
  }

  exportData(): void {
    this.snackBar.open('Export des données en cours...', 'Fermer', { duration: 2000 });

    this.patientService.exportData().subscribe({
      next: (blob) => {
        // Créer un lien de téléchargement
        const url = globalThis.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `medirdv-export-${Date.now()}.json`;
        link.click();
        globalThis.URL.revokeObjectURL(url);
        this.snackBar.open('Export terminé avec succès', 'Fermer', { duration: 3000 });
      },
      error: (error) => {
        console.error('Erreur export données:', error);
        this.snackBar.open('Erreur lors de l\'export des données', 'Fermer', { duration: 3000 });
      }
    });
  }

  deleteAccount(): void {
    const confirmed = confirm('⚠️ ATTENTION : Cette action est irréversible. Voulez-vous vraiment supprimer votre compte ?');
    if (confirmed) {
      const password = prompt('Veuillez entrer votre mot de passe pour confirmer la suppression :');
      if (password) {
        this.patientService.deleteAccount(password).subscribe({
          next: (response) => {
            this.snackBar.open(response.message, 'Fermer', { duration: 3000 });
            // Déconnecter et rediriger vers la page de connexion
            setTimeout(() => {
              this.authService.logout();
            }, 2000);
          },
          error: (error) => {
            console.error('Erreur suppression compte:', error);
            this.snackBar.open(error.error?.error || 'Erreur lors de la suppression du compte', 'Fermer', { duration: 3000 });
          }
        });
      }
    }
  }

  goBack(): void {
    this.router.navigate(['/patient/dashboard']);
  }
}
