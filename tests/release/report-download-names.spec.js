import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import ExcelJS from "exceljs";
import JSZip from "jszip";

test.use({ timezoneId: "Asia/Shanghai" });

async function checkHeading(bytes, name) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes);
  expect(workbook.worksheets[0].getCell("B2").text).toBe(name);
}

test("report downloads keep multilingual names and the classroom date", async ({ page }) => {
  // Exercise actual browser downloads on the local test origin without sign-in
  // or school data. The ZIP exporter uses its normal local-only persistence.
  await page.route("**/report-download-fixture", route => route.fulfill({
    contentType: "text/html", body: "<!doctype html><title>Report download test</title>"
  }));
  await page.goto("/report-download-fixture");
  const names = ["小明", "小红", "小明", "Zoë"];
  const date = "2026-12-11T07:59:00+08:00";
  const [progress] = await Promise.all([
    page.waitForEvent("download"),
    page.evaluate(async ({ date, name }) => {
      const { exportSimpleStudentProgressExcel } = await import("/src/utils/exportStudentProgressSimple.js");
      await exportSimpleStudentProgressExcel({}, { studentName: name, generatedAt: new Date(date) });
    }, { date, name: names[0] })
  ]);
  expect(progress.suggestedFilename()).toBe("小明-progress-2026-12-11.xlsx");
  await checkHeading(await readFile(await progress.path()), names[0]);

  const [batch] = await Promise.all([
    page.waitForEvent("download"),
    page.evaluate(async ({ date, names }) => {
      const { exportStudentElAssessmentBatch } = await import("/src/utils/exportElAssessmentExcel.js");
      const students = names.map((name, i) => ({ id: `synthetic-student-${i}`, name, classId: "synthetic-class" }));
      await exportStudentElAssessmentBatch({
        students, studentIds: students.map(student => student.id),
        classes: [{ id: "synthetic-class", name: "星星班" }], classId: "synthetic-class",
        assessmentHistory: [], teacherId: "synthetic-local-teacher", now: new Date(date),
        benchmarkScope: { grade: "1", benchmarkWindow: "MOY", label: "Grade 1 · Middle of year" }
      });
    }, { date, names })
  ]);
  expect(batch.suggestedFilename()).toBe("星星班-student-letter-reports-2026-12-11.zip");
  const zip = await JSZip.loadAsync(await readFile(await batch.path()));
  const expected = ["小明", "小红", "小明", "zoë"].map((name, i) =>
    `${name}-letters-and-sounds-2026-12-11${i === 2 ? "-2" : ""}.xlsx`);
  expect(Object.keys(zip.files).sort()).toEqual([...expected].sort());
  for (const [index, fileName] of expected.entries()) {
    await checkHeading(await zip.file(fileName).async("nodebuffer"), names[index]);
  }
});
