import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Icon, IconName } from './icon';

describe('Icon', () => {
  let component: Icon;
  let fixture: ComponentFixture<Icon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Icon],
    }).compileComponents();

    fixture = TestBed.createComponent(Icon);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'check');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const legacyNames: IconName[] = [
    'arrow-right', 'chevron-down', 'chevron-right', 'check', 'info', 'folder',
  ];
  const newNames: IconName[] = ['chart', 'wallet', 'target', 'plus', 'minus', 'users'];

  async function render(name: IconName, label?: string) {
    const f = TestBed.createComponent(Icon);
    f.componentRef.setInput('name', name);
    if (label) f.componentRef.setInput('label', label);
    await f.whenStable();
    return (f.nativeElement as HTMLElement).querySelector('svg');
  }

  [...legacyNames, ...newNames].forEach((name) => {
    it(`renders "${name}" with a non-empty path and aria-hidden without label`, async () => {
      const svg = await render(name);
      expect(svg).toBeTruthy();
      expect(svg!.getAttribute('aria-hidden')).toBe('true');
      const d = svg!.querySelector('path')?.getAttribute('d');
      expect(d && d.length > 0).toBe(true);
    });
  });

  it('exposes role=img and aria-label when label is provided', async () => {
    const svg = await render('chart', 'Grafico');
    expect(svg!.getAttribute('role')).toBe('img');
    expect(svg!.getAttribute('aria-label')).toBe('Grafico');
    expect(svg!.getAttribute('aria-hidden')).toBeNull();
  });

  it('keeps the 16px viewBox for legacy icons and new 16px icons', async () => {
    for (const name of [...legacyNames, 'plus', 'minus', 'users'] as IconName[]) {
      expect((await render(name))!.getAttribute('viewBox')).toBe('0 0 16 16');
    }
  });

  it('uses a 24px viewBox for chart, wallet and target', async () => {
    for (const name of ['chart', 'wallet', 'target'] as IconName[]) {
      expect((await render(name))!.getAttribute('viewBox')).toBe('0 0 24 24');
    }
  });

  it('keeps the legacy stroke widths (1.4 on 16px grid, 1.7 on 24px grid)', async () => {
    for (const name of [...legacyNames, 'plus', 'minus', 'users'] as IconName[]) {
      expect((await render(name))!.querySelector('path')!.getAttribute('stroke-width')).toBe('1.4');
    }
    for (const name of ['chart', 'wallet', 'target'] as IconName[]) {
      expect((await render(name))!.querySelector('path')!.getAttribute('stroke-width')).toBe('1.7');
    }
  });

  const nativeIcons: ReadonlyArray<readonly [IconName, number, number]> = [
    ['home', 14, 1.05],
    ['calendar', 12.2992, 0.9224],
    ['eye', 13.5292, 1.0147],
    ['swap', 16, 1.2],
    ['pie', 16, 1.2],
    ['docs', 16, 1.2],
    ['user', 16, 1.2],
    ['exit', 16, 1.2],
    ['arrow-in', 12.9142, 0.9686],
    ['arrow-out', 12.9142, 0.9686],
    ['trend-up', 11.0693, 0.8302],
    ['trend-down', 11.0693, 0.8302],
    ['arrow-up-right', 12.2992, 0.9224],
    ['cart', 14.1441, 1.0608],
    ['car', 14.1441, 1.0608],
    ['cinema', 14.1441, 1.0608],
  ];

  nativeIcons.forEach(([name, box, stroke]) => {
    it(`renders "${name}" with native viewBox ${box} and stroke ${stroke}`, async () => {
      const svg = await render(name);
      expect(svg!.getAttribute('aria-hidden')).toBe('true');
      expect(svg!.getAttribute('viewBox')).toBe(`0 0 ${box} ${box}`);
      const path = svg!.querySelector('path')!;
      expect(path.getAttribute('stroke-width')).toBe(String(stroke));
      expect(path.getAttribute('stroke')).toBe('currentColor');
      const d = path.getAttribute('d');
      expect(d && d.length > 0).toBe(true);
    });
  });
});
