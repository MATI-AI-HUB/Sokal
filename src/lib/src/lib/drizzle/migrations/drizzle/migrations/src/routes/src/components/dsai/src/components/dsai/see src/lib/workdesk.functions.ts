import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const inputSchema = z.object({
  title: z.string().min(1),
  details: z.string().optional(),
});

export const myNewServerFunction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]) // ensures caller is logged in
  .inputValidator((input) => inputSchema.parse(input))
  .handler(async ({ data, context }) => {
    // context.userId contains the authenticated user ID
    // context.supabase has row-level security enabled for this user
    
    const { data: record, error } = await context.supabase
      .from("workspaces")
      .select("*")
      .eq("owner_id", context.userId);

    if (error) throw new Error(error.message);

    return { success: true, record };
  });
