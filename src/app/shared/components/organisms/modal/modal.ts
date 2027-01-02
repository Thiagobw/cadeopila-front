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

  constructor() {
    afterRenderEffect(() => {
      const el = this.dialogRef().nativeElement;
      const shouldBeOpen = this.open();
      if (shouldBeOpen && !el.open) {
        el.showModal();
      } else if (!shouldBeOpen && el.open) {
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
      'min-h-0 min-w-0 flex-1 overflow-y-auto px-[22px] wrap-anywhere',
      this.footer() ? 'py-[4px]' : 'pt-[4px] pb-[22px]',
    ),
  );

  protected onCancel(event: Event): void {
    event.preventDefault();
    if (!this.closeOnEscape()) return;
    this.open.set(false);
    this.closed.emit('escape');
  }

  protected onNativeClose(): void {
    if (!this.open()) return;
    if (!this.closeOnEscape()) {
      // HYPOTHESIS (verify in a real browser): Chrome may close the dialog on a
      // second Escape even when `cancel` was prevented. Re-show it to honor
      // closeOnEscape=false.
      this.dialogRef().nativeElement.showModal();
      return;
    }
    this.open.set(false);
  }

  protected onPointerDown(event: Event): void {
    this.pressedOnBackdrop = event.target === this.dialogRef().nativeElement;
  }

  protected onClick(event: Event): void {
    const pressed = this.pressedOnBackdrop;
    this.pressedOnBackdrop = false;
    if (event.target !== this.dialogRef().nativeElement || !pressed || !this.closeOnBackdrop()) return;
    this.open.set(false);
    this.closed.emit('backdrop');
  }

  protected onCloseButton(): void {
    this.open.set(false);
    this.closed.emit('close-button');
  }
}
