import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerticalStepsComponent } from './vertical-steps.component';

describe('VerticalStepsComponent', () => {
  let component: VerticalStepsComponent;
  let fixture: ComponentFixture<VerticalStepsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [VerticalStepsComponent]
    });
    fixture = TestBed.createComponent(VerticalStepsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
