/**
 * Token Refresh - Phase 11 Implementation
 * Token refresh handling with rotation
 */

import { api } from "encore.dev/api";
import { APIError, ErrCode } from "encore.dev/api";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Refresh token request
 */
export interface RefreshRequest {
  /** Refresh token */
  refresh_token: string;
  /** Device identifier for tracking */
  device_id?: string;
}

/**
 * Refresh token response
 */
export interface RefreshResponse {
  /** New access token */
  access_token: string;
  /** New refresh token (rotated) */
  refresh_token: string;
  /** Token type */
  token_type: "Bearer";
  /** Expires in seconds */
  expires_in: number;
  /** User info */
  user: {
    id: string;
    email: string;
    role: string;
  };
}

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Refresh access token
 * POST /api/v1/auth/refresh
 */
export const refreshToken = api(
  { method: "POST", path: "/api/v1/auth/refresh" },
  async (req: RefreshRequest): Promise<RefreshResponse> => {
    if (!req.refresh_token) {
      throw new APIError(ErrCode.InvalidArgument, "Refresh token required");
    }

    try {
      // Attempt to refresh the session
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: req.refresh_token,
      });

      if (error) {
        console.error("Token refresh failed:", error);
        throw new APIError(
          ErrCode.Unauthenticated,
          "Invalid or expired refresh token"
        );
      }

      if (!data.session) {
        throw new APIError(
          ErrCode.Internal,
          "Failed to create new session"
        );
      }

      // Log the refresh event (for audit)
      console.log("Token refreshed", {
        user_id: data.user?.id,
        device_id: req.device_id,
        session_id: data.session.id,
      });

      return {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        token_type: "Bearer",
        expires_in: data.session.expires_in || 3600,
        user: {
          id: data.user?.id || "",
          email: data.user?.email || "",
          role: data.user?.app_metadata?.role || "patient",
        },
      };
    } catch (error) {
      if (error instanceof APIError) {
        throw error;
      }
      
      console.error("Unexpected error during token refresh:", error);
      throw new APIError(
        ErrCode.Internal,
        "Token refresh failed"
      );
    }
  }
);

/**
 * Logout and revoke refresh token
 * POST /api/v1/auth/logout
 */
export const logout = api(
  { method: "POST", path: "/api/v1/auth/logout", auth: true },
  async (req: { refresh_token?: string }): Promise<{ success: boolean }> => {
    try {
      if (req.refresh_token) {
        await supabase.auth.admin.signOut(req.refresh_token);
      }

      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      // Still return success - client should clear local state regardless
      return { success: true };
    }
  }
);
