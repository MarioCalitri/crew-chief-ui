import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SetupService } from '../../services/setup.service';
import { EventService } from '../../services/event.service';
import { SetupSheet } from '../../models/setup.model';
import { RaceEvent } from '../../models/race-event.model';

type Corner = 'lf' | 'rf' | 'lr' | 'rr';

@Component({
  selector: 'app-setup-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './setup-form.component.html',
  styleUrl: './setup-form.component.css'
})
export class SetupFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private setupService = inject(SetupService);
  private eventService = inject(EventService);

  setupId = signal<number | null>(null);
  events = signal<RaceEvent[]>([]);
  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);

  setupForm = this.fb.nonNullable.group({
    eventID: [0],
    eventName: ['', Validators.required],
    trackName: ['', Validators.required],
    eventDate: ['', Validators.required],
    tireSizes: this.fb.nonNullable.group({
      lf: [0, [Validators.required, Validators.min(0)]],
      rf: [0, [Validators.required, Validators.min(0)]],
      lr: [0, [Validators.required, Validators.min(0)]],
      rr: [0, [Validators.required, Validators.min(0)]]
    }),
    pressures: this.fb.nonNullable.group({
      lf: [0, [Validators.required, Validators.min(0)]],
      rf: [0, [Validators.required, Validators.min(0)]],
      lr: [0, [Validators.required, Validators.min(0)]],
      rr: [0, [Validators.required, Validators.min(0)]]
    }),
    frontStagger: [0, Validators.required],
    rearStagger: [0, Validators.required],
    crossWtPercent: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    totalWtLbs: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    this.loadEvents();

    // Only populate once an actual event (id > 0) is selected
    this.setupForm.controls.eventID.valueChanges.subscribe((selectedId) => {
      const id = Number(selectedId);
      if (!id) {
        return;
      }

      const matched = this.events().find((ev) => Number(ev.eventID) === id);
      if (matched) {
        this.setupForm.patchValue({
          eventName: matched.eventName,
          trackName: matched.trackName,
          eventDate: matched.eventDate
        });
      }
    });

    // Auto-calculate Front & Rear Stagger (RF - LF and RR - LR) when tire sizes change
    this.setupForm.controls.tireSizes.valueChanges.subscribe((tires) => {
      const lf = Number(tires.lf) || 0;
      const rf = Number(tires.rf) || 0;
      const lr = Number(tires.lr) || 0;
      const rr = Number(tires.rr) || 0;

      this.setupForm.patchValue(
        {
          frontStagger: Number((rf - lf).toFixed(2)),
          rearStagger: Number((rr - lr).toFixed(2))
        },
        { emitEvent: false }
      );
    });

    // Load existing setup if editing (/setups/edit/:id)
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.setupId.set(id);
      this.setupService.getSetupById(id).subscribe({
        next: (data) => {
          this.setupForm.patchValue({
            eventID: (data as { eventID?: number }).eventID ?? 0,
            eventName: data.eventName,
            trackName: data.trackName,
            eventDate: data.eventDate,
            tireSizes: data.tireSizes,
            pressures: data.pressures,
            frontStagger: data.frontStagger,
            rearStagger: data.rearStagger,
            crossWtPercent: data.crossWtPercent,
            totalWtLbs: data.totalWtLbs
          });
        },
        error: () => {
          this.errorMessage.set('Could not load setup for editing.');
        }
      });
    }
  }

  selectOnFocus(event: FocusEvent): void {
    const input = event.target as HTMLInputElement | null;
    if (input) {
      queueMicrotask(() => input.select());
    }
  }

  adjustCorner(group: 'tireSizes' | 'pressures', corner: Corner, delta: number): void {
    const control = this.setupForm.controls[group].controls[corner];
    const next = Math.max(0, Number(((Number(control.value) || 0) + delta).toFixed(2)));
    control.setValue(next);
  }

  private loadEvents(): void {
    this.eventService.getEvents().subscribe({
      next: (data: RaceEvent[]) => this.events.set(data),
      error: (err) => console.error('Failed to load race events', err)
    });
  }

  onSubmit(): void {
    if (this.setupForm.invalid) {
      this.setupForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const raw = this.setupForm.getRawValue();
    const payload = {
      ...raw,
      tireSizes: {
        lf: Number(raw.tireSizes.lf) || 0,
        rf: Number(raw.tireSizes.rf) || 0,
        lr: Number(raw.tireSizes.lr) || 0,
        rr: Number(raw.tireSizes.rr) || 0
      },
      pressures: {
        lf: Number(raw.pressures.lf) || 0,
        rf: Number(raw.pressures.rf) || 0,
        lr: Number(raw.pressures.lr) || 0,
        rr: Number(raw.pressures.rr) || 0
      },
      frontStagger: Number(raw.frontStagger) || 0,
      rearStagger: Number(raw.rearStagger) || 0,
      crossWtPercent: Number(raw.crossWtPercent) || 0,
      totalWtLbs: Number(raw.totalWtLbs) || 0
    } as Omit<SetupSheet, 'id'>;

    const currentId = this.setupId();
    const request$ = currentId
      ? this.setupService.updateSetup(currentId, payload)
      : this.setupService.createSetup(payload);

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/setups']);
      },
      error: () => {
        this.isSubmitting.set(false);
        this.errorMessage.set('Failed to save setup sheet. Check that your API endpoint is running.');
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/setups']);
  }
}