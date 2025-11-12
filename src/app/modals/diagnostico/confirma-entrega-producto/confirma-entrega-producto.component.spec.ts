import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmaEntregaProductoComponent } from './confirma-entrega-producto.component';

describe('ConfirmaEntregaProductoComponent', () => {
  let component: ConfirmaEntregaProductoComponent;
  let fixture: ComponentFixture<ConfirmaEntregaProductoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfirmaEntregaProductoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmaEntregaProductoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
