import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { CheckboxField } from './checkbox-field';

const classesOf = (v: string | HTMLElement) =>
  (typeof v === 'string' ? v : v.className).split(/\s+/).filter(Boolean).sort();

describe('CheckboxField tone', () => {
  let fixture: ComponentFixture<CheckboxField>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CheckboxField] }).compileComponents();
    fixture = TestBed.createComponent(CheckboxField);
    el = fixture.nativeElement;
    fixture.componentRef.setInput('fieldId', 'c');
    fixture.componentRef.setInput('label', 'Manter');
    fixture.componentRef.setInput('control', new FormControl(false, { nonNullable: true }));
    fixture.componentRef.setInput('hint', 'Dica');
    fixture.componentRef.setInput('error', 'Erro');
    await fixture.whenStable();
  });

  const label = () => el.querySelector('label') as HTMLLabelElement;
  const hint = () => el.querySelector('#c--hint') as HTMLElement;
  const error = () => el.querySelector('#c--error') as HTMLElement;

  it('default tone: marinho 13px/18px/400 label via classes, muted hint/error', () => {
    const cls = label().classList;
    expect(cls).toContain('text-[13px]');
    expect(cls).toContain('leading-[18px]');
    expect(cls).toContain('font-normal');
    expect(cls).toContain('text-text-main');
    expect(classesOf(hint())).toEqual(classesOf('m-0 mt-[5px] text-[11px] leading-[15px] text-text-muted'));
    expect(classesOf(error())).toEqual(classesOf('m-0 mt-[5px] text-[11px] leading-[15px] text-text-muted'));
  });

  it('on-dark tone: label, hint and error are readable', async () => {
    fixture.componentRef.setInput('tone', 'on-dark');
    await fixture.whenStable();
    expect(label().classList).toContain('text-text-on-dark');
    expect(label().classList).not.toContain('text-text-main');
    expect(hint().classList).toContain('text-text-on-dark');
    expect(error().classList).toContain('text-text-on-dark');
    expect(error().classList).toContain('font-semibold');
  });

  const wrapper = () => el.querySelector('app-checkbox input')!.parentElement as HTMLElement;

  it('default tone keeps the standard focus ring on the checkbox', () => {
    const input = el.querySelector('app-checkbox input') as HTMLInputElement;
    expect(input.classList).toContain('focus-visible:outline-focus');
    expect(wrapper().className).not.toContain('outline-brand-off-white');
  });

  it('on-dark tone swaps the checkbox focus ring to off-white', async () => {
    fixture.componentRef.setInput('tone', 'on-dark');
    await fixture.whenStable();
    expect(wrapper().classList).toContain('[&_input]:focus-visible:outline-brand-off-white');
  });
});
