export interface LoginRequest {
  userName: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  roles: string[];
}

export interface CurrentUser {
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}
