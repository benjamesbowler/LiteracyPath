import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LITERACY_MOCK_PACE } from '../src/policy/literacyMockPacedRouting.js';
import { LITERACY_MOCK_V11_PRINT_LETTER_LIMIT, LITERACY_MOCK_V14_AREA_BUDGETS } from '../src/policy/literacyMockProgressionV11.js';
import { V16_SCHEMA_MIGRATION } from './generateLiteracyMockV16Schema.mjs';

export const V17_SCHEMA_MIGRATION = '20261212090000_literacy_mock_area_paced_v17.sql';
const migrations = new URL('../supabase/migrations/', import.meta.url);
const read = name => fs.readFileSync(new URL(name, migrations), 'utf8');
const { unitsPerAnchor, typicalStep, maxStep, maxShownJump, maxAnchor } = LITERACY_MOCK_PACE;

const pacedRouting = `
create function public.lp_mock_area_paced_next_band(p_rows jsonb,p_domain text,p_upcoming jsonb,p_projection_only boolean default false) returns integer
language plpgsql immutable set search_path='' as $$
declare
 v_steps jsonb:=public.lp_mock_reviewed_anchors(p_domain);
 v_row jsonb; v_item jsonb; v_anchor integer; v_previous integer; v_target integer;
 v_streak jsonb:='{}'; v_area text; v_local jsonb; v_low integer:=0; v_high integer:=8;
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
  v_area:=v_item->>'domainId';
  v_streak:=v_streak||jsonb_build_object(v_area,jsonb_build_object(
    'anchor',v_anchor,'direction',v_direction,'confirmed',(v_streak#>>array[v_area,'direction'])::integer=v_direction));
  v_expected:=(v_target-v_anchor*${unitsPerAnchor})/${unitsPerAnchor};
  v_change:=least(${maxStep},greatest(1,${typicalStep}-v_direction*v_expected));
  v_target:=greatest(0,least(${maxAnchor * unitsPerAnchor},v_target+v_direction*v_change));
 end loop;
 if v_target is null then return 1; end if;
 for v_area in select value from jsonb_array_elements_text(p_upcoming) with ordinality plan(value,pos)
   where pos=1 or value is distinct from (p_upcoming->>(pos::integer-2)) order by pos desc loop
  v_local:=v_streak->v_area;
  select min(s::integer),max(s::integer) into v_low,v_high from jsonb_array_elements_text(public.lp_mock_reviewed_anchors(v_area)) a(s)
    where s::integer between v_low-2 and v_high+2;
  if (v_local->>'confirmed')::boolean then
   if (v_local->>'direction')::integer<0 then
    v_high:=least(v_high,(v_local->>'anchor')::integer);
    v_low:=least(v_low,v_high);
   else
    v_low:=least(v_high,greatest(v_low,(v_local->>'anchor')::integer));
   end if;
  end if;
 end loop;
 select i-1 into v_band from jsonb_array_elements_text(v_steps) with ordinality a(s,i)
 where p_projection_only or abs(s::integer-v_previous)<=${maxShownJump}
 order by greatest(0,v_low-s::integer,s::integer-v_high),abs(s::integer*${unitsPerAnchor}-v_target),abs(s::integer-v_previous),i limit 1;
 return v_band;
end; $$;
revoke all on function public.lp_mock_area_paced_next_band(jsonb,text,jsonb,boolean) from public,anon,authenticated;

create function public.lp_mock_boundary_state_v17(p_rows jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare
 v_states jsonb:=public.lp_mock_boundary_state_v14(p_rows);
 v_print jsonb:=v_states->'print'; v_reason text:=v_print->>'stopReason'; v_band integer;
begin
 if jsonb_array_length(v_print->'lowerLetterTargets')>=${LITERACY_MOCK_V11_PRINT_LETTER_LIMIT}
   and (v_reason is null or v_reason='letter_limit') then
  v_band:=public.lp_mock_area_paced_next_band(p_rows,'print','["print"]',true);
  v_reason:=case when v_band<=1 then 'letter_limit' when (v_print->>'answered')::integer>=${LITERACY_MOCK_V14_AREA_BUDGETS.print} then 'budget_limit' end;
  v_states:=jsonb_set(v_states,'{print}',v_print||jsonb_build_object('nextBand',v_band,'stopReason',v_reason,'complete',v_reason is not null));
 end if;
 return v_states;
end; $$;
revoke all on function public.lp_mock_boundary_state_v17(jsonb) from public,anon,authenticated;`;

export function literacyMockV17SchemaSql() {
  const v16 = read(V16_SCHEMA_MIGRATION);
  const extend = sql => sql.replaceAll("'literacy-mock-v16')", "'literacy-mock-v16','literacy-mock-v17')");
  const sql = [extend(v16.slice(v16.indexOf('alter table'), v16.indexOf('create function'))).trim(), pacedRouting.trim()];
  const rpcBlocks = v16.split("notify pgrst")[0].split(/(?=^create or replace function public\.)/m).slice(1);
  for (const old of rpcBlocks) {
    let block = extend(old);
    if (/^create or replace function public\.teacher_(?:literacy_mock_v16_available|prepare_literacy_mock_session_v16)\(/.test(old)) {
      block = old.replaceAll('v16', 'v17');
    } else if (old.startsWith('create or replace function public.lp_mock_boundary_state_for_version(')) {
      block = block.replace("case when p_version='literacy-mock-v16'", "case when p_version='literacy-mock-v17' then public.lp_mock_boundary_state_v17(p_rows) when p_version='literacy-mock-v16'");
    } else if (old.startsWith('create or replace function public.lp_mock_boundary_plan_error_v9(')) {
      block = block.replace("case when v_version='literacy-mock-v16'",
        "case when v_version='literacy-mock-v17' then public.lp_mock_area_paced_next_band(v_rows,v_domain,(select jsonb_agg(area order by pos) from jsonb_array_elements_text(v_schedule) with ordinality future(area,pos) where pos>p_answered)) when v_version='literacy-mock-v16'");
    } else if (old.startsWith('create or replace function public.student_record_literacy_mock_event(')) {
      block = block.replace("case when v_mock->>'content_version'='literacy-mock-v16'",
        "case when v_mock->>'content_version'='literacy-mock-v17' then public.lp_mock_area_paced_next_band(v_rows,v_item->>'domainId',(select jsonb_agg(area order by pos) from jsonb_array_elements_text(public.lp_mock_session_boundary_schedule(p_session_id,v_rows,v_states,v_mock->>'content_version')) with ordinality future(area,pos) where pos>jsonb_array_length(v_rows))) when v_mock->>'content_version'='literacy-mock-v16'");
    }
    if (block !== old) sql.push(block.trim());
  }
  return '-- Generated by tools/generateLiteracyMockV17Schema.mjs. Preserve earlier published sittings.\nbegin;\n\n'
    + sql.join('\n\n') + "\n\nnotify pgrst,'reload schema';\ncommit;\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sql = literacyMockV17SchemaSql();
  if (process.argv.includes('--check')) assert.equal(read(V17_SCHEMA_MIGRATION), sql);
  else fs.writeFileSync(new URL(V17_SCHEMA_MIGRATION, migrations), sql);
}
