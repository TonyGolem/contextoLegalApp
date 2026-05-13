import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { forkJoin, Subscription } from 'rxjs';

import { ContractsService } from '../../services/contracts.service';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError } from '../../../core/utils/api-error.util';
import {
  ContractDetailResponse,
  ContractKind,
  SovereigntyLevel,
  CloudProviderDetail,
  CloudProviderRegionCatalogItem,
  ContractSnapshotPayload,
  CreateDraftPartyPayload,
  CONTRACT_KIND_LABELS,
  SOVEREIGNTY_LABELS,
  PARTY_ROLE_LABELS,
  PARTICIPATION_ROLE_LABELS,
  SIGNATURE_STATUS_LABELS,
  SIGNATURE_STATUS_CLASSES,
} from '../../models/contract.model';

@Component({
  selector: 'app-edit-contract',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-contract.component.html',
  styleUrl: './edit-contract.component.scss',
})
export class EditContractComponent implements OnInit, OnDestroy {

  readonly CONTRACT_KIND_LABELS      = CONTRACT_KIND_LABELS;
  readonly SOVEREIGNTY_LABELS        = SOVEREIGNTY_LABELS;
  readonly PARTY_ROLE_LABELS         = PARTY_ROLE_LABELS;
  readonly PARTICIPATION_ROLE_LABELS = PARTICIPATION_ROLE_LABELS;
  readonly SIGNATURE_STATUS_LABELS   = SIGNATURE_STATUS_LABELS;
  readonly SIGNATURE_STATUS_CLASSES  = SIGNATURE_STATUS_CLASSES;

  readonly contractKindOptions: ContractKind[]     = ['REGISTRADO', 'NOMBRADO'];
  readonly sovereigntyOptions:  SovereigntyLevel[] = ['COLOMBIA', 'LATAM', 'GLOBAL'];

  loadingInit     = signal(true);
  loadingProvider = signal(false);
  saving          = signal(false);

  detail:         ContractDetailResponse | null            = null;
  providerDetail: CloudProviderDetail | null               = null;
  selectedRegion: CloudProviderRegionCatalogItem | null    = null;

  contractId = '';

  readonly form: FormGroup;

  private readonly toast = inject(ToastService);
  private subs = new Subscription();

  constructor(
    private fb:               FormBuilder,
    private route:            ActivatedRoute,
    private router:           Router,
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
    this.contractId = this.route.snapshot.paramMap.get('id') ?? '';

    this.subs.add(
      forkJoin({
        detail:   this.contractsService.getDetail(this.contractId),
        metadata: this.contractsService.getCreationMetadata(),
      }).subscribe({
        next: ({ detail }) => {
          this.detail = detail;
          this.prefillForm(detail);
          this.loadingInit.set(false);
          this.loadProviderDetail(
            detail.generalInfo.cloudProvider.providerCode,
            detail.generalInfo.cloudProviderRegion.regionCode,
          );
        },
        error: (err) => {
          this.loadingInit.set(false);
          this.toast.error(extractApiError(err, 'No se pudo cargar el contrato.'));
          this.router.navigate(['/dashboard/contratos']);
        },
      }),
    );

    this.subs.add(
      this.form.get('cloudProviderCode')!.valueChanges.subscribe((code: string) => {
        if (code) this.loadProviderDetail(code);
      }),
    );

    this.subs.add(
      this.form.get('cloudProviderRegionCode')!.valueChanges.subscribe((code: string) => {
        this.selectedRegion =
          this.providerDetail?.availableRegions.find(r => r.regionCode === code) ?? null;
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private prefillForm(d: ContractDetailResponse): void {
    const kindFromState = history.state?.['contractKind'] as ContractKind | undefined;

    this.form.patchValue({
      title:                    d.title,
      contractKind:             kindFromState ?? '',
      contractSubject:          d.content.contractSubject,
      contractContent:          d.content.contractContent,
      cloudProviderCode:        d.generalInfo.cloudProvider.providerCode,
      cloudProviderRegionCode:  d.generalInfo.cloudProviderRegion.regionCode,
      requiredSovereigntyLevel: d.generalInfo.requiredSovereigntyLevel,
    });
  }

  private loadProviderDetail(code: string, preselectRegion?: string): void {
    this.loadingProvider.set(true);

    if (!preselectRegion) {
      this.providerDetail = null;
      this.selectedRegion = null;
      this.form.get('cloudProviderRegionCode')!.setValue('', { emitEvent: false });
    }

    this.subs.add(
      this.contractsService.getCloudProviderDetail(code).subscribe({
        next: (pd) => {
          this.providerDetail = pd;
          this.loadingProvider.set(false);

          if (preselectRegion) {
            this.selectedRegion = pd.availableRegions.find(r => r.regionCode === preselectRegion) ?? null;
            this.form.get('cloudProviderRegionCode')!.setValue(preselectRegion, { emitEvent: false });
          }
        },
        error: (err) => {
          this.loadingProvider.set(false);
          this.toast.error(extractApiError(err, 'No se pudo cargar el proveedor de nube.'));
        },
      }),
    );
  }

  private buildPartiesPayload(): CreateDraftPartyPayload[] {
    if (!this.detail) return [];
    let signingOrder = 1;
    return this.detail.parties.map(p => ({
      userId:            p.userId,
      partyRole:         p.partyRole,
      participationRole: p.participationRole,
      requiresSignature: p.requiresSignature,
      signingOrder:      p.requiresSignature ? signingOrder++ : null,
    }));
  }

  get versionBadge(): string {
    return this.detail
      ? `v${this.detail.content.currentVersionNumber} · ${this.detail.contractCode}`
      : '';
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/contratos']);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    if (!this.providerDetail || !this.selectedRegion) {
      this.toast.warning('Selecciona un proveedor de nube y una región válida.');
      return;
    }

    const val = this.form.getRawValue();

    const snapshotJson: ContractSnapshotPayload = {
      title:                       val.title.trim(),
      contractKind:                val.contractKind as ContractKind,
      contractSubject:             val.contractSubject.trim(),
      contractContent:             val.contractContent.trim(),
      cloudProviderCode:           this.providerDetail.providerCode,
      cloudProviderInfoHash:       this.providerDetail.infoHash,
      cloudProviderRegionCode:     this.selectedRegion.regionCode,
      cloudProviderRegionInfoHash: this.selectedRegion.infoHash,
      requiredSovereigntyLevel:    val.requiredSovereigntyLevel as SovereigntyLevel,
      parties:                     this.buildPartiesPayload(),
    };

    this.saving.set(true);

    this.subs.add(
      this.contractsService.updateDraft(this.contractId, {
        title:             val.title.trim(),
        snapshotJson,
        changeSummary:     val.changeSummary?.trim() || null,
        expectedRowVersion: null,
      }).subscribe({
        next: () => {
          this.saving.set(false);
          this.toast.success('Borrador actualizado correctamente.');
          this.router.navigate(['/dashboard/contratos']);
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error(extractApiError(err, 'Error al actualizar el contrato. Intenta nuevamente.'));
        },
      }),
    );
  }

  hasError(field: string, errorKey: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.hasError(errorKey) && (ctrl.dirty || ctrl.touched));
  }
}
