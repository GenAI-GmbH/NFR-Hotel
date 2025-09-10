import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CircleTextWithImageComponent } from './circle-text-with-image.component';

describe('CircleTextWithImageComponent', () => {
  let component: CircleTextWithImageComponent;
  let fixture: ComponentFixture<CircleTextWithImageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CircleTextWithImageComponent]
    });
    fixture = TestBed.createComponent(CircleTextWithImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
