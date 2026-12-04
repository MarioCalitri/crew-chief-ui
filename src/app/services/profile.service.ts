import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DriverProfile } from '../models/driver-profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
    private apiUrl = 'http://localhost/Crew_Chief_API';

  getProfiles(): Observable<DriverProfile[]> {
    return this.http.get<DriverProfile[]>(`${this.apiUrl}/get_profiles.php`, {
      withCredentials: true
    });
  }

  getProfileById(profileId: number): Observable<DriverProfile> {
    return this.http.get<DriverProfile>(`${this.apiUrl}/get_profile_details.php`, {
      params: { profile_id: profileId.toString() },
      withCredentials: true
    });
  }

  addProfile(formData: FormData): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${this.apiUrl}/add_profile.php`,
      formData,
      { withCredentials: true }
    );
  }

updateProfile(formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/update_profile.php`, formData, {
    withCredentials: true
  });
}

  deleteProfile(profileId: number): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${this.apiUrl}/delete_profile.php`,
      { profile_id: profileId },
      { withCredentials: true }
    );
  }
}