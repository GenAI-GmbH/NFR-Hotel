import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BorderedIconCardComponent } from './bordered-icon-card.component';

describe('BorderedIconCardComponent', () => {
  let component: BorderedIconCardComponent;
  let fixture: ComponentFixture<BorderedIconCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BorderedIconCardComponent]
    });
    fixture = TestBed.createComponent(BorderedIconCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
