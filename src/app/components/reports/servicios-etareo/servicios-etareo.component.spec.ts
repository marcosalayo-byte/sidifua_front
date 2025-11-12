import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiciosEtareoComponent } from './servicios-etareo.component';

describe('ServiciosEtareoComponent', () => {
  let component: ServiciosEtareoComponent;
  let fixture: ComponentFixture<ServiciosEtareoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ServiciosEtareoComponent]
    });
    fixture = TestBed.createComponent(ServiciosEtareoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
