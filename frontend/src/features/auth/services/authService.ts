import { apiClient } from '@/lib/api';
import type {
  AuthResponse,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  User,
} from '@/types/auth';
import { normalizeEmail } from '../utils/validation';

export const authService = {
  /**
   * Registers a new student account using an official @uom.lk email.
   * Endpoint: POST /api/v1/auth/register
   */
  async register(data: RegisterRequest): Promise<MessageResponse> {
    const payload: RegisterRequest = {
      email: normalizeEmail(data.email),
      password: data.password,
      fullName: data.fullName.trim(),
    };
    return apiClient.post<MessageResponse>('/auth/register', payload);
  },

  /**
   * Authenticates user credentials and retrieves JWT access token and user identity.
   * Endpoint: POST /api/v1/auth/login
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const payload: LoginRequest = {
      email: normalizeEmail(data.email),
      password: data.password,
    };
    return apiClient.post<AuthResponse>('/auth/login', payload);
  },

  /**
   * Retrieves authenticated profile using the stored Bearer token.
   * Endpoint: GET /api/v1/auth/me
   */
  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>('/auth/me');
  },
};
