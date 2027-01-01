import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  type OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { merge } from 'rxjs';

import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { Input } from '../../../../shared/components/atoms/input/input';
import { Label } from '../../../../shared/components/atoms/label/label';
import {
  SelectField,
  type SelectOption,
} from '../../../../shared/components/molecules/select-field/select-field';
import { focusRing } from '../../../../shared/utils/control-styles';
import { maskDateBR } from '../../../../shared/utils/mask-date-br';
import { parseDateBR } from '../../../../shared/utils/parse-date-br';
import type {
  TransactionFilters,
  TransactionStatusFilter,
  TransactionTypeFilter,
} from '../../../../shared/models/transaction';

const INVALID_DATE = 'Data inválida';
const REVERSED_RANGE = 'Fim antes do início';
const FULL_DATE_LENGTH = 10;
const CANONICAL_DATE = /^\d{2}\/\d{2}\/\d{4}$/;

const TYPE_VALUES: readonly TransactionTypeFilter[] = ['all', 'deposit', 'expense'];
const STATUS_VALUES: readonly TransactionStatusFilter[] = ['all', 'approved', 'rejected'];

const TYPE_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Todos os tipos' },
  { value: 'deposit', label: 'Depósitos' },
  { value: 'expense', label: 'Saídas' },
];
const STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Todos os status' },
  { value: 'approved', label: 'Aprovada' },
  { value: 'rejected', label: 'Rejeitada' },
];

// Classe literal completa (nunca concatenada) para o scanner do Tailwind.
const clearButtonClass =
  'inline-flex h-[38px] w-[47px] shrink-0 cursor-pointer items-center justify-end border-0 bg-transparent p-0 text-[13px] leading-[18px] font-semibold text-secondary ' +
  focusRing;

interface FiltersSnapshot {
  readonly from: string;
  readonly to: string;
  readonly type: TransactionTypeFilter;
  readonly status: TransactionStatusFilter;
}

function toTypeFilter(value: string): TransactionTypeFilter {
  return (TYPE_VALUES as readonly string[]).includes(value) ? (value as TransactionTypeFilter) : 'all';
}

function toStatusFilter(value: string): TransactionStatusFilter {
  return (STATUS_VALUES as readonly string[]).includes(value)
    ? (value as TransactionStatusFilter)
    : 'all';
}

function sameFilters(a: TransactionFilters, b: TransactionFilters): boolean {
  return a.type === b.type && a.status === b.status && a.from === b.from && a.to === b.to;
}

/** Semente so e aceita se canonica (`dd/mm/aaaa`, sem trim) e data valida; senao ''. */
function toSeedText(value: string): string {
  return CANONICAL_DATE.test(value) && parseDateBR(value) !== null ? value : '';
}

/** Posicao no texto mascarado logo apos o `digitCount`-esimo digito (0 => 0). */
function caretAfterDigits(masked: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < masked.length; i++) {
    if (/\d/.test(masked[i])) seen++;
    if (seen === digitCount) return i + 1;
  }
  return masked.length;
}

/**
 * Barra de filtros da pagina Transacoes (Figma 169:590, frame "Filtros do extrato").
 *
 * Campos: De/Ate (texto `dd/mm/aaaa` com mascara), Tipo e Status (selects) e botao Limpar.
 * Emite `filtersChange` com `{ type, status, from, to }`, onde `from`/`to` sao ISO
 * (`parseDateBR`) ou `null` quando vazios, parciais ou invalidos ("sem limite"). Quando ambas
 * as datas sao validas e De > Ate, emite ambas normalmente (o filtro devolve lista vazia) e o
 * campo Ate exibe "Fim antes do inicio". Emite uma vez na inicializacao e a cada mudanca
 * EFETIVA do objeto emitido (sem duplicatas: digitar uma data parcial nao emite).
 *
 * `initialFrom`/`initialTo`/`initialType`/`initialStatus` servem apenas para semear o estado
 * inicial: sao lidos uma unica vez na inicializacao; mudancas posteriores nos inputs NAO
 * sobrescrevem as edicoes do usuario. `initialFrom`/`initialTo` so sao aceitos se canonicos
 * (exatamente `dd/mm/aaaa`, sem espacos) e datas validas; texto nao canonico ou invalido e
 * descartado e o campo comeca vazio. O PR 8 passara '01/12/2026' e '31/12/2026'.
 *
 * Mascara (`maskDateBR`): o `(input)` do `<app-input>` reescreve o texto do campo e preserva
 * o caret contando os digitos antes do cursor. Backspace sobre '/' nunca "trava": se o
 * caractere removido era '/', o digito imediatamente anterior tambem e removido (ex.:
 * '30/12' com caret apos a barra e Backspace => '31/2'). Delete (para a frente) sobre '/' e
 * simetrico: remove tambem o digito seguinte e o caret permanece (ex.: '30/12' com caret
 * antes da barra e Delete => '30/2'). Backspace no fim ('30/1' -> '30/')
 * funciona naturalmente porque a mascara nunca deixa '/' pendurada ('30/' -> '30').
 *
 * Erros sao derivados (sem estado extra): texto completo (10 caracteres) invalido =>
 * "Data inválida"; senao, ambas validas com De > Ate => "Fim antes do início" (no Ate).
 * "Data inválida" tem precedencia. Parcial nunca mostra erro.
 *
 * Nao expoe input `class`: o atributo `class` do consumidor ja e aplicado ao host.
 */
@Component({
  selector: 'app-transactions-filters',
  imports: [ReactiveFormsModule, Icon, Input, Label, SelectField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transactions-filters.html',
  styleUrl: './transactions-filters.css',
  host: { class: 'block min-w-0', '[attr.title]': 'null' },
})
export class TransactionsFiltersView implements OnInit {
  private static nextId = 0;

  /** Semente `dd/mm/aaaa`; texto nao canonico ou invalido e descartado (campo vazio). */
  readonly initialFrom = input('');
  /** Semente `dd/mm/aaaa`; texto nao canonico ou invalido e descartado (campo vazio). */
  readonly initialTo = input('');
  readonly initialType = input<TransactionTypeFilter>('all');
  readonly initialStatus = input<TransactionStatusFilter>('all');

  readonly filtersChange = output<TransactionFilters>();

  private readonly baseId = `app-transactions-filters-${TransactionsFiltersView.nextId++}`;
  protected readonly fromId = `${this.baseId}-from`;
  protected readonly toId = `${this.baseId}-to`;
  protected readonly fromErrorId = `${this.baseId}-from-error`;
  protected readonly toErrorId = `${this.baseId}-to-error`;
  protected readonly typeFieldId = `${this.baseId}-type`;
  protected readonly statusFieldId = `${this.baseId}-status`;

  protected readonly typeOptions = TYPE_OPTIONS;
  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly clearButtonClass = clearButtonClass;

  protected readonly fromControl = new FormControl('', { nonNullable: true });
  protected readonly toControl = new FormControl('', { nonNullable: true });
  protected readonly typeControl = new FormControl<string>('all', { nonNullable: true });
  protected readonly statusControl = new FormControl<string>('all', { nonNullable: true });

  private textBeforeInput = '';
  private readonly snapshot = signal<FiltersSnapshot>(this.readControls());

  private readonly filters = computed<TransactionFilters>(
    () => {
      const s = this.snapshot();
      return {
        type: s.type,
        status: s.status,
        from: parseDateBR(s.from),
        to: parseDateBR(s.to),
      };
    },
    { equal: sameFilters },
  );

  protected readonly fromError = computed(() =>
    this.isFullAndInvalid(this.snapshot().from) ? INVALID_DATE : null,
  );

  protected readonly toError = computed(() => {
    const { from, to } = this.snapshot();
    if (this.isFullAndInvalid(to)) return INVALID_DATE;
    const fromIso = parseDateBR(from);
    const toIso = parseDateBR(to);
    return fromIso !== null && toIso !== null && fromIso > toIso ? REVERSED_RANGE : null;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    merge(
      this.fromControl.valueChanges,
      this.toControl.valueChanges,
      this.typeControl.valueChanges,
      this.statusControl.valueChanges,
    )
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this.snapshot.set(this.readControls()));

    effect(() => this.filtersChange.emit(this.filters()));
  }

  ngOnInit(): void {
    this.fromControl.setValue(toSeedText(this.initialFrom()), { emitEvent: false });
    this.toControl.setValue(toSeedText(this.initialTo()), { emitEvent: false });
    this.typeControl.setValue(this.initialType(), { emitEvent: false });
    this.statusControl.setValue(this.initialStatus(), { emitEvent: false });
    this.snapshot.set(this.readControls());
  }

  /**
   * Guarda o texto ANTES da edicao: o `(input)` nativo do atom ja propagou o valor cru ao
   * controle quando o evento chega ao host, entao `control.value` nao serve como "anterior".
   */
  protected onBeforeInput(event: Event): void {
    this.textBeforeInput = (event.target as HTMLInputElement).value;
  }

  protected onMaskedInput(event: Event, control: FormControl<string>): void {
    const target = event.target as HTMLInputElement;
    const previous = this.textBeforeInput;
    let raw = target.value;
    let caret = target.selectionStart ?? raw.length;

    // Backspace sobre '/': remove tambem o digito anterior para nunca "travar".
    if (
      (event as InputEvent).inputType === 'deleteContentBackward' &&
      raw.length === previous.length - 1 &&
      caret > 0 &&
      previous[caret] === '/' &&
      raw === previous.slice(0, caret) + previous.slice(caret + 1)
    ) {
      raw = previous.slice(0, caret - 1) + previous.slice(caret + 1);
      caret -= 1;
    }

    // Delete sobre '/': simetrico ao Backspace, remove tambem o digito seguinte (caret fixo).
    if (
      (event as InputEvent).inputType === 'deleteContentForward' &&
      raw.length === previous.length - 1 &&
      previous[caret] === '/' &&
      raw === previous.slice(0, caret) + previous.slice(caret + 1)
    ) {
      raw = previous.slice(0, caret) + previous.slice(caret + 2);
    }

    const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;
    const masked = maskDateBR(raw);

    if (target.value !== masked) {
      target.value = masked;
    }
    control.setValue(masked);
    const position = caretAfterDigits(masked, digitsBeforeCaret);
    target.setSelectionRange(position, position);
  }

  protected clear(): void {
    this.fromControl.setValue('', { emitEvent: false });
    this.toControl.setValue('', { emitEvent: false });
    this.typeControl.setValue('all', { emitEvent: false });
    this.statusControl.setValue('all', { emitEvent: false });
    this.snapshot.set(this.readControls());
  }

  private isFullAndInvalid(text: string): boolean {
    return text.length === FULL_DATE_LENGTH && parseDateBR(text) === null;
  }

  private readControls(): FiltersSnapshot {
    return {
      from: this.fromControl.value ?? '',
      to: this.toControl.value ?? '',
      type: toTypeFilter(this.typeControl.value ?? ''),
      status: toStatusFilter(this.statusControl.value ?? ''),
    };
  }
}
