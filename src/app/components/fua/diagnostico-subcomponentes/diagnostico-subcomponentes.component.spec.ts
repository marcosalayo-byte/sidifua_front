import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoSubcomponentesComponent } from './diagnostico-subcomponentes.component';

describe('DiagnosticoSubcomponentesComponent', () => {
  let component: DiagnosticoSubcomponentesComponent;
  let fixture: ComponentFixture<DiagnosticoSubcomponentesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoSubcomponentesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoSubcomponentesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
