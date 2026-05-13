import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { ContractsService } from '../../services/contracts.service';
import { extractApiError } from '../../../core/utils/api-error.util';
import { ToastService } from '../../../core/services/toast.service';
import {
  ContractDetailResponse,
  ContractDetailPartyResponse,
  ContractStatus,
  SignatureStatus,
  CONTRACT_KIND_LABELS,
  SOVEREIGNTY_LABELS,
  PARTY_ROLE_LABELS,
  PARTICIPATION_ROLE_LABELS,
  SIGNATURE_STATUS_LABELS,
  SIGNATURE_STATUS_CLASSES,
  ContractSummaryItem,
} from '../../models/contract.model';

const STATUS_LABELS: Record<ContractStatus, string> = {
  BORRADOR:            'Borrador',
  PENDIENTE_DE_FIRMAS: 'Pendiente de firmas',
  FIRMADO:             'Firmado',
  VALIDADO:            'Validado',
};

const STATUS_CLASSES: Record<ContractStatus, string> = {
  BORRADOR:            'status--draft',
  PENDIENTE_DE_FIRMAS: 'status--pending',
  FIRMADO:             'status--signed',
  VALIDADO:            'status--validated',
};

@Component({
  selector: 'app-contract-preview-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './contract-preview-modal.component.html',
  styleUrl: './contract-preview-modal.component.scss',
})
export class ContractPreviewModalComponent implements OnInit {

  readonly CONTRACT_KIND_LABELS        = CONTRACT_KIND_LABELS;
  readonly SOVEREIGNTY_LABELS          = SOVEREIGNTY_LABELS;
  readonly PARTY_ROLE_LABELS           = PARTY_ROLE_LABELS;
  readonly PARTICIPATION_ROLE_LABELS   = PARTICIPATION_ROLE_LABELS;
  readonly SIGNATURE_STATUS_LABELS     = SIGNATURE_STATUS_LABELS;
  readonly SIGNATURE_STATUS_CLASSES    = SIGNATURE_STATUS_CLASSES;

  @Input() contract!: ContractSummaryItem;

  @Output() closed        = new EventEmitter<void>();
  @Output() editRequested = new EventEmitter<string>();
  @Output() signRequested = new EventEmitter<string>();

  detail    = signal<ContractDetailResponse | null>(null);
  isLoading = signal(true);
  loadError = signal('');

  private readonly toast = inject(ToastService);

  constructor(private contractsService: ContractsService) {}

  ngOnInit(): void {
    this.contractsService.getDetail(this.contract.id).subscribe({
      next: (d) => {
        this.detail.set(d);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.loadError.set(extractApiError(err, 'No se pudo cargar el detalle.'));
        this.toast.error(this.loadError());
      },
    });
  }

  get canEdit(): boolean {
    return this.contract?.status === 'BORRADOR';
  }

  get canSign(): boolean {
    return this.detail()?.allowedActions.canSign ?? false;
  }

  statusLabel(status: ContractStatus): string  { return STATUS_LABELS[status] ?? status; }
  statusClass(status: ContractStatus): string  { return STATUS_CLASSES[status] ?? ''; }
  sigStatusLabel(s: SignatureStatus): string   { return SIGNATURE_STATUS_LABELS[s] ?? s; }
  sigStatusClass(s: SignatureStatus): string   { return SIGNATURE_STATUS_CLASSES[s] ?? ''; }

  partyInitials(party: ContractDetailPartyResponse): string {
    return party.fullName.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  onClose(): void  { this.closed.emit(); }
  onEdit(): void   { this.editRequested.emit(this.contract.id); }
  onSign(): void   { this.signRequested.emit(this.contract.id); }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.onClose();
    }
  }
}
