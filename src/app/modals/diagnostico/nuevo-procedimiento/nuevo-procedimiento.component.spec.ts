import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NuevoProcedimientoComponent } from './nuevo-procedimiento.component';

describe('NuevoProcedimientoComponent', () => {
  let component: NuevoProcedimientoComponent;
  let fixture: ComponentFixture<NuevoProcedimientoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NuevoProcedimientoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NuevoProcedimientoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
