import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FourImageWithTextComponent } from './four-image-with-text.component';

describe('FourImageWithTextComponent', () => {
  let component: FourImageWithTextComponent;
  let fixture: ComponentFixture<FourImageWithTextComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FourImageWithTextComponent]
    });
    fixture = TestBed.createComponent(FourImageWithTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
