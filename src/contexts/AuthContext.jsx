import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import authService from "../utils/authService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    // Initialize auth state with demo user bypass
    const initializeAuth = async () => {
      try {
        setLoading(true);
        setAuthError(null);

        // DEMO MODE: Auto-login demo user if explicitly enabled
        const demoEnabled = (
          import.meta?.env?.VITE_DEMO_MODE === 'true' ||
          process?.env?.VITE_DEMO_MODE === 'true'
        );
        if (demoEnabled) {
          const demoUser = {
            id: 'demo-user-id',
            email: 'demo@cppdeallab.com',
            user_metadata: { full_name: 'Demo User' }
          };
          const demoProfile = {
            id: 'demo-user-id',
            full_name: 'Demo User',
            email: 'demo@cppdeallab.com',
            role: 'admin',
            avatar_url: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          setUser(demoUser);
          setUserProfile(demoProfile);
          console.log('🚀 DEMO MODE: Auto-logged in demo user');
        }
      } catch (error) {
        if (isMounted) {
          setAuthError("Failed to initialize authentication");
          if (import.meta.env?.DEV) {
            console.log("Auth initialization error:", error);
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = authService?.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;

      setAuthError(null);

      if (event === "SIGNED_IN" && session?.user) {
        setUser(session?.user);

        // Fetch user profile for signed in user
        authService?.getUserProfile(session?.user?.id)?.then((profileResult) => {
          if (profileResult?.success && isMounted) {
            setUserProfile(profileResult?.data);
          } else if (isMounted) {
            setAuthError(profileResult?.error || "Failed to load user profile");
          }
        });
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setUserProfile(null);
      } else if (event === "TOKEN_REFRESHED" && session?.user) {
        setUser(session?.user);
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe?.();
    };
  }, []);

  // Sign in function
  const signIn = useCallback(async (email, password) => {
    try {
      if (import.meta.env?.DEV) {
      console.log('🔐 AuthContext signIn called with:', { email });
    }
      setAuthError(null);
      const result = await authService?.signIn(email, password);
              if (import.meta.env?.DEV) {
          console.log('🔐 AuthService result:', result);
        }

      if (!result?.success) {
        console.error('❌ Sign in failed:', result?.error);
        setAuthError(result?.error || "Login failed");
        return { success: false, error: result?.error };
      }

              if (import.meta.env?.DEV) {
          console.log('✅ Sign in successful:', result?.data);
        }
      return { success: true, data: result?.data };
    } catch (error) {
      const errorMsg = "Something went wrong during login. Please try again.";
      setAuthError(errorMsg);
      console.error("❌ Sign in error:", error);
      return { success: false, error: errorMsg };
    }
  }, []);

  // Sign up function
  const signUp = useCallback(async (email, password, userData = {}) => {
    try {
      setAuthError(null);
      const result = await authService?.signUp(email, password, userData);

      if (!result?.success) {
        setAuthError(result?.error || "Signup failed");
        return { success: false, error: result?.error };
      }

      return { success: true, data: result?.data };
    } catch (error) {
      const errorMsg = "Something went wrong during signup. Please try again.";
      setAuthError(errorMsg);
      console.log("Sign up error:", error);
      return { success: false, error: errorMsg };
    }
  }, []);

  // Sign out function
  const signOut = useCallback(async () => {
    try {
      setAuthError(null);
      const result = await authService?.signOut();

      if (!result?.success) {
        setAuthError(result?.error || "Logout failed");
        return { success: false, error: result?.error };
      }

      return { success: true };
    } catch (error) {
      const errorMsg = "Something went wrong during logout. Please try again.";
      setAuthError(errorMsg);
      console.log("Sign out error:", error);
      return { success: false, error: errorMsg };
    }
  }, []);

  // Update profile function
  const updateProfile = useCallback(async (updates) => {
    try {
      setAuthError(null);

      if (!user?.id) {
        const errorMsg = "User not authenticated";
        setAuthError(errorMsg);
        return { success: false, error: errorMsg };
      }

      const result = await authService?.updateUserProfile(user?.id, updates);

      if (!result?.success) {
        setAuthError(result?.error || "Profile update failed");
        return { success: false, error: result?.error };
      }

      setUserProfile(result?.data);
      return { success: true, data: result?.data };
    } catch (error) {
      const errorMsg =
        "Something went wrong updating profile. Please try again.";
      setAuthError(errorMsg);
      console.log("Update profile error:", error);
      return { success: false, error: errorMsg };
    }
  }, []);

  // Reset password function
  const resetPassword = useCallback(async (email) => {
    try {
      setAuthError(null);
      const result = await authService?.resetPassword(email);

      if (!result?.success) {
        setAuthError(result?.error || "Password reset failed");
        return { success: false, error: result?.error };
      }

      return { success: true };
    } catch (error) {
      const errorMsg =
        "Something went wrong sending reset email. Please try again.";
      setAuthError(errorMsg);
      console.log("Reset password error:", error);
      return { success: false, error: errorMsg };
    }
  }, []);

  const clearError = useCallback(() => setAuthError(null), []);

  const value = useMemo(() => ({
    user,
    userProfile,
    loading,
    authError,
    signIn,
    signUp,
    signOut,
    updateProfile,
    resetPassword,
    clearError,
  }), [user, userProfile, loading, authError, signIn, signUp, signOut, updateProfile, resetPassword, clearError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;