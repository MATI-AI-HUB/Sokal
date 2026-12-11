import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const coreMigration = readFileSync(resolve(process.cwd(), "drizzle/migrations/0000_dsai_private_workdesk.sql"), "utf8");
const profileMigration = readFileSync(resolve(process.cwd(), "drizzle/migrations/0003_protect_profile_identity_mapping.sql"), "utf8");

describe("Cloud access boundaries", () => {
  it("keeps application roles readable by the owner but not writable from the browser", () => {
    expect(coreMigration).toContain("GRANT SELECT ON public.user_roles TO authenticated;");
    expect(coreMigration).toMatch(/FOR SELECT TO authenticated USING \(\(select auth\.uid\(\)\) = user_id\)/);
    expect(coreMigration).not.toMatch(/GRANT\s+(?:ALL|INSERT|UPDATE|DELETE)[^;]*public\.user_roles\s+TO\s+authenticated/i);
  });

  it("scopes saved workspaces and their messages to the signed-in owner", () => {
    expect(coreMigration).toContain("FOR SELECT TO authenticated USING ((select auth.uid()) = owner_id);");
    expect(coreMigration).toContain("w.owner_id = (select auth.uid())");
  });

  it("keeps the original account mapping server-controlled", () => {
    expect(profileMigration).toContain("REVOKE UPDATE ON TABLE public.profiles FROM authenticated;");
    expect(profileMigration).toContain("GRANT UPDATE (display_name, updated_at) ON TABLE public.profiles TO authenticated;");
  });
});
