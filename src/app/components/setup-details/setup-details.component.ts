import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SetupService } from '../../services/setup.service';
import { SetupSheet } from '../../models/setup.model';

export interface SetupDetailsView extends SetupSheet {
  weightLF?: number;
  weightRF?: number;
  weightLR?: number;
  weightRR?: number;
  leftWeight?: number;
  gearRatio?: string;
  notes?: string;
}

@Component({
  selector: 'app-setup-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './setup-details.component.html',
  styleUrl: './setup-details.component.css'
})
export class SetupDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private setupService = inject(SetupService);

  setup = signal<SetupDetailsView | null>(null);
  isLoading = signal(true);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);

    if (!idParam || Number.isNaN(id) || id <= 0) {
      this.errorMessage.set('Invalid setup ID.');
      this.isLoading.set(false);
      return;
    }

    this.setupService.getSetupById(id).subscribe({
      next: (data) => {
        this.setup.set(data as SetupDetailsView);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not load setup details.');
        this.isLoading.set(false);
      }
    });
  }

  onBack(): void {
    this.router.navigate(['/setups']);
  }

  onEdit(): void {
    const current = this.setup();
    if (current?.id != null) {
      this.router.navigate(['/setups/edit', current.id]);
    }
  }

  leftWeightPercent(): number {
    const s = this.setup();
    if (!s) return 0;

    const total =
      Number(s.totalWtLbs) ||
      ((Number(s.weightLF) || 0) +
        (Number(s.weightRF) || 0) +
        (Number(s.weightLR) || 0) +
        (Number(s.weightRR) || 0));

    const leftLbs = (Number(s.weightLF) || 0) + (Number(s.weightLR) || 0);
    if (total > 0 && leftLbs > 0) {
      return Number(((leftLbs / total) * 100).toFixed(1));
    }

    const rawLeft = Number(s.leftWeight) || 0;
    return rawLeft <= 100 ? rawLeft : 0;
  }
}