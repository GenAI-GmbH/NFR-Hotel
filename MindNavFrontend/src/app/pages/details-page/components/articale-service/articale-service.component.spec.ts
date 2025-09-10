import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArticaleServiceComponent } from './articale-service.component';

describe('ArticaleServiceComponent', () => {
  let component: ArticaleServiceComponent;
  let fixture: ComponentFixture<ArticaleServiceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ArticaleServiceComponent]
    });
    fixture = TestBed.createComponent(ArticaleServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
