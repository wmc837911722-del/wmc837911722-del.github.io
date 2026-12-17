import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../app/field-notes/supply-model.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { calculateReturn, returnExample, simulateSplit, splitExample } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("both receipts keep their own pack size and the return uses the old order", () => {
  assert.deepEqual(calculateReturn(), {
    before: 56, debit: 12, balance: 44, wrongBalance: 46, difference: 2,
  });
});

test("pending or zero returns leave both balances unchanged", () => {
  for (const patch of [{ confirmed: false }, { returns: 0 }]) {
    assert.deepEqual(calculateReturn({ ...returnExample, ...patch }), {
      before: 56, debit: 0, balance: 56, wrongBalance: 56, difference: 0,
    });
  }
});

test("a larger new pack can understate the balance even if no new cases arrived", () => {
  const input = { ...returnExample, oldSize: 1, newSize: 48, oldCases: 1, newCases: 0 };
  assert.deepEqual(calculateReturn(input), {
    before: 1, debit: 1, balance: 0, wrongBalance: -47, difference: -47,
  });
});

test("returning all old cases leaves only the new receipt", () => {
  const input = { ...returnExample, oldSize: 48, newSize: 1, oldCases: 20, newCases: 20, returns: 20 };
  assert.deepEqual(calculateReturn(input), {
    before: 980, debit: 960, balance: 20, wrongBalance: 960, difference: 940,
  });
  assert.equal(calculateReturn({ ...input, newSize: 48 }).difference, 0);
});

test("the checkout charges freight once and reserves each supplier's quantity", () => {
  assert.deepEqual(simulateSplit(), {
    aAmount: 108, bAmount: 40, total: 148,
    aReserved: 2, bReserved: 1, childCount: 2, committed: true,
  });
});

test("a failure after both reservations leaves only the quote and a retry can commit", () => {
  const input = { aQty: 1, bQty: 10, failure: true };
  const quote = { aAmount: 58, bAmount: 400, total: 458 };
  assert.deepEqual(simulateSplit(input), {
    ...quote, aReserved: 0, bReserved: 0, childCount: 0, committed: false,
  });
  assert.deepEqual(simulateSplit({ ...input, failure: false }), {
    ...quote, aReserved: 1, bReserved: 10, childCount: 2, committed: true,
  });
  assert.equal(simulateSplit({ ...splitExample, aQty: 10 }).total, 548);
});

test("counts stay within each field's bounds even when no changes would commit", () => {
  for (const [field, invalid] of Object.entries({
    oldSize: [0, 49], newSize: [0, 49], oldCases: [0, 21], newCases: [-1, 21], returns: [-1, 4],
  })) {
    for (const value of [...invalid, 1.5, NaN, "1"]) {
      assert.throws(() => calculateReturn({ ...returnExample, confirmed: false, [field]: value }), RangeError);
    }
  }
  for (const field of ["aQty", "bQty"]) {
    for (const value of [0, 11, 1.5, Infinity, "1"]) {
      assert.throws(() => simulateSplit({ ...splitExample, failure: true, [field]: value }), RangeError);
    }
  }
  assert.throws(() => calculateReturn({ ...returnExample, confirmed: "false" }), TypeError);
  assert.throws(() => simulateSplit({ ...splitExample, failure: 0 }), TypeError);
});
