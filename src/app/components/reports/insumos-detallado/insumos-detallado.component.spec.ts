import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InsumosDetalladoComponent } from './insumos-detallado.component';

describe('InsumosDetalladoComponent', () => {
  let component: InsumosDetalladoComponent;
  let fixture: ComponentFixture<InsumosDetalladoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InsumosDetalladoComponent]
    });
    fixture = TestBed.createComponent(InsumosDetalladoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
