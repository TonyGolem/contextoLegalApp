import {
  Component,
  EventEmitter,
  Output,
  signal,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { UsersService } from '../../../usuarios/services/users.service';
import {
  DocumentType,
  DOCUMENT_TYPE_LABELS,
  RegisterUserPayload,
} from '../../../usuarios/models/user.model';
import { extractApiError } from '../../../core/utils/api-error.util';
import { ToastService } from '../../../core/services/toast.service';

export interface RegisteredPartyUser {
  userId: string;
  email:  string;
}

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password        = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { passwordMismatch: true }
    : null;
}

@Component({
  selector: 'app-register-user-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register-user-modal.component.html',
  styleUrl: './register-user-modal.component.scss',
})
export class RegisterUserModalComponent {

  @Output() userRegistered = new EventEmitter<RegisteredPartyUser>();
  @Output() cancelled      = new EventEmitter<void>();

  private readonly toast = inject(ToastService);

  readonly documentTypes: { value: DocumentType; label: string }[] = [
    { value: 'NATIONAL_ID', label: DOCUMENT_TYPE_LABELS.NATIONAL_ID },
    { value: 'PASSPORT',    label: DOCUMENT_TYPE_LABELS.PASSPORT    },
    { value: 'TAX_ID',      label: DOCUMENT_TYPE_LABELS.TAX_ID      },
    { value: 'OTHER',       label: DOCUMENT_TYPE_LABELS.OTHER        },
  ];

  loading = signal(false);
  showPassword        = signal(false);
  showConfirmPassword = signal(false);

  readonly form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
  ) {
    this.form = this.fb.group(
      {
        email: [
          '',
          [Validators.required, Validators.email, Validators.maxLength(320)],
        ],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(12),
            Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).+$/),
          ],
        ],
        confirmPassword: ['', Validators.required],
        firstName:           ['', [Validators.required, Validators.maxLength(100)]],
        lastName:            ['', [Validators.required, Validators.maxLength(100)]],
        documentType:        ['NATIONAL_ID', Validators.required],
        documentNumber:      ['', [Validators.required, Validators.maxLength(50)]],
        documentCountryCode: ['CO', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
        countryCode:         ['CO', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
        countryName:         ['Colombia', [Validators.required, Validators.maxLength(100)]],
        companyName:         [null as string | null, Validators.maxLength(200)],
        jobTitle:            [null as string | null, Validators.maxLength(150)],
        acceptTerms:     [false, Validators.requiredTrue],
        acceptPrivacy:   [false, Validators.requiredTrue],
        acceptSignature: [false, Validators.requiredTrue],
      },
      { validators: passwordMatchValidator },
    );
  }

  get f() { return this.form.controls; }

  togglePassword(): void        { this.showPassword.update(v => !v); }
  toggleConfirmPassword(): void { this.showConfirmPassword.update(v => !v); }

  onCancel(): void { this.cancelled.emit(); }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const val = this.form.getRawValue();
    const payload: RegisterUserPayload = {
      email:           val.email.trim(),
      password:        val.password,
      confirmPassword: val.confirmPassword,
      profile: {
        firstName:           val.firstName.trim(),
        lastName:            val.lastName.trim(),
        documentType:        val.documentType as DocumentType,
        documentNumber:      val.documentNumber.trim(),
        documentCountryCode: (val.documentCountryCode as string).trim().toUpperCase(),
        companyName:         val.companyName?.trim() || null,
        jobTitle:            val.jobTitle?.trim() || null,
        countryCode:         (val.countryCode as string).trim().toUpperCase(),
        countryName:         val.countryName.trim(),
      },
      legalAcceptances: [
        { acceptanceType: 'TERMS_OF_USE',                 documentVersion: '1.0' },
        { acceptanceType: 'PRIVACY_POLICY',               documentVersion: '1.0' },
        { acceptanceType: 'ELECTRONIC_SIGNATURE_CONSENT', documentVersion: '1.0' },
      ],
      clientContext: { deviceId: null },
    };

    this.loading.set(true);

    this.usersService.register(payload).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.success('Usuario registrado correctamente.');
        this.userRegistered.emit({ userId: res.user.id, email: res.user.email });
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(extractApiError(err));
      },
    });
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.cancelled.emit();
    }
  }

  hasError(field: string, errorKey: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.hasError(errorKey) && (ctrl.dirty || ctrl.touched));
  }

  get passwordMismatch(): boolean {
    const cp = this.form.get('confirmPassword');
    return !!(this.form.hasError('passwordMismatch') && (cp?.dirty || cp?.touched));
  }
}
