import { TestBed } from '@angular/core/testing';
import { PatientRdvCreateComponent } from './patient-rdv-create.component';

describe('PatientRdvCreateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientRdvCreateComponent]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PatientRdvCreateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
