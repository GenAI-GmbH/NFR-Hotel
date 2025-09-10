import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EDetailsPageComponent } from './e-details-page.component';

describe('EDetailsPageComponent', () => {
  let component: EDetailsPageComponent;
  let fixture: ComponentFixture<EDetailsPageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EDetailsPageComponent]
    });
    fixture = TestBed.createComponent(EDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
