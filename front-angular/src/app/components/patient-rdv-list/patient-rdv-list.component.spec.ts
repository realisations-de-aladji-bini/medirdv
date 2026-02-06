import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientRdvListComponent } from './patient-rdv-list.component';

describe('PatientRdvListComponent', () => {
  let component: PatientRdvListComponent;
  let fixture: ComponentFixture<PatientRdvListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientRdvListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PatientRdvListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
