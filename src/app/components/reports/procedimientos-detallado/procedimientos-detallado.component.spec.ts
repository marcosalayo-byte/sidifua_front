import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcedimientosDetalladoComponent } from './procedimientos-detallado.component';

describe('ProcedimientosDetalladoComponent', () => {
  let component: ProcedimientosDetalladoComponent;
  let fixture: ComponentFixture<ProcedimientosDetalladoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProcedimientosDetalladoComponent]
    });
    fixture = TestBed.createComponent(ProcedimientosDetalladoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
