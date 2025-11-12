import { TestBed } from '@angular/core/testing';

import { ValidatorToolsService } from './validator-tools.service';

describe('ValidatorToolsService', () => {
  let service: ValidatorToolsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ValidatorToolsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
