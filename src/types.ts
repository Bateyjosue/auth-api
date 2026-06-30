export interface User {
  email: string;
  passwordHash: string;
}

export interface JwtPayload {
  email: string;
  iat: number;
  exp: number;
}

export interface RefreshToken {
  token: string;
  email: string;
  expiresAt: number;
}
