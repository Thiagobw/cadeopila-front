import { Directive } from '@angular/core';

/**
 * Marks the projected content of `app-modal` that belongs in the footer.
 *
 * Consumers must add `ModalFooter` to their component `imports`, otherwise the
 * modal cannot detect the footer (contentChild matching) and the footer area
 * will not be rendered.
 */
@Directive({ selector: '[appModalFooter]' })
export class ModalFooter {}
