import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoTableDispositivosComponent } from './diagnostico-table-dispositivos.component';

describe('DiagnosticoTableDispositivosComponent', () => {
  let component: DiagnosticoTableDispositivosComponent;
  let fixture: ComponentFixture<DiagnosticoTableDispositivosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoTableDispositivosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoTableDispositivosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
