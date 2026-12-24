import {
  assertOptionalFields,
  assertPlainRecord,
  DomainBoundaryError,
  validateCommonRow,
  validateRows
} from "./schema.js";
import { LITERACY_MOCK_VERSIONS, LITERACY_MOCK_EVIDENCE_VERSIONS } from '../../policy/literacyMockVersions.js';

export const CLASS_TABLES = new Set([
  "app_admins",
  "classes",
  "pending_teacher_accounts",
  "reading_sessions",
  "schools",
  "students",
  "teacher_account_decision_events"
]);

export const CLASS_RPCS = new Set([
  "teacher_prepare_literacy_mock_session",
  "teacher_prepare_literacy_mock_session_v3",
  "teacher_prepare_literacy_mock_session_v4",
  "teacher_prepare_literacy_mock_session_v5",
  "teacher_prepare_literacy_mock_session_v6",
  "teacher_prepare_literacy_mock_session_v7",
  "teacher_prepare_literacy_mock_session_v8",
  "teacher_prepare_literacy_mock_session_v9",
  "teacher_prepare_literacy_mock_session_v10",
  "teacher_prepare_literacy_mock_session_v11",
  "teacher_prepare_literacy_mock_session_v12",
  "teacher_prepare_literacy_mock_session_v13",
  "teacher_prepare_literacy_mock_session_v14",
  "teacher_prepare_literacy_mock_session_v15",
  "teacher_prepare_literacy_mock_session_v16",
  "teacher_prepare_literacy_mock_session_v17",
  "teacher_prepare_literacy_mock_session_v18",
  "teacher_prepare_literacy_mock_continuous_session",
  "teacher_literacy_mock_v13_available",
  "teacher_literacy_mock_v14_available",
  "teacher_literacy_mock_v15_available",
  "teacher_literacy_mock_v16_available",
  "teacher_literacy_mock_v17_available",
  "teacher_literacy_mock_v18_available",
  "student_record_literacy_mock_event",
  "teacher_resolve_literacy_mock_support",
  "teacher_prepare_literacy_mock_fresh_check",
  "teacher_prepare_literacy_mock_entry_check",
  "teacher_get_literacy_mock_fresh_capacity",
  "teacher_control_literacy_mock_session",
  "teacher_list_literacy_mock_sessions",
  "teacher_list_literacy_mock_history_page",
  "teacher_get_literacy_mock_report",
  "teacher_get_literacy_mock_status",
  "student_get_literacy_mock_run",
  "student_save_literacy_mock_run",
  "student_sync_literacy_mock_batch",
  "admin_set_teacher_account_status",
  "student_class_by_code",
  "student_complete_focus_assessment",
  "student_complete_focus_cycle_practice",
  "student_complete_focus_session",
  "student_get_focus_session",
  "student_get_reading_session",
  "student_login",
  "student_revoke_session",
  "student_save_focus_assessment_answer",
  "student_save_focus_item_mastery",
  "teacher_class_access_log",
  "teacher_class_access_summary",
  "teacher_create_demo_class",
  "teacher_delete_empty_class",
  "teacher_end_reading_session",
  "teacher_end_student_focus_session",
  "teacher_get_reading_session_presence",
  "teacher_get_student_focus_session",
  "teacher_regenerate_class_code",
  "teacher_set_class_code_expiry",
  "teacher_set_class_leaderboard_scope",
  "teacher_resume_reading_session",
  "teacher_set_reading_session_page",
  "teacher_set_student_archived",
  "teacher_set_student_symbol_password",
  "teacher_save_reading_marks",
  "teacher_start_cycle_practice_session",
  "teacher_start_progress_check_session",
  "teacher_start_reading_session",
  "teacher_start_student_focus_session",
  "teacher_transfer_student"
]);

const READING_SESSION_RPCS = new Set([
  "student_get_reading_session",
  "teacher_end_reading_session",
  "teacher_get_reading_session_presence",
  "teacher_save_reading_marks",
  "teacher_resume_reading_session",
  "teacher_set_reading_session_page",
  "teacher_start_reading_session"
]);

const STUDENT_FOCUS_RPCS = new Set([
  "teacher_prepare_literacy_mock_session",
  "teacher_prepare_literacy_mock_session_v3",
  "teacher_prepare_literacy_mock_session_v4",
  "teacher_prepare_literacy_mock_session_v5",
  "teacher_prepare_literacy_mock_session_v6",
  "teacher_prepare_literacy_mock_session_v7",
  "teacher_prepare_literacy_mock_session_v8",
  "teacher_prepare_literacy_mock_session_v9",
  "teacher_prepare_literacy_mock_session_v10",
  "teacher_prepare_literacy_mock_session_v11",
  "teacher_prepare_literacy_mock_session_v12",
  "teacher_prepare_literacy_mock_session_v13",
  "teacher_prepare_literacy_mock_session_v14",
  "teacher_prepare_literacy_mock_session_v15",
  "teacher_prepare_literacy_mock_session_v16",
  "teacher_prepare_literacy_mock_session_v17",
  "teacher_prepare_literacy_mock_session_v18",
  "teacher_prepare_literacy_mock_continuous_session",
  "student_record_literacy_mock_event",
  "teacher_resolve_literacy_mock_support",
  "teacher_prepare_literacy_mock_fresh_check",
  "teacher_prepare_literacy_mock_entry_check",
  "teacher_get_literacy_mock_fresh_capacity",
  "teacher_control_literacy_mock_session",
  "teacher_list_literacy_mock_sessions",
  "teacher_list_literacy_mock_history_page",
  "teacher_get_literacy_mock_report",
  "teacher_get_literacy_mock_status",
  "student_get_literacy_mock_run",
  "student_save_literacy_mock_run",
  "student_sync_literacy_mock_batch",
  "student_complete_focus_assessment",
  "student_complete_focus_cycle_practice",
  "student_complete_focus_session",
  "student_get_focus_session",
  "student_save_focus_assessment_answer",
  "student_save_focus_item_mastery",
  "teacher_end_student_focus_session",
  "teacher_get_student_focus_session",
  "teacher_start_cycle_practice_session",
  "teacher_start_progress_check_session",
  "teacher_start_student_focus_session"
]);

function validateReadingSession(value, label) {
  if (value === null || value === undefined) return value;
  assertPlainRecord(value, label);
  assertOptionalFields(value, {
    id: "string",
    class_id: "string",
    book_id: "string",
    page_numbers: "array",
    page_index: "integer",
    student_ids: "array",
    content_version: "string",
    status: "string",
    started_at: "string",
    updated_at: "string"
  }, label);
  if (value.page_numbers && !value.page_numbers.every(Number.isInteger)) {
    throw new DomainBoundaryError(`${label}.page_numbers must contain only integers.`);
  }
  if (value.student_ids && !value.student_ids.every(id => typeof id === "string")) {
    throw new DomainBoundaryError(`${label}.student_ids must contain only strings.`);
  }
  return value;
}

function validateReadingPresence(value, label) {
  assertPlainRecord(value, label);
  return assertOptionalFields(value, {
    student_id: "string",
    page_index: "integer",
    content_ok: "boolean",
    last_seen_at: "string",
    connected: "boolean"
  }, label);
}

function validateStudentFocusSession(value, label, validateMock = validateLiteracyMockState) {
  if (value === null || value === undefined) return value;
  assertPlainRecord(value, label);
  assertOptionalFields(value, {
    id: "string",
    teacher_id: "string",
    class_id: "string",
    target: "string",
    content_version: "string",
    status: "string",
    started_at: "string",
    expires_at: "string",
    updated_at: "string",
    resolved_config: "object",
    member_status: "string",
    content_ok: "boolean",
    prior_attempts: "array",
    member_student_ids: "array",
    mock: "object",
    members: "array"
  }, label);
  if (value.mock) validateMock(value.mock, `${label}.mock`);
  if (value.member_student_ids && !value.member_student_ids.every(id => typeof id === "string")) {
    throw new DomainBoundaryError(`${label}.member_student_ids must contain only identifiers.`);
  }
  if (value.prior_attempts) {
    validateRows(value.prior_attempts, `${label}.prior_attempts`, (attempt, attemptLabel) => {
      assertPlainRecord(attempt, attemptLabel);
      return attempt;
    });
  }
  if (value.members) validateRows(value.members, `${label}.members`, validateStudentFocusMember);
  return value;
}

function validateStudentFocusMember(value, label) {
  assertPlainRecord(value, label);
  if (value.run) validateLiteracyMockRun(value.run, `${label}.run`);
  if (value.priorRuns != null) {
    if (!Array.isArray(value.priorRuns) || value.priorRuns.length > 20) throw new DomainBoundaryError(`${label}.priorRuns must contain at most 20 runs.`);
    for (const run of value.priorRuns) {
      validateLiteracyMockRun(run, `${label}.priorRuns`);
      if (run.studentId !== value.student_id || run.assignmentId === value.run?.assignmentId || run.status !== 'completed'
        || !Number.isFinite(Date.parse(run.completedAt))) throw new DomainBoundaryError(`${label}.priorRuns returned an unrelated or incomplete run.`);
    }
  }
  if (value.historyCoverage != null) {
    assertPlainRecord(value.historyCoverage, `${label}.historyCoverage`);
    const coverage = value.historyCoverage;
    if (coverage.windowDays !== 90 || coverage.limit !== 20 || coverage.returnedRuns !== value.priorRuns?.length
      || typeof coverage.truncated !== 'boolean' || !Number.isFinite(Date.parse(coverage.asOf))) {
      throw new DomainBoundaryError(`${label}.historyCoverage returned an invalid evidence window.`);
    }
    for (const run of value.priorRuns || []) {
      if (run.contentVersion !== coverage.contentVersion || Date.parse(run.completedAt) > Date.parse(coverage.asOf)
        || Date.parse(run.completedAt) < Date.parse(coverage.asOf) - 90 * 86400000) {
        throw new DomainBoundaryError(`${label}.priorRuns returned evidence outside its window.`);
      }
    }
  }
  return assertOptionalFields(value, {
    student_id: "string",
    status: "string",
    current_view: "string",
    content_ok: "boolean",
    last_seen_at: "string",
    completed_at: "string",
    connected: "boolean",
    resolved_config: "object"
  }, label);
}

function validateLiteracyMockStateFields(value, label) {
  assertPlainRecord(value, label);
  assertOptionalFields(value, { state: "string", revision: "integer", item_count: "integer", duration_seconds: "integer",
    remaining_seconds: "integer", window_mode: "string", capabilities: "object", focus: "object", candidate_item_ids: "array", deadline_at: "string", server_now: "string", started_at: "string", ended_at: "string", end_reason: "string",
    delivery_mode:"string", collection_id:"string", collection_requested_at:"string", collection_pending_count:"integer",
    collection_received_count:"integer", collection_expired_count:"integer" }, label);
  if (!["prepared", "running", "paused", "completed"].includes(value.state) || !Number.isInteger(value.revision) || value.revision < 0
    || !Number.isInteger(value.remaining_seconds) || value.remaining_seconds < 0) {
    throw new DomainBoundaryError(`${label} returned an invalid mock session clock.`);
  }
  return value;
}

function validateLiteracyMockState(value, label) {
  validateLiteracyMockStateFields(value, label);
  if (typeof value.server_now !== "string") {
    throw new DomainBoundaryError(`${label} returned an invalid mock session clock.`);
  }
  return value;
}

function validateLiteracyMockHistorySession(value, label) {
  assertPlainRecord(value, label);
  assertPlainRecord(value.mock, `${label}.mock`);
  return validateStudentFocusSession(value, label, (snapshot, snapshotLabel) => {
    // This read-only RPC returns stored state, without reconciling a live clock.
    // The marker is accepted only here; live session RPCs still need server_now.
    validateLiteracyMockStateFields(snapshot, snapshotLabel);
    if (snapshot.snapshot_only !== true) {
      throw new DomainBoundaryError(`${snapshotLabel} must be a stored mock history snapshot.`);
    }
    return snapshot;
  });
}

function validateLiteracyMockFreshCapacity(value, label) {
  assertPlainRecord(value, label);
  const allowed = new Set(["contentVersion", "sourceSessionId", "studentId", "questionId", "skillId", "focus",
    "remainingCount", "countKind", "checkItemCount", "checkedAt", "taskCeiling"]);
  const focus = value.focus;
  if (Object.keys(value).some(key => !allowed.has(key)) || !LITERACY_MOCK_EVIDENCE_VERSIONS.includes(value.contentVersion)
    || ![value.sourceSessionId, value.studentId].every(id => typeof id === "string" && id)
    || (value.questionId == null) === (value.skillId == null)
    || ![value.questionId, value.skillId].every(id => id == null || (typeof id === "string" && id))
    || !focus || ![focus.skillId, focus.domainId, focus.construct, focus.modality].every(text => typeof text === "string" && text)
    || !Number.isInteger(focus.level) || focus.level < 1
    || !Number.isSafeInteger(value.remainingCount) || value.remainingCount < 0
    || !["exact", "lower_bound"].includes(value.countKind) || (value.remainingCount === 0 && value.countKind !== "exact")
    || value.checkItemCount !== Math.min(6, value.remainingCount)
    || typeof value.checkedAt !== "string" || !Number.isFinite(Date.parse(value.checkedAt))) {
    throw new DomainBoundaryError(`${label} returned invalid fresh capacity.`);
  }
  if (value.taskCeiling != null) {
    assertPlainRecord(value.taskCeiling, `${label}.taskCeiling`);
    assertOptionalFields(value.taskCeiling, { demandCeiling: "integer", ceilingReason: "string", ceilingNextTask: "string" }, `${label}.taskCeiling`);
  }
  return value;
}

function validateLiteracyMockRun(value, label) {
  assertPlainRecord(value, label);
  assertOptionalFields(value, { schemaVersion: "integer", contentVersion: "string", assignmentId: "string", studentId: "string",
    revision: "integer", eventRevision: "integer", presentationTracking: "boolean", presentations: "array", helpRequests: "array", plan: "object", responses: "array", mediaFailures: "array", status: "string", completedAt: "string", updatedAt: "string", unsampledItemIds: "array",
    offlineLeaseId:"string", offlineLeaseExpiresAt:"string", collectionAckId:"string", collectionAckAt:"string" }, label);
  if (value.schemaVersion !== (LITERACY_MOCK_EVIDENCE_VERSIONS.includes(value.contentVersion) ? 2 : 1) || !LITERACY_MOCK_VERSIONS.includes(value.contentVersion) || !Number.isInteger(value.revision)
    || value.revision < 0 || !Array.isArray(value.plan?.itemIds) || !value.plan.itemIds.every(id => typeof id === "string")
    || !Array.isArray(value.responses) || value.responses.length > value.plan.itemIds.length
    || (value.mediaFailures && value.mediaFailures.length > 128)) {
    throw new DomainBoundaryError(`${label} returned an invalid mock assessment record.`);
  }
  for (const key of ["presentations", "helpRequests"]) {
    for (const event of value[key] || []) {
      assertPlainRecord(event, `${label}.${key}`);
      if (typeof event.questionId !== "string" || !event.questionId) throw new DomainBoundaryError(`${label}.${key} must identify each question.`);
      if (key === "helpRequests" && (!["pending", "resolved", "cancelled"].includes(event.status) || (event.assistance != null && !["none", "access", "answer"].includes(event.assistance)))) throw new DomainBoundaryError(`${label}.helpRequests returned an invalid assistance record.`);
    }
  }
  if (value.eventRevision != null && value.eventRevision < 0) throw new DomainBoundaryError(`${label}.eventRevision must not be negative.`);
  return value;
}

export function validateClassRow(row, label) {
  validateCommonRow(row, label);
  assertOptionalFields(row, {
    name: "string",
    email: "string",
    status: "string",
    access_code: "string",
    leaderboard_scope: "string",
    symbol_password: ["array", "string"],
    approved: "boolean",
    ok: "boolean",
    account_id: "string",
    teacher_user_id: "string",
    previous_status: "string",
    decision_status: "string",
    reason: "string",
    school_name: "string",
    target: "string",
    content_version: "string",
    decided_by: "string",
    decided_at: "string"
  }, label);
  if (row.page_numbers !== undefined) validateReadingSession(row, label);
  return row;
}

function validateNamedIdentity(value, label) {
  if (value === null || value === undefined) return value;
  assertOptionalFields(value, {
    id: "string",
    name: "string"
  }, label);
  return value;
}

function validateLiteracyMockStatusMember(value, label) {
  validateStudentFocusMember(value, label);
  assertOptionalFields(value, {
    run_status: "string", receipt_state: "string", receipt_deadline: "string", answered: "integer",
    planned: "integer", media_failures: "integer", pending_help: "array"
  }, label);
  if (value.pending_help) {
    validateRows(value.pending_help, `${label}.pending_help`,
      (help, helpLabel) => assertOptionalFields(help, { questionId: "string", prompt: "string" }, helpLabel));
  }
  return value;
}

/**
 * Validate the class-access and student-login payloads that cross the public
 * unauthenticated boundary. These responses are deliberately stricter than
 * general teacher RPC responses because they establish learner identity.
 *
 * @param {string} name
 * @param {unknown} data
 * @returns {unknown}
 */
export function validateClassRpcData(name, data) {
  if (data === null || data === undefined) return data;
  if (STUDENT_FOCUS_RPCS.has(name)) {
    assertPlainRecord(data, `rpc.${name}`);
    assertOptionalFields(data, {
      ok: "boolean",
      error: "string",
      student_id: "string",
      session: "object",
      members: "array",
      status: "string",
      updated_at: "string",
      completed_at: "string",
      ended_at: "string",
      attempt_id: "string",
      duplicate: "boolean"
    }, `rpc.${name}`);
    assertOptionalFields(data, { mock: "object", run: "object", sessions: "array", acknowledged:"array", batchId:"string" }, `rpc.${name}`);
    if (name === 'student_sync_literacy_mock_batch' && data.ok === true && (!data.run || !data.mock
      || typeof data.batchId !== 'string' || !data.batchId || !Array.isArray(data.acknowledged)
      || data.acknowledged.length > 512 || !data.acknowledged.every(id => typeof id === 'string' && id))) {
      throw new DomainBoundaryError(`rpc.${name} returned an incomplete device delivery receipt.`);
    }
    if (name === "teacher_get_literacy_mock_fresh_capacity" && data.ok === true) {
      validateLiteracyMockFreshCapacity(data.capacity, `rpc.${name}.capacity`);
    }
    if (data.mock) validateLiteracyMockState(data.mock, `rpc.${name}.mock`);
    if (data.run) validateLiteracyMockRun(data.run, `rpc.${name}.run`);
    if (data.sessions) validateRows(data.sessions, `rpc.${name}.sessions`,
      name === "teacher_list_literacy_mock_history_page" ? validateLiteracyMockHistorySession : validateStudentFocusSession);
    validateStudentFocusSession(data.session, `rpc.${name}.session`);
    if (data.members) validateRows(data.members, `rpc.${name}.members`,
      name === "teacher_get_literacy_mock_status" ? validateLiteracyMockStatusMember : validateStudentFocusMember);
    return data;
  }
  if (READING_SESSION_RPCS.has(name)) {
    assertPlainRecord(data, `rpc.${name}`);
    assertOptionalFields(data, {
      ok: "boolean",
      error: "string",
      student_id: "string",
      teacher_name: "string",
      session: "object",
      presence: "array",
      page_index: "integer",
      updated_at: "string",
      ended_at: "string",
      status: "string",
      duplicate: "boolean"
    }, `rpc.${name}`);
    validateReadingSession(data.session, `rpc.${name}.session`);
    if (data.presence) {
      validateRows(data.presence, `rpc.${name}.presence`, validateReadingPresence);
    }
    return data;
  }
  if (name === "student_class_by_code") {
    assertPlainRecord(data, `rpc.${name}`);
    assertOptionalFields(data, {
      ok: "boolean",
      error: "string",
      retry_seconds: "integer",
      class: "object",
      school: "object",
      students: "array"
    }, `rpc.${name}`);
    validateNamedIdentity(data.class, `rpc.${name}.class`);
    validateNamedIdentity(data.school, `rpc.${name}.school`);
    if (data.students) {
      validateRows(data.students, `rpc.${name}.students`, (student, label) => {
        assertOptionalFields(student, {
          id: "string",
          name: "string",
          has_password: "boolean"
        }, label);
      });
    }
    return data;
  }
  if (name === "student_login") {
    assertOptionalFields(data, {
      ok: "boolean",
      error: "string",
      retry_seconds: "integer",
      token: "string",
      expires_at: "string",
      student_id: "string",
      student_name: "string",
      class_id: "string",
      teacher_id: "string",
      school_id: "string"
    }, `rpc.${name}`);
    return data;
  }
  return null;
}
