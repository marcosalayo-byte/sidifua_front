import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExamenCampoComponent } from './examen-campo.component';

describe('ExamenCampoComponent', () => {
  let component: ExamenCampoComponent;
  let fixture: ComponentFixture<ExamenCampoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExamenCampoComponent]
    });
    fixture = TestBed.createComponent(ExamenCampoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
