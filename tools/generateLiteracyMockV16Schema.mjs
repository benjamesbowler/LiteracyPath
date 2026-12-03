import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LITERACY_MOCK_PACE } from '../src/policy/literacyMockPacedRouting.js';
import { LITERACY_MOCK_V11_PRINT_LETTER_LIMIT, LITERACY_MOCK_V14_AREA_BUDGETS } from '../src/policy/literacyMockProgressionV11.js';
import { V15_SCHEMA_MIGRATION } from './generateLiteracyMockV15Schema.mjs';

export const V16_SCHEMA_MIGRATION = '20261203090000_literacy_mock_paced_v16.sql';
const migrations = new URL('../supabase/migrations/', import.meta.url);
const read = name => fs.readFileSync(new URL(name, migrations), 'utf8');
const { unitsPerAnchor, typicalStep, maxStep, maxShownJump, maxAnchor } = LITERACY_MOCK_PACE;

const pacedRouting = `
create function public.lp_mock_paced_next_band(p_rows jsonb,p_domain text) returns integer
language plpgsql immutable set search_path='' as $$
declare
 v_steps jsonb:=public.lp_mock_reviewed_anchors(p_domain);
 v_row jsonb; v_item jsonb; v_anchor integer; v_previous integer; v_target integer;
 v_direction integer; v_expected integer; v_change integer; v_band integer;
begin
 if v_steps is null then return null; end if;
 for v_row in select value from jsonb_array_elements(p_rows) with ordinality history(value,slot)
   where value->>'responseStatus' is distinct from 'media_failed' order by slot loop
  v_item:=coalesce(v_row->'itemSnapshot',v_row->'questionSnapshot',v_row);
  v_anchor:=(public.lp_mock_reviewed_anchors(v_item->>'domainId')->>public.lp_mock_area_band(jsonb_build_object('itemSnapshot',v_item)))::integer;
  if v_anchor is null then continue; end if;
  v_previous:=v_anchor;
  v_target:=coalesce(v_target,v_anchor*${unitsPerAnchor});
  if coalesce(nullif(v_row->>'classification',''),'independent')<>'independent'
    or not public.lp_literacy_response_eligible(v_row)
    or v_row->>'helpPending'='true' or v_row->>'supportResolutionPending'='true' then continue; end if;
  v_direction:=case when (v_row->>'isCorrect')::boolean then 1 else -1 end;
  v_expected:=(v_target-v_anchor*${unitsPerAnchor})/${unitsPerAnchor};
  v_change:=least(${maxStep},greatest(1,${typicalStep}-v_direction*v_expected));
  v_target:=greatest(0,least(${maxAnchor * unitsPerAnchor},v_target+v_direction*v_change));
 end loop;
 if v_target is null then return 1; end if;
 select i-1 into v_band from jsonb_array_elements_text(v_steps) with ordinality a(s,i)
 where abs(s::integer-v_previous)<=${maxShownJump}
 order by abs(s::integer*${unitsPerAnchor}-v_target),abs(s::integer-v_previous),i limit 1;
 return v_band;
end; $$;
revoke all on function public.lp_mock_paced_next_band(jsonb,text) from public,anon,authenticated;

create function public.lp_mock_boundary_state_v16(p_rows jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare
 v_states jsonb:=public.lp_mock_boundary_state_v14(p_rows);
 v_print jsonb:=v_states->'print'; v_reason text:=v_print->>'stopReason'; v_band integer;
begin
 if jsonb_array_length(v_print->'lowerLetterTargets')>=${LITERACY_MOCK_V11_PRINT_LETTER_LIMIT}
   and (v_reason is null or v_reason='letter_limit') then
  v_band:=public.lp_mock_paced_next_band(p_rows,'print');
  v_reason:=case when v_band<=1 then 'letter_limit' when (v_print->>'answered')::integer>=${LITERACY_MOCK_V14_AREA_BUDGETS.print} then 'budget_limit' end;
  v_states:=jsonb_set(v_states,'{print}',v_print||jsonb_build_object('nextBand',v_band,'stopReason',v_reason,'complete',v_reason is not null));
 end if;
 return v_states;
end; $$;
revoke all on function public.lp_mock_boundary_state_v16(jsonb) from public,anon,authenticated;`;

export function literacyMockV16SchemaSql() {
  const v15 = read(V15_SCHEMA_MIGRATION);
  const extend = sql => sql.replaceAll("'literacy-mock-v15')", "'literacy-mock-v15','literacy-mock-v16')");
  const sql = [extend(v15.slice(v15.indexOf('alter table'), v15.indexOf('create function'))).trim(), pacedRouting.trim()];
  const rpcBlocks = v15.split("notify pgrst")[0].split(/(?=^create or replace function public\.)/m).slice(1);
  for (const old of rpcBlocks) {
    let block = extend(old);
    if (/^create or replace function public\.teacher_(?:literacy_mock_v15_available|prepare_literacy_mock_session_v15)\(/.test(old)) {
      block = old.replaceAll('v15', 'v16');
    } else if (old.startsWith('create or replace function public.lp_mock_boundary_state_for_version(')) {
      block = block.replace("case when p_version in ('literacy-mock-v14','literacy-mock-v15','literacy-mock-v16') then public.lp_mock_boundary_state_v14(p_rows)",
        "case when p_version='literacy-mock-v16' then public.lp_mock_boundary_state_v16(p_rows) when p_version in ('literacy-mock-v14','literacy-mock-v15') then public.lp_mock_boundary_state_v14(p_rows)");
    } else if (old.startsWith('create or replace function public.lp_mock_session_boundary_schedule(')) {
      block = block.replace("when p_version='literacy-mock-v14' then", "when p_version in ('literacy-mock-v14','literacy-mock-v16') then");
    } else if (old.startsWith('create or replace function public.lp_mock_boundary_plan_error_v9(')) {
      block = block.replace("case when v_version='literacy-mock-v15' then public.lp_mock_reviewed_next_band",
        "case when v_version='literacy-mock-v16' then public.lp_mock_paced_next_band(v_rows,v_domain) when v_version='literacy-mock-v15' then public.lp_mock_reviewed_next_band");
    } else if (old.startsWith('create or replace function public.student_record_literacy_mock_event(')) {
      block = block.replace("case when v_mock->>'content_version'='literacy-mock-v15' then public.lp_mock_reviewed_next_band",
        "case when v_mock->>'content_version'='literacy-mock-v16' then public.lp_mock_paced_next_band(v_rows,v_item->>'domainId') when v_mock->>'content_version'='literacy-mock-v15' then public.lp_mock_reviewed_next_band");
    }
    if (block !== old) sql.push(block.trim());
  }
  return '-- Generated by tools/generateLiteracyMockV16Schema.mjs. Preserve earlier published sittings.\nbegin;\n\n'
    + sql.join('\n\n') + "\n\nnotify pgrst,'reload schema';\ncommit;\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sql = literacyMockV16SchemaSql();
  if (process.argv.includes('--check')) assert.equal(read(V16_SCHEMA_MIGRATION), sql);
  else fs.writeFileSync(new URL(V16_SCHEMA_MIGRATION, migrations), sql);
}
