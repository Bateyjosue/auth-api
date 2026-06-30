export interface User {
  username: string;
  passwordHash: string;
}

export interface JwtPayload {
  username: string;
  iat: number;
  exp: number;
}

export interface RefreshToken {
  token: string;
  username: string;
  expiresAt: number;
}
