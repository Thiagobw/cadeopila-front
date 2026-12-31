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
    ['briefcase', 14.1441, 1.06081],
    ['download', 15, 1.125],
    ['chevron-left', 13, 0.975],
    ['box', 15, 1.125],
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

  const figmaPaths: ReadonlyArray<readonly [IconName, string]> = [
    ['briefcase', 'M4.71468 4.12539V2.35737H9.42939V4.12539M1.76799 7.07208C5.30402 8.8401 8.84005 8.8401 12.3761 7.07208M6.4827 8.25076H7.66138M1.76799 4.12539H12.3761V11.7868H1.76799V4.12539Z'],
    ['download', 'M11.25 5V4.375L8.75 1.875H3.75V13.125H11.25V5ZM8.75 1.875V5H11.25M7.5 6.25V10.625M9.375 8.75L7.5 10.625L5.625 8.75'],
    ['chevron-left', 'M8.125 2.70833L4.33333 6.5L8.125 10.2917'],
    ['box', 'M4.375 2.8125L1.25 4.375V10.625L7.5 13.75L13.75 10.625V4.375L7.5 1.25L4.375 2.8125ZM13.75 4.375L10.625 5.9375M7.5 13.75V7.5M1.25 4.375L7.5 7.5M4.375 2.8125L10.625 5.9375M7.5 7.5L10.625 5.9375'],
  ];

  figmaPaths.forEach(([name, d]) => {
    it(`renders "${name}" with the exact Figma path`, async () => {
      const svg = await render(name);
      expect(svg!.querySelector('path')!.getAttribute('d')).toBe(d);
    });

    it(`exposes role=img for "${name}" when a label is provided`, async () => {
      const svg = await render(name, 'Rotulo');
      expect(svg!.getAttribute('role')).toBe('img');
      expect(svg!.getAttribute('aria-label')).toBe('Rotulo');
      expect(svg!.getAttribute('aria-hidden')).toBeNull();
    });
  });

  it('keeps chevron-right untouched on the 16px grid', async () => {
    const svg = await render('chevron-right');
    expect(svg!.getAttribute('viewBox')).toBe('0 0 16 16');
    expect(svg!.querySelector('path')!.getAttribute('d')).toBe('M6 4L10 8L6 12');
    expect(svg!.querySelector('path')!.getAttribute('stroke-width')).toBe('1.4');
  });
});
