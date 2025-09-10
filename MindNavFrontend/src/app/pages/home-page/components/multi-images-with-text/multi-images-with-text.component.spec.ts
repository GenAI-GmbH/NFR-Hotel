import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiImagesWithTextComponent } from './multi-images-with-text.component';

describe('MultiImagesWithTextComponent', () => {
  let component: MultiImagesWithTextComponent;
  let fixture: ComponentFixture<MultiImagesWithTextComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MultiImagesWithTextComponent]
    });
    fixture = TestBed.createComponent(MultiImagesWithTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
