import { FormControl } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectField } from './select-field';

describe('SelectField', () => {
  let component: SelectField;
  let fixture: ComponentFixture<SelectField>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectField],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectField);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('fieldId', 'field-id');
    fixture.componentRef.setInput('label', 'Label');
    fixture.componentRef.setInput('control', new FormControl('', { nonNullable: true }));
    fixture.componentRef.setInput('options', [{ value: 'a', label: 'A' }]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
