import { TestBed } from '@angular/core/testing';

import { UserGeneralGuard } from './user-general.guard';

describe('UserGeneralGuard', () => {
  let guard: UserGeneralGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(UserGeneralGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
