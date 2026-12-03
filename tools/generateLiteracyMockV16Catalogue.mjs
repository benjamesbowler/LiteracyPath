import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { literacyMockCatalogueDelta } from './literacyMockCatalogueDelta.mjs';

export const V16_CATALOGUE_MIGRATION = '20261203090100_literacy_mock_catalogue_v16.sql';
const root = new URL('../', import.meta.url);
export const literacyMockV16CatalogueSql = () => literacyMockCatalogueDelta(15, 16);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = new URL(`supabase/migrations/${V16_CATALOGUE_MIGRATION}`, root);
  const sql = await literacyMockV16CatalogueSql();
  if (process.argv.includes('--check')) assert.equal(fs.readFileSync(path, 'utf8'), sql);
  else fs.writeFileSync(path, sql);
  console.log(`${V16_CATALOGUE_MIGRATION}: ${Buffer.byteLength(sql)} bytes; local publication only.`);
}
