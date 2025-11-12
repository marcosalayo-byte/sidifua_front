import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmaEntregaComponent } from './confirma-entrega.component';

describe('ConfirmaEntregaComponent', () => {
  let component: ConfirmaEntregaComponent;
  let fixture: ComponentFixture<ConfirmaEntregaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfirmaEntregaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmaEntregaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
