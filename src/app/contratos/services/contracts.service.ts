import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';
import {
  ContractCreationMetadata,
  CloudProviderDetail,
  CreateDraftContractPayload,
  DraftContractCreatedResponse,
  ContractListResponse,
  ContractDetailResponse,
  UpdateDraftContractRequest,
  DraftContractUpdatedResponse,
} from '../models/contract.model';

@Injectable({ providedIn: 'root' })
export class ContractsService {

  private readonly ep   = environment.endpoints.contracts;
  private readonly cpEp = environment.endpoints.cloudProviders;

  constructor(private api: ApiService) {}

  getCreationMetadata(): Observable<ContractCreationMetadata> {
    return this.api.get<ContractCreationMetadata>(this.ep.creationMetadata);
  }

  getCloudProviderDetail(providerCode: string): Observable<CloudProviderDetail> {
    return this.api.get<CloudProviderDetail>(`${this.cpEp.detail}/${providerCode}`);
  }

  createDraft(payload: CreateDraftContractPayload): Observable<DraftContractCreatedResponse> {
    return this.api.post<DraftContractCreatedResponse>(this.ep.drafts, payload);
  }

  getDetail(id: string): Observable<ContractDetailResponse> {
    return this.api.get<ContractDetailResponse>(`${this.ep.list}/${id}`);
  }

  updateDraft(id: string, request: UpdateDraftContractRequest): Observable<DraftContractUpdatedResponse> {
    return this.api.put<DraftContractUpdatedResponse>(`${this.ep.list}/${id}/draft`, request);
  }

  list(pageNumber = 1, pageSize = 20, status?: string): Observable<ContractListResponse> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    if (status) {
      params = params.set('status', status);
    }
    return this.api.get<ContractListResponse>(this.ep.list, params);
  }
}
