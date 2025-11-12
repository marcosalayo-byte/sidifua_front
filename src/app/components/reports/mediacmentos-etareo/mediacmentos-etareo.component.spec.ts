import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediacmentosEtareoComponent } from './mediacmentos-etareo.component';

describe('MediacmentosEtareoComponent', () => {
  let component: MediacmentosEtareoComponent;
  let fixture: ComponentFixture<MediacmentosEtareoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MediacmentosEtareoComponent]
    });
    fixture = TestBed.createComponent(MediacmentosEtareoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
