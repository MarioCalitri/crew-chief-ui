import { Component, OnInit, inject, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-profile-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile-form.component.html',
  styleUrl: './profile-form.component.css'
})
export class ProfileFormComponent implements OnInit {
  private profileService = inject(ProfileService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  isEditMode = false;
  profileId: number | null = null;

  firstName = '';
  lastName = '';
  teamName = '';
  emailAddress = '';
  carType = '';
  existingImage = '';

  selectedFile: File | null = null;
  imagePreview: string | null = null;
  errorMessage = '';
  saving = false;

  private readonly imageBaseUrl = 'http://localhost/crew-chief/images';

  ngOnInit(): void {
    const paramMap = this.route.snapshot.paramMap;
    const idParam =
      paramMap.get('id') ??
      paramMap.get('profileId') ??
      paramMap.get('profileID');

    if (idParam) {
      this.isEditMode = true;
      this.profileId = Number(idParam);
      this.loadProfile(this.profileId);
    }
  }

  loadProfile(id: number): void {
    this.profileService.getProfileById(id).subscribe({
      next: (profile: any) => {
        const record = Array.isArray(profile) ? profile[0] : profile;

        if (!record) {
          this.errorMessage = 'Profile record was empty.';
          this.cdr.detectChanges();
          return;
        }

        this.firstName = record.firstName ?? record.first_name ?? '';
        this.lastName = record.lastName ?? record.last_name ?? '';
        this.teamName = record.teamName ?? record.team_name ?? '';
        this.emailAddress = record.emailAddress ?? record.email_address ?? record.email ?? '';
        this.carType = record.carType ?? record.car_type ?? '';
        this.existingImage = record.imageName ?? record.image_name ?? '';

        if (this.existingImage) {
          this.imagePreview = `${this.imageBaseUrl}/${this.existingImage}`;
        }

        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load profile for editing.';
        this.cdr.detectChanges();
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.selectedFile = input.files[0];

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(this.selectedFile);
  }

@ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  onSubmit(): void {
    if (!this.firstName.trim() || !this.lastName.trim()) {
      this.errorMessage = 'First name and last name are required.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const formData = new FormData();
    formData.append('firstName', this.firstName.trim());
    formData.append('lastName', this.lastName.trim());
    formData.append('teamName', this.teamName.trim());
    formData.append('emailAddress', this.emailAddress.trim());
    formData.append('carType', this.carType.trim());

    if (this.isEditMode && this.profileId) {
      formData.append('profileID', String(this.profileId));
      formData.append('profile_id', String(this.profileId));
      formData.append('existing_image', this.existingImage || '');
    }

    const fileToUpload = this.selectedFile ?? this.fileInput?.nativeElement?.files?.[0] ?? null;
    if (fileToUpload) {
      formData.append('profileImage', fileToUpload);
    }

    const request$ = this.isEditMode
      ? this.profileService.updateProfile(formData)
      : this.profileService.addProfile(formData);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/profile']);
      },
      error: (err) => {
        console.error('Error saving driver profile:', err);
        this.errorMessage = err?.error?.error || 'Error updating driver profile.';
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }
}
