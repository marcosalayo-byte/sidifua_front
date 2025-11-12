import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NuevoDiagnosticoComponent } from './nuevo-diagnostico.component';

describe('NuevoDiagnosticoComponent', () => {
  let component: NuevoDiagnosticoComponent;
  let fixture: ComponentFixture<NuevoDiagnosticoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NuevoDiagnosticoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NuevoDiagnosticoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
