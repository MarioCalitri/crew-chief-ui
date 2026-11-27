import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RaceEvents } from './race-events.component';

describe('RaceEvents', () => {
  let component: RaceEvents;
  let fixture: ComponentFixture<RaceEvents>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaceEvents],
    }).compileComponents();

    fixture = TestBed.createComponent(RaceEvents);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
