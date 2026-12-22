import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { TextField } from './text-field';

const classesOf = (v: string | HTMLElement) =>
  (typeof v === 'string' ? v : v.className).split(/\s+/).filter(Boolean).sort();

describe('TextField tone', () => {
  let fixture: ComponentFixture<TextField>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TextField] }).compileComponents();
    fixture = TestBed.createComponent(TextField);
    el = fixture.nativeElement;
    fixture.componentRef.setInput('fieldId', 'f');
    fixture.componentRef.setInput('label', 'Nome');
    fixture.componentRef.setInput('control', new FormControl('', { nonNullable: true }));
    fixture.componentRef.setInput('hint', 'Dica');
    fixture.componentRef.setInput('error', 'Erro');
    await fixture.whenStable();
  });

  const label = () => el.querySelector('label') as HTMLLabelElement;
  const hint = () => el.querySelector('#f--hint') as HTMLElement;
  const error = () => el.querySelector('#f--error') as HTMLElement;

  it('keeps default tone classes unchanged', () => {
    expect(label().classList).toContain('text-text-main');
    expect(classesOf(hint())).toEqual(classesOf('m-0 text-[11px] leading-[15px] text-text-muted'));
    expect(classesOf(error())).toEqual(classesOf('m-0 text-[11px] leading-[15px] text-text-muted'));
  });

  it('passes on-dark tone to the label', async () => {
    fixture.componentRef.setInput('tone', 'on-dark');
    await fixture.whenStable();
    expect(label().classList).toContain('text-text-on-dark');
    expect(label().classList).not.toContain('text-text-main');
  });

  it('renders readable hint and error on dark', async () => {
    fixture.componentRef.setInput('tone', 'on-dark');
    await fixture.whenStable();
    expect(hint().classList).toContain('text-text-on-dark');
    expect(hint().classList).not.toContain('text-text-muted');
    expect(error().classList).toContain('text-text-on-dark');
    expect(error().classList).toContain('font-semibold');
    expect(error().classList).not.toContain('text-text-muted');
  });

  it('default tone keeps the standard focus ring on the input', () => {
    const input = el.querySelector('input') as HTMLInputElement;
    expect(input.classList).toContain('focus-visible:outline-focus');
    expect(input.classList).not.toContain('focus-visible:outline-brand-off-white');
  });

  it('on-dark tone swaps the focus ring to off-white on the input', async () => {
    fixture.componentRef.setInput('tone', 'on-dark');
    await fixture.whenStable();
    const input = el.querySelector('input') as HTMLInputElement;
    expect(input.classList).toContain('focus-visible:outline-brand-off-white');
    expect(input.classList).not.toContain('focus-visible:outline-focus');
  });
});
