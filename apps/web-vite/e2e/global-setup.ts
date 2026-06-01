import { createClient, SupabaseClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "mohsin@khanect.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";
const TEST_TENANT_ID = process.env.E2E_TEST_TENANT_ID ?? "11111111-1111-1111-1111-111111111111";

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
      // Flush any pending key-value pair
      if (currentKey) {
        env[currentKey] = currentValue.trim();
        currentKey = "";
        currentValue = "";
      }
      continue;
    }

    // If line starts with a key (no leading whitespace), flush previous
    if (!line.match(/^\s/) && line.includes("=")) {
      if (currentKey) {
        env[currentKey] = currentValue.trim();
      }
      const eq = line.indexOf("=");
      currentKey = line.slice(0, eq).trim();
      currentValue = line.slice(eq + 1).trim();
      // Remove surrounding quotes
      if (
        (currentValue.startsWith('"') && currentValue.endsWith('"')) ||
        (currentValue.startsWith("'") && currentValue.endsWith("'"))
      ) {
        currentValue = currentValue.slice(1, -1);
      }
    } else if (currentKey) {
      // Continuation of previous value (e.g. multi-line JWT)
      currentValue += line;
    }
  }
  if (currentKey) {
    env[currentKey] = currentValue.trim();
  }
  return env;
}

async function ensureTestUser(
  adminClient: SupabaseClient,
  anonClient: SupabaseClient,
): Promise<string> {
  // 1. Check if user already exists by trying to sign in
  const { data: signInData } = await anonClient.auth.signInWithPassword({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });

  if (signInData?.user) {
    console.log("[e2e:setup] Test user already exists:", signInData.user.id);
    return signInData.user.id;
  }

  // 2. Find existing user by email (handles case where password changed)
  const { data: listData } = await adminClient.auth.admin.listUsers({ perPage: 100 });
  const existing = listData?.users?.find((u) => u.email === TEST_EMAIL);

  if (existing) {
    console.log("[e2e:setup] Found existing user, resetting password:", existing.id);
    const { error: updateErr } = await adminClient.auth.admin.updateUserById(existing.id, {
      password: TEST_PASSWORD,
      email_confirm: true,
    });
    if (updateErr) {
      console.warn(`[e2e:setup] Failed to update password: ${updateErr.message}`);
      return "";
    }
    console.log("[e2e:setup] Password reset for user:", existing.id);
    return existing.id;
  }

  // 3. Create user via admin API (may fail if auth.users trigger is broken)
  console.log("[e2e:setup] Creating test user...");
  const { data: createData, error: createError } = await adminClient.auth.admin.createUser({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: {
      role: "admin",
      tenant_id: TEST_TENANT_ID,
      full_name: "E2E Test Admin",
    },
  });

  if (createError) {
    console.warn(
      `[e2e:setup] Failed to create test user: ${createError.message}. Authenticated E2E tests will be skipped.`,
    );
    return "";
  }

  const userId = createData.user!.id;
  console.log("[e2e:setup] Created test user:", userId);
  return userId;
}

async function ensureProfile(adminClient: SupabaseClient, userId: string): Promise<void> {
  // Upsert profiles row
  const { error } = await adminClient.from("profiles").upsert(
    {
      id: userId,
      role: "admin",
      tenant_id: TEST_TENANT_ID,
      full_name: "E2E Test Admin",
    },
    { onConflict: "id" },
  );

  if (error) {
    console.warn("[e2e:setup] Profile upsert warning:", error.message);
  } else {
    console.log("[e2e:setup] Profile upserted for user:", userId);
  }
}

export default async function globalSetup() {
  const env = loadEnvLocal();
  const supabaseUrl = env.VITE_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const anonKey = env.VITE_SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !anonKey || !serviceKey) {
    console.warn(
      "[e2e:setup] Missing Supabase credentials in .env.local. Skipping test user seeding.",
    );
    return;
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const anonClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const userId = await ensureTestUser(adminClient, anonClient);
    if (!userId) {
      console.log("[e2e:setup] No test user available — authenticated tests will skip.");
      return;
    }
    await ensureProfile(adminClient, userId);

    // Store user ID for teardown — only if we created the user (not pre-existing)
    // so teardown doesn't delete a user that can't be recreated (broken auth trigger).
    const statePath = path.resolve(__dirname, "../test-results/.e2e-state.json");
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(statePath, JSON.stringify({ userId, createdAt: Date.now(), cleanup: false }));
    console.log("[e2e:setup] Global setup complete.");
  } catch (err) {
    console.error("[e2e:setup] Setup failed:", err);
    // Don't throw — let tests run and fail naturally if auth is needed
  }
}
