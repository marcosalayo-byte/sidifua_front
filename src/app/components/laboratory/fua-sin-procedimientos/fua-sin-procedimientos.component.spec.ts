import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaSinProcedimientosComponent } from './fua-sin-procedimientos.component';

describe('FuaSinProcedimientosComponent', () => {
  let component: FuaSinProcedimientosComponent;
  let fixture: ComponentFixture<FuaSinProcedimientosComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FuaSinProcedimientosComponent]
    });
    fixture = TestBed.createComponent(FuaSinProcedimientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
