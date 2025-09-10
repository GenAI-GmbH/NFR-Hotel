import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnlineStoreWebsiteComponent } from './online-store-page.component';

describe('OnlineStoreWebsiteComponent', () => {
  let component: OnlineStoreWebsiteComponent;
  let fixture: ComponentFixture<OnlineStoreWebsiteComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OnlineStoreWebsiteComponent]
    });
    fixture = TestBed.createComponent(OnlineStoreWebsiteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
