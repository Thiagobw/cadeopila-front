import { TestBed } from '@angular/core/testing';

import { Sparkline } from './sparkline';

const W = 76.87;
const H = 36.9;
const DEPOSITS = [8, 21, 14, 17, 31, 20, 26];
const OUTFLOWS = [13, 23, 11, 18, 31, 24, 21];

async function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(Sparkline);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const svg = el.querySelector('svg') as SVGElement;
  const line = svg.querySelector('path[data-line]') as SVGPathElement | null;
  const area = svg.querySelector('path[data-area]') as SVGPathElement | null;
  return { el, svg, line, area, d: line?.getAttribute('d') ?? '' };
}

/** Todos os pares (x,y) numericos do atributo d. */
function points(d: string): { x: number; y: number }[] {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) out.push({ x: nums[i], y: nums[i + 1] });
  return out;
}

describe('Sparkline', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [Sparkline] }).compileComponents());

  describe('amplitude extrema (range nao finito)', () => {
    const cases: [string, number[]][] = [
      ['[1e308, -1e308]', [1e308, -1e308]],
      ['[MAX_VALUE, -MAX_VALUE, 5]', [Number.MAX_VALUE, -Number.MAX_VALUE, 5]],
    ];
    for (const [name, values] of cases) {
      it(`${name} nao gera NaN/Infinity e respeita a faixa`, async () => {
        const { d, area } = await render({ values });
        expect(d).not.toMatch(/NaN|Infinity/);
        expect(area?.getAttribute('d') ?? '').not.toMatch(/NaN|Infinity/);
        const pts = points(d);
        expect(pts[0].x).toBe(0);
        expect(pts[pts.length - 1].x).toBe(W);
        for (const p of pts) {
          expect(p.y).toBeGreaterThanOrEqual(4);
          expect(p.y).toBeLessThanOrEqual(26.9);
        }
      });
    }
  });

  describe('estrutura SVG', () => {
    it('usa viewBox, preserveAspectRatio e tamanho padrao', async () => {
      const { svg } = await render({ values: DEPOSITS });
      expect(svg.getAttribute('viewBox')).toBe('0 0 76.87 36.9');
      expect(svg.getAttribute('preserveAspectRatio')).toBe('none');
      const cls = svg.getAttribute('class')!.split(/\s+/);
      expect(cls).toEqual(expect.arrayContaining(['block', 'overflow-visible', 'w-[76.87px]', 'h-[36.9px]']));
    });

    it('class do usuario sobrescreve o tamanho sem conflito', async () => {
      const { svg } = await render({ values: DEPOSITS, class: 'w-full h-[20px]' });
      const cls = svg.getAttribute('class')!.split(/\s+/);
      expect(cls).toContain('w-full');
      expect(cls).toContain('h-[20px]');
      expect(cls).not.toContain('w-[76.87px]');
      expect(cls).not.toContain('h-[36.9px]');
    });

    it('linha usa currentColor, sem fill e non-scaling-stroke', async () => {
      const { line } = await render({ values: DEPOSITS });
      expect(line!.getAttribute('stroke')).toBe('currentColor');
      expect(line!.getAttribute('fill')).toBe('none');
      expect(line!.getAttribute('stroke-width')).toBe('1.48');
      expect(line!.getAttribute('vector-effect')).toBe('non-scaling-stroke');
    });

    it('area preenchida com gradiente da mesma cor 0.21 -> 0', async () => {
      const { svg, area } = await render({ values: DEPOSITS });
      const grad = svg.querySelector('linearGradient')!;
      const id = grad.getAttribute('id')!;
      expect(id).toBeTruthy();
      expect(area!.getAttribute('fill')).toBe(`url(#${id})`);
      const stops = Array.from(grad.querySelectorAll('stop'));
      expect(stops.map((s) => s.getAttribute('stop-color'))).toEqual(['currentColor', 'currentColor']);
      expect(stops.map((s) => s.getAttribute('stop-opacity'))).toEqual(['0.21', '0']);
      expect(area!.getAttribute('d')!.trim().endsWith('Z')).toBe(true);
      expect(area!.getAttribute('stroke')).toBe('none');
    });
  });

  describe('tom', () => {
    it.each([
      ['primary', 'text-primary'],
      ['secondary', 'text-secondary'],
      ['accent', 'text-accent'],
      ['dark', 'text-surface-dark'],
    ])('tom %s aplica %s', async (tone, text) => {
      const { svg } = await render({ values: DEPOSITS, tone });
      const cls = svg.getAttribute('class')!.split(/\s+/);
      expect(cls).toContain(text);
      expect(cls.filter((c) => c.startsWith('text-'))).toEqual([text]);
    });

    it('padrao e secondary', async () => {
      const { svg } = await render({ values: DEPOSITS });
      expect(svg.getAttribute('class')).toContain('text-secondary');
    });
  });

  describe('ids de gradiente', () => {
    it('instancias distintas tem ids distintos e fills apontam para o proprio', async () => {
      const a = await render({ values: DEPOSITS });
      const b = await render({ values: OUTFLOWS });
      const idA = a.svg.querySelector('linearGradient')!.getAttribute('id');
      const idB = b.svg.querySelector('linearGradient')!.getAttribute('id');
      expect(idA).not.toBe(idB);
      expect(a.area!.getAttribute('fill')).toBe(`url(#${idA})`);
      expect(b.area!.getAttribute('fill')).toBe(`url(#${idB})`);
    });
  });

  describe('acessibilidade', () => {
    it('decorativo por padrao', async () => {
      const { svg } = await render({ values: DEPOSITS });
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('role')).toBeNull();
      expect(svg.getAttribute('aria-label')).toBeNull();
    });

    it('com aria-label vira role=img sem aria-hidden', async () => {
      const { svg } = await render({ values: DEPOSITS, 'aria-label': 'Tendencia de depositos' });
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('aria-label')).toBe('Tendencia de depositos');
      expect(svg.getAttribute('aria-hidden')).toBeNull();
      expect(svg.getAttribute('focusable')).toBe('false');
    });

    it('aria-label vazio continua decorativo', async () => {
      const { svg } = await render({ values: DEPOSITS, 'aria-label': '' });
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('role')).toBeNull();
    });

    it('host nao duplica aria-label', async () => {
      const { el } = await render({ values: DEPOSITS, 'aria-label': 'x' });
      expect(el.getAttribute('aria-label')).toBeNull();
    });
  });

  describe('geometria da curva', () => {
    it('comeca em x=0, termina em x=76.87 e usa segmentos cubicos', async () => {
      const { d } = await render({ values: DEPOSITS });
      expect(d.startsWith('M0,') || d.startsWith('M0 ')).toBe(true);
      expect((d.match(/C/g) ?? []).length).toBe(DEPOSITS.length - 1);
      const pts = points(d);
      expect(pts[0].x).toBe(0);
      expect(pts[pts.length - 1].x).toBeCloseTo(W, 2);
    });

    it('max em y=4 e min em y~26.9, todo y dentro da faixa mapeada', async () => {
      const { d } = await render({ values: DEPOSITS });
      const ys = points(d).map((p) => p.y);
      expect(Math.min(...ys)).toBeCloseTo(4, 2);
      expect(Math.max(...ys)).toBeCloseTo(26.9, 1);
      for (const y of ys) {
        expect(y).toBeGreaterThanOrEqual(4 - 1e-6);
        expect(y).toBeLessThanOrEqual(26.9 + 0.01);
      }
    });

    it('x sempre em [0, 76.87]', async () => {
      const { d } = await render({ values: OUTFLOWS });
      for (const p of points(d)) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(W + 1e-6);
      }
    });

    it('nao ultrapassa [min,max] mapeado em dados com picos (sem overshoot por segmento)', async () => {
      const values = [0, 100, 0, 100, 0];
      const { d } = await render({ values });
      const ys = points(d).map((p) => p.y);
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(4 - 1e-6);
      expect(Math.max(...ys)).toBeLessThanOrEqual(26.9 + 0.01);
    });

    it('monotonicidade: trecho crescente nao desce (y de controle entre os extremos do segmento)', async () => {
      // valores 1,2,10,11: segmentos todos crescentes => y (SVG) nao-crescente
      const { d } = await render({ values: [1, 2, 10, 11] });
      const pts = points(d); // M p0, depois (c1,c2,p) por segmento
      for (let seg = 0; seg < 3; seg++) {
        const p0 = pts[seg * 3];
        const c1 = pts[seg * 3 + 1];
        const c2 = pts[seg * 3 + 2];
        const p1 = pts[seg * 3 + 3];
        for (const c of [c1, c2]) {
          expect(c.y).toBeLessThanOrEqual(p0.y + 1e-6);
          expect(c.y).toBeGreaterThanOrEqual(p1.y - 1e-6);
        }
      }
    });

    it('extremo local tem tangente horizontal (sem overshoot no pico)', async () => {
      const { d } = await render({ values: [0, 10, 0] });
      const pts = points(d);
      // pts: p0, c1, c2, p1(pico), c1', c2', p2
      const peak = pts[3];
      expect(pts[2].y).toBeCloseTo(peak.y, 2);
      expect(pts[4].y).toBeCloseTo(peak.y, 2);
    });
  });

  describe('bordas', () => {
    it('[] renderiza svg sem path nem gradiente', async () => {
      const { svg } = await render({ values: [] });
      expect(svg).toBeTruthy();
      expect(svg.querySelector('path')).toBeNull();
      expect(svg.querySelector('linearGradient')).toBeNull();
    });

    it('1 ponto: linha horizontal no meio', async () => {
      const { d } = await render({ values: [5] });
      expect(d).not.toMatch(/NaN|Infinity/);
      const pts = points(d);
      expect(pts[0].x).toBe(0);
      expect(pts[pts.length - 1].x).toBeCloseTo(W, 2);
      const mid = (4 + 26.9) / 2;
      for (const p of pts) expect(p.y).toBeCloseTo(mid, 1);
    });

    it('todos iguais: mesma linha horizontal central', async () => {
      const { d } = await render({ values: [7, 7, 7, 7] });
      expect(d).not.toMatch(/NaN|Infinity/);
      const mid = (4 + 26.9) / 2;
      for (const p of points(d)) expect(p.y).toBeCloseTo(mid, 1);
    });

    it('2 pontos: curva valida de 0 a 76.87', async () => {
      const { d } = await render({ values: [1, 9] });
      expect(d).not.toMatch(/NaN|Infinity/);
      const pts = points(d);
      expect(pts[0]).toEqual({ x: 0, y: expect.closeTo(26.9, 1) });
      expect(pts[pts.length - 1].x).toBeCloseTo(W, 2);
      expect(pts[pts.length - 1].y).toBeCloseTo(4, 2);
    });

    it('valores negativos e mistos usam escala relativa', async () => {
      const { d } = await render({ values: [-10, -5, 0, 5, -2] });
      expect(d).not.toMatch(/NaN|Infinity/);
      const ys = points(d).map((p) => p.y);
      expect(Math.min(...ys)).toBeCloseTo(4, 2);
      expect(Math.max(...ys)).toBeCloseTo(26.9, 1);
    });

    it('NaN e +-Infinity sao filtrados', async () => {
      const clean = await render({ values: [1, 5, 3] });
      const dirty = await render({ values: [1, NaN, 5, Infinity, 3, -Infinity] });
      expect(dirty.d).not.toMatch(/NaN|Infinity/);
      expect(dirty.d).toBe(clean.d);
      expect(dirty.area!.getAttribute('d')).not.toMatch(/NaN|Infinity/);
    });

    it('somente valores invalidos equivale a vazio', async () => {
      const { svg } = await render({ values: [NaN, Infinity] });
      expect(svg.querySelector('path')).toBeNull();
    });

    it('muitos pontos: sem NaN, n-1 segmentos, dentro da faixa', async () => {
      const values = Array.from({ length: 500 }, (_, i) => Math.sin(i / 7) * 50 + (i % 5));
      const { d, area } = await render({ values });
      expect(d).not.toMatch(/NaN|Infinity/);
      expect((d.match(/C/g) ?? []).length).toBe(499);
      for (const p of points(d)) {
        expect(p.y).toBeGreaterThanOrEqual(4 - 1e-6);
        expect(p.y).toBeLessThanOrEqual(26.9 + 0.01);
      }
      expect(area!.getAttribute('d')).not.toMatch(/NaN|Infinity/);
    });

    it('area fecha ate a base do viewBox', async () => {
      const { area } = await render({ values: DEPOSITS });
      const d = area!.getAttribute('d')!;
      expect(d).toContain(`L${W},${H}`);
      expect(d).toContain(`L0,${H}`);
    });
  });
});
