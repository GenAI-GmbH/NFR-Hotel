import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GridCardsWithoutFrameComponent } from './grid-cards-without-frame.component';

describe('GridCardsWithoutFrameComponent', () => {
  let component: GridCardsWithoutFrameComponent;
  let fixture: ComponentFixture<GridCardsWithoutFrameComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GridCardsWithoutFrameComponent]
    });
    fixture = TestBed.createComponent(GridCardsWithoutFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
