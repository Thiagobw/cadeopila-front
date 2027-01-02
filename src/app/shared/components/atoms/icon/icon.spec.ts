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
    for (const name of [...legacyNames, 'plus', 'minus'] as IconName[]) {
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

  const expenseAnalysisIcons: ReadonlyArray<readonly [IconName, string]> = [
    ['receipt', 'M5 5H10M5 7.5H10M5 10H8.125M3.125 1.875L4.375 2.5L5.625 1.875L7.5 2.5L8.75 1.875L10.625 2.5L11.875 1.875V13.125L10.625 12.5L8.75 13.125L7.5 12.5L5.625 13.125L4.375 12.5L3.125 13.125V1.875Z'],
    ['sliders', 'M2.5 3.75H7.5M10 3.75H12.5M7.5 2.5V5M2.5 7.5H4.375M6.875 7.5H12.5M5 6.25V8.75M2.5 11.25H9.375M11.25 11.25H12.5M9.375 10V12.5'],
  ];

  expenseAnalysisIcons.forEach(([name, d]) => {
    it(`renders "${name}" with native 15 viewBox, stroke 1, exact Figma path and currentColor`, async () => {
      const svg = await render(name);
      expect(svg!.getAttribute('aria-hidden')).toBe('true');
      expect(svg!.getAttribute('viewBox')).toBe('0 0 15 15');
      expect(svg!.getAttribute('fill')).toBe('none');
      const path = svg!.querySelector('path')!;
      expect(path.getAttribute('d')).toBe(d);
      expect(path.getAttribute('stroke-width')).toBe('1');
      expect(path.getAttribute('stroke')).toBe('currentColor');
      expect(path.getAttribute('stroke-linecap')).toBe('round');
      expect(path.getAttribute('stroke-linejoin')).toBe('round');
    });

    it(`exposes role=img for "${name}" when a label is provided`, async () => {
      const svg = await render(name, 'Rotulo');
      expect(svg!.getAttribute('role')).toBe('img');
      expect(svg!.getAttribute('aria-label')).toBe('Rotulo');
      expect(svg!.getAttribute('aria-hidden')).toBeNull();
    });

    [15, 16].forEach((size) => {
      it(`respects size ${size} on "${name}"`, async () => {
        const f = TestBed.createComponent(Icon);
        f.componentRef.setInput('name', name);
        f.componentRef.setInput('size', size);
        await f.whenStable();
        const svg = (f.nativeElement as HTMLElement).querySelector('svg')!;
        expect(svg.getAttribute('width')).toBe(String(size));
        expect(svg.getAttribute('height')).toBe(String(size));
      });
    });
  });

  const usersPageIcons: ReadonlyArray<readonly [IconName, number, number, string]> = [
    ['users', 16, 1.2, 'M10.6667 14V12.6667C10.6667 11.9594 10.3858 11.2812 9.88567 10.7811C9.38557 10.281 8.7073 10 8.00005 10H4.00005C3.29281 10 2.61453 10.281 2.11443 10.7811C1.61434 11.2812 1.33339 11.9594 1.33339 12.6667V14M14.6667 14V12.6667C14.6859 12.0611 14.4982 11.4671 14.1347 10.9824C13.7712 10.4976 13.2534 10.1512 12.6667 10M10.6667 2.00002C11.374 2.00002 12.0522 2.28097 12.5523 2.78107C13.0524 3.28116 13.3334 3.95944 13.3334 4.66668C13.3334 5.37393 13.0524 6.05221 12.5523 6.5523C12.0522 7.0524 11.374 7.33335 10.6667 7.33335M6.00005 7.33335C6.7073 7.33335 7.38557 7.0524 7.88567 6.5523C8.38577 6.05221 8.66672 5.37393 8.66672 4.66668C8.66672 3.95944 8.38577 3.28116 7.88567 2.78107C7.38557 2.28097 6.7073 2.00002 6.00005 2.00002C5.29281 2.00002 4.61453 2.28097 4.11443 2.78107C3.61434 3.28116 3.33339 3.95944 3.33339 4.66668C3.33339 5.37393 3.61434 6.05221 4.11443 6.5523C4.61453 7.0524 5.29281 7.33335 6.00005 7.33335Z'],
    ['upload', 16, 1.2, 'M8 10.6667V2M11.3333 5.33333L8 2L4.66667 5.33333M2.66667 10V14H13.3333V10'],
    ['user-plus', 16, 1.2, 'M2 14V12.6667C2 11.7826 2.35119 10.9348 2.97631 10.3096C3.60143 9.68452 4.44928 9.33333 5.33333 9.33333H8.66667M12.6667 9.33333V14.6667M10 12H15.3333M6.66667 7.33333C7.37391 7.33333 8.05219 7.05238 8.55228 6.55228C9.05238 6.05219 9.33333 5.37391 9.33333 4.66667C9.33333 3.95942 9.05238 3.28115 8.55228 2.78105C8.05219 2.28095 7.37391 2 6.66667 2C5.95942 2 5.28115 2.28095 4.78105 2.78105C4.28095 3.28115 4 3.95942 4 4.66667C4 5.37391 4.28095 6.05219 4.78105 6.55228C5.28115 7.05238 5.95942 7.33333 6.66667 7.33333Z'],
    ['shield-check', 13, 0.9208, 'M4.875 6.5L5.95833 7.58333L8.125 5.41667M6.5 11.9167C6.5 11.9167 10.8333 9.75 10.8333 5.95833V2.70833L6.5 1.08333L2.16667 2.70833V5.95833C2.16667 9.75 6.5 11.9167 6.5 11.9167Z'],
    ['arrow-right-thin', 12.2992, 0.9224, 'M2.04982 6.14961H10.2493M6.66204 9.73689L10.2493 6.14961L6.66204 2.56233'],
  ];

  usersPageIcons.forEach(([name, box, stroke, d]) => {
    it(`renders "${name}" with native viewBox ${box}, stroke ${stroke}, exact Figma path and currentColor`, async () => {
      const svg = await render(name);
      expect(svg!.getAttribute('aria-hidden')).toBe('true');
      expect(svg!.getAttribute('viewBox')).toBe(`0 0 ${box} ${box}`);
      expect(svg!.getAttribute('fill')).toBe('none');
      const path = svg!.querySelector('path')!;
      expect(path.getAttribute('d')).toBe(d);
      expect(path.getAttribute('stroke-width')).toBe(String(stroke));
      expect(path.getAttribute('stroke')).toBe('currentColor');
      expect(path.getAttribute('stroke-linecap')).toBe('round');
      expect(path.getAttribute('stroke-linejoin')).toBe('round');
      expect(svg!.outerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    });

    it(`exposes role=img for "${name}" when a label is provided`, async () => {
      const svg = await render(name, 'Rotulo');
      expect(svg!.getAttribute('role')).toBe('img');
      expect(svg!.getAttribute('aria-label')).toBe('Rotulo');
      expect(svg!.getAttribute('aria-hidden')).toBeNull();
    });

    [16, 20].forEach((size) => {
      it(`respects size ${size} on "${name}"`, async () => {
        const f = TestBed.createComponent(Icon);
        f.componentRef.setInput('name', name);
        f.componentRef.setInput('size', size);
        await f.whenStable();
        const svg = (f.nativeElement as HTMLElement).querySelector('svg')!;
        expect(svg.getAttribute('width')).toBe(String(size));
        expect(svg.getAttribute('height')).toBe(String(size));
      });
    });
  });

  it('keeps "arrow-right" untouched (path, 16px viewBox, stroke 1.4)', async () => {
    const svg = await render('arrow-right');
    expect(svg!.getAttribute('viewBox')).toBe('0 0 16 16');
    expect(svg!.querySelector('path')!.getAttribute('d')).toBe('M4 8h8m-3-3 3 3-3 3');
    expect(svg!.querySelector('path')!.getAttribute('stroke-width')).toBe('1.4');
  });

  // Non-regression: literal table of every pre-existing icon (name, viewBox, stroke-width).
  const previousIcons: ReadonlyArray<readonly [IconName, string, string]> = [
    ['arrow-right', '0 0 16 16', '1.4'],
    ['chevron-down', '0 0 16 16', '1.4'],
    ['chevron-right', '0 0 16 16', '1.4'],
    ['check', '0 0 16 16', '1.4'],
    ['info', '0 0 16 16', '1.4'],
    ['folder', '0 0 16 16', '1.4'],
    // Deliberate change: users now uses the Figma "team" drawing (stroke 1.2).
    ['users', '0 0 16 16', '1.2'],
    ['plus', '0 0 16 16', '1.4'],
    ['minus', '0 0 16 16', '1.4'],
    ['chart', '0 0 24 24', '1.7'],
    ['wallet', '0 0 24 24', '1.7'],
    ['target', '0 0 24 24', '1.7'],
    ['home', '0 0 14 14', '1.05'],
    ['calendar', '0 0 12.2992 12.2992', '0.9224'],
    ['eye', '0 0 13.5292 13.5292', '1.0147'],
    ['swap', '0 0 16 16', '1.2'],
    ['pie', '0 0 16 16', '1.2'],
    ['docs', '0 0 16 16', '1.2'],
    ['user', '0 0 16 16', '1.2'],
    ['exit', '0 0 16 16', '1.2'],
    ['arrow-in', '0 0 12.9142 12.9142', '0.9686'],
    ['arrow-out', '0 0 12.9142 12.9142', '0.9686'],
    ['trend-up', '0 0 11.0693 11.0693', '0.8302'],
    ['trend-down', '0 0 11.0693 11.0693', '0.8302'],
    ['arrow-up-right', '0 0 12.2992 12.2992', '0.9224'],
    ['cart', '0 0 14.1441 14.1441', '1.0608'],
    ['car', '0 0 14.1441 14.1441', '1.0608'],
    ['cinema', '0 0 14.1441 14.1441', '1.0608'],
    ['briefcase', '0 0 14.1441 14.1441', '1.06081'],
    ['download', '0 0 15 15', '1.125'],
    ['chevron-left', '0 0 13 13', '0.975'],
    ['box', '0 0 15 15', '1.125'],
  ];

  it('covers exactly the 32 pre-existing icons in the non-regression table', () => {
    expect(previousIcons.length).toBe(32);
    expect(new Set(previousIcons.map(([n]) => n)).size).toBe(32);
  });

  previousIcons.forEach(([name, viewBox, stroke]) => {
    it(`keeps "${name}" unchanged (viewBox ${viewBox}, stroke ${stroke})`, async () => {
      const svg = await render(name);
      expect(svg!.getAttribute('viewBox')).toBe(viewBox);
      expect(svg!.querySelector('path')!.getAttribute('stroke-width')).toBe(stroke);
    });
  });

  const EYE_D = 'M1.127 6.765C3.382 2.255 10.147 2.255 12.402 6.765C10.147 11.274 3.382 11.274 1.127 6.765ZM6.765 8.456C7.213 8.456 7.643 8.278 7.96 7.96C8.278 7.643 8.456 7.213 8.456 6.765C8.456 6.316 8.278 5.886 7.96 5.569C7.643 5.252 7.213 5.073 6.765 5.073C6.316 5.073 5.886 5.252 5.569 5.569C5.252 5.886 5.073 6.316 5.073 6.765C5.073 7.213 5.252 7.643 5.569 7.96C5.886 8.278 6.316 8.456 6.765 8.456Z';

  // Profile page icons. eye-off is derived from eye (not in Figma): eye path + cut diagonal.
  const profilePageIcons: ReadonlyArray<readonly [IconName, number, number, string]> = [
    ['lock', 15, 1.0625, 'M5 6.25V4.375C5 3.71196 5.26339 3.07607 5.73223 2.60723C6.20107 2.13839 6.83696 1.875 7.5 1.875C8.16304 1.875 8.79893 2.13839 9.26777 2.60723C9.73661 3.07607 10 3.71196 10 4.375V6.25M7.5 8.75V10.625M3.125 6.25H11.875V13.125H3.125V6.25Z'],
    ['key', 15, 1.0625, 'M10 4.375H10.0063M9.375 1.25C8.69403 1.2508 8.02266 1.41054 7.4143 1.71652C6.80595 2.0225 6.27743 2.46627 5.87079 3.01249C5.46416 3.55872 5.19064 4.19232 5.07202 4.86288C4.95339 5.53343 4.99294 6.22242 5.1875 6.875L1.25 10.625V13.75H4.375V11.875H6.25V10L7.5 8.75C8.06106 9.25458 8.74308 9.60546 9.47982 9.76857C10.2166 9.93168 10.983 9.90146 11.7046 9.68086C12.4262 9.46026 13.0785 9.05677 13.598 8.50959C14.1176 7.96241 14.4869 7.29014 14.6699 6.5581C14.8529 5.82605 14.8435 5.05912 14.6425 4.3318C14.4415 3.60448 14.0559 2.9415 13.523 2.40727C12.9901 1.87304 12.328 1.48572 11.6012 1.28294C10.8744 1.08016 10.1075 1.06881 9.375 1.25Z'],
    ['id-card', 15, 1.0625, 'M5.625 1.875H3.125C2.79348 1.875 2.47554 2.0067 2.24112 2.24112C2.0067 2.47554 1.875 2.79348 1.875 3.125V11.875C1.875 12.2065 2.0067 12.5245 2.24112 12.7589C2.47554 12.9933 2.79348 13.125 3.125 13.125H11.875C12.2065 13.125 12.5245 12.9933 12.7589 12.7589C12.9933 12.5245 13.125 12.2065 13.125 11.875V3.125C13.125 2.79348 12.9933 2.47554 12.7589 2.24112C12.5245 2.0067 12.2065 1.875 11.875 1.875H9.375M5.625 1.875H9.375M5.625 1.875V1.25M5.625 1.875V3.125M9.375 1.875V1.25M9.375 1.875V3.125M7.5 8.75C8.16304 8.75 8.79893 8.48661 9.26777 8.01777C9.73661 7.54893 10 6.91304 10 6.25C10 5.58696 9.73661 4.95107 9.26777 4.48223C8.79893 4.01339 8.16304 3.75 7.5 3.75C6.83696 3.75 6.20107 4.01339 5.73223 4.48223C5.26339 4.95107 5 5.58696 5 6.25C5 6.91304 5.26339 7.54893 5.73223 8.01777C6.20107 8.48661 6.83696 8.75 7.5 8.75ZM7.5 8.75C6.50544 8.75 5.55161 9.14509 4.84835 9.84835C4.14509 10.5516 3.75 11.5054 3.75 12.5M7.5 8.75C8.49456 8.75 9.44839 9.14509 10.1517 9.84835C10.8549 10.5516 11.25 11.5054 11.25 12.5'],
    ['copy', 15, 1.0625, 'M5 10H3.125C2.79348 10 2.47554 9.8683 2.24112 9.63388C2.0067 9.39946 1.875 9.08152 1.875 8.75V3.125C1.875 2.79348 2.0067 2.47554 2.24112 2.24112C2.47554 2.0067 2.79348 1.875 3.125 1.875H8.75C9.08152 1.875 9.39946 2.0067 9.63388 2.24112C9.8683 2.47554 10 2.79348 10 3.125V5M6.25 5H11.875C12.2065 5 12.5245 5.1317 12.7589 5.36612C12.9933 5.60054 13.125 5.91848 13.125 6.25V11.875C13.125 12.2065 12.9933 12.5245 12.7589 12.7589C12.5245 12.9933 12.2065 13.125 11.875 13.125H6.25C5.91848 13.125 5.60054 12.9933 5.36612 12.7589C5.1317 12.5245 5 12.2065 5 11.875V6.25C5 5.91848 5.1317 5.60054 5.36612 5.36612C5.60054 5.1317 5.91848 5 6.25 5Z'],
    ['trash', 16, 1.2, 'M2.66667 4H13.3333M6 4V2H10V4M4 4L4.66667 13.3333H11.3333L12 4M6.66667 6.66667V10.6667M9.33333 6.66667V10.6667'],
    ['eye-off', 13.5292, 1.0147, `${EYE_D}M2.25 2.25L11.28 11.28`],
  ];

  profilePageIcons.forEach(([name, box, stroke, d]) => {
    it(`renders "${name}" with native viewBox ${box}, stroke ${stroke}, exact path and currentColor`, async () => {
      const svg = await render(name);
      expect(svg!.getAttribute('aria-hidden')).toBe('true');
      expect(svg!.getAttribute('viewBox')).toBe(`0 0 ${box} ${box}`);
      expect(svg!.getAttribute('fill')).toBe('none');
      const path = svg!.querySelector('path')!;
      expect(path.getAttribute('d')).toBe(d);
      expect(path.getAttribute('stroke-width')).toBe(String(stroke));
      expect(path.getAttribute('stroke')).toBe('currentColor');
      expect(path.getAttribute('stroke-linecap')).toBe('round');
      expect(path.getAttribute('stroke-linejoin')).toBe('round');
      expect(svg!.outerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    });

    it(`exposes role=img for "${name}" when a label is provided`, async () => {
      const svg = await render(name, 'Rotulo');
      expect(svg!.getAttribute('role')).toBe('img');
      expect(svg!.getAttribute('aria-label')).toBe('Rotulo');
      expect(svg!.getAttribute('aria-hidden')).toBeNull();
    });

    [16, 20].forEach((size) => {
      it(`respects size ${size} on "${name}"`, async () => {
        const f = TestBed.createComponent(Icon);
        f.componentRef.setInput('name', name);
        f.componentRef.setInput('size', size);
        await f.whenStable();
        const svg = (f.nativeElement as HTMLElement).querySelector('svg')!;
        expect(svg.getAttribute('width')).toBe(String(size));
        expect(svg.getAttribute('height')).toBe(String(size));
      });
    });
  });

  it('keeps "eye" unchanged (path, native viewBox, stroke) next to eye-off', async () => {
    const svg = await render('eye');
    expect(svg!.getAttribute('viewBox')).toBe('0 0 13.5292 13.5292');
    const path = svg!.querySelector('path')!;
    expect(path.getAttribute('d')).toBe(EYE_D);
    expect(path.getAttribute('stroke-width')).toBe('1.0147');
  });

  it('keeps "docs" as the folded-corner sheet, distinct from receipt', async () => {
    const d = (await render('docs'))!.querySelector('path')!.getAttribute('d');
    expect(d).toBe('M14 6V5.333L10.667 2H6V13.333H14V6ZM10.667 2V6H14M4 4.667H2V14.667H11.333');
  });

  // Modal foundation: "x" close icon on a 12px native grid.
  describe('x icon', () => {
    it('renders "x" with the exact path, 12px viewBox, stroke 1.05, currentColor and round caps', async () => {
      const svg = await render('x' as IconName);
      expect(svg).toBeTruthy();
      expect(svg!.getAttribute('viewBox')).toBe('0 0 12 12');
      expect(svg!.getAttribute('fill')).toBe('none');
      expect(svg!.getAttribute('aria-hidden')).toBe('true');
      const path = svg!.querySelector('path')!;
      expect(path.getAttribute('d')).toBe('M2.25 2.25L9.75 9.75M9.75 2.25L2.25 9.75');
      expect(path.getAttribute('stroke-width')).toBe('1.05');
      expect(path.getAttribute('stroke')).toBe('currentColor');
      expect(path.getAttribute('stroke-linecap')).toBe('round');
      expect(path.getAttribute('stroke-linejoin')).toBe('round');
      expect(svg!.outerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    });

    it('exposes role=img for "x" when a label is provided', async () => {
      const svg = await render('x' as IconName, 'Fechar');
      expect(svg!.getAttribute('role')).toBe('img');
      expect(svg!.getAttribute('aria-label')).toBe('Fechar');
      expect(svg!.getAttribute('aria-hidden')).toBeNull();
    });
  });

  // Non-regression guard: the 44 icons that existed before "x" are all still rendered.
  it('still renders all 44 pre-existing icons with a non-empty path', async () => {
    const all44: IconName[] = [
      'arrow-right', 'chevron-down', 'chevron-right', 'check', 'info', 'folder', 'users', 'plus', 'minus',
      'chart', 'wallet', 'target', 'home', 'calendar', 'eye', 'swap', 'pie', 'docs', 'user', 'exit',
      'arrow-in', 'arrow-out', 'trend-up', 'trend-down', 'arrow-up-right', 'cart', 'car', 'cinema',
      'briefcase', 'download', 'chevron-left', 'box', 'receipt', 'sliders', 'upload', 'user-plus',
      'shield-check', 'arrow-right-thin', 'lock', 'key', 'id-card', 'copy', 'trash', 'eye-off',
    ];
    expect(all44.length).toBe(44);
    expect(new Set(all44).size).toBe(44);
    for (const name of all44) {
      const d = (await render(name))!.querySelector('path')?.getAttribute('d');
      expect(d && d.length > 0, name).toBe(true);
    }
    const download = (await render('download'))!;
    expect(download.getAttribute('viewBox')).toBe('0 0 15 15');
    expect(download.querySelector('path')!.getAttribute('stroke-width')).toBe('1.125');
  });
});
