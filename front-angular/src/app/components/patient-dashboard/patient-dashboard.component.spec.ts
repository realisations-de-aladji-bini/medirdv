import { TestBed } from '@angular/core/testing';
import { PatientDashboardComponent } from './patient-dashboard.component';

describe('PatientDashboardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientDashboardComponent]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PatientDashboardComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
