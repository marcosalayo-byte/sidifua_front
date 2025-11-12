import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpressNumeracionComponent } from './ipress-numeracion.component';

describe('IpressNumeracionComponent', () => {
  let component: IpressNumeracionComponent;
  let fixture: ComponentFixture<IpressNumeracionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpressNumeracionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpressNumeracionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
