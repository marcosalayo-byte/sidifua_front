import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaRecetaComponent } from './fua-receta.component';

describe('FuarecetaComponent', () => {
  let component: FuaRecetaComponent;
  let fixture: ComponentFixture<FuaRecetaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FuaRecetaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FuaRecetaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
