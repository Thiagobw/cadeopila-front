import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoNotice } from './info-notice';

describe('InfoNotice', () => {
  let component: InfoNotice;
  let fixture: ComponentFixture<InfoNotice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoNotice],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoNotice);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
