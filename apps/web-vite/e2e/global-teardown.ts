import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvLocal(): Record<string, string> {
  const envPath = path.resolve(__dirname, "../../../.env.local");
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, "utf-8");
  const env: Record<string, string> = {};
  const lines = content.split("\n");
  let currentKey = "";
  let currentValue = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith("#")) {
      if (currentKey) {
        env[currentKey] = currentValue.trim();
        currentKey = "";
        currentValue = "";
      }
      continue;
    }
    if (!line.match(/^\s/) && line.includes("=")) {
      if (currentKey) {
        env[currentKey] = currentValue.trim();
      }
      const eq = line.indexOf("=");
      currentKey = line.slice(0, eq).trim();
      currentValue = line.slice(eq + 1).trim();
      if (
        (currentValue.startsWith('"') && currentValue.endsWith('"')) ||
        (currentValue.startsWith("'") && currentValue.endsWith("'"))
      ) {
        currentValue = currentValue.slice(1, -1);
      }
    } else if (currentKey) {
      currentValue += line;
    }
  }
  if (currentKey) {
    env[currentKey] = currentValue.trim();
  }
  return env;
}

export default async function globalTeardown() {
  const statePath = path.resolve(__dirname, "../test-results/.e2e-state.json");
  if (!fs.existsSync(statePath)) {
    console.log("[e2e:teardown] No state file found — nothing to clean up.");
    return;
  }

  const state = JSON.parse(fs.readFileSync(statePath, "utf-8"));
  const userId = state?.userId;
  if (!userId) {
    console.log("[e2e:teardown] No userId in state file.");
    return;
  }

  // Skip cleanup if the user was pre-existing (not created by global-setup).
  // This avoids deleting users that can't be recreated (broken auth trigger).
  if (state.cleanup === false) {
    console.log("[e2e:teardown] Cleanup disabled for pre-existing user:", userId);
    fs.unlinkSync(statePath);
    return;
  }

  const env = loadEnvLocal();
  const supabaseUrl = env.VITE_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.warn("[e2e:teardown] Missing Supabase credentials. Skipping cleanup.");
    return;
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    // Delete profile first (FK constraint if any)
    const { error: profileErr } = await adminClient.from("profiles").delete().eq("id", userId);
    if (profileErr) {
      console.warn("[e2e:teardown] Profile delete warning:", profileErr.message);
    }

    // Delete auth user
    const { error: userErr } = await adminClient.auth.admin.deleteUser(userId);
    if (userErr) {
      console.warn("[e2e:teardown] User delete warning:", userErr.message);
    } else {
      console.log("[e2e:teardown] Cleaned up test user:", userId);
    }

    fs.unlinkSync(statePath);
  } catch (err) {
    console.error("[e2e:teardown] Cleanup error:", err);
  }
}
