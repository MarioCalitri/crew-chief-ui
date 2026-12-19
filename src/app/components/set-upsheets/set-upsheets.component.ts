import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SetupService } from '../../services/setup.service';
import { SetupSheet } from '../../models/setup.model';

@Component({
  selector: 'app-setup-sheets',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './set-upsheets.component.html',
  styleUrl: './set-upsheets.component.css'
})
export class SetupSheetsComponent implements OnInit {
  private setupService = inject(SetupService);
  private router = inject(Router);

  setups = signal<SetupSheet[]>([]);

  ngOnInit(): void {
    this.loadSetups();
  }

  loadSetups(): void {
    this.setupService.getSetups().subscribe({
      next: (rows) => {
        this.setups.set(rows ?? []);
      },
      error: (err) => {
        console.error('Failed to load setups:', err);
        this.setups.set([]);
      }
    });
  }

  onUpdate(id: number): void {
    this.router.navigate(['/setups/edit', id]);
  }

  onDelete(id: number): void {
    if (!confirm('Are you sure you want to delete this setup?')) {
      return;
    }

    this.setupService.deleteSetup(id).subscribe({
      next: () => {
        this.setups.update(list => list.filter(s => s.id !== id));
      },
      error: (err) => {
        console.error('Failed to delete setup:', err);
        alert('Could not delete setup. Check that your API endpoint is running.');
      }
    });
  }

  onViewDetails(id: number): void {
    this.router.navigate(['/setups', id]);
  }

  onAddNewSetup(): void {
    this.router.navigate(['/setups/new']);
  }

  onViewEventSummary(): void {
    this.router.navigate(['/events/summary']);
  }



  getLeftSidePercent(setup: SetupSheet): number | null {
    const total = Number(setup.totalWtLbs ?? 0);
    if (!Number.isFinite(total) || total <= 0) {
      return null;
    }

    const left =
      setup.leftWeight != null
        ? Number(setup.leftWeight)
        : Number(setup.weightLF ?? 0) + Number(setup.weightLR ?? 0);

    if (!Number.isFinite(left)) {
      return null;
    }

    return Number(((left / total) * 100).toFixed(1));
  }
}