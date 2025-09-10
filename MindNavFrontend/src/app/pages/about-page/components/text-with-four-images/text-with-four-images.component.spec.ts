import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextWithFourImagesComponent } from './text-with-four-images.component';

describe('TextWithFourImagesComponent', () => {
  let component: TextWithFourImagesComponent;
  let fixture: ComponentFixture<TextWithFourImagesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TextWithFourImagesComponent]
    });
    fixture = TestBed.createComponent(TextWithFourImagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
