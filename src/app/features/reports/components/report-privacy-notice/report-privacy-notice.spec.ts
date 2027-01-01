import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportPrivacyNotice } from './report-privacy-notice';

describe('ReportPrivacyNotice', () => {
  let fixture: ComponentFixture<ReportPrivacyNotice>;
  let el: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ReportPrivacyNotice);
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  it('has title and exact body', () => {
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Privacidade');
    const body = el.querySelector('p')!;
    expect(body.textContent?.trim()).toBe('O arquivo inclui valores mesmo com o saldo oculto na tela.');
    expect(body.classList.contains('text-[12px]')).toBe(true);
    expect(body.classList.contains('leading-[16px]')).toBe(true);
  });

  it('is an aside labelled by its heading', () => {
    const aside = el.querySelector('aside[aria-labelledby]')!;
    const h2 = el.querySelector(`#${aside.getAttribute('aria-labelledby')}`)!;
    expect(h2.tagName).toBe('H2');
  });

  it('has a decorative accent bar', () => {
    const bar = el.querySelector('span[aria-hidden="true"]')!;
    expect(bar.classList.contains('w-[3px]')).toBe(true);
    expect(bar.classList.contains('bg-accent')).toBe(true);
  });

  it('has a decorative info icon', () => {
    const icon = el.querySelector('app-icon')!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
