import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoTableProcedimientosComponent } from './diagnostico-table-procedimientos.component';

describe('DiagnosticoTableProcedimientosComponent', () => {
  let component: DiagnosticoTableProcedimientosComponent;
  let fixture: ComponentFixture<DiagnosticoTableProcedimientosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoTableProcedimientosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoTableProcedimientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
