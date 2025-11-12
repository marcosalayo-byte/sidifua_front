import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoProcedimientosComponent } from './diagnostico-procedimientos.component';

describe('DiagnosticoProcedimientosComponent', () => {
  let component: DiagnosticoProcedimientosComponent;
  let fixture: ComponentFixture<DiagnosticoProcedimientosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoProcedimientosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoProcedimientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
