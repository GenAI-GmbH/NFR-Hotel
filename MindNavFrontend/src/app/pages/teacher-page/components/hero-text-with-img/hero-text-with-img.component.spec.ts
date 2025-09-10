import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeroTextWithImgComponent } from './hero-text-with-img.component';

describe('HeroTextWithImgComponent', () => {
  let component: HeroTextWithImgComponent;
  let fixture: ComponentFixture<HeroTextWithImgComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [HeroTextWithImgComponent]
    });
    fixture = TestBed.createComponent(HeroTextWithImgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
