export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN';
  hospital: { id: string; name: string };
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: string;
  user: SessionUser;
}

export interface Session {
  accessToken: string;
  user: SessionUser;
}
