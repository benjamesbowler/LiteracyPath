# Teacher-controlled Student Sessions

Student Sessions let a teacher temporarily keep an entire active class, or
selected signed-in students, in one part of Literacy Guide. The teacher starts
and monitors the session from Today or Students. The same launcher also links
into the existing synchronized Guided Reading flow.

The shared teacher workspace uses Prepare, Live and Results as presentation
stages. Focus, reading and Mock MAP sessions keep their own protocols and
save receipts. Practise launches supported activities such as Cycle Practice,
games and reading; Assess exposes independent Skills assessment. New MAP work
uses the teacher-launched [Adaptive Literacy Test](LITERACY_MOCK_SESSIONS.md), which defines the available lengths and versioned routing.
Under Start student session, the Adaptive Literacy Test appears only in Assess.
That entry and Assessments open the same assessment desk. The launcher
passes the chosen whole class, individual child or selected group to test setup;
opening setup does not start a test. Pause/resume keeps a break in the same sitting.
The former standalone literacy
practice/rehearsal and independent snapshot launches are retired. Historical
records keep their original practice or assessment meaning and remain readable;
they are not relabelled as mock results. Teacher-observed checks retain their
own administration. Supported practice never changes Skills mastery.
Reading together passes the explicit class and selected group
straight to book setup. A group above six must be reduced explicitly; it is
never silently truncated. The audience summary can disclose the student names.

Live controls put help, missing content and disconnected devices before
finished students. Ending access and receiving results are separate states.
Completion opens an exact session-results view and offers a return to
teaching. The view refreshes the same owned session after a read failure or to
check for late Cycle Practice receipts, without repeating End. It distinguishes
confirmed completion, received results and unfinished work. The exact session
address survives a page reload. Mock history is cursor-paginated across
all retained records, scoped to the owning class and historical student
membership. History shows stored state; opening the original report reconciles
its current status through the mock protocol. A token-free return descriptor is
kept in browser session storage under the teacher and session ids. It contains
only an allowlisted teacher destination, a named return label, class/audience
and optional originating book. Polling and reload do not overwrite it. Returning
restores the session's class and clears hidden learner context; unavailable or
foreign descriptors deliberately use Back to Teach. Reading completion and
session completion actions use this same return destination.

## Available session types

- **Skills Assessment** assigns each selected student the next unresolved
  skill, level, and phase from complete saved assessment evidence. Students
  answer independently; correctness, explanations, skill switching, exit, and
  teacher controls are not shown. Each answer, item-mastery update, and terminal
  immutable attempt is saved through the student's opaque login token and is
  scoped to the teacher-issued assignment. A teacher may instead choose one
  published Skills area for everyone; the eligible level and phase are still
  resolved separately from each child's evidence.
- **One Guided Reading Book** assigns the same available book to every targeted
  learner for independent reading and page turning. The book opens directly;
  leaving the reader returns only to that book, not the full shelf.
- **One Learning Game** assigns the same available learning game to every
  targeted learner. The game opens directly; finishing or leaving it permits a
  replay but not a different Arcade choice.
- **Reading Library** lets students choose, read, hear, and explore approved
  books while removing Home, Story Quests, profile, wallet, grown-up, and tab
  navigation.
- **Letters Practice** opens Letters and Sounds while removing Words, Games,
  Home, profile, wallet, grown-up, and tab navigation.
- **Adventure Map** either assigns one canonical map space to every targeted
  learner or snapshots each learner's own first unfinished cycle. The
  each-child assignment is resolved by the database from that learner's
  `el_quest` progress; the browser sends only the mode and cannot claim another
  child's current space. The resolved cycle id, cycle number, and painted space
  name are stored separately on every session member for stable reloads.
- **Guided Reading Together** opens the existing teacher-paced shared-book
  setup rather than creating a second reading-session system.

The teacher may target the whole class or selected students and chooses an
automatic expiry of 30, 60, 90, or 120 minutes. Cycle Practice starts at 60
minutes so children have time for 30 minutes of active practice and a short
check. Switching to Cycle Practice raises an existing 30-minute expiry to 60.
A whole-class launch is derived
atomically from the current active class roster by the database rather than
trusting a possibly stale browser list. The live teacher bar reports assigned,
connected, completed, unavailable-content, and reconnecting states and includes
an explicit End session action. Ending can return assigned devices to each
student's home or send them to the student picker. A picker command is returned
only from the learner's newest ended focus session and only until that session's
original expiry, so an older command cannot reappear after a later ordinary end.

## Control and recovery rules

- The active assignment is polled once per second by a visible student iPad and
  is restored automatically after reload, foregrounding, or reconnection.
- A temporary network failure keeps the last verified lock on screen and backs
  polling off to eight seconds. It does not release the student into the rest
  of the app.
- A stalled poll is aborted after ten seconds and follows the same retry
  sequence. Foregrounding or reconnecting cancels an obsolete read and starts
  a fresh one. A response for a previous student's token cannot replace the
  current assignment.
- The client requests the screen Wake Lock API while a focus session is active;
  unsupported or denied wake locks do not break the session.
- Student Session protocol-version mismatch fails closed on an update/help
  screen and is visible to the teacher. The protocol version changes only for
  an incompatible assignment contract; ordinary app deployments remain
  compatible with active teacher sessions.
- Exact books and games are stored as bounded catalogue identifiers, never as
  routes or URLs. Unknown, hidden, quarantined, unavailable, or outdated
  content also fails closed and does not fall back to a chooser.
- Adventure Map accepts only the wildcard modes `each_child_current` and
  `one_space_for_everyone`. Shared spaces must match one of the 27 canonical
  cycle ids, numbers, and painted map names; arbitrary routes, labels, and
  per-student browser assignments are rejected.
- A student can be in only one active focus or synchronized reading session.
  A teacher can run only one active focus session. Failed replacement launches
  leave the existing session intact.
- Sessions expire after at most two hours. Ended operational records join the
  existing 30-day administrative cleanup.

- Reading page changes and word marks retry from teacher/session-scoped browser
  session storage after a reload, retaining the original mark event id. No login
  tokens are stored in the queue. Ending first sends pending changes and requires
  explicit server acknowledgement; a failed save or end keeps the reading view
  recoverable. The recovery dialog requires Resume before ending with pending
  changes. Explicit Resume may refresh the heartbeat of the same owned, active
  session after an inactivity timeout, provided its members still belong to the
  class and have no competing session. Ended or replaced sessions cannot reopen.
  A rejected queue remains available to download as unsaved changes; downloading
  is not a server receipt. Browser storage restrictions can prevent cross-reload recovery; the
  in-memory queue continues retrying while the view is open.

## Data and access boundary

`student_focus_sessions` and `student_focus_session_members` are RPC-only
tables with row-level security enabled and no browser table grants. Teacher RPCs
assert approved teacher access and class ownership. Student RPCs derive the
student solely from the opaque login token; they never accept teacher, class,
or student ownership fields from the browser.

Independent assessment payloads are validated against the exact assigned
skill, level, and phase. Server-side writes derive ownership, are idempotent,
and permanently label immutable attempts with `administrationMode:
student_independent`, the focus-session id, and teacher-assigned provenance.
Teacher-observed letter, phonics-pattern, and EL benchmark checks are not
relabelled as independent whole-class assessments.

## Device boundary

This is an in-app learning lock, not Apple device management. It prevents app
navigation while Literacy Guide is active. Preventing a student from leaving
Safari or switching iPad apps still requires school-managed Apple Single App
Mode, Assessment Mode, or equivalent MDM controls. Physical-iPad testing remains
required before classroom release.
