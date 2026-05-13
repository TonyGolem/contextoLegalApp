export type DocumentType = 'NATIONAL_ID' | 'PASSPORT' | 'TAX_ID' | 'OTHER';

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  NATIONAL_ID: 'Cédula de Ciudadanía',
  PASSPORT:    'Pasaporte',
  TAX_ID:      'NIT',
  OTHER:       'Otro',
};

export interface UserProfilePayload {
  firstName:           string;
  lastName:            string;
  documentType:        DocumentType;
  documentNumber:      string;
  documentCountryCode: string;
  companyName:         string | null;
  jobTitle:            string | null;
  countryCode:         string;
  countryName:         string;
}

export interface LegalAcceptancePayload {
  acceptanceType:  string;
  documentVersion: string;
}

export interface RegisterUserPayload {
  email:            string;
  password:         string;
  confirmPassword:  string;
  profile:          UserProfilePayload;
  legalAcceptances: LegalAcceptancePayload[];
  clientContext:    { deviceId: string | null };
}

export interface RegisteredUserDto {
  id:                  string;
  email:               string;
  role:                string;
  status:              string;
  profileCompleted:    boolean;
  signatureRegistered: boolean;
  lastLoginAt:         string | null;
}

export interface RegisterResponse {
  user:                  RegisteredUserDto;
  accessToken:           string;
  accessTokenExpiresAt:  string;
  refreshToken:          string;
  refreshTokenExpiresAt: string;
}

export interface UserSummaryDto {
  id:                  string;
  email:               string;
  status:              string;
  profileCompleted:    boolean;
  signatureRegistered: boolean;
  lastLoginAt:         string | null;
}

export interface UserPageResponse {
  pageNumber: number;
  pageSize:   number;
  totalItems: number;
  totalPages: number;
  items:      UserSummaryDto[];
}
