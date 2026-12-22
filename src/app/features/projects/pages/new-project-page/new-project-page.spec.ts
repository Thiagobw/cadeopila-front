import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { NewProjectPage } from './new-project-page';

describe('NewProjectPage', () => {
  let fixture: ComponentFixture<NewProjectPage>;
  let el: HTMLElement;
  let navigateByUrl: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewProjectPage],
      providers: [provideRouter([])],
    }).compileComponents();

    navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(NewProjectPage);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const q = <T extends HTMLElement>(selector: string) => el.querySelector<T>(selector)!;
  const type = async (selector: string, value: string, evt = 'input') => {
    const node = q<HTMLInputElement>(selector);
    node.value = value;
    node.dispatchEvent(new Event(evt));
    await fixture.whenStable();
  };
  const submit = async () => {
    q<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  it('renders the intro through app-header in page appearance', () => {
    const header = q('app-header');
    expect(header.querySelector('h1')!.textContent!.trim()).toBe('Novo projeto');
    expect(header.querySelector('.workspace-header__eyebrow')!.textContent).toContain(
      'ESPAÇO DE TRABALHO  /  PROJETOS',
    );
    expect(header.querySelector('.workspace-header__description')!.textContent!.trim()).toBe(
      'Preencha os dados iniciais para organizar o trabalho da sua equipe.',
    );
    expect(header.querySelector('header')!.classList.contains('workspace-header--page')).toBe(true);
  });

  it('renders the project form with the provisional category options', () => {
    const form = q('app-project-form');
    expect(form.querySelector('form')).toBeTruthy();
    const options = Array.from(form.querySelectorAll('select option'))
      .map((o) => (o as HTMLOptionElement).textContent!.trim())
      .filter(Boolean);
    expect(options).toEqual(
      expect.arrayContaining(['Desenvolvimento', 'Design', 'Marketing', 'Operações', 'Financeiro', 'Outro']),
    );
  });

  it('renders the info aside with status badge and visibility notice', () => {
    const aside = q('app-info-aside');
    expect(aside.textContent).toContain('Próximos passos');
    expect(aside.querySelector('h2')!.textContent!.trim()).toBe('Depois de criar');
    expect(aside.textContent).toContain(
      'Convide a equipe e adicione as primeiras tarefas no painel do projeto.',
    );
    expect(aside.textContent).toContain('Status inicial');
    expect(aside.querySelector('app-badge')!.textContent!.trim()).toBe('Rascunho');
    const notice = aside.querySelector('app-info-notice')!;
    expect(notice.textContent).toContain('Visibilidade do projeto');
    expect(notice.textContent).toContain('Apenas sua equipe pode ver projetos privados.');
  });

  it('renders only page content: no main, sidebar, navbar or breadcrumb', () => {
    expect(el.querySelector('main')).toBeNull();
    expect(el.querySelector('app-sidebar')).toBeNull();
    expect(el.querySelector('app-navbar')).toBeNull();
    expect(el.querySelector('nav')).toBeNull();
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('shows the honest pending-API message on a valid submit and never stays loading', async () => {
    await type('#new-project-form-name--input', 'Projeto Horizonte');
    await type('#new-project-form-category--select', 'design', 'change');
    await submit();

    expect(q('[role="alert"]').textContent).toContain(
      'A integração com a API ainda não foi concluída. Tente novamente mais tarde.',
    );
    expect(q('form').getAttribute('aria-busy')).toBeNull();
    expect(q('[data-testid="create"]').textContent).toContain('Criar projeto');
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('shows validation errors and no pending message on an invalid submit', async () => {
    await submit();
    expect(el.textContent).toContain('Informe o nome do projeto.');
    expect(el.textContent).toContain('Selecione uma categoria.');
    expect(el.textContent).not.toContain('A integração com a API');
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('navigates to /dashboard on cancel', async () => {
    q<HTMLButtonElement>('[data-testid="cancel"] button, button[data-testid="cancel"]').click();
    await fixture.whenStable();
    expect(navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });
});
