import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RaceEvent } from '../models/race-event.model';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost/Crew_Chief_API';

  getEvents(userId = 1): Observable<RaceEvent[]> {
    return this.http.get<RaceEvent[]>(`${this.apiUrl}/get_events.php?user_id=${userId}`);
  }

  addEvent(event: RaceEvent): Observable<{ message: string; event: RaceEvent }> {
    return this.http.post<{ message: string; event: RaceEvent }>(
      `${this.apiUrl}/add_event.php`,
      event
    );
  }
deleteEvent(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/delete_events.php`, {
    params: { id: String(id) },
  });
}
}