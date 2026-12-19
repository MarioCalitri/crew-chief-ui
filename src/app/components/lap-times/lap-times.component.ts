import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LapTimesService,
  TimingSession,
  LapEntry,
} from '../../services/lap-times.service';

@Component({
  selector: 'app-lap-times',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lap-times.component.html',
  styleUrl: './lap-times.component.css',
})
export class LapTimesComponent implements OnInit {
  sessions: TimingSession[] = [];
  selectedSessionIndex = 0;

  constructor(private lapTimesService: LapTimesService) {}

  ngOnInit(): void {
    this.lapTimesService.getSessions().subscribe((data) => {
      this.sessions = data;
    });
  }

  get currentSession(): TimingSession | null {
    return this.sessions[this.selectedSessionIndex] ?? null;
  }

get greenFlagLaps(): LapEntry[] {
    if (!this.currentSession) return [];
    return this.currentSession.laps.filter(
      (l) => l.flagStatus === 'Green' || l.flagStatus === 'Checkered'
    );
  }

  get bestLap(): LapEntry | null {
    const laps = this.greenFlagLaps;
    if (laps.length === 0) return null;
    return laps.reduce((best, current) =>
      current.timeSeconds < best.timeSeconds ? current : best
    );
  }

  get bestLapTime(): number | null {
    return this.bestLap ? this.bestLap.timeSeconds : null;
  }

  get averageGreenLap(): number | null {
    const laps = this.greenFlagLaps;
    if (laps.length === 0) return null;
    const total = laps.reduce((sum, l) => sum + l.timeSeconds, 0);
    return total / laps.length;
  }

  get consistencySpread(): number | null {
    const laps = this.greenFlagLaps;
    if (laps.length === 0) return null;
    const times = laps.map((l) => l.timeSeconds);
    return Math.max(...times) - Math.min(...times);
  }

  getDelta(lapTime: number): string {
    const best = this.bestLapTime;
    if (best === null) return '-';
    const diff = lapTime - best;
    if (Math.abs(diff) < 0.0001) return 'BEST';
    return diff > 0 ? `+${diff.toFixed(3)}s` : `${diff.toFixed(3)}s`;
  }

  isBestLap(lap: LapEntry): boolean {
    return this.bestLap !== null && lap.lapNumber === this.bestLap.lapNumber;
  }
}