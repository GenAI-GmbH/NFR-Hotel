import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoServiceComponent } from './video-service.component';

describe('VideoServiceComponent', () => {
  let component: VideoServiceComponent;
  let fixture: ComponentFixture<VideoServiceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [VideoServiceComponent]
    });
    fixture = TestBed.createComponent(VideoServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
