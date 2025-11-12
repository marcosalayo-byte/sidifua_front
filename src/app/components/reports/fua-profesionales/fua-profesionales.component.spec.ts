import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaProfesionalesComponent } from './fua-profesionales.component';

describe('FuaProfesionalesComponent', () => {
  let component: FuaProfesionalesComponent;
  let fixture: ComponentFixture<FuaProfesionalesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FuaProfesionalesComponent]
    });
    fixture = TestBed.createComponent(FuaProfesionalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
