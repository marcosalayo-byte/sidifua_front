import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExamenConsultarComponent } from './examen-consultar.component';

describe('ExamenConsultarComponent', () => {
  let component: ExamenConsultarComponent;
  let fixture: ComponentFixture<ExamenConsultarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExamenConsultarComponent]
    });
    fixture = TestBed.createComponent(ExamenConsultarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
