import { Routes } from '@angular/router';
import { RaceEventsComponent } from './components/race-events/race-events.component';

export const routes: Routes = [
  { path: '', redirectTo: 'events', pathMatch: 'full' },
  { path: 'events', component: RaceEventsComponent }
];