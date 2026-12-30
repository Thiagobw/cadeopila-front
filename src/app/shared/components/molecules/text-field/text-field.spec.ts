import { FormControl } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextField } from './text-field';

describe('TextField', () => {
  let component: TextField;
  let fixture: ComponentFixture<TextField>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextField],
    }).compileComponents();

    fixture = TestBed.createComponent(TextField);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('fieldId', 'field-id');
    fixture.componentRef.setInput('label', 'Label');
    fixture.componentRef.setInput('control', new FormControl('', { nonNullable: true }));
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
