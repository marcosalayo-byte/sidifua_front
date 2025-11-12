import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicamentosDetalladoComponent } from './medicamentos-detallado.component';

describe('MedicamentosDetalladoComponent', () => {
  let component: MedicamentosDetalladoComponent;
  let fixture: ComponentFixture<MedicamentosDetalladoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MedicamentosDetalladoComponent]
    });
    fixture = TestBed.createComponent(MedicamentosDetalladoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
