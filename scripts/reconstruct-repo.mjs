/**
 * scripts/reconstruct-repo.mjs
 *
 * Non-destructive reconstruction utility for Sokal-main.zip.
 * - Leaves the original ZIP untouched.
 * - Parses ZIP central directory directly in memory (Store=0, Deflate=8) to avoid
 *   OS unzip crashes on illegal filename characters (quotes, semicolons, MAX_PATH).
 * - Maps flattened files to canonical Lovable + TanStack Start paths.
 * - Quarantines duplicate, drifted, suffixed, and truncated artifacts with SHA-256 audit metadata.
 */

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { inflateRawSync } from 'node:zlib';

const CANONICAL_ROOT_MAP = new Map([
  // .lovable metadata
  ['ledger.json', '.lovable/migrate-external-project/ledger.json'],
  ['plan.md', '.lovable/plan.md'],
  ['project.json', '.lovable/project.json'],

  // Drizzle ORM & migrations
  ['schema.ts', 'drizzle/schema.ts'],
  ['0000_dsai_private_workdesk.sql', 'drizzle/migrations/0000_dsai_private_workdesk.sql'],
  ['0001_dsai_workdesk_daily_quota.sql', 'drizzle/migrations/0001_dsai_workdesk_daily_quota.sql'],
  ['0002_secure_workdesk_quota_release.sql', 'drizzle/migrations/0002_secure_workdesk_quota_release.sql'],
  ['0000_snapshot.json', 'drizzle/migrations/meta/0000_snapshot.json'],
  ['0001_snapshot.json', 'drizzle/migrations/meta/0001_snapshot.json'],
  ['0002_snapshot.json', 'drizzle/migrations/meta/0002_snapshot.json'],
  ['0003_snapshot.json', 'drizzle/migrations/meta/0003_snapshot.json'],
  ['_journal.json', 'drizzle/migrations/meta/_journal.json'],

  // Public static & Supabase config
  ['robots.txt', 'public/robots.txt'],
  ['config.toml', 'supabase/config.toml'],

  // Root configs & dotfiles
  ['.env', '.env'],
  ['.gitignore', '.gitignore'],
  ['.prettierignore', '.prettierignore'],
  ['.prettierrc', '.prettierrc'],
  ['AGENTS.md', 'AGENTS.md'],
  ['bun.lock', 'bun.lock'],
  ['bunfig.toml', 'bunfig.toml'],
  ['components.json', 'components.json'],
  ['drizzle.config.ts', 'drizzle.config.ts'],
  ['eslint.config.js', 'eslint.config.js'],
  ['package.json', 'package.json'],

  // src root
  ['router.tsx', 'src/router.tsx'],
  ['routeTree.gen.ts', 'src/routeTree.gen.ts'],
  ['server.ts', 'src/server.ts'],
  ['start.ts', 'src/start.ts'],
  ['styles.css', 'src/styles.css'],

  // src/components/dsai
  ['AuthPage.tsx', 'src/components/dsai/AuthPage.tsx'],
  ['AuthProvider.tsx', 'src/components/dsai/AuthProvider.tsx'],
  ['ContentPage.tsx', 'src/components/dsai/ContentPage.tsx'],
  ['LanguageProvider.tsx', 'src/components/dsai/LanguageProvider.tsx'],
  ['SiteShell.tsx', 'src/components/dsai/SiteShell.tsx'],
  ['WorkdeskPage.tsx', 'src/components/dsai/WorkdeskPage.tsx'],

  // src/generated/ai-gateway & hooks
  ['models.d.cts', 'src/generated/ai-gateway/models.d.cts'],
  ['models.d.ts', 'src/generated/ai-gateway/models.d.ts'],
  ['use-mobile.tsx', 'src/hooks/use-mobile.tsx'],

  // src/integrations
  ['index.ts', 'src/integrations/lovable/index.ts'],
  ['auth-attacher.ts', 'src/integrations/supabase/auth-attacher.ts'],
  ['auth-middleware.ts', 'src/integrations/supabase/auth-middleware.ts'],
  ['client.server.ts', 'src/integrations/supabase/client.server.ts'],
  ['client.ts', 'src/integrations/supabase/client.ts'],
  ['cron-auth.ts', 'src/integrations/supabase/cron-auth.ts'],
  ['previewAuthStorage.ts', 'src/integrations/supabase/previewAuthStorage.ts'],
  ['types.ts', 'src/integrations/supabase/types.ts'],

  // src/lib
  ['dsai-content.ts', 'src/lib/dsai-content.ts'],
  ['error-capture.ts', 'src/lib/error-capture.ts'],
  ['error-page.ts', 'src/lib/error-page.ts'],
  ['lovable-error-reporting.ts', 'src/lib/lovable-error-reporting.ts'],
  ['utils.ts', 'src/lib/utils.ts'],
  ['workdesk-policy.ts', 'src/lib/workdesk-policy.ts'],
  ['workdesk.functions.ts', 'src/lib/workdesk.functions.ts'],

  // src/routes
  ['__root.tsx', 'src/routes/__root.tsx'],
  ['about.tsx', 'src/routes/about.tsx'],
  ['ai-hub.tsx', 'src/routes/ai-hub.tsx'],
  ['auth.login.tsx', 'src/routes/auth.login.tsx'],
  ['auth.signup.tsx', 'src/routes/auth.signup.tsx'],
  ['contact.tsx', 'src/routes/contact.tsx'],
  ['documents.tsx', 'src/routes/documents.tsx'],
  ['index.tsx', 'src/routes/index.tsx'],
  ['learn.tsx', 'src/routes/learn.tsx'],
  ['plans.tsx', 'src/routes/plans.tsx'],
  ['privacy.tsx', 'src/routes/privacy.tsx'],
  ['README.md', 'src/routes/README.md'],
  ['terms.tsx', 'src/routes/terms.tsx'],
  ['workspace.tsx', 'src/routes/workspace.tsx'],

  // src/test
  ['app-routing.test.tsx', 'src/test/app-routing.test.tsx'],
  ['cloud-access.test.ts', 'src/test/cloud-access.test.ts'],
  ['setup.ts', 'src/test/setup.ts'],
  ['workdesk-policy.test.ts', 'src/test/workdesk-policy.test.ts'],
]);

const UI_COMPONENTS = new Set([
  'accordion.tsx', 'alert-dialog.tsx', 'alert.tsx', 'aspect-ratio.tsx', 'avatar.tsx',
  'badge.tsx', 'breadcrumb.tsx', 'button.tsx', 'calendar.tsx', 'card.tsx',
  'carousel.tsx', 'chart.tsx', 'checkbox.tsx', 'collapsible.tsx', 'command.tsx',
  'context-menu.tsx', 'dialog.tsx', 'drawer.tsx', 'dropdown-menu.tsx', 'form.tsx',
  'hover-card.tsx', 'input-otp.tsx', 'input.tsx', 'label.tsx', 'menubar.tsx',
  'navigation-menu.tsx', 'pagination.tsx', 'popover.tsx', 'progress.tsx',
  'radio-group.tsx', 'resizable.tsx', 'scroll-area.tsx', 'select.tsx',
  'separator.tsx', 'sheet.tsx', 'sidebar.tsx', 'skeleton.tsx', 'slider.tsx',
  'sonner.tsx', 'switch.tsx', 'table.tsx', 'tabs.tsx', 'textarea.tsx',
  'toggle-group.tsx', 'toggle.tsx', 'tooltip.tsx',
]);

function readZipEntries(buffer) {
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error('Invalid ZIP: End of Central Directory not found.');

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const entries = [];
  let cursor = cdOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error(`Invalid central directory header at offset ${cursor}`);
    }
    const method = buffer.readUInt16LE(cursor + 10);
    const compSize = buffer.readUInt32LE(cursor + 20);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const name = buffer.toString('utf8', cursor + 46, cursor + 46 + nameLen);

    cursor += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith('/')) continue;

    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error(`Invalid local file header for ${name}`);
    }
    const lNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const lExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
    const compressed = buffer.subarray(dataStart, dataStart + compSize);

    const content =
      method === 0
        ? Buffer.from(compressed)
        : method === 8
          ? inflateRawSync(compressed)
          : (() => {
              throw new Error(`Unsupported compression method ${method} for ${name}`);
            })();

    entries.push({ zipPath: name, content });
  }
  return entries;
}

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

async function safeWrite(targetRoot, relPath, content) {
  const resolvedRoot = resolve(targetRoot);
  const fullPath = resolve(resolvedRoot, relPath);
  const relCheck = relative(resolvedRoot, fullPath);
  if (relCheck.startsWith('..') || isAbsolute(relCheck)) {
    throw new Error(`Blocked path traversal attempt: ${relPath}`);
  }
  await mkdir(dirname(fullPath), { recursive: true });
  await writeFile(fullPath, content);
}

async function main() {
  const [, , zipArg = './Sokal-main.zip', outArg = './Sokal-reconstructed'] = process.argv;
  const zipPath = resolve(zipArg);
  const outRoot = resolve(outArg);

  if (!existsSync(zipPath)) {
    console.error(`Archive not found: ${zipPath}`);
    process.exit(1);
  }

  const rawBuf = await readFile(zipPath);
  const entries = readZipEntries(rawBuf);
  const report = { restored: [], quarantined: [], drifted: [] };
  const writtenChecksums = new Map();

  for (const { zipPath: rawName, content } of entries) {
    const stripped = rawName.replace(/^Sokal-main\//, '');
    const base = basename(stripped);

    // 1. Rescue SQL-named 0003 migration
    if (stripped.startsWith('REVOKE UPDATE ON TABLE public.profiles')) {
      const target = 'drizzle/migrations/0003_protect_profile_identity_mapping.sql';
      await safeWrite(outRoot, target, content);
      report.restored.push({ from: rawName, to: target, bytes: content.length });
      continue;
    }

    // 2. Rescue root configs trapped inside ...see src/lib/src/lib/
    if (
      stripped.includes('see src/lib/src/lib/') &&
      (base === 'tsconfig.json' || base === 'vite.config.ts' || base === 'vitest.config.ts')
    ) {
      await safeWrite(outRoot, base, content);
      report.restored.push({ from: rawName, to: base, bytes: content.length });
      continue;
    }

    // 3. Quarantine nested, suffixed, code-path, or unmapped artifacts with collision-proof names
    const isTopLevelFlat = !stripped.includes('/');
    const isCorruptedOrNested =
      !isTopLevelFlat ||
      base.endsWith(' 1') ||
      base.endsWith('.ts1') ||
      stripped.startsWith('import ');

    if (isCorruptedOrNested) {
      const safeBase = base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64) || 'file';
      const pathHash = sha256(Buffer.from(stripped));
      const qTarget = join('_quarantine', `${pathHash}_${safeBase}`);
      await safeWrite(outRoot, qTarget, content);
      report.quarantined.push({
        from: rawName,
        to: qTarget,
        originalBase: base,
        bytes: content.length,
        hash: sha256(content),
      });
      continue;
    }

    // 4. Canonical placement for flat root files
    let canonical = CANONICAL_ROOT_MAP.get(base);
    if (!canonical && UI_COMPONENTS.has(base)) {
      canonical = `src/components/ui/${base}`;
    }

    if (!canonical) {
      const safeBase = base.replace(/[^a-zA-Z0-9._-]/g, '_');
      const qTarget = join('_quarantine', `unmapped_${sha256(Buffer.from(stripped))}_${safeBase}`);
      await safeWrite(outRoot, qTarget, content);
      report.quarantined.push({
        from: rawName,
        to: qTarget,
        originalBase: base,
        bytes: content.length,
        hash: sha256(content),
      });
      continue;
    }

    await safeWrite(outRoot, canonical, content);
    writtenChecksums.set(canonical, { bytes: content.length, hash: sha256(content) });
    report.restored.push({ from: rawName, to: canonical, bytes: content.length });
  }

  // Flag hash mismatches between restored canonical files and quarantined duplicates
  for (const q of report.quarantined) {
    for (const [canonPath, meta] of writtenChecksums.entries()) {
      if (basename(canonPath) === q.originalBase && meta.hash !== q.hash) {
        report.drifted.push({
          file: canonPath,
          canonicalBytes: meta.bytes,
          canonicalHash: meta.hash,
          quarantinedBytes: q.bytes,
          quarantinedHash: q.hash,
          quarantinedSource: q.from,
        });
      }
    }
  }

  await safeWrite(outRoot, '_quarantine/RECONSTRUCTION_REPORT.json', JSON.stringify(report, null, 2));
  console.log(`Restored: ${report.restored.length}, Quarantined: ${report.quarantined.length}, Drifted: ${report.drifted.length}`);
}

main().catch((err) => {
  console.error('Reconstruction failed:', err);
  process.exit(1);
});
