import { readdirSync } from 'node:fs';
import { fixture, read } from './literacyMockDatabase.js';
import { createLiteracyMockManifest } from '../../tools/generateLiteracyMockManifest.mjs';
import { V15_SCHEMA_MIGRATION } from '../../tools/generateLiteracyMockV15Schema.mjs';

// V16 needs the exact V15 rows and every prior schema rule. Replaying the
// other recursive catalogue decoders in PGlite adds minutes without affecting
// this comparison. The V15 regression still verifies the older SQL deltas.
export async function fixtureV15ForForwardMigration() {
  const db = await fixture();
  try {
    await db.exec("alter table student_focus_sessions add constraint student_focus_sessions_expiry_check check(expires_at>started_at and expires_at<=started_at+interval '2 hours')");
    const schemaFiles = readdirSync(new URL('../../supabase/migrations/', import.meta.url)).filter(name =>
      /^\d{14}_literacy_mock_(?!(?:items|catalogue)_).+\.sql$/.test(name) && name.slice(0, 14) >= '20261010140000' && name < V15_SCHEMA_MIGRATION);
    for (const name of schemaFiles.sort()) await db.exec(read(name));
    await db.exec(read(V15_SCHEMA_MIGRATION));
    const { contentVersion, items, itemCount } = await createLiteracyMockManifest({ contentVersion: 'literacy-mock-v15' });
    await db.query("insert into literacy_mock_items(id,content_version,item) select item->>'id',$1,item from jsonb_array_elements($2) item", [contentVersion, JSON.stringify(items)]);
    await db.query('insert into literacy_mock_publications(content_version,item_count) values($1,$2)', [contentVersion, itemCount]);
    return db;
  } catch (error) {
    await db.close();
    throw error;
  }
}
