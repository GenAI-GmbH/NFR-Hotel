import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GridServiceCardsComponent } from './grid-service-cards.component';

describe('GridServiceCardsComponent', () => {
  let component: GridServiceCardsComponent;
  let fixture: ComponentFixture<GridServiceCardsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GridServiceCardsComponent]
    });
    fixture = TestBed.createComponent(GridServiceCardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
