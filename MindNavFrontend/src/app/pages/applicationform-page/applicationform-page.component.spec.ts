import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationformPageComponent } from './applicationform-page.component';

describe('ApplicationformPageComponent', () => {
  let component: ApplicationformPageComponent;
  let fixture: ComponentFixture<ApplicationformPageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ApplicationformPageComponent]
    });
    fixture = TestBed.createComponent(ApplicationformPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
