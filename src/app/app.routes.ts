import { Routes } from '@angular/router';
import { RaceEventsComponent } from './components/race-events/race-events.component';
import { ProfileComponent } from './components/profile/profile.component';
import { ProfileFormComponent } from './components/profile-form/profile-form.component';

export const routes: Routes = [
  { path: '', redirectTo: 'events', pathMatch: 'full' },
  { path: 'events', component: RaceEventsComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'profiles/add', component: ProfileFormComponent },
  { path: 'profiles/edit/:id', component: ProfileFormComponent }
];