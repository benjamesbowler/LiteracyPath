import assert from "node:assert/strict";
import test from "node:test";

import {
  BOUNDARY_RPCS,
  BOUNDARY_TABLES
} from "../../src/data/boundaries/client.js";
import {
  createValidatedSupabaseClient,
  FACADE_RPCS,
  FACADE_TABLES
} from "../../src/data/boundaries/facade.js";
import { DomainBoundaryError } from "../../src/data/boundaries/schema.js";

function queryBuilder(response) {
  const builder = {
    delete: () => builder,
    eq: () => builder,
    in: () => builder,
    insert: () => builder,
    is: () => builder,
    limit: () => builder,
    maybeSingle: () => builder,
    order: () => builder,
    range: () => builder,
    select: () => builder,
    single: () => builder,
    then: (resolve, reject) => Promise.resolve(response).then(resolve, reject),
    update: () => builder,
    upsert: () => builder
  };
  return builder;
}

function fakeRawClient({ authResponse, rpcResponses = {}, tableResponses = {} } = {}) {
  return {
    auth: {
      getSession: () => Promise.resolve(authResponse || {
        data: { session: null },
        error: null
      }),
      onAuthStateChange: callback => {
        callback("INITIAL_SESSION", null);
        return { data: { subscription: { unsubscribe() {} } } };
      }
    },
    from: table => queryBuilder(tableResponses[table] || { data: [], error: null }),
    rpc: name => queryBuilder(rpcResponses[name] || { data: null, error: null })
  };
}

test("all domain registries expose the complete reviewed backend surface", () => {
  assert.equal(BOUNDARY_TABLES.length, 25);
  assert.equal(BOUNDARY_RPCS.length, 128);
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v4'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v5'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v6'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v7'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v8'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v9'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v10'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v11'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_prepare_literacy_mock_session_v12'));
  for (const rpc of ['teacher_prepare_literacy_mock_session_v13','teacher_literacy_mock_v13_available','teacher_prepare_literacy_mock_session_v14','teacher_prepare_literacy_mock_continuous_session','teacher_literacy_mock_v14_available','teacher_prepare_literacy_mock_session_v15','teacher_literacy_mock_v15_available','teacher_prepare_literacy_mock_session_v16','teacher_prepare_literacy_mock_session_v17','teacher_literacy_mock_v16_available','teacher_literacy_mock_v17_available','teacher_prepare_literacy_mock_session_v18','teacher_literacy_mock_v18_available','teacher_get_literacy_mock_status']) {
    assert.ok(BOUNDARY_RPCS.includes(rpc));
    assert.ok(FACADE_RPCS.includes(rpc));
  }
  assert.ok(BOUNDARY_RPCS.includes('teacher_list_literacy_mock_history_page'));
  assert.ok(BOUNDARY_RPCS.includes('teacher_resume_reading_session'));
  assert.ok(BOUNDARY_RPCS.includes('student_sync_literacy_mock_batch'));
  for (const name of ["teacher_prepare_literacy_mock_session_v3", "student_record_literacy_mock_event", "teacher_resolve_literacy_mock_support", "teacher_prepare_literacy_mock_fresh_check", "teacher_prepare_literacy_mock_entry_check", "teacher_get_literacy_mock_fresh_capacity", "teacher_prepare_literacy_mock_session", "teacher_control_literacy_mock_session", "teacher_list_literacy_mock_sessions", "teacher_get_literacy_mock_report", "student_get_literacy_mock_run", "student_save_literacy_mock_run"]) assert.ok(BOUNDARY_RPCS.includes(name));
  for (const name of ["teacher_start_progress_check_session", "teacher_get_progress_run", "teacher_save_progress_run", "student_get_progress_run", "student_save_progress_run"]) assert.ok(BOUNDARY_RPCS.includes(name));
  assert.equal(BOUNDARY_RPCS.includes("get_game_leaderboard"), false);
  assert.ok(BOUNDARY_RPCS.includes("student_revoke_session"));
  assert.ok(BOUNDARY_TABLES.includes("classes"));
  assert.ok(BOUNDARY_TABLES.includes("reading_sessions"));
  assert.ok(BOUNDARY_TABLES.includes("assessment_attempts"));
  assert.ok(BOUNDARY_TABLES.includes("assessment_question_reports"));
  assert.ok(BOUNDARY_TABLES.includes("el_assessment_reports"));
  assert.ok(BOUNDARY_TABLES.includes("guided_reading_book_reviews"));
  assert.ok(BOUNDARY_TABLES.includes("guided_reading_quarantines"));
  assert.ok(BOUNDARY_TABLES.includes("teacher_instructional_groups"));
  assert.ok(BOUNDARY_TABLES.includes("teacher_instructional_group_reviews"));
  assert.ok(BOUNDARY_TABLES.includes("teacher_intervention_events"));
  assert.ok(BOUNDARY_TABLES.includes("teacher_account_decision_events"));
  assert.ok(!BOUNDARY_TABLES.includes("teacher_lesson_plans"));
  assert.ok(!BOUNDARY_TABLES.includes("teacher_lesson_plan_deliveries"));
  assert.ok(BOUNDARY_TABLES.includes("worksheet_bank"));
  assert.ok(BOUNDARY_TABLES.includes("entitlements"));
  assert.ok(BOUNDARY_RPCS.includes("student_login"));
  assert.ok(BOUNDARY_RPCS.includes("report_assessment_question"));
  assert.ok(BOUNDARY_RPCS.includes("admin_review_assessment_question_report"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_export_learner_data"));
  assert.ok(BOUNDARY_RPCS.includes("guardian_get_portal"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_release_family_report"));
  assert.ok(!BOUNDARY_RPCS.includes("teacher_create_lesson_plan"));
  assert.ok(!BOUNDARY_RPCS.includes("teacher_record_lesson_delivery"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_delete_learner_data_staged"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_complete_learner_deletion"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_reset_student_progress"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_set_student_archived"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_transfer_student"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_create_intervention_plan"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_update_planned_intervention"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_delete_planned_intervention"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_mark_intervention_delivered"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_record_intervention_outcome"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_review_intervention"));
  assert.ok(BOUNDARY_RPCS.includes("teacher_cancel_intervention"));
  for (const readingRpc of [
    "student_get_reading_session",
    "teacher_end_reading_session",
    "teacher_get_reading_session_presence",
    "teacher_save_reading_marks",
    "teacher_set_reading_session_page",
    "teacher_start_reading_session"
  ]) assert.ok(BOUNDARY_RPCS.includes(readingRpc));
  for (const focusRpc of [
    "student_complete_focus_assessment",
    "student_complete_focus_cycle_practice",
    "student_complete_focus_session",
    "student_get_focus_session",
    "student_save_focus_assessment_answer",
    "student_save_focus_item_mastery",
    "teacher_end_student_focus_session",
    "teacher_get_student_focus_session",
    "teacher_start_cycle_practice_session",
    "teacher_start_student_focus_session"
  ]) assert.ok(BOUNDARY_RPCS.includes(focusRpc));
  for (const retiredRpc of [
    "student_get_live_lesson",
    "student_list_press_projects",
    "teacher_create_press_project",
    "teacher_create_worksheet_instance"
  ]) assert.ok(!BOUNDARY_RPCS.includes(retiredRpc));
  assert.ok(!BOUNDARY_RPCS.includes("teacher_cancel_planned_intervention"));
  assert.deepEqual(FACADE_TABLES, BOUNDARY_TABLES);
  assert.deepEqual(FACADE_RPCS, BOUNDARY_RPCS);
});

test("a valid class response crosses the boundary unchanged", async () => {
  const client = createValidatedSupabaseClient(fakeRawClient({
    tableResponses: {
      classes: {
        data: [{
          id: "30000000-0000-4000-8000-000000000001",
          name: "Audit Class A",
          teacher_id: "20000000-0000-4000-8000-000000000001"
        }],
        error: null
      }
    }
  }));
  const result = await client.table("classes").select("*");
  assert.equal(result.data[0].name, "Audit Class A");
});

test("Guided Reading publication reviews cross the validated boundary", async () => {
  const client = createValidatedSupabaseClient(fakeRawClient({
    tableResponses: {
      guided_reading_book_reviews: {
        data: {
          book_id: "meadow-pals-b-01",
          status: "approved",
          review_note: "",
          reviewed_by: "20000000-0000-4000-8000-000000000001",
          reviewed_at: "2026-08-03T12:00:00.000Z"
        },
        error: null
      }
    }
  }));

  const result = await client
    .table("guided_reading_book_reviews")
    .upsert({ book_id: "meadow-pals-b-01", status: "approved" })
    .select("book_id,status,review_note,reviewed_by,reviewed_at")
    .single();

  assert.equal(result.data.book_id, "meadow-pals-b-01");
  assert.equal(result.data.status, "approved");
});

test("malformed seeded class and evidence payloads fail closed", async () => {
  const malformedClassClient = createValidatedSupabaseClient(fakeRawClient({
    tableResponses: {
      classes: { data: [{ id: 42, name: "Malformed" }], error: null }
    }
  }));
  await assert.rejects(
    async () => await malformedClassClient.table("classes").select("*"),
    DomainBoundaryError
  );

  const malformedEvidenceClient = createValidatedSupabaseClient(fakeRawClient({
    tableResponses: {
      assessment_attempts: {
        data: [{
          id: "attempt-1",
          schema_version: "one",
          payload: "not-json"
        }],
        error: null
      }
    }
  }));
  await assert.rejects(
    async () => await malformedEvidenceClient.table("assessment_attempts").select("*"),
    DomainBoundaryError
  );
});

test("versioned stored evidence accepts a positive schema version", async () => {
  const client = createValidatedSupabaseClient(fakeRawClient({
    tableResponses: {
      assessment_attempts: {
        data: [{
          id: "attempt-1",
          schema_version: 1,
          payload: { schemaVersion: 1, attemptId: "attempt-1" }
        }],
        error: null
      }
    }
  }));
  const result = await client.table("assessment_attempts").select("*");
  assert.equal(result.data[0].payload.schemaVersion, 1);
});

test("unknown tables and RPCs are rejected before reaching the raw client", () => {
  const client = createValidatedSupabaseClient(fakeRawClient());
  assert.throws(() => client.table("invented_children"), /Unregistered Supabase table/);
  assert.throws(() => client.call("invented_rpc"), /Unregistered Supabase RPC/);
  assert.throws(() => client.from("classes"), /Direct Supabase from access is private/);
  assert.throws(() => client.rpc("student_login"), /Direct Supabase rpc access is private/);
  for (const name of ["teacher_create_lesson_plan", "teacher_read_lesson_plan", "teacher_record_lesson_delivery", "teacher_update_draft_lesson_plan"]) {
    assert.throws(() => client.call(name), /Unregistered Supabase RPC/);
  }
});

test("known RPC payload fields and auth identities are runtime validated", async () => {
  const rpcClient = createValidatedSupabaseClient(fakeRawClient({
    rpcResponses: {
      teacher_create_demo_class: {
        data: { ok: "yes", class_id: 123 },
        error: null
      }
    }
  }));
  await assert.rejects(
    async () => await rpcClient.call("teacher_create_demo_class"),
    DomainBoundaryError
  );

  const authClient = createValidatedSupabaseClient(fakeRawClient({
    authResponse: {
      data: { session: { user: { id: 123 } } },
      error: null
    }
  }));
  await assert.rejects(() => authClient.auth.getSession(), DomainBoundaryError);
});

test("question-report RPC accepts only correctly typed acknowledgement and review rows", async () => {
  const validClient = createValidatedSupabaseClient(fakeRawClient({
    rpcResponses: {
      report_assessment_question: {
        data: [{
          report_id: "report-1",
          report_status: "open",
          report_type: "question",
          reported_at: "2026-07-28T00:00:00.000Z"
        }],
        error: null
      }
    }
  }));
  const valid = await validClient.call("report_assessment_question");
  assert.equal(valid.data[0].report_id, "report-1");

  const malformedClient = createValidatedSupabaseClient(fakeRawClient({
    rpcResponses: {
      report_assessment_question: {
        data: [{
          report_id: 42,
          report_status: "open",
          report_type: "question",
          reported_at: "2026-07-28T00:00:00.000Z"
        }],
        error: null
      }
    }
  }));
  await assert.rejects(
    async () => await malformedClient.call("report_assessment_question"),
    DomainBoundaryError
  );
});

test("student identity RPCs reject malformed nested and token payloads", async () => {
  const rosterClient = createValidatedSupabaseClient(fakeRawClient({
    rpcResponses: {
      student_class_by_code: {
        data: {
          ok: true,
          class: { id: 42, name: "Malformed class" },
          school: { id: "school-1", name: "Audit School" },
          students: []
        },
        error: null
      }
    }
  }));
  await assert.rejects(
    async () => await rosterClient.call("student_class_by_code"),
    DomainBoundaryError
  );

  const loginClient = createValidatedSupabaseClient(fakeRawClient({
    rpcResponses: {
      student_login: {
        data: { ok: true, token: 42, student_id: "student-1" },
        error: null
      }
    }
  }));
  await assert.rejects(
    async () => await loginClient.call("student_login"),
    DomainBoundaryError
  );
});

test("backend errors pass through without misclassifying their empty data", async () => {
  const expectedError = { code: "42501", message: "RLS denied" };
  const client = createValidatedSupabaseClient(fakeRawClient({
    tableResponses: {
      classes: { data: "provider-specific-error-data", error: expectedError }
    }
  }));
  const result = await client.table("classes").select("*");
  assert.equal(result.error, expectedError);
});

test("guardian portal responses validate nested learner and report identities", async () => {
  const valid = createValidatedSupabaseClient(fakeRawClient({
    rpcResponses: {
      guardian_get_portal: {
        data: {
          ok: true,
          profile: { user_id: "guardian-1", email: "family@example.invalid" },
          children: [{
            learner: { id: "student-1", name: "Aarav", classLabel: "Willow" },
            latest_snapshot: null,
            reports: [{ id: "report-1", title: "Family update", snapshot: {
              schemaVersion: 1,
              learner: { id: "student-1", name: "Aarav" },
              strengths: [], canDo: [], nextFocus: [], progress: [], atHome: { activities: [] }
            } }]
          }]
        },
        error: null
      }
    }
  }));
  assert.equal((await valid.call("guardian_get_portal")).data.children[0].learner.id, "student-1");

  const malformed = createValidatedSupabaseClient(fakeRawClient({
    rpcResponses: {
      guardian_get_portal: {
        data: { ok: true, children: [{ learner: { id: 42, name: "Aarav" }, reports: [] }] },
        error: null
      }
    }
  }));
  await assert.rejects(async () => await malformed.call("guardian_get_portal"), DomainBoundaryError);
});
