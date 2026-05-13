import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../../../auth/services/auth.service';
import { ContractsService } from '../../services/contracts.service';
import { extractApiError } from '../../../core/utils/api-error.util';
import { ToastService } from '../../../core/services/toast.service';
import { RegisteredPartyUser } from '../../../shared/components/register-user-modal/register-user-modal.component';
import { SelectOrCreatePartyModalComponent } from '../../../shared/components/select-or-create-party-modal/select-or-create-party-modal.component';

import {
  CloudProviderDetail,
  CloudProviderRegionCatalogItem,
  ContractCreationMetadata,
  ContractKind,
  CreateDraftContractPayload,
  ParticipationRole,
  PartyRole,
  SovereigntyLevel,
  CONTRACT_KIND_LABELS,
  SOVEREIGNTY_LABELS,
  PARTY_ROLE_LABELS,
} from '../../models/contract.model';

interface PartyRow {
  userId:            string;
  email:             string;
  partyRole:         PartyRole;
  participationRole: ParticipationRole;
  requiresSignature: boolean;
  signingOrder:      number;
  isCurrentUser:     boolean;
}

@Component({
  selector: 'app-create-contract',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, SelectOrCreatePartyModalComponent],
  templateUrl: './create-contract.component.html',
  styleUrl: './create-contract.component.scss',
})
export class CreateContractComponent implements OnInit, OnDestroy {

  readonly CONTRACT_KIND_LABELS   = CONTRACT_KIND_LABELS;
  readonly SOVEREIGNTY_LABELS     = SOVEREIGNTY_LABELS;
  readonly PARTY_ROLE_LABELS      = PARTY_ROLE_LABELS;

  readonly contractKindOptions: ContractKind[]    = ['REGISTRADO', 'NOMBRADO'];
  readonly sovereigntyOptions:  SovereigntyLevel[] = ['COLOMBIA', 'LATAM', 'GLOBAL'];
  readonly partyRoleOptions:    PartyRole[]        = ['BENEFICIARIO', 'CONTRATADO'];

  loadingMetadata = signal(false);
  loadingProvider = signal(false);
  saving          = signal(false);
  showPartyModal  = signal(false);

  metadata:       ContractCreationMetadata | null       = null;
  providerDetail: CloudProviderDetail | null            = null;
  selectedRegion: CloudProviderRegionCatalogItem | null = null;

  parties: PartyRow[] = [];

  readonly form: FormGroup;

  private readonly toast = inject(ToastService);
  private subs = new Subscription();

  constructor(
    private fb:               FormBuilder,
    private router:           Router,
    private authService:      AuthService,
    private contractsService: ContractsService,
  ) {
    this.form = this.fb.group({
      title:                    ['', [Validators.required, Validators.minLength(3), Validators.maxLength(250)]],
      contractKind:             ['', Validators.required],
      contractSubject:          ['', [Validators.required, Validators.minLength(20), Validators.maxLength(1000)]],
      contractContent:          ['', [Validators.required, Validators.minLength(50)]],
      cloudProviderCode:        ['', Validators.required],
      cloudProviderRegionCode:  ['', Validators.required],
      requiredSovereigntyLevel: ['', Validators.required],
      changeSummary:            [null as string | null, Validators.maxLength(500)],
    });
  }

  ngOnInit(): void {
    this.loadMetadata();
    this.addCurrentUserAsParty();

    this.subs.add(
      this.form.get('cloudProviderCode')!.valueChanges.subscribe((code: string) => {
        this.onProviderChange(code);
      }),
    );

    this.subs.add(
      this.form.get('cloudProviderRegionCode')!.valueChanges.subscribe((code: string) => {
        this.selectedRegion = this.providerDetail?.availableRegions.find(r => r.regionCode === code) ?? null;
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private loadMetadata(): void {
    this.loadingMetadata.set(true);
    this.subs.add(
      this.contractsService.getCreationMetadata().subscribe({
        next: (data) => {
          this.metadata = data;
          this.loadingMetadata.set(false);
        },
        error: (err) => {
          this.loadingMetadata.set(false);
          this.toast.error(extractApiError(err, 'No se pudo cargar la informacion del formulario.'));
        },
      }),
    );
  }

  private addCurrentUserAsParty(): void {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.parties = [{
      userId:            user.id,
      email:             user.email,
      partyRole:         'BENEFICIARIO',
      participationRole: 'CREADOR',
      requiresSignature: true,
      signingOrder:      1,
      isCurrentUser:     true,
    }];
  }

  onProviderChange(code: string): void {
    if (!code) {
      this.providerDetail = null;
      this.selectedRegion = null;
      this.form.get('cloudProviderRegionCode')!.setValue('');
      return;
    }

    this.loadingProvider.set(true);
    this.providerDetail = null;
    this.selectedRegion = null;
    this.form.get('cloudProviderRegionCode')!.setValue('');

    this.subs.add(
      this.contractsService.getCloudProviderDetail(code).subscribe({
        next: (detail) => {
          this.providerDetail = detail;
          this.loadingProvider.set(false);
        },
        error: (err) => {
          this.loadingProvider.set(false);
          this.toast.error(extractApiError(err, 'No se pudo obtener el detalle del proveedor.'));
        },
      }),
    );
  }

  get currentUserPartyRole(): PartyRole {
    return this.parties[0]?.partyRole ?? 'BENEFICIARIO';
  }

  get secondPartyRole(): PartyRole {
    return this.currentUserPartyRole === 'BENEFICIARIO' ? 'CONTRATADO' : 'BENEFICIARIO';
  }

  setCurrentUserPartyRole(role: PartyRole): void {
    if (this.parties.length > 0) {
      this.parties[0] = { ...this.parties[0], partyRole: role };
    }
  }

  get canAddParty(): boolean {
    return this.parties.length < 2;
  }

  get partyExcludeIds(): string[] {
    return this.parties.map(p => p.userId);
  }

  openPartyModal():  void { this.showPartyModal.set(true);  }
  closePartyModal(): void { this.showPartyModal.set(false); }

  onPartyUserSelected(user: RegisteredPartyUser): void {
    this.parties = [
      ...this.parties,
      {
        userId:            user.userId,
        email:             user.email,
        partyRole:         this.secondPartyRole,
        participationRole: 'FIRMANTE',
        requiresSignature: true,
        signingOrder:      2,
        isCurrentUser:     false,
      },
    ];
    this.showPartyModal.set(false);
  }

  removeSecondParty(): void {
    this.parties = this.parties.filter(p => p.isCurrentUser);
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/contratos']);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) return;

    if (this.parties.length < 2) {
      this.toast.warning('Debes agregar el segundo participante del contrato.');
      return;
    }

    if (!this.providerDetail || !this.selectedRegion) {
      this.toast.warning('Selecciona un proveedor de nube y una region valida.');
      return;
    }

    const val = this.form.getRawValue();

    const payload: CreateDraftContractPayload = {
      title:                       val.title.trim(),
      contractKind:                val.contractKind as ContractKind,
      contractSubject:             val.contractSubject.trim(),
      contractContent:             val.contractContent.trim(),
      cloudProviderCode:           this.providerDetail.providerCode,
      cloudProviderInfoHash:       this.providerDetail.infoHash,
      cloudProviderRegionCode:     this.selectedRegion.regionCode,
      cloudProviderRegionInfoHash: this.selectedRegion.infoHash,
      requiredSovereigntyLevel:    val.requiredSovereigntyLevel as SovereigntyLevel,
      parties: this.parties.map(p => ({
        userId:            p.userId,
        partyRole:         p.partyRole,
        participationRole: p.participationRole,
        requiresSignature: p.requiresSignature,
        signingOrder:      p.signingOrder,
      })),
      changeSummary: val.changeSummary?.trim() || null,
    };

    this.saving.set(true);

    this.subs.add(
      this.contractsService.createDraft(payload).subscribe({
        next: () => {
          this.saving.set(false);
          this.toast.success('Contrato guardado correctamente.');
          this.router.navigate(['/dashboard/contratos']);
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error(extractApiError(err, 'Error al guardar el contrato. Intenta nuevamente.'));
        },
      }),
    );
  }

  hasError(field: string, errorKey: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.hasError(errorKey) && (ctrl.dirty || ctrl.touched));
  }
}
