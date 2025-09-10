import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomWebsiteComponent } from './custom-website.component';

describe('CustomWebsiteComponent', () => {
  let component: CustomWebsiteComponent;
  let fixture: ComponentFixture<CustomWebsiteComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomWebsiteComponent]
    });
    fixture = TestBed.createComponent(CustomWebsiteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
