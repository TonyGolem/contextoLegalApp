import {
  Component,
  EventEmitter,
  Input,
  OnInit,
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
  UserSummaryDto,
} from '../../../usuarios/models/user.model';
import { extractApiError } from '../../../core/utils/api-error.util';
import { ToastService } from '../../../core/services/toast.service';
import { RegisteredPartyUser } from '../register-user-modal/register-user-modal.component';

export type PartyModalTab = 'existing' | 'create';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pw  = group.get('password')?.value;
  const cpw = group.get('confirmPassword')?.value;
  return pw && cpw && pw !== cpw ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-select-or-create-party-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './select-or-create-party-modal.component.html',
  styleUrl:    './select-or-create-party-modal.component.scss',
})
export class SelectOrCreatePartyModalComponent implements OnInit {

  @Input() excludeUserIds: string[] = [];

  @Output() userSelected = new EventEmitter<RegisteredPartyUser>();
  @Output() cancelled    = new EventEmitter<void>();

  private readonly toast = inject(ToastService);

  activeTab: PartyModalTab = 'existing';

  // ── Pestaña: usuarios existentes ──────────────────────────────────────
  loadingUsers = signal(false);
  allUsers:     UserSummaryDto[] = [];
  searchQuery = '';

  get filteredUsers(): UserSummaryDto[] {
    const q = this.searchQuery.toLowerCase().trim();
    return this.allUsers
      .filter(u => !this.excludeUserIds.includes(u.userId))
      .filter(u => !q || u.email.toLowerCase().includes(q));
  }

  // ── Pestaña: crear usuario ─────────────────────────────────────────────
  loadingCreate = signal(false);
  showPassword  = signal(false);
  showConfirmPw = signal(false);

  readonly documentTypes: { value: DocumentType; label: string }[] = [
    { value: 'NATIONAL_ID', label: DOCUMENT_TYPE_LABELS.NATIONAL_ID },
    { value: 'PASSPORT',    label: DOCUMENT_TYPE_LABELS.PASSPORT    },
    { value: 'TAX_ID',      label: DOCUMENT_TYPE_LABELS.TAX_ID      },
    { value: 'OTHER',       label: DOCUMENT_TYPE_LABELS.OTHER        },
  ];

  readonly createForm: FormGroup;

  constructor(
    private fb:           FormBuilder,
    private usersService: UsersService,
  ) {
    this.createForm = this.fb.group(
      {
        email:               ['', [Validators.required, Validators.email, Validators.maxLength(320)]],
        password:            ['', [Validators.required, Validators.minLength(12),
                               Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).+$/)]],
        confirmPassword:     ['', Validators.required],
        firstName:           ['', [Validators.required, Validators.maxLength(100)]],
        lastName:            ['', [Validators.required, Validators.maxLength(100)]],
        documentType:        ['NATIONAL_ID', Validators.required],
        documentNumber:      ['', [Validators.required, Validators.maxLength(50)]],
        documentCountryCode: ['CO', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
        countryCode:         ['CO', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
        countryName:         ['Colombia', [Validators.required, Validators.maxLength(100)]],
        companyName:         [null as string | null, Validators.maxLength(200)],
        jobTitle:            [null as string | null, Validators.maxLength(150)],
        acceptTerms:         [false, Validators.requiredTrue],
        acceptPrivacy:       [false, Validators.requiredTrue],
        acceptSignature:     [false, Validators.requiredTrue],
      },
      { validators: passwordMatchValidator },
    );
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.loadingUsers.set(true);
    this.usersService.list().subscribe({
      next: (res) => {
        this.allUsers = res.items;
        this.loadingUsers.set(false);
      },
      error: (err) => {
        this.loadingUsers.set(false);
        this.toast.error(extractApiError(err, 'No se pudo cargar la lista de usuarios.'));
      },
    });
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  selectUser(user: UserSummaryDto): void {
    this.userSelected.emit({ userId: user.userId, email: user.email });
  }

  onSubmitCreate(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const val = this.createForm.getRawValue();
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
        jobTitle:            val.jobTitle?.trim()    || null,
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

    this.loadingCreate.set(true);
    this.usersService.register(payload).subscribe({
      next: (res) => {
        this.loadingCreate.set(false);
        this.toast.success('Usuario registrado y agregado al contrato.');
        this.userSelected.emit({ userId: res.user.id, email: res.user.email });
      },
      error: (err) => {
        this.loadingCreate.set(false);
        this.toast.error(extractApiError(err));
      },
    });
  }

  hasCreateError(field: string, errorKey: string): boolean {
    const ctrl = this.createForm.get(field);
    return !!(ctrl?.hasError(errorKey) && (ctrl.dirty || ctrl.touched));
  }

  get passwordMismatch(): boolean {
    const cp = this.createForm.get('confirmPassword');
    return !!(this.createForm.hasError('passwordMismatch') && (cp?.dirty || cp?.touched));
  }

  setTab(tab: PartyModalTab): void { this.activeTab = tab; }
  togglePassword():  void { this.showPassword.update(v => !v);  }
  toggleConfirmPw(): void { this.showConfirmPw.update(v => !v); }
  onCancel():        void { this.cancelled.emit(); }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.cancelled.emit();
    }
  }
}
