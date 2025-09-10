import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RestaurantWebsiteComponent } from './restaurant-page.component';

describe('RestaurantWebsiteComponent', () => {
  let component: RestaurantWebsiteComponent;
  let fixture: ComponentFixture<RestaurantWebsiteComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RestaurantWebsiteComponent]
    });
    fixture = TestBed.createComponent(RestaurantWebsiteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
