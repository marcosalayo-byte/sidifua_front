import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaIndexComponent } from './fua-index.component';

describe('FuaIndexComponent', () => {
  let component: FuaIndexComponent;
  let fixture: ComponentFixture<FuaIndexComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FuaIndexComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FuaIndexComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
