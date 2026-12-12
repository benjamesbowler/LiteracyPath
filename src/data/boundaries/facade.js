const TABLES = new Set(
  "activity_sync_health answers app_admins app_config assessment_attempts assessment_question_reports assessment_sessions classes el_assessment_reports entitlements guided_reading_book_reviews guided_reading_quarantines item_mastery mastery pending_teacher_accounts reading_sessions schools student_progress students teacher_account_decision_events teacher_instructional_group_reviews teacher_instructional_groups teacher_intervention_events teacher_interventions worksheet_bank".split(" ")
);
const RPCS = new Set(
  "admin_create_usage_snapshot admin_read_usage_snapshot admin_release_usage_snapshot admin_purge_usage_snapshots admin_error_monitor_summary admin_get_school_retention_policy admin_list_deletion_propagation admin_preview_school_retention admin_recent_error_events admin_review_assessment_question_report admin_run_school_retention admin_save_school_retention_policy admin_set_teacher_account_status admin_verify_deletion_propagation find_or_create_school guardian_accept_invite guardian_get_portal guardian_invite_preview guardian_record_report_event guardian_update_preferences report_app_error report_assessment_question search_school_names set_app_config student_class_by_code student_complete_focus_assessment student_complete_focus_cycle_practice student_complete_focus_session student_get_focus_session student_get_literacy_mock_run student_sync_literacy_mock_batch student_save_literacy_mock_run teacher_prepare_literacy_mock_session teacher_prepare_literacy_mock_session_v3 teacher_prepare_literacy_mock_session_v4 teacher_prepare_literacy_mock_session_v5 teacher_prepare_literacy_mock_session_v6 teacher_prepare_literacy_mock_session_v7 teacher_prepare_literacy_mock_session_v8 teacher_prepare_literacy_mock_session_v9 teacher_prepare_literacy_mock_session_v10 teacher_prepare_literacy_mock_session_v11 teacher_prepare_literacy_mock_session_v12 teacher_prepare_literacy_mock_session_v13 teacher_prepare_literacy_mock_session_v14 teacher_prepare_literacy_mock_session_v15 teacher_prepare_literacy_mock_session_v16 teacher_prepare_literacy_mock_session_v17 teacher_prepare_literacy_mock_session_v18 teacher_prepare_literacy_mock_continuous_session teacher_literacy_mock_v13_available teacher_literacy_mock_v14_available teacher_literacy_mock_v15_available teacher_literacy_mock_v16_available teacher_literacy_mock_v17_available teacher_literacy_mock_v18_available student_record_literacy_mock_event teacher_resolve_literacy_mock_support teacher_prepare_literacy_mock_fresh_check teacher_prepare_literacy_mock_entry_check teacher_get_literacy_mock_fresh_capacity teacher_control_literacy_mock_session teacher_list_literacy_mock_sessions teacher_list_literacy_mock_history_page teacher_get_literacy_mock_report teacher_get_literacy_mock_status student_get_progress student_get_progress_run student_get_reading_session student_log_activity_v2 student_login student_revoke_session student_report_activity_sync_health student_save_focus_assessment_answer student_save_focus_item_mastery student_save_progress student_save_progress_run teacher_assign_instructional_group_follow_up teacher_cancel_guardian_invite teacher_cancel_intervention teacher_class_access_log teacher_class_access_summary teacher_complete_learner_deletion teacher_create_demo_class teacher_create_guardian_invite teacher_create_insight_intervention teacher_create_intervention_follow_up teacher_create_intervention_plan teacher_delete_empty_class teacher_delete_learner_data_staged teacher_delete_planned_intervention teacher_delete_saved_assessment_report teacher_end_reading_session teacher_end_student_focus_session teacher_export_learner_data teacher_get_learner_deletion_status teacher_get_reading_session_presence teacher_get_student_focus_session teacher_get_progress_run teacher_list_guardian_access teacher_list_learner_data_rights teacher_mark_intervention_delivered teacher_prepare_learner_deletion teacher_record_insight_observation teacher_record_intervention_outcome teacher_regenerate_class_code teacher_release_family_report teacher_reset_student_progress teacher_review_instructional_group teacher_review_intervention teacher_revoke_guardian_access teacher_save_instructional_group teacher_save_progress_run teacher_save_reading_marks teacher_set_class_code_expiry teacher_set_class_leaderboard_scope teacher_resume_reading_session teacher_set_reading_session_page teacher_set_school teacher_set_student_archived teacher_set_student_symbol_password teacher_start_cycle_practice_session teacher_start_progress_check_session teacher_start_reading_session teacher_start_student_focus_session teacher_transfer_student teacher_update_planned_intervention teacher_withdraw_family_report".split(" ")
);

// Properties the JavaScript engine, `await`, and devtools may probe on any
// object. Reading them must never throw, or the client stops being inspectable.
const ENGINE_PROBES = new Set([
  "then", "catch", "finally", "constructor", "toJSON", "inspect", "nodeType"
]);

export const FACADE_TABLES = Object.freeze([...TABLES].sort());
export const FACADE_RPCS = Object.freeze([...RPCS].sort());

let validatorPromise = null;
function loadValidators() {
  if (!validatorPromise) {
    validatorPromise = Promise.all([
      import("./client.js"),
      import("./auth.js")
    ]);
  }
  return validatorPromise;
}

function validateResponse(kind, resource, result) {
  return loadValidators().then(([client]) => client.validateSupabaseResponse(kind, resource, result));
}

function wrapQuery(query, kind, resource) {
  return new Proxy(query, {
    get(target, property) {
      const value = Reflect.get(target, property, target);
      if (property === "then") {
        return (resolve, reject) => value.call(
          target,
          result => validateResponse(kind, resource, result)
        ).then(resolve, reject);
      }
      if (typeof value !== "function") return value;
      return (...args) => {
        const next = value.apply(target, args);
        return next && typeof next.then === "function"
          ? wrapQuery(next, kind, resource)
          : next;
      };
    }
  });
}

function wrapAuth(auth) {
  return new Proxy(auth, {
    get(target, property) {
      const value = Reflect.get(target, property, target);
      if (typeof value !== "function") return value;
      if (property === "onAuthStateChange") {
        return callback => value.call(target, (event, session) => {
          if (session !== null && (typeof session !== "object" || Array.isArray(session))) {
            throw new TypeError("auth.session must be an object.");
          }
          if (session?.user?.id !== undefined && typeof session.user.id !== "string") {
            throw new TypeError("auth.session.user.id must be a string.");
          }
          callback(event, session);
        });
      }
      return (...args) => {
        const result = value.apply(target, args);
        return result && typeof result.then === "function"
          ? result.then(response => loadValidators().then(([, authBoundary]) => (
              authBoundary.validateAuthResponse(response, `auth.${String(property)}`)
            )))
          : result;
      };
    }
  });
}

/**
 * Keep the raw SDK object private and expose only registered, response-checked
 * table, RPC, and authentication operations.
 *
 * @template {object} T
 * @param {T} rawClient
 * @returns {T}
 */
/**
 * EPHEMERAL MODE. When on, this client reaches the network for nothing at all.
 *
 * The anonymous try-mode's entire legal basis is that it collects nothing from
 * a child. Because every Supabase call in the application passes through the
 * Proxy below — enforced by tools/checkSupabaseDomainBoundaries.mjs, which
 * fails the build on any raw `.from(` or `.rpc(` elsewhere — one refusal here
 * covers the whole surface, including features written long after this.
 *
 * It THROWS rather than quietly returning nothing. A silent no-op would let a
 * caller believe a write succeeded, and the failure would surface later as data
 * that mysteriously vanished. A loud throw in development is exactly what stops
 * someone wiring a persistent feature into a mode that must not persist.
 */
let ephemeralMode = false;

export function setEphemeralNetworkMode(enabled) {
  ephemeralMode = Boolean(enabled);
}

export function isEphemeralNetworkMode() {
  return ephemeralMode;
}

function refuseInEphemeralMode(kind, name) {
  throw new Error(
    `Ephemeral session: refused ${kind} "${name}". This mode stores and sends nothing — `
    + "no account, no identifier, no row. A feature that needs the network does not "
    + "belong in the anonymous try-mode."
  );
}

export function createValidatedSupabaseClient(rawClient) {
  if (!rawClient || typeof rawClient !== "object") {
    throw new TypeError("Supabase client must be an object.");
  }
  const auth = wrapAuth(rawClient.auth);
  return new Proxy(rawClient, {
    get(target, property) {
      if (property === "auth") {
        // Signing in is itself a collection event, and the try-mode has no
        // account to sign into.
        if (ephemeralMode) refuseInEphemeralMode("auth access", "auth");
        return auth;
      }
      if (property === "table") {
        return table => {
          if (ephemeralMode) refuseInEphemeralMode("table access", table);
          if (!TABLES.has(table)) throw new TypeError(`Unregistered Supabase table: ${table}`);
          return wrapQuery(target.from(table), "table", table);
        };
      }
      if (property === "call") {
        return (name, args) => {
          if (ephemeralMode) refuseInEphemeralMode("RPC", name);
          if (!RPCS.has(name)) throw new TypeError(`Unregistered Supabase RPC: ${name}`);
          return wrapQuery(target.rpc(name, args), "rpc", name);
        };
      }
      // Default-DENY on every real property of the raw SDK client.
      //
      // This trap used to name only `from` and `rpc` and pass everything else
      // through, which left the boundary bypassable in one hop:
      // `supabase.schema("public").from("students")` hands back a raw,
      // unchecked PostgrestClient, and the CI regex in
      // tools/checkSupabaseDomainBoundaries.mjs cannot see that shape either.
      // The same is true of `rest`, `storage`, `functions`, `realtime` and
      // `channel`. An allowlist that must enumerate every escape hatch the SDK
      // might add in a future version is not an allowlist.
      //
      // Symbols and absent properties still resolve normally, so `await`,
      // `console.log` and devtools inspection keep working — only a genuine
      // attempt to reach around the boundary throws.
      if (typeof property === "symbol") return Reflect.get(target, property, target);
      if (!ENGINE_PROBES.has(property) && Reflect.has(target, property)) {
        throw new TypeError(
          `Direct Supabase ${String(property)} access is private; use the domain boundary.`
        );
      }
      return undefined;
    }
  });
}
