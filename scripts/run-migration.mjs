// Executes SQL migration against Supabase using the pg-meta REST endpoint
import { readFileSync } from "fs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const sql = readFileSync("supabase/migrations/001_initial_schema.sql", "utf8");

// Split SQL into logical blocks: each table + RLS + policy, then indexes, then functions
function splitIntoBlocks(sql) {
  const lines = sql.split("\n");
  const blocks = [];
  let current = [];
  let currentLabel = "";
  let inFunction = false;

  for (const line of lines) {
    // Detect section headers
    if (line.match(/^-- \d+\.\s+\w+/)) {
      if (current.length > 0 && current.some((l) => l.trim())) {
        blocks.push({ label: currentLabel, sql: current.join("\n").trim() });
      }
      currentLabel = line.replace(/^-- \d+\.\s+/, "").trim();
      current = [];
      continue;
    }
    if (line.match(/^-- =+$/)) {
      if (current.length > 0 && current.some((l) => l.trim())) {
        blocks.push({ label: currentLabel, sql: current.join("\n").trim() });
      }
      current = [];
      continue;
    }
    if (line.match(/^-- (INDEXES|HELPER FUNCTIONS)/)) {
      if (current.length > 0 && current.some((l) => l.trim())) {
        blocks.push({ label: currentLabel, sql: current.join("\n").trim() });
      }
      currentLabel = line.replace(/^-- /, "").trim();
      current = [];
      continue;
    }

    current.push(line);
  }
  if (current.length > 0 && current.some((l) => l.trim())) {
    blocks.push({ label: currentLabel, sql: current.join("\n").trim() });
  }

  return blocks.filter((b) => b.sql.length > 0);
}

async function runSQL(query) {
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

// Use the Supabase query endpoint (pg-meta) instead
async function runSQLDirect(query) {
  // Try the pg-meta query endpoint
  const res = await fetch(`${supabaseUrl}/pg/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

const blocks = splitIntoBlocks(sql);

console.log(`Found ${blocks.length} migration blocks to execute.\n`);

for (const block of blocks) {
  const label = block.label || "SQL block";
  process.stdout.write(`Executing: ${label}... `);

  try {
    await runSQLDirect(block.sql);
    console.log("OK");
  } catch (err) {
    console.log(`FAILED: ${err.message}`);
  }
}

// Verify tables
console.log("\nVerifying tables...");
try {
  const result = await runSQLDirect(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;"
  );
  console.log("Tables in public schema:", JSON.stringify(result, null, 2));
} catch (err) {
  console.log("Verification query failed:", err.message);
}
