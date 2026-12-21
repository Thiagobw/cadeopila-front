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
});
