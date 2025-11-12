import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcedimientosEtareoComponent } from './procedimientos-etareo.component';

describe('ProcedimientosEtareoComponent', () => {
  let component: ProcedimientosEtareoComponent;
  let fixture: ComponentFixture<ProcedimientosEtareoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProcedimientosEtareoComponent]
    });
    fixture = TestBed.createComponent(ProcedimientosEtareoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
