import { TestBed } from '@angular/core/testing';
import { DashboardService } from './dashbaord.service';


describe('DashbaordService', () => {
  let service: DashbaordService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
