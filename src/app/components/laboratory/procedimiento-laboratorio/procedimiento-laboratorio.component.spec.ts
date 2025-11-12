import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcedimientoLaboratorioComponent } from './procedimiento-laboratorio.component';

describe('ProcedimientoLaboratorioComponent', () => {
  let component: ProcedimientoLaboratorioComponent;
  let fixture: ComponentFixture<ProcedimientoLaboratorioComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProcedimientoLaboratorioComponent]
    });
    fixture = TestBed.createComponent(ProcedimientoLaboratorioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
