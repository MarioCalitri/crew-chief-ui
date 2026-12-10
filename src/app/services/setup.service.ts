import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SetupSheet } from '../models/setup.model';

@Injectable({
  providedIn: 'root'
})
export class SetupService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost/crew_chief_API/setups.php';

  getSetups(): Observable<SetupSheet[]> {
    return this.http.get<SetupSheet[]>(this.apiUrl, { withCredentials: true });
  }

  getSetupById(id: number): Observable<SetupSheet> {
    return this.http.get<SetupSheet>(`${this.apiUrl}?id=${id}`, { withCredentials: true });
  }

  createSetup(setup: Omit<SetupSheet, 'id'>): Observable<{ id: number; message: string }> {
    return this.http.post<{ id: number; message: string }>(this.apiUrl, setup, {
      withCredentials: true
    });
  }

  updateSetup(id: number, setup: Omit<SetupSheet, 'id'>): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}?id=${id}`, setup, {
      withCredentials: true
    });
  }

  deleteSetup(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}?id=${id}`, {
      withCredentials: true
    });
  }
}