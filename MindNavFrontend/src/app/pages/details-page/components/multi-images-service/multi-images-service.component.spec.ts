import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiImagesServiceComponent } from './multi-images-service.component';

describe('MultiImagesServiceComponent', () => {
  let component: MultiImagesServiceComponent;
  let fixture: ComponentFixture<MultiImagesServiceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MultiImagesServiceComponent]
    });
    fixture = TestBed.createComponent(MultiImagesServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
