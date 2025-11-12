import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosticoTableProductosComponent } from './diagnostico-table-productos.component';

describe('DiagnosticoTableProductosComponent', () => {
  let component: DiagnosticoTableProductosComponent;
  let fixture: ComponentFixture<DiagnosticoTableProductosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosticoTableProductosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosticoTableProductosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
