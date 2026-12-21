import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoAside } from './info-aside';

describe('InfoAside', () => {
  let component: InfoAside;
  let fixture: ComponentFixture<InfoAside>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoAside],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoAside);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
