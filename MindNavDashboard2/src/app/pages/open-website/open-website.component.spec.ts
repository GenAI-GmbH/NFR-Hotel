import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpenWebsiteComponent } from './open-website.component';

describe('OpenWebsiteComponent', () => {
  let component: OpenWebsiteComponent;
  let fixture: ComponentFixture<OpenWebsiteComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OpenWebsiteComponent]
    });
    fixture = TestBed.createComponent(OpenWebsiteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
