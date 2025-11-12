import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmaEntregaDispositivoComponent } from './confirma-entrega-dispositivo.component';

describe('ConfirmaEntregaDispositivoComponent', () => {
  let component: ConfirmaEntregaDispositivoComponent;
  let fixture: ComponentFixture<ConfirmaEntregaDispositivoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfirmaEntregaDispositivoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmaEntregaDispositivoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
