import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileMenu } from './profile-menu';

@Component({
  imports: [ProfileMenu],
  template: `<app-profile-menu
    [name]="name()"
    [initials]="initials()"
    (activated)="count.set(count() + 1)"
  />`,
})
class Host {
  readonly name = signal('Camila Martins');
  readonly initials = signal<string | undefined>(undefined);
  readonly count = signal(0);
}

describe('ProfileMenu', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('renders a button[type=button] with the visible name', () => {
    const button = el.querySelector('button')!;
    expect(button.getAttribute('type')).toBe('button');
    expect(button.textContent).toContain('Camila Martins');
    expect(el.querySelectorAll('button').length).toBe(1);
  });

  it('does not claim a popup or expanded state', () => {
    const button = el.querySelector('button')!;
    expect(button.hasAttribute('aria-haspopup')).toBe(false);
    expect(button.hasAttribute('aria-expanded')).toBe(false);
  });

  it('renders a decorative avatar with initials derived from the name', () => {
    const avatar = el.querySelector('app-avatar span')!;
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
    expect(avatar.textContent!.trim()).toBe('CM');
  });

  it('prefers explicit initials', async () => {
    host.initials.set('zz');
    await fixture.whenStable();
    expect(el.querySelector('app-avatar span')!.textContent!.trim()).toBe('ZZ');
  });

  it('renders a 12px decorative chevron-down', () => {
    const svg = el.querySelector('button app-icon svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('width')).toBe('12');
    expect(svg.querySelector('path')!.getAttribute('d')).toBe('m4 6 4 4 4-4');
  });

  it('truncates the name', () => {
    const name = Array.from(el.querySelectorAll('button span')).find((s) =>
      s.textContent!.includes('Camila'),
    )!;
    expect(name.classList.contains('truncate')).toBe(true);
    expect(name.classList.contains('min-w-0')).toBe(true);
  });

  it('emits activated on click', () => {
    el.querySelector('button')!.click();
    expect(host.count()).toBe(1);
  });
});
