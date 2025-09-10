import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextWithOneImageComponent } from './text-with-one-image.component';

describe('TextWithOneImageComponent', () => {
  let component: TextWithOneImageComponent;
  let fixture: ComponentFixture<TextWithOneImageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TextWithOneImageComponent]
    });
    fixture = TestBed.createComponent(TextWithOneImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
