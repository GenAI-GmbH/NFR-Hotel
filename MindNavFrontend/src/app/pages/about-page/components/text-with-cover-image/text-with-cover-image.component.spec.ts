import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextWithCoverImageComponent } from './text-with-cover-image.component';

describe('TextWithCoverImageComponent', () => {
  let component: TextWithCoverImageComponent;
  let fixture: ComponentFixture<TextWithCoverImageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TextWithCoverImageComponent]
    });
    fixture = TestBed.createComponent(TextWithCoverImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
