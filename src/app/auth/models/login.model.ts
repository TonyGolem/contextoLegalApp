export interface LoginCredentials {
  email: string;
  password: string;
  deviceId?: string;
}

export interface AuthenticatedUserDto {
  id: string;
  email: string;
  role: string;
  status: string;
  profileCompleted: boolean;
  signatureRegistered: boolean;
  lastLoginAt: string | null;
}

export interface AuthSessionResponse {
  user: AuthenticatedUserDto;
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}
