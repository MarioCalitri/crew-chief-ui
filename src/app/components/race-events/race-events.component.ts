import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { EventService } from '../../services/event.service';
import { RaceEvent } from '../../models/race-event.model';

@Component({
  selector: 'app-race-events',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './race-events.component.html',
  styleUrl: './race-events.component.css'
})
export class RaceEventsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private eventService = inject(EventService);

  events: RaceEvent[] = [];
  errorMessage = '';
  isSubmitting = false;

  eventForm = this.fb.group({
    eventName: ['', Validators.required],
    trackName: ['', Validators.required],
    eventDate: ['', Validators.required],
    notes: ['']
  });

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Failed to load race events.';
      }
    });
  }

  onSubmit(): void {
    if (this.eventForm.invalid || this.isSubmitting) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload: RaceEvent = {
      user_id: 1,
      eventName: this.eventForm.value.eventName ?? '',
      trackName: this.eventForm.value.trackName ?? '',
      eventDate: this.eventForm.value.eventDate ?? '',
      notes: this.eventForm.value.notes ?? ''
    };

    this.eventService.addEvent(payload).subscribe({
      next: (res) => {
        this.events = [res.event, ...this.events];
        this.eventForm.reset();
        this.isSubmitting = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Failed to save race event.';
        this.isSubmitting = false;
      }
    });
  }
}