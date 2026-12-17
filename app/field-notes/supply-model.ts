export const returnExample = {
  oldSize: 12,
  newSize: 10,
  oldCases: 3,
  newCases: 2,
  returns: 1,
  confirmed: true,
};

export const splitExample = { aQty: 2, bQty: 1, failure: false };

function checkCount(name: string, value: number, min: number, max: number) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer from ${min} to ${max}`);
  }
}

export function calculateReturn(input = returnExample) {
  const { oldSize, newSize, oldCases, newCases, returns, confirmed } = input;
  checkCount("oldSize", oldSize, 1, 48);
  checkCount("newSize", newSize, 1, 48);
  checkCount("oldCases", oldCases, 1, 20);
  checkCount("newCases", newCases, 0, 20);
  checkCount("returns", returns, 0, oldCases);
  if (typeof confirmed !== "boolean") throw new TypeError("confirmed must be a boolean");

  const before = oldCases * oldSize + newCases * newSize;
  const returnedCases = confirmed ? returns : 0;
  const debit = returnedCases * oldSize;
  const balance = before - debit;
  const wrongBalance = before - returnedCases * newSize;
  return { before, debit, balance, wrongBalance, difference: wrongBalance - balance };
}

export function simulateSplit(input = splitExample) {
  const { aQty, bQty, failure } = input;
  checkCount("aQty", aQty, 1, 10);
  checkCount("bQty", bQty, 1, 10);
  if (typeof failure !== "boolean") throw new TypeError("failure must be a boolean");

  const aAmount = aQty * 50 + 8;
  const bAmount = bQty * 40;
  const preview = { aAmount, bAmount, total: aAmount + bAmount };
  const pending = { aReserved: aQty, bReserved: bQty, childCount: 2 };

  // 乙也完成预留后才模拟故障。整单回滚时保留报价，撤销两家的子单和预留。
  if (failure) {
    return { ...preview, aReserved: 0, bReserved: 0, childCount: 0, committed: false };
  }
  return { ...preview, ...pending, committed: true };
}
