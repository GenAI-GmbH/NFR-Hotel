import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextWithImagesBelowComponentComponent } from './text-with-images-below-component.component';

describe('TextWithImagesBelowComponentComponent', () => {
  let component: TextWithImagesBelowComponentComponent;
  let fixture: ComponentFixture<TextWithImagesBelowComponentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TextWithImagesBelowComponentComponent]
    });
    fixture = TestBed.createComponent(TextWithImagesBelowComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
