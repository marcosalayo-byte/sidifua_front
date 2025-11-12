import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticosDetalladoComponent } from './diagnosticos-detallado.component';

describe('DiagnosticosDetalladoComponent', () => {
  let component: DiagnosticosDetalladoComponent;
  let fixture: ComponentFixture<DiagnosticosDetalladoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DiagnosticosDetalladoComponent]
    });
    fixture = TestBed.createComponent(DiagnosticosDetalladoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
