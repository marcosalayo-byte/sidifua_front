import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AtencionesDetalladoComponent } from './atenciones-detallado.component';

describe('AtencionesDetalladoComponent', () => {
  let component: AtencionesDetalladoComponent;
  let fixture: ComponentFixture<AtencionesDetalladoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AtencionesDetalladoComponent]
    });
    fixture = TestBed.createComponent(AtencionesDetalladoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
