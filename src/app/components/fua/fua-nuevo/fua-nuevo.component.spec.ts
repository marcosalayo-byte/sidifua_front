import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaNuevoComponent } from './fua-nuevo.component';

describe('FuaNuevoComponent', () => {
  let component: FuaNuevoComponent;
  let fixture: ComponentFixture<FuaNuevoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FuaNuevoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FuaNuevoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
