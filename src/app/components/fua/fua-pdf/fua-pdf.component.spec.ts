import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaPDFComponent } from './fua-pdf.component';

describe('FuaPDFComponent', () => {
  let component: FuaPDFComponent;
  let fixture: ComponentFixture<FuaPDFComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FuaPDFComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FuaPDFComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
