import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessFollowComponent } from './process-follow.component';

describe('ProcessFollowComponent', () => {
  let component: ProcessFollowComponent;
  let fixture: ComponentFixture<ProcessFollowComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProcessFollowComponent]
    });
    fixture = TestBed.createComponent(ProcessFollowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
