import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { RaceEventsComponent } from './components/race-events/race-events.component';
import { ProfileComponent } from './components/profile/profile.component';
import { ProfileFormComponent } from './components/profile-form/profile-form.component';
import { SetupSheetsComponent } from './components/set-upsheets/set-upsheets.component';
import { SetupFormComponent } from './components/setup-form/setup-form.component';
import { SetupDetailsComponent } from './components/setup-details/setup-details.component';
import { LapTimesComponent } from './components/lap-times/lap-times.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },  
  { path: 'events', component: RaceEventsComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'setups', component: SetupSheetsComponent },
  { path: 'setups/new', component: SetupFormComponent },
  { path: 'setups/edit/:id', component: SetupFormComponent },
  { path: 'setups/:id', component: SetupDetailsComponent },
  { path: 'profiles/add', component: ProfileFormComponent },
  { path: 'profiles/edit/:id', component: ProfileFormComponent },
  { path: 'lap-times', component: LapTimesComponent }
];