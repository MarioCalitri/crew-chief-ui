import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RaceEventsComponent } from '../components/race-events/race-events.component';

describe('RaceEventsComponent', () => {
  let component: RaceEventsComponent;
  let fixture: ComponentFixture<RaceEventsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaceEventsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RaceEventsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});