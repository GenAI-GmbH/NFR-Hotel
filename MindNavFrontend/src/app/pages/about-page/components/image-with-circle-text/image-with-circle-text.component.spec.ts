import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImageWithCircleTextComponent } from './image-with-circle-text.component';

describe('ImageWithCircleTextComponent', () => {
  let component: ImageWithCircleTextComponent;
  let fixture: ComponentFixture<ImageWithCircleTextComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ImageWithCircleTextComponent]
    });
    fixture = TestBed.createComponent(ImageWithCircleTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
