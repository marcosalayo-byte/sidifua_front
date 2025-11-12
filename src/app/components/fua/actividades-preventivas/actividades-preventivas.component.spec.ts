import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActividadesPreventivasComponent } from './actividades-preventivas.component';

describe('ActividadesPreventivasComponent', () => {
  let component: ActividadesPreventivasComponent;
  let fixture: ComponentFixture<ActividadesPreventivasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActividadesPreventivasComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ActividadesPreventivasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
