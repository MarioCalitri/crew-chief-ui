import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProfileService } from '../../services/profile.service';
import { DriverProfile } from '../../models/driver-profile.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  private profileService = inject(ProfileService);
  private cdr = inject(ChangeDetectorRef);

  profiles: DriverProfile[] = [];
  selectedProfile: DriverProfile | null = null;
  currentUser = 'Guest';
  loading = false;
  errorMessage = '';

  private readonly imageBaseUrl = 'http://localhost/crew-chief/images';

  ngOnInit(): void {
    this.loadProfiles();
  }

  loadProfiles(): void {
    this.loading = true;
    this.errorMessage = '';

    this.profileService.getProfiles().subscribe({
      next: (data) => {
        this.profiles = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load driver profiles.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  viewDetails(profile: DriverProfile): void {
    this.selectedProfile = profile;
    this.profileService.getProfileById(profile.profileID).subscribe({
      next: (fullProfile) => {
        this.selectedProfile = fullProfile;
      },
      error: () => {
        // Keep the list item if the detail endpoint fails
      }
    });
  }

  backToList(): void {
    this.selectedProfile = null;
  }

  deleteProfile(profile: DriverProfile): void {
  if (!confirm(`Delete driver profile for ${profile.firstName} ${profile.lastName}?`)) {
    return;
  }

  this.profileService.deleteProfile(profile.profileID).subscribe({
    next: () => {
      this.profiles = this.profiles.filter(p => p.profileID !== profile.profileID);
      if (this.selectedProfile?.profileID === profile.profileID) {
        this.selectedProfile = null;
      }
      this.cdr.detectChanges();
    },
    error: () => {
      this.errorMessage = 'Failed to delete driver profile.';
      this.cdr.detectChanges();
    }
  });
}

  getEmail(profile: DriverProfile): string {
    return profile.emailAddress ?? profile.email ?? '';
  }

  getThumbnailUrl(profile: DriverProfile): string {
    if (!profile.imageName) {
      return `${this.imageBaseUrl}/placeholder_100.jpg`;
    }
    return `${this.imageBaseUrl}/${profile.imageName}`;
  }

  getDetailImageUrl(profile: DriverProfile): string {
    if (!profile.imageName) {
      return `${this.imageBaseUrl}/placeholder_400.jpg`;
    }

    const dotIndex = profile.imageName.lastIndexOf('.');
    if (dotIndex === -1) {
      return `${this.imageBaseUrl}/${profile.imageName}`;
    }

    let baseName = profile.imageName.slice(0, dotIndex);
    const ext = profile.imageName.slice(dotIndex);

    if (baseName.endsWith('_100')) {
      baseName = baseName.slice(0, -4);
    }

    return `${this.imageBaseUrl}/${baseName}_400${ext}`;
  }

  onImageError(event: Event, fallbackFile = 'placeholder_100.jpg'): void {
    const img = event.target as HTMLImageElement;
    const fallbackUrl = `${this.imageBaseUrl}/${fallbackFile}`;
    if (img.src !== fallbackUrl) {
      img.src = fallbackUrl;
    }
  }
}