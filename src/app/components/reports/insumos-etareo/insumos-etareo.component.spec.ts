import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InsumosEtareoComponent } from './insumos-etareo.component';

describe('InsumosEtareoComponent', () => {
  let component: InsumosEtareoComponent;
  let fixture: ComponentFixture<InsumosEtareoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InsumosEtareoComponent]
    });
    fixture = TestBed.createComponent(InsumosEtareoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
