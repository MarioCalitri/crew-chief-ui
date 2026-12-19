import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface LapEntry {
  lapNumber: number;
  timeSeconds: number;
  sector1?: number;
  sector2?: number;
  flagStatus?: 'Green' | 'Yellow' | 'Checkered';
  timestamp: string;
}

export interface TimingSession {
  eventId: number;
  track: string;
  sessionName: string;
  carNumber: string;
  date: string;
  laps: LapEntry[];
}

@Injectable({
  providedIn: 'root',
})
export class LapTimesService {
private buildLaps(
    totalLaps: number,
    startTime: string,
    basePace: number,
    seed: number,
    yellowLaps: number[] = []
  ): LapEntry[] {
    const laps: LapEntry[] = [];
    const [h, m, s] = startTime.split(':').map(Number);
    let elapsedSeconds = h * 3600 + m * 60 + s;

    // Pick a target "sweet-spot" lap per session (after lap 2, before the last lap)
    const peakLap = 3 + ((seed * 7 + totalLaps) % Math.max(3, totalLaps - 3));

    for (let lap = 1; lap <= totalLaps; lap++) {
      let flagStatus: 'Green' | 'Yellow' | 'Checkered' = 'Green';
      let timeSeconds: number;

      if (yellowLaps.includes(lap)) {
        flagStatus = 'Yellow';
        timeSeconds = Number((24.2 + ((lap + seed) % 4) * 0.45).toFixed(3));
      } else {
        const startPenalty = lap === 1 ? 1.15 : lap === 2 ? 0.25 : 0;
        const distanceFromPeak = Math.abs(lap - peakLap);
        const stintCurve = Math.min(0.65, distanceFromPeak * 0.022);

        // Pseudo-random jitter per lap & session seed (-0.24s to +0.28s)
        const hash = Math.sin(lap * 12.9898 + seed * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const jitter = frac * 0.52 - 0.24;

        timeSeconds = Number(
          Math.max(basePace - 0.35, basePace + startPenalty + stintCurve + jitter).toFixed(3)
        );
      }

      if (lap === totalLaps) {
        flagStatus = 'Checkered';
      }

      elapsedSeconds += Math.round(timeSeconds);
      const hh = String(Math.floor(elapsedSeconds / 3600) % 24).padStart(2, '0');
      const mm = String(Math.floor((elapsedSeconds % 3600) / 60)).padStart(2, '0');
      const ss = String(elapsedSeconds % 60).padStart(2, '0');

      laps.push({
        lapNumber: lap,
        timeSeconds,
        flagStatus,
        timestamp: `${hh}:${mm}:${ss}`,
      });
    }

    return laps;
  }
  
private mockSessions: TimingSession[] = [
    {
      eventId: 1,
      track: 'Flamboro Speedway',
      sessionName: 'Practice 1',
      carNumber: '78',
      date: '2026-10-12',
      laps: this.buildLaps(10, '16:30:00', 16.95, 11),
    },
    {
      eventId: 2,
      track: 'Flamboro Speedway',
      sessionName: 'Practice 2',
      carNumber: '78',
      date: '2026-10-12',
      laps: this.buildLaps(10, '17:15:00', 16.68, 29),
    },
    {
      eventId: 3,
      track: 'Flamboro Speedway',
      sessionName: 'Heat 1',
      carNumber: '78',
      date: '2026-10-12',
      laps: this.buildLaps(10, '18:20:00', 16.58, 47, [5]),
    },
    {
      eventId: 4,
      track: 'Flamboro Speedway',
      sessionName: 'Heat 2',
      carNumber: '78',
      date: '2026-10-12',
      laps: this.buildLaps(10, '19:10:00', 16.49, 63),
    },
    {
      eventId: 5,
      track: 'Flamboro Speedway',
      sessionName: 'Feature (50 Laps)',
      carNumber: '78',
      date: '2026-10-12',
      laps: this.buildLaps(50, '20:15:00', 16.42, 89, [14, 15, 33, 34]),
    },
  ];
  getSessions(): Observable<TimingSession[]> {
    return of(this.mockSessions);
  }
}