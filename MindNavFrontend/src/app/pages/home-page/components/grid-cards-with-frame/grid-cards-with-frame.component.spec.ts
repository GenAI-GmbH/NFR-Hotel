import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GridCardsWithFrameComponent } from './grid-cards-with-frame.component';

describe('GridCardsWithFrameComponent', () => {
  let component: GridCardsWithFrameComponent;
  let fixture: ComponentFixture<GridCardsWithFrameComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GridCardsWithFrameComponent]
    });
    fixture = TestBed.createComponent(GridCardsWithFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
