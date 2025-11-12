import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaAprobarComponent } from './fua-aprobar.component';

describe('FuaAprobarComponent', () => {
  let component: FuaAprobarComponent;
  let fixture: ComponentFixture<FuaAprobarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FuaAprobarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FuaAprobarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
