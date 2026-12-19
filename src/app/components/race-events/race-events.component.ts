import { Component, OnInit, inject, signal } from '@angular/core';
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

  events = signal<RaceEvent[]>([]);
  selectedEvent = signal<RaceEvent | null>(null);
  editingEventId = signal<number | null>(null);
  errorMessage = signal('');
  isSubmitting = signal(false);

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
        this.events.set(data ?? []);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.error || 'Failed to load race events.');
      }
    });
  }

  selectEvent(ev: RaceEvent): void {
    const current = this.selectedEvent();
    if (current && current.eventID === ev.eventID) {
      this.selectedEvent.set(null);
    } else {
      this.selectedEvent.set(ev);
    }
  }

  clearSelectedEvent(): void {
    this.selectedEvent.set(null);
  }

  startEdit(ev: RaceEvent): void {
    this.editingEventId.set(ev.eventID ?? null);
    this.selectedEvent.set(ev);
    this.errorMessage.set('');
    this.eventForm.patchValue({
      eventName: ev.eventName,
      trackName: ev.trackName,
      eventDate: ev.eventDate,
      notes: ev.notes ?? ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.editingEventId.set(null);
    this.errorMessage.set('');
    this.eventForm.reset();
  }

deletingEventId = signal<number | null>(null);

  deleteEvent(ev: RaceEvent, clickEvent: Event): void {
    clickEvent.stopPropagation();

    const id = ev.eventID;
    if (id == null) return;

    const confirmed = window.confirm(`Delete "${ev.eventName}"? This cannot be undone.`);
    if (!confirmed) return;

    this.deletingEventId.set(id);
    this.errorMessage.set('');

    this.eventService.deleteEvent(id).subscribe({
      next: () => {
        this.events.update((list) => list.filter((item) => item.eventID !== id));
        if (this.selectedEvent()?.eventID === id) {
          this.selectedEvent.set(null);
        }
        if (this.editingEventId() === id) {
          this.cancelEdit();
        }
        this.deletingEventId.set(null);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.error || 'Failed to delete race event.');
        this.deletingEventId.set(null);
      }
    });
  }
  onSubmit(): void {
    if (this.eventForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const currentEditId = this.editingEventId();
    const payload: RaceEvent = {
      ...(currentEditId != null ? { eventID: currentEditId } : {}),
      user_id: 1,
      eventName: (this.eventForm.value.eventName ?? '').trim(),
      trackName: (this.eventForm.value.trackName ?? '').trim(),
      eventDate: this.eventForm.value.eventDate ?? '',
      notes: (this.eventForm.value.notes ?? '').trim()
    };

    const updater = (this.eventService as {
      updateEvent?: (id: number, ev: RaceEvent) => ReturnType<EventService['addEvent']>;
    }).updateEvent;

    if (currentEditId != null && typeof updater === 'function') {
      updater.call(this.eventService, currentEditId, payload).subscribe({
        next: (res) => {
          const updatedEvent: RaceEvent = res?.event ?? payload;
          this.events.update((list) =>
            list.map((item) => (item.eventID === currentEditId ? updatedEvent : item))
          );
          this.selectedEvent.set(updatedEvent);
          this.editingEventId.set(null);
          this.eventForm.reset();
          this.isSubmitting.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err.error?.error || 'Failed to update race event.');
          this.isSubmitting.set(false);
        }
      });
      return;
    }

    this.eventService.addEvent(payload).subscribe({
      next: (res) => {
        const createdEvent: RaceEvent = res?.event ?? payload;
        this.events.update((list) => [createdEvent, ...list]);
        this.eventForm.reset();
        this.isSubmitting.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.error || 'Failed to save race event.');
        this.isSubmitting.set(false);
      }
    });
  }
}