import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeTertiarySectionComponent } from './home-tertiary-section.component';

describe('HomeTertiarySectionComponent', () => {
  let component: HomeTertiarySectionComponent;
  let fixture: ComponentFixture<HomeTertiarySectionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [HomeTertiarySectionComponent]
    });
    fixture = TestBed.createComponent(HomeTertiarySectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
