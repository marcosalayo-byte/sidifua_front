import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaEnviarComponent } from './fua-enviar.component';

describe('FuaEnviarComponent', () => {
  let component: FuaEnviarComponent;
  let fixture: ComponentFixture<FuaEnviarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FuaEnviarComponent]
    });
    fixture = TestBed.createComponent(FuaEnviarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
