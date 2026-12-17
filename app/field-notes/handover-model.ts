type HandoverInput = {
  leader: boolean;
  customer: boolean;
  visit: boolean;
  reminder: boolean;
  scope: boolean;
};

// 甲的来访和跟进提醒是两件独立的待办。乙只有回电提醒需要改派。
export function simulateHandover({ leader, customer, visit, reminder, scope }: HandoverInput) {
  const leaderIssue = leader ? null : "原直属上级不具备接手资格。";
  const customerIssue = leaderIssue ?? (customer ? null : "上级没有接手客户台账的权限。");
  const accountIssue = customerIssue ?? (visit ? null : "甲还有来访，上级无权接收计划。");
  const reminderIssue = reminder ? null : "上级缺少处理跟进提醒所需的权限。";

  const accountA = accountIssue === null;
  const reminderAIssue = accountA ? reminderIssue : "甲整户暂缓，跟进提醒也留在原处。";
  const reminderBIssue = leaderIssue ?? reminderIssue ?? (scope ? null : "上级看不到乙的跟进记录。");

  return {
    accountA,
    visitA: accountA,
    reminderA: reminderAIssue === null,
    reminderB: reminderBIssue === null,
    reasons: {
      accountA: accountIssue ?? "上级接手甲，归属部门随之调整。",
      visitA: customerIssue
        ? "甲的台账未移交，来访需另行安排。"
        : visit
          ? "计划转为待接收，需上级确认。"
          : "上级缺少接收访客计划所需的权限。",
      reminderA: reminderAIssue ?? "上级接手提醒，原跟进作者不变。",
      reminderB: reminderBIssue ?? "只转回电提醒，乙仍归同事管理。",
    },
  };
}

type AssignmentInput = { assign: boolean; claim: boolean; self: boolean };

export function simulateAssignment({ assign, claim, self }: AssignmentInput) {
  if (!assign) return { allowed: false, reason: "分配公海客户需要分配权。" };
  if (self && !claim) return { allowed: false, reason: "分给自己还需要领取权。" };
  return {
    allowed: true,
    reason: self ? "分配权和领取权齐全，可以分给自己。" : "分给同事时，分配人无需领取权。",
  };
}
