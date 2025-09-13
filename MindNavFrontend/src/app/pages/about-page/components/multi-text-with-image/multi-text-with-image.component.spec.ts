import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiTextWithImageComponent } from './multi-text-with-image.component';

describe('MultiTextWithImageComponent', () => {
  let component: MultiTextWithImageComponent;
  let fixture: ComponentFixture<MultiTextWithImageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MultiTextWithImageComponent]
    });
    fixture = TestBed.createComponent(MultiTextWithImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
