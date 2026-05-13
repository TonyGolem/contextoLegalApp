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
