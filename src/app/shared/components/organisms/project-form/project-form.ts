import {
  booleanAttribute, ChangeDetectionStrategy,
  Component, computed, input, output,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl, FormControl, FormGroup,
  ReactiveFormsModule, ValidationErrors, Validators,
} from '@angular/forms';
import { Button } from '../../atoms/button/button';
import { Icon } from '../../atoms/icon/icon';
import { CheckboxField } from '../../molecules/checkbox-field/checkbox-field';
import { SelectField, SelectOption } from '../../molecules/select-field/select-field';
import { TextField } from '../../molecules/text-field/text-field';
import { TextareaField } from '../../molecules/textarea-field/textarea-field';

export interface ProjectPayload {
  name: string;
  category: string;
  description: string;
  receiveUpdates: boolean;
}

function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { required: true };
}

@Component({
  selector: 'app-project-form',
  imports: [ReactiveFormsModule,
    Button, Icon, CheckboxField, SelectField, TextField, TextareaField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})

export class ProjectForm {
  readonly formId = input.required<string>();
  readonly categoryOptions = input.required<SelectOption[]>();
  readonly isLoading = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | null>(null);

  readonly submitted = output<ProjectPayload>();
  readonly cancelled = output<void>();

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notBlank],
    }),
    category: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl('', { nonNullable: true }),
    receiveUpdates: new FormControl(false, { nonNullable: true }),
  });

  protected readonly fields = this.form.controls;

  protected readonly fieldIds = computed(() => ({
    name: `${this.formId()}-name`,
    category: `${this.formId()}-category`,
    description: `${this.formId()}-description`,
    updates: `${this.formId()}-updates`,
  }));

  // Reavalia as mensagens quando os controles mudam, inclusive no blur.
  private readonly nameEvents = toSignal(this.fields.name.events);
  private readonly categoryEvents = toSignal(this.fields.category.events);

  protected readonly nameError = computed(() => {
    this.nameEvents();
    const field = this.fields.name;

    return field.touched && field.hasError('required')
      ? 'Informe o nome do projeto.'
      : null;
  });

  protected readonly categoryError = computed(() => {
    this.categoryEvents();
    const field = this.fields.category;

    return field.touched && field.hasError('required')
      ? 'Selecione uma categoria.'
      : null;
  });

  protected readonly submitError = computed(
    () => this.errorMessage()?.trim() || null,
  );

  protected submit(): void {
    if (this.isLoading()) return;

    this.form.markAllAsTouched();
    if (!this.form.valid) return;

    const { name, category, description, receiveUpdates } = this.form.getRawValue();
    this.submitted.emit({ name: name.trim(), category, description, receiveUpdates });
  }

  protected cancel(): void {
    if (this.isLoading()) return;
    this.cancelled.emit();
  }
}
