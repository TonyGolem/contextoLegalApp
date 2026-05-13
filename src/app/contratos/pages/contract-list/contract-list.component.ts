import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';

import { ContractsService } from '../../services/contracts.service';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError } from '../../../core/utils/api-error.util';
import { ContractPreviewModalComponent } from '../../components/contract-preview-modal/contract-preview-modal.component';
import {
  ContractSummaryItem,
  ContractStatus,
  CONTRACT_KIND_LABELS,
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
  selector: 'app-contract-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ContractPreviewModalComponent],
  templateUrl: './contract-list.component.html',
  styleUrl: './contract-list.component.scss',
})
export class ContractListComponent implements OnInit, OnDestroy {

  readonly CONTRACT_KIND_LABELS = CONTRACT_KIND_LABELS;

  contracts       = signal<ContractSummaryItem[]>([]);
  isLoading       = signal(false);
  totalItems      = signal(0);
  currentPage     = signal(1);
  totalPages      = signal(1);
  previewContract = signal<ContractSummaryItem | null>(null);

  readonly pageSize = 20;

  private readonly toast = inject(ToastService);
  private subs = new Subscription();

  constructor(
    private contractsService: ContractsService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  load(page = this.currentPage()): void {
    this.isLoading.set(true);

    this.subs.add(
      this.contractsService.list(page, this.pageSize).subscribe({
        next: (res) => {
          this.contracts.set(res.items);
          this.totalItems.set(res.totalItems);
          this.currentPage.set(res.pageNumber);
          this.totalPages.set(res.totalPages);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.toast.error(extractApiError(err, 'No se pudieron cargar los contratos.'));
        },
      }),
    );
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) return;
    this.currentPage.set(page);
    this.load(page);
  }

  statusLabel(status: ContractStatus): string {
    return STATUS_LABELS[status] ?? status;
  }

  statusClass(status: ContractStatus): string {
    return STATUS_CLASSES[status] ?? '';
  }

  signaturesProgress(item: ContractSummaryItem): string {
    return `${item.totalSignaturesCompleted}/${item.totalSignersRequired}`;
  }

  canEdit(item: ContractSummaryItem): boolean {
    return item.status === 'BORRADOR';
  }

  canSign(item: ContractSummaryItem): boolean {
    return item.status === 'PENDIENTE_DE_FIRMAS';
  }

  openPreview(item: ContractSummaryItem): void {
    this.previewContract.set(item);
  }

  closePreview(): void {
    this.previewContract.set(null);
  }

  editContract(id: string): void {
    const item = this.contracts().find(c => c.id === id);
    this.closePreview();
    this.router.navigate(
      ['/dashboard/contratos', id, 'editar'],
      { state: { contractKind: item?.contractKind } },
    );
  }

  signContract(id: string): void {
    this.closePreview();
    this.router.navigate(['/dashboard/contratos', id, 'firmar']);
  }
}
