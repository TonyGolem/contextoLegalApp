export type ContractKind = 'REGISTRADO' | 'NOMBRADO';
export type PartyRole = 'BENEFICIARIO' | 'CONTRATADO';
export type ParticipationRole = 'CREADOR' | 'FIRMANTE' | 'LECTOR';
export type SovereigntyLevel = 'COLOMBIA' | 'LATAM' | 'GLOBAL';
export type ContractStatus = 'BORRADOR' | 'PENDIENTE_DE_FIRMAS' | 'FIRMADO' | 'VALIDADO';

export interface CloudProviderCatalogItem {
  providerCode: string;
  displayName:  string;
  infoHash:     string;
}

export interface CloudProviderRegionCatalogItem {
  regionCode:     string;
  displayName:    string;
  geographicArea: string;
  infoHash:       string;
}

export interface CloudProviderDetail {
  providerCode:      string;
  displayName:       string;
  description:       string;
  documentationUrl:  string | null;
  infoHash:          string;
  availableRegions:  CloudProviderRegionCatalogItem[];
}

export interface ContractCreationMetadata {
  contractKinds:             ContractKind[];
  partyRoles:                PartyRole[];
  requiredSovereigntyLevels: SovereigntyLevel[];
  cloudProviders:            CloudProviderCatalogItem[];
}

export interface CreateDraftPartyPayload {
  userId:              string;
  partyRole:           PartyRole;
  participationRole:   ParticipationRole;
  requiresSignature:   boolean;
  signingOrder:        number | null;
}

export interface CreateDraftContractPayload {
  title:                       string;
  contractKind:                ContractKind;
  contractSubject:             string;
  contractContent:             string;
  cloudProviderCode:           string;
  cloudProviderInfoHash:       string;
  cloudProviderRegionCode:     string;
  cloudProviderRegionInfoHash: string;
  requiredSovereigntyLevel:    SovereigntyLevel;
  parties:                     CreateDraftPartyPayload[];
  changeSummary:               string | null;
}

export interface DraftContractCreatedResponse {
  id:            string;
  contractCode:  string;
  title:         string;
  status:        ContractStatus;
  links:         { detailUrl: string; editUrl: string | null };
}

export interface ContractSummaryItem {
  id:                       string;
  contractCode:             string;
  title:                    string;
  contractKind:             ContractKind;
  status:                   ContractStatus;
  createdAt:                string;
  signedAt:                 string | null;
  validatedAt:              string | null;
  totalSignersRequired:     number;
  totalSignaturesCompleted: number;
  allSignaturesCompleted:   boolean;
}

export interface ContractListResponse {
  pageNumber:  number;
  pageSize:    number;
  totalItems:  number;
  totalPages:  number;
  items:       ContractSummaryItem[];
}

// ── Detail ────────────────────────────────────────────────────────────────────

export type SignatureStatus = 'NO_REQUIERE_FIRMA' | 'PENDIENTE' | 'FIRMADO' | 'RECHAZADO';

export interface ContractUserIdentityResponse {
  userId:      string;
  email:       string;
  fullName:    string;
  companyName: string | null;
  jobTitle:    string | null;
}

export interface ContractProviderSummaryResponse {
  providerCode: string;
  displayName:  string;
}

export interface ContractRegionSummaryResponse {
  regionCode:     string;
  displayName:    string;
  geographicArea: string;
}

export interface ContractGeneralInfoResponse {
  creator:                  ContractUserIdentityResponse;
  createdAt:                string;
  modifiedAt:               string;
  signedAt:                 string | null;
  validatedAt:              string | null;
  cloudProvider:            ContractProviderSummaryResponse;
  cloudProviderRegion:      ContractRegionSummaryResponse;
  requiredSovereigntyLevel: SovereigntyLevel;
}

export interface ContractContentDetailResponse {
  contractSubject:      string;
  contractContent:      string;
  currentVersionNumber: number;
  contentHash:          string;
  snapshotHash:         string;
}

export interface ContractSignatureSummaryResponse {
  totalSignersRequired:     number;
  totalSignaturesCompleted: number;
  allSignaturesCompleted:   boolean;
}

export interface ContractDetailPartyResponse {
  userId:            string;
  fullName:          string;
  companyName:       string | null;
  partyRole:         PartyRole;
  participationRole: ParticipationRole;
  requiresSignature: boolean;
  signatureStatus:   SignatureStatus;
  signedAt:          string | null;
}

export interface ContractDetailAllowedActionsResponse {
  canSign:                   boolean;
  signUrl:                   string | null;
  canValidate:               boolean;
  validateUrl:               string | null;
  validateRestrictionReason: string | null;
}

export interface ContractDetailResponse {
  id:               string;
  contractCode:     string;
  title:            string;
  status:           ContractStatus;
  generalInfo:      ContractGeneralInfoResponse;
  content:          ContractContentDetailResponse;
  signatureSummary: ContractSignatureSummaryResponse;
  parties:          ContractDetailPartyResponse[];
  allowedActions:   ContractDetailAllowedActionsResponse;
}

// ── Update draft ──────────────────────────────────────────────────────────────

export interface ContractSnapshotPayload {
  title:                       string;
  contractKind:                ContractKind;
  contractSubject:             string;
  contractContent:             string;
  cloudProviderCode:           string;
  cloudProviderInfoHash:       string;
  cloudProviderRegionCode:     string;
  cloudProviderRegionInfoHash: string;
  requiredSovereigntyLevel:    SovereigntyLevel;
  parties:                     CreateDraftPartyPayload[];
}

export interface UpdateDraftContractRequest {
  title:               string;
  snapshotJson:        ContractSnapshotPayload;
  changeSummary:       string | null;
  expectedRowVersion:  string | null;
}

export interface DraftContractUpdatedResponse {
  id:                   string;
  contractCode:         string;
  title:                string;
  status:               ContractStatus;
  currentVersionNumber: number;
  snapshotHash:         string;
  changeHash:           string;
  updatedAt:            string;
  editedByUserId:       string;
  rowVersion:           string;
}

export const CONTRACT_KIND_LABELS: Record<ContractKind, string> = {
  REGISTRADO: 'Contrato Registrado',
  NOMBRADO:   'Contrato Nombrado',
};

export const SOVEREIGNTY_LABELS: Record<SovereigntyLevel, string> = {
  COLOMBIA: 'Colombia (Nacional)',
  LATAM:    'Latinoamérica',
  GLOBAL:   'Global',
};

export const PARTY_ROLE_LABELS: Record<PartyRole, string> = {
  BENEFICIARIO: 'Beneficiario',
  CONTRATADO:   'Contratado',
};

export const PARTICIPATION_ROLE_LABELS: Record<ParticipationRole, string> = {
  CREADOR:  'Creador',
  FIRMANTE: 'Firmante',
  LECTOR:   'Lector',
};

export const SIGNATURE_STATUS_LABELS: Record<SignatureStatus, string> = {
  NO_REQUIERE_FIRMA: 'No aplica',
  PENDIENTE:         'Pendiente',
  FIRMADO:           'Firmado',
  RECHAZADO:         'Rechazado',
};

export const SIGNATURE_STATUS_CLASSES: Record<SignatureStatus, string> = {
  NO_REQUIERE_FIRMA: 'sig--na',
  PENDIENTE:         'sig--pending',
  FIRMADO:           'sig--done',
  RECHAZADO:         'sig--rejected',
};
