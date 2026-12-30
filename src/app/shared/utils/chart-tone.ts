export type ChartTone = 'primary' | 'secondary' | 'accent' | 'dark';

// Classes literais (nunca concatenadas) para o scanner do Tailwind.
export const chartToneBg: Readonly<Record<ChartTone, string>> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  accent: 'bg-accent',
  dark: 'bg-surface-dark',
};

export const chartToneText: Readonly<Record<ChartTone, string>> = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  accent: 'text-accent',
  dark: 'text-surface-dark',
};
