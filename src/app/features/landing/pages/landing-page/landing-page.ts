import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PUBLIC_SECTION_LINKS } from '../../../../layouts/public-layout/public-layout';
import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { BrandLockup } from '../../../../shared/components/molecules/brand-lockup/brand-lockup';
import { CtaBanner } from '../../../../shared/components/organisms/cta-banner/cta-banner';
import {
  FaqSection,
  FaqSectionItem,
} from '../../../../shared/components/organisms/faq-section/faq-section';
import {
  FeatureGrid,
  FeatureGridItem,
} from '../../../../shared/components/organisms/feature-grid/feature-grid';
import { HeaderCta } from '../../../../shared/components/organisms/header-cta/header-cta';
import { Navbar } from '../../../../shared/components/organisms/navbar/navbar';
import { ShowcaseSection } from '../../../../shared/components/organisms/showcase-section/showcase-section';
import { SplitSection } from '../../../../shared/components/organisms/split-section/split-section';
import { DemoPanel } from '../../components/demo-panel/demo-panel';

const FEATURES: FeatureGridItem[] = [
  {
    icon: 'chart',
    index: '01',
    title: 'Visão do mês',
    description:
      'Veja receitas, despesas e saldo lado a lado para entender como o mês está indo.',
  },
  {
    icon: 'wallet',
    index: '02',
    title: 'Gastos por categoria',
    description:
      'Organize os lançamentos para descobrir onde você mais gasta e o que pode ajustar.',
  },
  {
    icon: 'target',
    index: '03',
    title: 'Metas de economia',
    description: 'Defina um valor para guardar e acompanhe o progresso a cada contribuição.',
  },
];

const FAQ_ITEMS: FaqSectionItem[] = [
  {
    question: 'Preciso entrar para ver a demonstração?',
    answer: 'Não. A prévia desta página usa dados fictícios e não pede nenhuma informação pessoal.',
    expanded: true,
  },
  {
    question: 'O que aparece na visão geral do mês?',
    answer:
      'A visão geral mostra as receitas, as despesas e o saldo do mês, além de um gráfico de fluxo mensal para comparar a evolução ao longo dos meses.',
  },
  {
    question: 'Como funciona o acompanhamento de metas?',
    answer:
      'Você define um valor para guardar e acompanha o progresso a cada contribuição, até chegar ao objetivo.',
  },
];

/** Meta de economia ilustrativa (dados fictícios) exibida na secao Sobre. */
const DEMO_GOAL = {
  title: 'Reserva de emergência',
  progress: 62,
  summary: 'R$ 3.100 de R$ 5.000',
} as const;

@Component({
  selector: 'app-landing-page',
  imports: [
    RouterLink,
    HeaderCta,
    Navbar,
    BrandLockup,
    Icon,
    FeatureGrid,
    ShowcaseSection,
    DemoPanel,
    SplitSection,
    FaqSection,
    CtaBanner,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage {
  protected readonly sectionLinks = PUBLIC_SECTION_LINKS;
  protected readonly loginRoute = '/auth/login';
  protected readonly features = FEATURES;
  protected readonly faqItems = FAQ_ITEMS;
  protected readonly goal = DEMO_GOAL;
}
