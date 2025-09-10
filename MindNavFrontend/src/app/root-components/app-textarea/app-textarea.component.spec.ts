import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppTextareaComponent } from './app-textarea.component';

describe('AppTextareaComponent', () => {
  let component: AppTextareaComponent;
  let fixture: ComponentFixture<AppTextareaComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AppTextareaComponent]
    });
    fixture = TestBed.createComponent(AppTextareaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
