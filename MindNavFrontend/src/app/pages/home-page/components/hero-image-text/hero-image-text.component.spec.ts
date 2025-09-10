import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeroImageTextComponent } from './hero-image-text.component';

describe('HeroImageTextComponent', () => {
  let component: HeroImageTextComponent;
  let fixture: ComponentFixture<HeroImageTextComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [HeroImageTextComponent]
    });
    fixture = TestBed.createComponent(HeroImageTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
