import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OneImageWithTextComponent } from './one-image-with-text.component';

describe('OneImageWithTextComponent', () => {
  let component: OneImageWithTextComponent;
  let fixture: ComponentFixture<OneImageWithTextComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OneImageWithTextComponent]
    });
    fixture = TestBed.createComponent(OneImageWithTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
