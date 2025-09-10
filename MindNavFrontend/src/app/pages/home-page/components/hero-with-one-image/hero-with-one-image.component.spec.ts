import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeroWithOneImageComponent } from './hero-with-one-image.component';

describe('HeroWithOneImageComponent', () => {
  let component: HeroWithOneImageComponent;
  let fixture: ComponentFixture<HeroWithOneImageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [HeroWithOneImageComponent]
    });
    fixture = TestBed.createComponent(HeroWithOneImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
