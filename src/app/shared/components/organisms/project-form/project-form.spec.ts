import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectOption } from '../../molecules/select-field/select-field';
import { ProjectForm, ProjectPayload } from './project-form';

const options: SelectOption[] = [
  { value: 'web', label: 'Web' },
  { value: 'mobile', label: 'Mobile' },
];

describe('ProjectForm', () => {
  let fixture: ComponentFixture<ProjectForm>;
  let el: HTMLElement;
  let submitted: ProjectPayload[];
  let cancelledCount: number;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProjectForm] }).compileComponents();
    fixture = TestBed.createComponent(ProjectForm);
    fixture.componentRef.setInput('formId', 'pf');
    fixture.componentRef.setInput('categoryOptions', options);
    el = fixture.nativeElement;
    submitted = [];
    cancelledCount = 0;
    fixture.componentInstance.submitted.subscribe((p) => submitted.push(p));
    fixture.componentInstance.cancelled.subscribe(() => cancelledCount++);
    await fixture.whenStable();
  });

  const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const submitForm = async () => {
    q<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const type = async (sel: string, value: string, evt = 'input') => {
    const node = q<HTMLInputElement>(sel);
    node.value = value;
    node.dispatchEvent(new Event(evt));
    await fixture.whenStable();
  };

  it('nao emite submitted com nome/categoria vazios e mostra erros', async () => {
    await submitForm();
    expect(submitted).toEqual([]);
    expect(el.textContent).toContain('Informe o nome do projeto.');
    expect(el.textContent).toContain('Selecione uma categoria.');
  });

  it('nao mostra erros antes de tocar/submeter', () => {
    expect(el.textContent).not.toContain('Informe o nome do projeto.');
    expect(el.textContent).not.toContain('Selecione uma categoria.');
  });

  it('trata nome so com espacos como invalido', async () => {
    await type('#pf-name--input', '   ');
    await type('#pf-category--select', 'web', 'change');
    await submitForm();
    expect(submitted).toEqual([]);
    expect(el.textContent).toContain('Informe o nome do projeto.');
  });

  it('emite payload correto com trim no nome e receiveUpdates', async () => {
    await type('#pf-name--input', '  Horizonte  ');
    await type('#pf-category--select', 'mobile', 'change');
    await type('#pf-description--input', 'Descricao');
    const cb = q<HTMLInputElement>('#pf-updates--input');
    cb.click();
    await fixture.whenStable();
    await submitForm();
    expect(submitted).toEqual([
      { name: 'Horizonte', category: 'mobile', description: 'Descricao', receiveUpdates: true },
    ]);
  });

  it('cancelar emite cancelled sem submeter', async () => {
    const btn = q<HTMLButtonElement>('[data-testid="cancel"] button');
    expect(btn.type).toBe('button');
    btn.click();
    await fixture.whenStable();
    expect(cancelledCount).toBe(1);
    expect(submitted).toEqual([]);
    expect(el.textContent).not.toContain('Informe o nome do projeto.');
  });

  it('botao criar e do tipo submit', () => {
    expect(q<HTMLButtonElement>('[data-testid="create"] button').type).toBe('submit');
  });

  it('isLoading desabilita criar e cancelar', async () => {
    fixture.componentRef.setInput('isLoading', true);
    await fixture.whenStable();
    expect(q<HTMLButtonElement>('[data-testid="cancel"] button').disabled).toBe(true);
    expect(q<HTMLButtonElement>('[data-testid="create"] button').disabled).toBe(true);
  });

  it('errorMessage aparece em role=alert', async () => {
    expect(el.querySelector('[role="alert"]')).toBeNull();
    fixture.componentRef.setInput('errorMessage', 'Falha ao criar.');
    await fixture.whenStable();
    expect(q('[role="alert"]').textContent).toContain('Falha ao criar.');
  });

  it('ids derivam do formId', () => {
    for (const id of ['pf-name--input', 'pf-category--select', 'pf-description--input', 'pf-updates--input']) {
      expect(el.querySelector(`#${id}`)).not.toBeNull();
    }
  });

  it('renderiza categoryOptions', () => {
    const labels = Array.from(el.querySelectorAll('#pf-category--select option')).map((o) => o.textContent?.trim());
    expect(labels).toEqual(expect.arrayContaining(['Web', 'Mobile']));
  });
});
