import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SisEnviarComponent } from './sis-enviar.component';

describe('SisEnviarComponent', () => {
  let component: SisEnviarComponent;
  let fixture: ComponentFixture<SisEnviarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SisEnviarComponent]
    });
    fixture = TestBed.createComponent(SisEnviarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
