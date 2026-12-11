import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventService } from '../services/event.service';
import { SetupService } from '../services/setup.service';
import { RaceEvent } from '../models/race-event.model';
import { SetupSheet } from '../models/setup.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private eventService = inject(EventService);
  private setupService = inject(SetupService);

  events = signal<RaceEvent[]>([]);
  setups = signal<SetupSheet[]>([]);
  isLoading = signal(true);

  latestSetup = computed(() => this.setups()[0] ?? null);
  nextEvent = computed(() => this.events()[0] ?? null);

  ngOnInit(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => this.events.set(data ?? []),
      error: (err) => console.error('Failed to load events for dashboard:', err)
    });

    this.setupService.getSetups().subscribe({
      next: (data) => {
        this.setups.set(data ?? []);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load setups for dashboard:', err);
        this.isLoading.set(false);
      }
    });
  }
}