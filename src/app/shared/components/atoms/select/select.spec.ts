import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { Select } from './select';

describe('Select', () => {
  let component: Select;
  let fixture: ComponentFixture<Select>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Select],
    }).compileComponents();

    fixture = TestBed.createComponent(Select);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  async function render(inputs: Record<string, unknown> = {}) {
    const f = TestBed.createComponent(Select);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    await f.whenStable();
    const root = f.nativeElement as HTMLElement;
    const select = root.querySelector('select') as HTMLSelectElement;
    const chevronWrap = root.querySelector('select ~ span') as HTMLElement;
    return { root, select, chevronWrap, classes: select.className.split(/\s+/) };
  }

  describe('default (regression)', () => {
    it('keeps the legacy classes and a single 16px chevron at right-[11px]', async () => {
      const { root, select, chevronWrap, classes } = await render();
      for (const c of ['h-[38px]', 'text-[13px]', 'px-[11px]', 'pr-9', 'appearance-none']) {
        expect(classes).toContain(c);
      }
      expect(classes).not.toContain('pl-[32px]');
      expect(select.parentElement!.querySelectorAll('app-icon')).toHaveLength(1);
      expect(chevronWrap.className).toContain('right-[11px]');
      expect(chevronWrap.getAttribute('aria-hidden')).toBe('true');
      const svg = root.querySelector('app-icon svg')!;
      expect(svg.getAttribute('width')).toBe('16');
    });
  });

  describe('leadingIcon', () => {
    it('renders the icon in an aria-hidden wrapper and pads the select', async () => {
      const { root, select, classes } = await render({ leadingIcon: 'calendar' });
      expect(classes).toContain('pl-[32px]');
      const icons = select.parentElement!.querySelectorAll('app-icon');
      expect(icons).toHaveLength(2);
      const wrap = root.querySelector('select ~ span') as HTMLElement;
      expect(wrap.getAttribute('aria-hidden')).toBe('true');
      expect(wrap.className).toContain('left-[11px]');
      expect(wrap.className).toContain('pointer-events-none');
      expect(wrap.querySelector('svg')!.getAttribute('width')).toBe('12');
      expect(wrap.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 12.2992 12.2992');
    });

    it('uses the smaller chevron at right-[8px]', async () => {
      const { root } = await render({ leadingIcon: 'calendar' });
      const wraps = Array.from(root.querySelectorAll('select ~ span')) as HTMLElement[];
      const chevron = wraps.find((w) => w.className.includes('right-[8px]'))!;
      expect(chevron).toBeTruthy();
      expect(chevron.querySelector('svg')!.getAttribute('width')).toBe('10');
    });
  });

  describe('size="compact"', () => {
    it('applies 32px height, 12px text and replaces default padding', async () => {
      const { classes } = await render({ size: 'compact' });
      for (const c of ['h-[32px]', 'text-[12px]', 'leading-[16px]', 'px-[9px]', 'pr-[8px]']) {
        expect(classes).toContain(c);
      }
      for (const c of ['h-[38px]', 'text-[13px]', 'px-[11px]', 'pr-9']) {
        expect(classes).not.toContain(c);
      }
    });

    it('uses the smaller chevron at right-[8px]', async () => {
      const { root, chevronWrap } = await render({ size: 'compact' });
      expect(chevronWrap.className).toContain('right-[8px]');
      expect(root.querySelector('app-icon svg')!.getAttribute('width')).toBe('10');
    });

    it('combined with leadingIcon keeps pl-[32px]', async () => {
      const { classes } = await render({ size: 'compact', leadingIcon: 'calendar' });
      expect(classes).toContain('pl-[32px]');
      expect(classes).toContain('h-[32px]');
      expect(classes).toContain('px-[9px]');
      expect(classes).toContain('pr-[8px]');
    });
  });

  describe('ControlValueAccessor', () => {
    @Component({
      imports: [Select, ReactiveFormsModule],
      template: `
        <app-select [formControl]="ctrl" leadingIcon="calendar" size="compact">
          <option value="a">A</option>
          <option value="b">B</option>
        </app-select>
      `,
    })
    class Host {
      ctrl = new FormControl<string | null>('a');
    }

    it('writes control values into the native select', async () => {
      const f = TestBed.createComponent(Host);
      await f.whenStable();
      const el = (f.nativeElement as HTMLElement).querySelector('select')!;
      expect(el.value).toBe('a');
      f.componentInstance.ctrl.setValue('b');
      await f.whenStable();
      expect(el.value).toBe('b');
    });

    it('propagates user changes to the control', async () => {
      const f = TestBed.createComponent(Host);
      await f.whenStable();
      const el = (f.nativeElement as HTMLElement).querySelector('select')!;
      el.value = 'b';
      el.dispatchEvent(new Event('change'));
      expect(f.componentInstance.ctrl.value).toBe('b');
    });

    it('marks the control touched on blur', async () => {
      const f = TestBed.createComponent(Host);
      await f.whenStable();
      const el = (f.nativeElement as HTMLElement).querySelector('select')!;
      expect(f.componentInstance.ctrl.touched).toBe(false);
      el.dispatchEvent(new Event('blur'));
      expect(f.componentInstance.ctrl.touched).toBe(true);
    });

    it('reflects disabled state from the control', async () => {
      const f = TestBed.createComponent(Host);
      await f.whenStable();
      const el = (f.nativeElement as HTMLElement).querySelector('select')!;
      f.componentInstance.ctrl.disable();
      await f.whenStable();
      expect(el.disabled).toBe(true);
      f.componentInstance.ctrl.enable();
      await f.whenStable();
      expect(el.disabled).toBe(false);
    });
  });
});
