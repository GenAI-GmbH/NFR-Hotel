import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OurLatestBlogsComponent } from './our-latest-blogs.component';

describe('OurLatestBlogsComponent', () => {
  let component: OurLatestBlogsComponent;
  let fixture: ComponentFixture<OurLatestBlogsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OurLatestBlogsComponent]
    });
    fixture = TestBed.createComponent(OurLatestBlogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
