import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../app/field-notes/handover-model.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { simulateHandover, simulateAssignment } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const fullAccess = { leader: true, customer: true, visit: true, reminder: true, scope: true };
const noTransfers = { accountA: false, visitA: false, reminderA: false, reminderB: false };

test("all 32 handover combinations keep ownership, visits and independent reminders distinct", () => {
  for (const leader of [false, true]) {
    for (const [customer, visit, movesA] of [
      [false, false, false],
      [false, true, false],
      [true, false, false],
      [true, true, true],
    ]) {
      for (const [reminder, scope, movesBReminder] of [
        [false, false, false],
        [false, true, false],
        [true, false, false],
        [true, true, true],
      ]) {
        const input = Object.freeze({ leader, customer, visit, reminder, scope });
        const { reasons, ...result } = simulateHandover(input);
        const expected = leader
          ? { accountA: movesA, visitA: movesA, reminderA: movesA && reminder, reminderB: movesBReminder }
          : noTransfers;
        assert.deepEqual(result, expected, JSON.stringify(input));
        for (const key of Object.keys(expected)) assert.match(reasons[key], /^[^。]{1,23}。$/u);
      }
    }
  }
});

test("a blocked account keeps both tasks while a colleague's callback can still move", () => {
  const ineligible = simulateHandover({ ...fullAccess, leader: false }).reasons;
  assert.match(ineligible.accountA, /原直属上级/);
  assert.match(ineligible.reminderB, /原直属上级/);
  const noLedger = simulateHandover({ ...fullAccess, customer: false }).reasons;
  assert.match(noLedger.accountA, /台账/);
  assert.match(noLedger.visitA, /未移交/);
  const noVisit = simulateHandover({ ...fullAccess, visit: false }).reasons;
  assert.match(noVisit.accountA, /来访/);
  assert.match(noVisit.visitA, /权限/);
  assert.match(noVisit.reminderA, /暂缓/);
  assert.match(noVisit.reminderB, /乙仍归同事/);
});

test("a visit awaits acceptance even when reminders cannot be reassigned", () => {
  const noReminder = simulateHandover({ ...fullAccess, reminder: false }).reasons;
  assert.match(noReminder.visitA, /待接收/);
  assert.match(noReminder.reminderA, /权限/);
  assert.match(noReminder.reminderB, /权限/);
  const noScope = simulateHandover({ ...fullAccess, scope: false }).reasons;
  assert.match(noScope.reminderA, /作者不变/);
  assert.match(noScope.reminderB, /看不到乙/);
});

test("all 8 pool assignment combinations require assignment rights, plus claim rights for self", () => {
  for (const [assign, claim, toColleague, toSelf] of [
    [false, false, false, false],
    [false, true, false, false],
    [true, false, true, false],
    [true, true, true, true],
  ]) {
    for (const self of [false, true]) {
      const input = Object.freeze({ assign, claim, self });
      const { allowed, reason } = simulateAssignment(input);
      assert.equal(allowed, self ? toSelf : toColleague, JSON.stringify(input));
      assert.match(reason, /^[^。]{1,23}。$/u);
      assert.match(reason, !assign ? /分配权/ : self ? /自己.*领取权|领取权.*自己/ : /同事/);
    }
  }
});
