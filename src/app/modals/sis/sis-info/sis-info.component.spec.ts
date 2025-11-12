import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SisInfoComponent } from './sis-info.component';

describe('SisInfoComponent', () => {
  let component: SisInfoComponent;
  let fixture: ComponentFixture<SisInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SisInfoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SisInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
