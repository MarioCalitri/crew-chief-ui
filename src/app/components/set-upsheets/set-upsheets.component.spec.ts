import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SetUpsheetsComponent } from './set-upsheets.component';

describe('SetUpsheetsComponent', () => {
  let component: SetUpsheetsComponent;
  let fixture: ComponentFixture<SetUpsheetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SetUpsheetsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SetUpsheetsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
