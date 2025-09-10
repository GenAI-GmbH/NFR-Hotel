import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeQuaternarySectionComponent } from './home-quaternary-section.component';

describe('HomeQuaternarySectionComponent', () => {
  let component: HomeQuaternarySectionComponent;
  let fixture: ComponentFixture<HomeQuaternarySectionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [HomeQuaternarySectionComponent]
    });
    fixture = TestBed.createComponent(HomeQuaternarySectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
