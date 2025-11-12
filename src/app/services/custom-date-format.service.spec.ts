import { TestBed } from '@angular/core/testing';

import { CustomDateFormatService } from './custom-date-format.service';

describe('CustomDateFormatService', () => {
  let service: CustomDateFormatService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomDateFormatService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
