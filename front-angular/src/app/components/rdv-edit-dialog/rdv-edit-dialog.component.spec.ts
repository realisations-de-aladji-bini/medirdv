import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RdvEditDialogComponent } from './rdv-edit-dialog.component';

describe('RdvEditDialogComponent', () => {
  let component: RdvEditDialogComponent;
  let fixture: ComponentFixture<RdvEditDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RdvEditDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RdvEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
