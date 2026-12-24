import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../src/styles/fonts.js";
import "../../../src/index.css";
import "../../../src/App.css";
import "../../../src/styles/student-sessions.css";
import { TeacherReportsPage } from "../../../src/components/AppPages.jsx";
import { TeacherTodayPage } from "../../../src/components/TeacherTodayPage.jsx";
import { StudentSessionSetup } from "../../../src/components/student-sessions/StudentSessionSetup.jsx";
import { skillTree } from "../../../src/skillTree.js";

const daysAgo = days => new Date(Date.now() - days * 86400000).toISOString();
const classList = [{ id: "sample", name: "Class 1" }];
const students = ["Ali", "Bo", "Cam", "Dev", "Elly", "Finn"].map(name =>
  ({ name, id: name, class_id: "sample", symbol_password: "demo" }));
if (new URLSearchParams(location.search).has("twins")) students[1].name = "Ali";
const history = students.map(({ id, name }) => ({
  studentId: id, studentName: name, classId: "sample", skillId: "digraphs", skillName: "Digraphs",
  assessmentType: "skill_checkpoint", totalQuestions: 10, correctCount: id === "Finn" ? 10 : 3, passed: id === "Finn", status: id === "Finn" ? "on_track" : "needs_support",
  completedAt: daysAgo(8), attemptId: "before-" + id,
  questionRecords: Array.from({ length: 10 }, (_, i) => ({ questionId: id + "-" + i, isCorrect: id === "Finn" || i < 3 }))
}));
const after = { ...history[0], attemptId: "after", completedAt: daysAgo(1), correctCount: 8,
  questionRecords: history[0].questionRecords.map((row, i) => ({ ...row, isCorrect: i < 8 })) };
const dashboard = students.map(row => ({ ...row, lastActive: daysAgo(8), answered: 10, accuracy: 30, currentSkill: "Digraphs" }));
const noop = () => {};
const plans = [];
const client = {
  table(name) {
    if (name === "teacher_intervention_events") {
      return { select() { return this; }, eq() { return this; }, order() { return this; }, range: () => ({ data: [] }) };
    }
    return { select() { return this; }, eq() { return this; }, order: () => ({ data: name === "teacher_interventions" ? [...plans] : [] }) };
  },
  call(name, fields) {
    return { single() {
      if (name === "teacher_mark_intervention_delivered") plans[0] = { ...plans[0], delivered_at: daysAgo(4), status: "delivered" };
      else if (["teacher_create_intervention_plan", "teacher_update_planned_intervention"].includes(name)) {
        plans[0] = { id: "test-plan", status: "planned", ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.slice(2), v])) };
      } else throw new Error("Unexpected call " + name);
      return { data: plans[0] };
    } };
  }
};

function Fixture() {
  const [today, setToday] = useState(false);
  const [initial, setInitial] = useState(null);
  const [session, setSession] = useState(null);
  if (!today) return <TeacherReportsPage embedded selectedClassId="sample" students={students}
    allAssessmentHistory={history} classList={classList} onPlanGroup={(group, classId, period) => {
      setInitial({ classId, recommendation: { studentIds: group.studentIds, focus: group.focus, groupLabel: "Group 1", reportGroup: { ...group, period } } });
      setToday(true);
    }} />;
  return <>
    <TeacherTodayPage selectedClassId="sample" classList={classList} teacherId="test"
      studentList={students} classDashboard={dashboard} supportPlannerClient={client}
      assessmentHistory={[...history, after]} misconceptionAnswersSeed={[]}
      onPracticeRequestConsumed={() => setInitial(null)} initialPracticeRequest={initial}
      loadStudents={noop} loadClassDashboard={noop} onPrepareSupportSession={(ids, setup) => setSession({ ...setup, ids })} />
    {session && <StudentSessionSetup client={client} students={students} classId="sample" className="Class 1"
      classDashboard={dashboard} assessmentHistory={history} assessmentHistoryReady skillTree={skillTree}
      initialAudience={session.audience} initialStudentIds={session.ids} initialPurpose={session.purpose}
      initialTarget={session.target} initialBookId={session.bookId} initialSkillId={session.skillId}
      onClose={() => setSession(null)} />}
  </>;
}

createRoot(document.getElementById("root")).render(<Fixture />);
