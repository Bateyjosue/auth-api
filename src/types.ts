export interface User {
  username: string;
  passwordHash: string;
}

export interface JwtPayload {
  username: string;
  iat: number;
  exp: number;
}
