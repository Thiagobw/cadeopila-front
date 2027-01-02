import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { cx } from '../../../utils/cx';
import { focusRing } from '../../../utils/control-styles';
import { Icon } from '../../atoms/icon/icon';
import { ModalFooter } from './modal-footer';

export type ModalSize = 'small' | 'medium' | 'large' | 'fullScreen';
export type ModalCloseReason = 'close-button' | 'escape' | 'backdrop';

const sizeClass: Record<ModalSize, string> = {
  small: 'w-[402px] max-w-[calc(100dvw-2rem)] max-h-[calc(100dvh-2rem)] m-auto',
  medium: 'w-[560px] max-w-[calc(100dvw-2rem)] max-h-[calc(100dvh-2rem)] m-auto',
  large: 'w-[720px] max-w-[calc(100dvw-2rem)] max-h-[calc(100dvh-2rem)] m-auto',
  fullScreen: 'w-dvw h-dvh max-w-none max-h-none m-0',
};

@Component({
  selector: 'app-modal',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './modal.html',
  styleUrl: './modal.css',
  host: { class: 'contents' },
})
export class Modal {
  private static nextId = 0;

  readonly open = model(false);
  readonly size = input<ModalSize>('small');
  readonly heading = input.required<string>();
  readonly closeOnBackdrop = input(true);
  readonly closeOnEscape = input(true);
  readonly showCloseButton = input(true);
  readonly closeLabel = input('Fechar');
  readonly closed = output<ModalCloseReason>();

  protected readonly footer = contentChild(ModalFooter);
  protected readonly dialogRef = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly titleId = `modal-title-${Modal.nextId++}`;
  protected readonly focusRing = focusRing;

  private pressedOnBackdrop = false;
  private releasedInsideCard = false;
  private lastFocused: HTMLElement | null = null;

  constructor() {
    afterRenderEffect(() => {
      const el = this.dialogRef().nativeElement;
      const shouldBeOpen = this.open();
      if (shouldBeOpen && !el.open) {
        this.resetInteractionState();
        el.showModal();
      } else if (!shouldBeOpen && el.open) {
        this.resetInteractionState();
        el.close();
      }
    });

    inject(DestroyRef).onDestroy(() => {
      const el = this.dialogRef().nativeElement;
      if (el.open) {
        el.close();
      }
    });
  }

  protected readonly dialogClass = computed(() =>
    cx(
      'p-0 border-0 bg-transparent text-text-main overflow-visible backdrop:bg-text-main/44 open:flex open:flex-col',
      sizeClass[this.size()],
    ),
  );
  protected readonly wrapperClass = computed(() =>
    cx(
      'flex min-h-0 w-full flex-1 flex-col bg-surface',
      this.size() === 'fullScreen' ? 'border-0 rounded-none' : 'border border-border rounded-[13px]',
    ),
  );
  protected readonly bodyClass = computed(() =>
    cx(
      'min-h-0 min-w-0 flex-1 overflow-y-auto scroll-py-[8px] px-[22px] wrap-anywhere',
      this.footer() ? 'py-[4px]' : 'pt-[4px] pb-[22px]',
    ),
  );

  protected onCancel(event: Event): void {
    event.preventDefault();
    if (!this.closeOnEscape()) return;
    this.open.set(false);
    this.closed.emit('escape');
  }

  protected onEscapeKey(event: Event): void {
    // Chrome may close the dialog on a repeated Escape even after `cancel` was
    // prevented; intercepting keydown avoids that when closeOnEscape is false.
    if (!this.closeOnEscape()) event.preventDefault();
  }

  protected onFocusIn(event: FocusEvent): void {
    const target = event.target;
    if (target instanceof HTMLElement && this.dialogRef().nativeElement.contains(target)) {
      this.lastFocused = target;
    }
  }

  protected onNativeClose(): void {
    const dialog = this.dialogRef().nativeElement;
    // A real native close always leaves dialog.open false; ignore stale events.
    if (!this.open() || dialog.open) return;
    if (!this.closeOnEscape()) {
      // Fallback for a native close that keydown interception did not prevent:
      // re-show the dialog and put focus back where it was inside it. Capture
      // the field first: showModal() focuses the first focusable (fires focusin).
      const previous = this.lastFocused;
      dialog.showModal();
      if (previous?.isConnected && dialog.contains(previous)) previous.focus();
      return;
    }
    // Native close without a preceding `cancel` (e.g. dialog.close()).
    this.open.set(false);
    this.closed.emit('escape');
  }

  protected onPointerDown(event: Event): void {
    this.pressedOnBackdrop = event.target === this.dialogRef().nativeElement;
    this.releasedInsideCard = false;
  }

  protected onPointerUp(event: Event): void {
    // Tracked as "released off the backdrop" so the press must also end on it
    // (a mouseup is always fired by browsers; absent in synthetic mousedown+click).
    this.releasedInsideCard = event.target !== this.dialogRef().nativeElement;
  }

  protected onClick(event: Event): void {
    const onBackdrop =
      event.target === this.dialogRef().nativeElement && this.pressedOnBackdrop && !this.releasedInsideCard;
    this.pressedOnBackdrop = false;
    this.releasedInsideCard = false;
    if (!onBackdrop || !this.closeOnBackdrop()) return;
    this.open.set(false);
    this.closed.emit('backdrop');
  }

  protected onCloseButton(): void {
    this.open.set(false);
    this.closed.emit('close-button');
  }

  private resetInteractionState(): void {
    this.pressedOnBackdrop = false;
    this.releasedInsideCard = false;
    this.lastFocused = null;
  }
}
