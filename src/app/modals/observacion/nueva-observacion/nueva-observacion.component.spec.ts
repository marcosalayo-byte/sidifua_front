import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NuevaObservacionComponent } from './nueva-observacion.component';

describe('NuevaObservacionComponent', () => {
  let component: NuevaObservacionComponent;
  let fixture: ComponentFixture<NuevaObservacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NuevaObservacionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NuevaObservacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
