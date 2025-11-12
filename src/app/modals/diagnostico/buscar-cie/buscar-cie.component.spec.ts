import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscarCIEComponent } from './buscar-cie.component';

describe('BuscarCIEComponent', () => {
  let component: BuscarCIEComponent;
  let fixture: ComponentFixture<BuscarCIEComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BuscarCIEComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BuscarCIEComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
