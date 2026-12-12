import { supabase } from "../supabase/client";

export const lovable = {
  auth: {
    signInWithOAuth: async (
      provider: "google" | "lovable",
      options?: { redirect_uri?: string }
    ): Promise<{ error?: Error | null; redirected?: boolean }> => {
      if (provider === "lovable") {
        return { error: new Error("Use Google or Email sign-in instead.") };
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: options?.redirect_uri || window.location.origin,
        },
      });
      if (error) return { error };
      return { redirected: true };
    },
  },
};
