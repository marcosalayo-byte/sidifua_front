import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuaAuditoriaVerComponent } from './fua-auditoria-ver.component';

describe('FuaAuditoriaVerComponent', () => {
  let component: FuaAuditoriaVerComponent;
  let fixture: ComponentFixture<FuaAuditoriaVerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FuaAuditoriaVerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FuaAuditoriaVerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
