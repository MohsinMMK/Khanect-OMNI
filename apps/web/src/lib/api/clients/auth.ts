/**
 * Auth API Client
 * 
 * Generated from OpenAPI spec: EVID-P05-contracts-backend-auth-20260227.yaml
 * Base path: /api/v1/auth
 * 
 * @module lib/api/clients/auth
 */

import type {
  LoginRequest,
  LoginResponse,
  RefreshRequest,
  TokenRefreshResponse,
  TokenVerifyResponse,
  PasswordResetRequest,
  PasswordResetConfirm,
  ChangePasswordRequest,
  User,
  UserProfile,
  CreateUserRequest,
  UpdateUserRequest,
  UpdateProfileRequest,
  ListUsersParams,
  PaginatedUserResponse,
  Role,
  Session,
} from '../types';
import type { ApiClient } from '../client';

/**
 * Auth API client factory
 * 
 * Provides methods for authentication, user management, and session handling.
 * 
 * @param client - The base API client instance
 * @returns Auth API methods
 * 
 * @example
 * ```typescript
 * const api = createApiClient(supabase);
 * const authApi = createAuthApi(api);
 * 
 * // Login
 * const { data } = await authApi.login({
 *   email: 'doctor@hospital.com',
 *   password: 'password123'
 * });
 * ```
 */
export function createAuthApi(client: ApiClient) {
  const AUTH_PATH = '/auth';
  const USERS_PATH = '/users';
  const ROLES_PATH = '/roles';
  const SESSIONS_PATH = '/sessions';

  return {
    // ========================================================================
    // Authentication Operations
    // ========================================================================

    /**
     * Login with email and password
     * 
     * @param credentials - Login credentials
     * @returns Login response with tokens and user
     * 
     * @example
     * ```typescript
     * const { data, error } = await authApi.login({
     *   email: 'doctor@hospital.com',
     *   password: 'SecurePass123!'
     * });
     * 
     * if (data) {
     *   console.log('Logged in as:', data.user.fullName);
     * }
     * ```
     */
    async login(credentials: LoginRequest) {
      return client.post<LoginResponse>(`${AUTH_PATH}/login`, credentials);
    },

    /**
     * Refresh access token using refresh token
     * 
     * @param request - Refresh request with refresh token
     * @returns New access token
     * 
     * @example
     * ```typescript
     * const { data } = await authApi.refresh({
     *   refreshToken: 'stored-refresh-token'
     * });
     * 
     * if (data) {
     *   console.log('New token expires in:', data.expiresIn);
     * }
     * ```
     */
    async refresh(request: RefreshRequest) {
      return client.post<TokenRefreshResponse>(`${AUTH_PATH}/refresh`, request);
    },

    /**
     * Logout current user
     * 
     * @returns void
     * 
     * @example
     * ```typescript
     * await authApi.logout();
     * ```
     */
    async logout() {
      return client.post<void>(`${AUTH_PATH}/logout`, {});
    },

    /**
     * Verify current access token
     * 
     * @returns Token verification response
     * 
     * @example
     * ```typescript
     * const { data } = await authApi.verify();
     * if (data?.valid) {
     *   console.log('Token valid until:', data.expiresAt);
     * }
     * ```
     */
    async verify() {
      return client.get<TokenVerifyResponse>(`${AUTH_PATH}/verify`);
    },

    /**
     * Request password reset email
     * 
     * @param request - Password reset request
     * @returns void
     * 
     * @example
     * ```typescript
     * await authApi.requestPasswordReset({
     *   email: 'doctor@hospital.com'
     * });
     * ```
     */
    async requestPasswordReset(request: PasswordResetRequest) {
      return client.post<void>(`${AUTH_PATH}/password/reset-request`, request);
    },

    /**
     * Reset password using token from email
     * 
     * @param request - Password reset confirmation
     * @returns void
     * 
     * @example
     * ```typescript
     * await authApi.resetPassword({
     *   token: 'reset-token-from-email',
     *   newPassword: 'NewSecurePass123!'
     * });
     * ```
     */
    async resetPassword(request: PasswordResetConfirm) {
      return client.post<void>(`${AUTH_PATH}/password/reset`, request);
    },

    // ========================================================================
    // User Management Operations
    // ========================================================================

    /**
     * List users with pagination and filtering
     * 
     * @param params - Query parameters for filtering and pagination
     * @returns Paginated list of users
     * 
     * @example
     * ```typescript
     * const { data } = await authApi.users.list({
     *   role: 'provider',
     *   q: 'john'
     * });
     * ```
     */
    async listUsers(params?: ListUsersParams) {
      return client.get<PaginatedUserResponse>(USERS_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
    },

    /**
     * Get a single user by ID
     * 
     * @param userId - The user ID
     * @returns User details
     * 
     * @example
     * ```typescript
     * const { data: user } = await authApi.users.get('usr_123');
     * ```
     */
    async getUser(userId: string) {
      return client.get<User>(`${USERS_PATH}/${userId}`);
    },

    /**
     * Create a new user (admin only)
     * 
     * @param data - User creation data
     * @returns Created user
     * 
     * @example
     * ```typescript
     * const { data } = await authApi.users.create({
     *   email: 'nurse@hospital.com',
     *   password: 'TempPass123!',
     *   firstName: 'Jane',
     *   lastName: 'Doe',
     *   role: 'staff'
     * });
     * ```
     */
    async createUser(data: CreateUserRequest) {
      return client.post<User>(USERS_PATH, data);
    },

    /**
     * Update a user
     * 
     * @param userId - The user ID
     * @param data - Updated user data
     * @returns Updated user
     * 
     * @example
     * ```typescript
     * await authApi.users.update('usr_123', {
     *   role: 'provider',
     *   isActive: true
     * });
     * ```
     */
    async updateUser(userId: string, data: UpdateUserRequest) {
      return client.patch<User>(`${USERS_PATH}/${userId}`, data);
    },

    /**
     * Delete (soft delete) a user
     * 
     * @param userId - The user ID
     * @returns void
     * 
     * @example
     * ```typescript
     * await authApi.users.delete('usr_123');
     * ```
     */
    async deleteUser(userId: string) {
      return client.delete<void>(`${USERS_PATH}/${userId}`);
    },

    // ========================================================================
    // Current User Operations
    // ========================================================================

    /**
     * Get current authenticated user's profile
     * 
     * @returns Current user profile
     * 
     * @example
     * ```typescript
     * const { data: profile } = await authApi.profile.get();
     * if (profile) {
     *   console.log('Hello,', profile.firstName);
     * }
     * ```
     */
    async getProfile() {
      return client.get<UserProfile>(`${USERS_PATH}/me`);
    },

    /**
     * Update current user's profile
     * 
     * @param data - Profile update data
     * @returns Updated profile
     * 
     * @example
     * ```typescript
     * const { data } = await authApi.profile.update({
     *   firstName: 'Sarah',
     *   lastName: 'Smith',
     *   phone: '+91-98765-43210'
     * });
     * ```
     */
    async updateProfile(data: UpdateProfileRequest) {
      return client.patch<UserProfile>(`${USERS_PATH}/me`, data);
    },

    /**
     * Change current user's password
     * 
     * @param data - Password change data
     * @returns void
     * 
     * @example
     * ```typescript
     * await authApi.profile.changePassword({
     *   currentPassword: 'OldPass123!',
     *   newPassword: 'NewSecurePass123!'
     * });
     * ```
     */
    async changePassword(data: ChangePasswordRequest) {
      return client.patch<void>(`${USERS_PATH}/me/password`, data);
    },

    // ========================================================================
    // Role Operations
    // ========================================================================

    /**
     * Get available roles in the system
     * 
     * @returns Array of roles
     * 
     * @example
     * ```typescript
     * const { data: roles } = await authApi.roles.list();
     * ```
     */
    async listRoles() {
      return client.get<Role[]>(ROLES_PATH);
    },

    // ========================================================================
    // Session Operations
    // ========================================================================

    /**
     * Get active sessions for current user
     * 
     * @returns Array of sessions
     * 
     * @example
     * ```typescript
     * const { data: sessions } = await authApi.sessions.list();
     * ```
     */
    async listSessions() {
      return client.get<Session[]>(SESSIONS_PATH);
    },

    /**
     * Revoke a specific session
     * 
     * @param sessionId - The session ID to revoke
     * @returns void
     * 
     * @example
     * ```typescript
     * await authApi.sessions.revoke('sess_123');
     * ```
     */
    async revokeSession(sessionId: string) {
      return client.delete<void>(`${SESSIONS_PATH}/${sessionId}`);
    },
  };
}

/** Type for the Auth API client */
export type AuthApi = ReturnType<typeof createAuthApi>;
