/**
 * Test-only polyfill for HTMLDialogElement.showModal()/close().
 *
 * jsdom 28.1 implements only the `open` property of HTMLDialogElement, so
 * components that drive a native <dialog> would throw under Vitest. This is
 * defined only when the methods are missing and is a no-op on any native
 * implementation. It does not emulate the top layer, ::backdrop or focus
 * management.
 */
if (
  typeof HTMLDialogElement !== 'undefined' &&
  typeof HTMLDialogElement.prototype.showModal !== 'function'
) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement): void {
    if (this.hasAttribute('open')) {
      throw new DOMException('The dialog is already open.', 'InvalidStateError');
    }
    this.setAttribute('open', '');
  };

  HTMLDialogElement.prototype.close = function close(
    this: HTMLDialogElement,
    returnValue?: string,
  ): void {
    if (!this.hasAttribute('open')) {
      return;
    }
    this.removeAttribute('open');
    if (returnValue !== undefined) {
      this.returnValue = returnValue;
    }
    // Native browsers queue the `close` event as a task; it is dispatched
    // synchronously here to keep tests deterministic.
    this.dispatchEvent(new Event('close'));
  };
}
