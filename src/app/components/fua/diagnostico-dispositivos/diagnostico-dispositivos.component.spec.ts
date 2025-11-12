import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoDispositivosComponent } from './diagnostico-dispositivos.component';

describe('DiagnosticoDispositivosComponent', () => {
  let component: DiagnosticoDispositivosComponent;
  let fixture: ComponentFixture<DiagnosticoDispositivosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoDispositivosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoDispositivosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
