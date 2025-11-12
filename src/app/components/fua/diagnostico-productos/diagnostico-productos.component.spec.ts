import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoProductosComponent } from './diagnostico-productos.component';

describe('DiagnosticoProductosComponent', () => {
  let component: DiagnosticoProductosComponent;
  let fixture: ComponentFixture<DiagnosticoProductosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoProductosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoProductosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
