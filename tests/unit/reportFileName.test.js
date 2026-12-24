import assert from "node:assert/strict";
import test from "node:test";
import { buildReadingMasteryTextReport } from "../../src/utils/exportReadingMasteryText.js";
import { localDateKey } from "../../src/utils/localDateKey.js";
import { reportNamePart } from "../../src/utils/reportFileName.js";
import { fileNameFor } from "../../src/utils/exportElAssessmentSimple.js";

test("report names preserve scripts and canonical accents and exclude unsafe path characters", () => {
  for (const name of ["小明", "星星班", "नेहा", "مَرْيَم"]) assert.equal(reportNamePart(name, "student"), name);
  assert.equal(reportNamePart("Zoe\u0308", "student"), "zoë");
  assert.equal(reportNamePart("../../小明/\\王\u0000", "student"), "小明-王");
  assert.equal(reportNamePart("Renée Smith", "student", "_"), "renée_smith");
  assert.equal(reportNamePart("\u0301 ../", "student"), "student");
  const long = reportNamePart("𠮷".repeat(90), "student");
  assert.ok(Buffer.byteLength(long) <= 80);
  assert.doesNotMatch(long, /\uFFFD/u);
});

test("a workbook date follows the classroom calendar on either side of 8 am", () => {
  for (const hour of [0, 7, 8, 23]) {
    assert.equal(fileNameFor("小红", new Date(2026, 11, 11, hour, 59)), "小红-letters-and-sounds-2026-12-11.xlsx");
  }
});

test("the reading report heading and filename use the same local day without changing timestamp provenance", () => {
  const local = new Date(2026, 11, 11, 0, 1);
  const report = buildReadingMasteryTextReport({ generatedAt: local });
  assert.match(report, /^Date: 2026-12-11$/m);
  assert.ok(report.includes(local.toISOString()));
  assert.match(buildReadingMasteryTextReport({ generatedAt: "2026-12-11" }), /^Date: 2026-12-11$/m);
  assert.equal(localDateKey("2026-12-11"), "2026-12-11");
  assert.equal(localDateKey("2026-02-30"), "");
});
