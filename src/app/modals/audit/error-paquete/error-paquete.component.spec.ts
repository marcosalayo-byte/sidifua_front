import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrorPaqueteComponent } from './error-paquete.component';

describe('ErrorPaqueteComponent', () => {
  let component: ErrorPaqueteComponent;
  let fixture: ComponentFixture<ErrorPaqueteComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ErrorPaqueteComponent]
    });
    fixture = TestBed.createComponent(ErrorPaqueteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
