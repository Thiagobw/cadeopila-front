import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BrandLockup } from './brand-lockup';

describe('BrandLockup', () => {
  let component: BrandLockup;
  let fixture: ComponentFixture<BrandLockup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrandLockup],
    }).compileComponents();

    fixture = TestBed.createComponent(BrandLockup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
