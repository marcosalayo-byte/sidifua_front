import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoTableSubcomponentesComponent } from './diagnostico-table-subcomponentes.component';

describe('DiagnosticoTableSubcomponentesComponent', () => {
  let component: DiagnosticoTableSubcomponentesComponent;
  let fixture: ComponentFixture<DiagnosticoTableSubcomponentesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoTableSubcomponentesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoTableSubcomponentesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
