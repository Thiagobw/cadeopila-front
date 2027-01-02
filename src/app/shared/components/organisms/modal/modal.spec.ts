import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Modal, type ModalCloseReason, type ModalSize } from './modal';
import { ModalFooter } from './modal-footer';

@Component({
  imports: [Modal, ModalFooter],
  template: `
    <app-modal
      [(open)]="open"
      [size]="size()"
      [heading]="heading()"
      [closeOnBackdrop]="closeOnBackdrop()"
      [closeOnEscape]="closeOnEscape()"
      [showCloseButton]="showCloseButton()"
      [closeLabel]="closeLabel()"
      (closed)="emitted.push($event)"
    >
      <p data-content>Conteudo</p>
      <input data-input type="text" />
      @if (withFooter()) {
        <button appModalFooter type="button" data-footer>Confirmar</button>
      }
    </app-modal>
  `,
})
class TestHost {
  readonly open = signal(false);
  readonly size = signal<ModalSize>('small');
  readonly heading = signal('Titulo do modal');
  readonly closeOnBackdrop = signal(true);
  readonly closeOnEscape = signal(true);
  readonly showCloseButton = signal(true);
  readonly closeLabel = signal('Fechar');
  readonly withFooter = signal(false);
  readonly emitted: ModalCloseReason[] = [];
}

@Component({
  imports: [Modal],
  template: `
    @if (show()) {
      <app-modal [(open)]="open" [closeOnEscape]="closeOnEscape()" heading="Efemero">Corpo</app-modal>
    }
  `,
})
class DestroyHost {
  readonly show = signal(true);
  readonly open = signal(true);
  readonly closeOnEscape = signal(true);
}

@Component({
  imports: [Modal],
  template: `
    <app-modal heading="Um" />
    <app-modal heading="Dois" />
  `,
})
class TwoModalsHost {}

describe('Modal', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  const dialog = () => el.querySelector('dialog') as HTMLDialogElement;
  const wrapper = () => dialog().firstElementChild as HTMLElement;
  const body = () => el.querySelector('[data-body]') as HTMLElement;
  const closeButton = () => el.querySelector('button[data-close]') as HTMLButtonElement | null;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function openModal(): Promise<void> {
    host.open.set(true);
    await settle();
  }

  function backdropClick(): void {
    dialog().dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    dialog().dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    dialog().dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  describe('polyfill', () => {
    it('provides showModal that sets the open attribute', () => {
      const d = document.createElement('dialog');
      d.showModal();
      expect(d.open).toBe(true);
      expect(d.hasAttribute('open')).toBe(true);
      d.close();
      expect(d.open).toBe(false);
    });
  });

  describe('open state', () => {
    it('is closed initially', () => {
      expect(dialog().open).toBe(false);
    });

    it('opens when open becomes true and closes when it becomes false', async () => {
      await openModal();
      expect(dialog().open).toBe(true);
      host.open.set(false);
      await settle();
      expect(dialog().open).toBe(false);
    });

    it('does not emit closed on programmatic close', async () => {
      await openModal();
      host.open.set(false);
      await settle();
      expect(host.emitted).toEqual([]);
    });

    it('closes the dialog when the host is destroyed while open', async () => {
      const f = TestBed.createComponent(DestroyHost);
      f.detectChanges();
      await f.whenStable();
      const d = (f.nativeElement as HTMLElement).querySelector('dialog') as HTMLDialogElement;
      expect(d.open).toBe(true);
      f.componentInstance.show.set(false);
      f.detectChanges();
      await f.whenStable();
      expect(d.open).toBe(false);
    });
  });

  describe('destroy with closeOnEscape false', () => {
    it('does not re-show the dialog when destroyed while open', async () => {
      const f = TestBed.createComponent(DestroyHost);
      f.componentInstance.closeOnEscape.set(false);
      f.detectChanges();
      await f.whenStable();
      const d = (f.nativeElement as HTMLElement).querySelector('dialog') as HTMLDialogElement;
      expect(d.open).toBe(true);
      f.componentInstance.show.set(false);
      f.detectChanges();
      await f.whenStable();
      expect(d.open).toBe(false);
    });
  });

  describe('close paths with closeOnEscape false', () => {
    it('closes via the X button without re-showing the dialog', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      closeButton()?.click();
      await settle();
      expect(dialog().open).toBe(false);
      expect(host.open()).toBe(false);
      expect(host.emitted).toEqual(['close-button']);
    });

    it('closes programmatically without emitting or re-showing', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      host.open.set(false);
      await settle();
      expect(dialog().open).toBe(false);
      expect(host.open()).toBe(false);
      expect(host.emitted).toEqual([]);
    });
  });

  describe('reopening', () => {
    it('shows the dialog again on an open, close, open cycle', async () => {
      await openModal();
      host.open.set(false);
      await settle();
      expect(dialog().open).toBe(false);
      await openModal();
      expect(dialog().open).toBe(true);
    });
  });

  describe('sizes', () => {
    const cases: { size: ModalSize; width: string }[] = [
      { size: 'small', width: 'w-[402px]' },
      { size: 'medium', width: 'w-[560px]' },
      { size: 'large', width: 'w-[720px]' },
    ];

    for (const { size, width } of cases) {
      it(`applies ${size} classes`, async () => {
        host.size.set(size);
        await settle();
        const cl = dialog().classList;
        expect(cl.contains(width)).toBe(true);
        expect(cl.contains('max-w-[calc(100dvw-2rem)]')).toBe(true);
        expect(cl.contains('max-h-[calc(100dvh-2rem)]')).toBe(true);
        expect(cl.contains('m-auto')).toBe(true);
        expect(wrapper().classList.contains('rounded-[13px]')).toBe(true);
        expect(wrapper().classList.contains('border')).toBe(true);
        expect(wrapper().classList.contains('bg-surface')).toBe(true);
      });
    }

    it('applies fullScreen classes without card chrome', async () => {
      host.size.set('fullScreen');
      await settle();
      const cl = dialog().classList;
      expect(cl.contains('w-dvw')).toBe(true);
      expect(cl.contains('h-dvh')).toBe(true);
      expect(cl.contains('max-w-none')).toBe(true);
      expect(cl.contains('max-h-none')).toBe(true);
      expect(cl.contains('m-0')).toBe(true);
      expect(cl.contains('m-auto')).toBe(false);
      expect(wrapper().classList.contains('rounded-[13px]')).toBe(false);
      expect(wrapper().classList.contains('border')).toBe(false);
      expect(wrapper().classList.contains('rounded-none')).toBe(true);
      expect(wrapper().classList.contains('border-0')).toBe(true);
    });

    it('keeps the dialog element free of painted chrome', () => {
      const cl = dialog().classList;
      expect(cl.contains('p-0')).toBe(true);
      expect(cl.contains('border-0')).toBe(true);
      expect(cl.contains('bg-transparent')).toBe(true);
      expect(cl.contains('bg-surface')).toBe(false);
    });
  });

  describe('heading', () => {
    it('renders the heading in an h2 referenced by aria-labelledby', () => {
      const h2 = el.querySelector('h2') as HTMLElement;
      expect(h2.textContent?.trim()).toBe('Titulo do modal');
      expect(h2.id).not.toBe('');
      expect(dialog().getAttribute('aria-labelledby')).toBe(h2.id);
    });

    it('does not leave a title attribute on the host', () => {
      expect((el.querySelector('app-modal') as HTMLElement).hasAttribute('title')).toBe(false);
    });

    it('generates unique ids across instances', () => {
      const f = TestBed.createComponent(TwoModalsHost);
      f.detectChanges();
      const ids = Array.from((f.nativeElement as HTMLElement).querySelectorAll('h2')).map((h) => h.id);
      expect(ids.length).toBe(2);
      expect(new Set(ids).size).toBe(2);
    });
  });

  describe('close button', () => {
    it('renders by default with label and decorative x icon', () => {
      const btn = closeButton();
      expect(btn).not.toBeNull();
      expect(btn?.getAttribute('aria-label')).toBe('Fechar');
      expect(btn?.getAttribute('type')).toBe('button');
      expect(btn?.classList.contains('cursor-pointer')).toBe(true);
      expect(btn?.querySelector('app-icon')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('is omitted when showCloseButton is false', async () => {
      host.showCloseButton.set(false);
      await settle();
      expect(closeButton()).toBeNull();
    });

    it('uses closeLabel as aria-label', async () => {
      host.closeLabel.set('Dismiss');
      await settle();
      expect(closeButton()?.getAttribute('aria-label')).toBe('Dismiss');
    });

    it('closes and emits close-button exactly once on click', async () => {
      await openModal();
      closeButton()?.click();
      await settle();
      expect(host.open()).toBe(false);
      expect(dialog().open).toBe(false);
      expect(host.emitted).toEqual(['close-button']);
    });
  });

  describe('escape', () => {
    function cancel(): Event {
      const ev = new Event('cancel', { cancelable: true });
      dialog().dispatchEvent(ev);
      return ev;
    }

    it('closes and emits escape once when closeOnEscape is true', async () => {
      await openModal();
      const ev = cancel();
      await settle();
      expect(ev.defaultPrevented).toBe(true);
      expect(host.open()).toBe(false);
      expect(dialog().open).toBe(false);
      expect(host.emitted).toEqual(['escape']);
    });

    it('stays open and emits nothing when closeOnEscape is false', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      const ev = cancel();
      await settle();
      expect(ev.defaultPrevented).toBe(true);
      expect(host.open()).toBe(true);
      expect(dialog().open).toBe(true);
      expect(host.emitted).toEqual([]);
    });
  });

  describe('native close event', () => {
    it('re-shows the dialog when closeOnEscape is false and open is still true', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      dialog().close();
      await settle();
      expect(dialog().open).toBe(true);
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('syncs state and emits escape once when closeOnEscape is true and no cancel preceded', async () => {
      await openModal();
      dialog().close();
      await settle();
      expect(host.open()).toBe(false);
      expect(dialog().open).toBe(false);
      expect(host.emitted).toEqual(['escape']);
    });

    it('does not double-count the close that follows a cancel', async () => {
      await openModal();
      dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
      await settle();
      expect(host.emitted).toEqual(['escape']);
    });

    it('emits nothing for the close triggered by backdrop, X or programmatic closing', async () => {
      await openModal();
      backdropClick();
      await settle();
      expect(host.emitted).toEqual(['backdrop']);
      await openModal();
      closeButton()?.click();
      await settle();
      expect(host.emitted).toEqual(['backdrop', 'close-button']);
      await openModal();
      host.open.set(false);
      await settle();
      expect(host.emitted).toEqual(['backdrop', 'close-button']);
    });

    it('emits no closed when an open modal is destroyed', async () => {
      const f = TestBed.createComponent(DestroyHost);
      f.detectChanges();
      await f.whenStable();
      const closed: ModalCloseReason[] = [];
      f.debugElement.query(By.directive(Modal)).componentInstance.closed.subscribe((r: ModalCloseReason) =>
        closed.push(r),
      );
      f.componentInstance.show.set(false);
      f.detectChanges();
      await f.whenStable();
      expect(closed).toEqual([]);
    });
  });

  describe('escape keydown', () => {
    function keydown(): KeyboardEvent {
      const ev = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true });
      dialog().dispatchEvent(ev);
      return ev;
    }

    it('prevents the default when closeOnEscape is false', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      expect(keydown().defaultPrevented).toBe(true);
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('leaves the keydown alone when closeOnEscape is true', async () => {
      await openModal();
      expect(keydown().defaultPrevented).toBe(false);
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
      dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
      await settle();
      expect(host.emitted).toEqual(['escape']);
    });

    it('ignores other keys', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      const ev = new KeyboardEvent('keydown', { key: 'a', cancelable: true, bubbles: true });
      dialog().dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(false);
    });
  });

  describe('re-show fallback focus', () => {
    const input = () => el.querySelector('[data-input]') as HTMLInputElement;

    beforeEach(() => {
      document.body.appendChild(el);
    });

    afterEach(() => {
      el.remove();
    });

    it('restores focus to the element focused inside the dialog', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      input().focus();
      expect(document.activeElement).toBe(input());
      // Native close moves focus out of the dialog (to the trigger).
      input().blur();
      expect(document.activeElement).not.toBe(input());
      dialog().close();
      await settle();
      expect(dialog().hasAttribute('open')).toBe(true);
      expect(document.activeElement).toBe(input());
    });

    it('restores focus to the original field even when showModal moves focus to the first focusable', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      const nativeShowModal = dialog().showModal.bind(dialog());
      dialog().showModal = () => {
        nativeShowModal();
        // Real browsers run the dialog focusing steps synchronously (fires focusin).
        closeButton()?.focus();
      };
      input().focus();
      input().blur();
      input().focus();
      dialog().close();
      await settle();
      expect(dialog().hasAttribute('open')).toBe(true);
      expect(document.activeElement).toBe(input());
    });

    it('ignores a stale close event while the dialog is open (closeOnEscape true)', async () => {
      await openModal();
      dialog().dispatchEvent(new Event('close'));
      await settle();
      expect(host.open()).toBe(true);
      expect(dialog().open).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('does not call showModal again on a stale close event while open (closeOnEscape false)', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      let calls = 0;
      dialog().showModal = () => {
        calls++;
      };
      dialog().dispatchEvent(new Event('close'));
      await settle();
      expect(calls).toBe(0);
      expect(host.open()).toBe(true);
    });

    it('does not throw when nothing was focused inside', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      expect(() => dialog().close()).not.toThrow();
      await settle();
      expect(dialog().hasAttribute('open')).toBe(true);
    });

    it('does not restore focus to an element that left the dialog', async () => {
      host.closeOnEscape.set(false);
      await openModal();
      input().focus();
      const detached = input();
      detached.remove();
      expect(() => dialog().close()).not.toThrow();
      await settle();
      expect(document.activeElement).not.toBe(detached);
    });

    it('forgets the tracked element once the modal is closed and reopened', async () => {
      await openModal();
      input().focus();
      host.open.set(false);
      await settle();
      host.closeOnEscape.set(false);
      await openModal();
      (document.activeElement as HTMLElement | null)?.blur();
      dialog().close();
      await settle();
      expect(document.activeElement).not.toBe(input());
    });
  });

  describe('backdrop', () => {
    it('closes and emits backdrop once when closeOnBackdrop is true', async () => {
      await openModal();
      backdropClick();
      await settle();
      expect(host.open()).toBe(false);
      expect(dialog().open).toBe(false);
      expect(host.emitted).toEqual(['backdrop']);
    });

    it('ignores backdrop clicks when closeOnBackdrop is false', async () => {
      host.closeOnBackdrop.set(false);
      await openModal();
      backdropClick();
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('never closes on clicks inside the wrapper or content', async () => {
      await openModal();
      wrapper().dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      wrapper().click();
      (el.querySelector('[data-content]') as HTMLElement).dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true }),
      );
      (el.querySelector('[data-content]') as HTMLElement).click();
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    function fire(target: Element, type: 'mousedown' | 'mouseup' | 'click'): void {
      target.dispatchEvent(new MouseEvent(type, { bubbles: true }));
    }
    const content = () => el.querySelector('[data-content]') as HTMLElement;

    it('closes once on a full press, release and click on the backdrop', async () => {
      await openModal();
      fire(dialog(), 'mousedown');
      fire(dialog(), 'mouseup');
      fire(dialog(), 'click');
      await settle();
      expect(host.open()).toBe(false);
      expect(host.emitted).toEqual(['backdrop']);
    });

    it('does not close when released inside the card (press on backdrop)', async () => {
      await openModal();
      fire(dialog(), 'mousedown');
      fire(content(), 'mouseup');
      fire(dialog(), 'click');
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('does not close when pressed inside the card and released on the backdrop', async () => {
      await openModal();
      fire(content(), 'mousedown');
      fire(dialog(), 'mouseup');
      fire(dialog(), 'click');
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('resets the flags so a later clean backdrop click closes', async () => {
      await openModal();
      fire(dialog(), 'mousedown');
      fire(content(), 'mouseup');
      fire(dialog(), 'click');
      expect(host.open()).toBe(true);
      fire(dialog(), 'mousedown');
      fire(dialog(), 'mouseup');
      fire(dialog(), 'click');
      await settle();
      expect(host.emitted).toEqual(['backdrop']);
    });

    it('does not let a stray click reuse flags from a previous interaction', async () => {
      await openModal();
      fire(dialog(), 'mousedown');
      fire(dialog(), 'mouseup');
      fire(content(), 'click');
      fire(dialog(), 'click');
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('does not close on a click with no preceding press', async () => {
      await openModal();
      fire(dialog(), 'click');
      await settle();
      expect(host.open()).toBe(true);
    });

    it('never closes with closeOnBackdrop false even on a full backdrop interaction', async () => {
      host.closeOnBackdrop.set(false);
      await openModal();
      fire(dialog(), 'mousedown');
      fire(dialog(), 'mouseup');
      fire(dialog(), 'click');
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('starts a reopened modal with clean flags', async () => {
      await openModal();
      fire(dialog(), 'mousedown');
      fire(dialog(), 'mouseup');
      host.open.set(false);
      await settle();
      await openModal();
      fire(dialog(), 'click');
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });

    it('does not close when the press started inside and the click lands on the dialog', async () => {
      await openModal();
      (el.querySelector('[data-content]') as HTMLElement).dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true }),
      );
      dialog().dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
      expect(host.open()).toBe(true);
      expect(host.emitted).toEqual([]);
    });
  });

  describe('layout', () => {
    it('omits the footer element and pads the body when no footer is projected', () => {
      expect(el.querySelector('footer')).toBeNull();
      expect(body().classList.contains('pb-[22px]')).toBe(true);
      expect(body().classList.contains('py-[4px]')).toBe(false);
    });

    it('renders a bordered footer around the projected footer content', async () => {
      host.withFooter.set(true);
      await settle();
      const footer = el.querySelector('footer') as HTMLElement;
      expect(footer).not.toBeNull();
      expect(footer.classList.contains('border-t')).toBe(true);
      expect(footer.classList.contains('border-text-main')).toBe(true);
      expect(footer.querySelector('[data-footer]')).not.toBeNull();
      expect(body().querySelector('[data-footer]')).toBeNull();
      expect(body().querySelector('[data-content]')).not.toBeNull();
      expect(body().classList.contains('pb-[22px]')).toBe(false);
    });

    it('makes the body scrollable and shrinkable', () => {
      const cl = body().classList;
      expect(cl.contains('min-h-0')).toBe(true);
      expect(cl.contains('flex-1')).toBe(true);
      expect(cl.contains('overflow-y-auto')).toBe(true);
    });

    it('adds scroll padding to the body and keeps paddings', async () => {
      expect(body().classList.contains('scroll-py-[8px]')).toBe(true);
      expect(body().classList.contains('pt-[4px]')).toBe(true);
      host.withFooter.set(true);
      await settle();
      expect(body().classList.contains('scroll-py-[8px]')).toBe(true);
      expect(body().classList.contains('py-[4px]')).toBe(true);
      expect(body().classList.contains('pt-[4px]')).toBe(false);
    });

    it('never uses overflow-hidden and contains no hex colors', async () => {
      host.withFooter.set(true);
      await settle();
      const html = el.innerHTML;
      expect(html).not.toContain('overflow-hidden');
      expect(/#[0-9a-fA-F]{3,8}\b/.test(html)).toBe(false);
    });
  });
});
