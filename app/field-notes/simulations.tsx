"use client";

import { useEffect, useState, type ReactNode } from "react";
import { readingTarget, selectAlternate } from "./demo-navigation";
import { calculateReturn, returnExample, simulateSplit, splitExample } from "./supply-model";
import { simulateAssignment, simulateHandover } from "./handover-model";

function Counter({ label, value, min, max, change }: {
  label: string; value: number; min: number; max: number; change: (value: number) => void;
}) {
  return (
    <div className="demo-counter">
      <span>{label}</span>
      <div role="group" aria-label={label}>
        <button type="button" aria-label={"减少" + label} disabled={value <= min} onClick={() => change(value - 1)}>−</button>
        <output aria-label={label}>{value}</output>
        <button type="button" aria-label={"增加" + label} disabled={value >= max} onClick={() => change(value + 1)}>+</button>
      </div>
    </div>
  );
}

function Choice({ children, checked, change }: {
  children: ReactNode; checked: boolean; change: (value: boolean) => void;
}) {
  return (
    <label className="demo-choice">
      <input type="checkbox" checked={checked} onChange={(event) => change(event.target.checked)} />
      {children}
    </label>
  );
}

function Returns() {
  const [order, setOrder] = useState(returnExample);
  const { oldSize, oldCases, newSize, newCases, returns, confirmed } = order;
  const { before, debit, balance, wrongBalance, difference } = calculateReturn(order);
  const retained = oldCases * oldSize - debit;
  return (
    <div className="demo-sheet">
      <div className="demo-inputs">
        <h3>门店收货与退货</h3>
        <Counter label="旧单每箱瓶数" value={oldSize} min={1} max={48} change={(oldSize) => setOrder({ ...order, oldSize })} />
        <Counter label="旧单收货箱数" value={oldCases} min={1} max={20} change={(oldCases) => setOrder({ ...order, oldCases, returns: Math.min(returns, oldCases) })} />
        <Counter label="新单每箱瓶数" value={newSize} min={1} max={48} change={(newSize) => setOrder({ ...order, newSize })} />
        <Counter label="新单收货箱数" value={newCases} min={0} max={20} change={(newCases) => setOrder({ ...order, newCases })} />
        <Counter label="旧单退货箱数" value={returns} min={0} max={oldCases} change={(returns) => setOrder({ ...order, returns })} />
        <Choice checked={confirmed} change={(confirmed) => setOrder({ ...order, confirmed })}>退货已确认</Choice>
      </div>
      <div className="demo-result" role="status">
        <h3>采购累计净入库</h3>
        <div className="demo-figure">{balance} <small>瓶</small></div>
        <p>共收 {before} 瓶，已退 {debit} 瓶</p>
        <div className="demo-meter" aria-hidden="true">
          {[retained, newCases * newSize, debit].map((n, i) => (
            <span key={["old", "new", "returned"][i]} style={{ width: n / before * 100 + "%" }} />
          ))}
        </div>
        <div className="demo-key">
          <span>旧单余 {retained}</span><span>新单余 {newCases * newSize}</span><span>退回 {debit}</span>
        </div>
        <p className="demo-explain">
          {returns === 0 ? "试着退一箱旧货，比较按两种箱规扣减的结果。"
            : !confirmed ? "申请还未确认，暂不扣减。确认后将按旧单扣 " + returns * oldSize + " 瓶。"
            : difference === 0 ? "两份箱规相同。改动新单每箱瓶数，观察旧单的退货扣减量。"
            : <>旧单按 {returns} × {oldSize} 扣减。误用新箱规会得到 {wrongBalance} 瓶，<strong>{difference > 0 ? "多" : "少"}算 {Math.abs(difference)} 瓶</strong>。</>}
        </p>
      </div>
    </div>
  );
}

function Split() {
  const [order, setOrder] = useState(splitExample);
  const result = simulateSplit(order);
  const { aQty, bQty, failure } = order;
  return (
    <div className="demo-sheet">
      <div className="demo-inputs">
        <h3>同一张结算单</h3>
        <Counter label="甲供货箱数" value={aQty} min={1} max={10} change={(aQty) => setOrder({ ...order, aQty })} />
        <Counter label="乙供货箱数" value={bQty} min={1} max={10} change={(bQty) => setOrder({ ...order, bQty })} />
        <p>甲每箱 50 元，另收 8 元运费。乙每箱 40 元，免运费。</p>
        <button className="demo-action" type="button" onClick={() => setOrder({ ...order, failure: !failure })}>
          {failure ? "重试当前结算单" : "模拟乙预留后出错"}
        </button>
      </div>
      <div className="demo-result" role="status">
        <h3>结算报价 · ¥{result.total}</h3>
        <div className="demo-figure">{result.childCount} <small>张子单 · {result.committed ? "已提交" : "已回滚"}</small></div>
        <dl className="demo-ledger">
          <div><dt>甲 · ¥{result.aAmount}</dt><dd>预留 {result.aReserved} 箱</dd></div>
          <div><dt>乙 · ¥{result.bAmount}</dt><dd>预留 {result.bReserved} 箱</dd></div>
        </dl>
        <p className="demo-explain">{failure ? "两家都已预留，提交时出错。撤销两张子单和全部预留，报价仍可核对。" : "两家分开计价，同时提交。报价阶段不占库存，提交成功才保留两笔预留。"}</p>
      </div>
    </div>
  );
}

const qualifications = {
  leader: "原直属上级在职、可登录且主部门有效",
  customer: "可接手客户台账",
  visit: "可接收来访计划",
  reminder: "可查看并处理跟进提醒",
  scope: "可见乙客户的跟进记录",
} as const;

function Handover() {
  const [permissions, setPermissions] = useState({ leader: true, customer: true, visit: true, reminder: true, scope: true });
  const result = simulateHandover(permissions);
  const rows = [
    ["accountA", "甲 · 客户归属", "转给上级"],
    ["visitA", "甲 · 明日来访", "待接收"],
    ["reminderA", "甲 · 独立跟进提醒", "转给上级"],
    ["reminderB", "乙 · 回电提醒", "转给上级"],
  ] as const;
  return (
    <div className="demo-sheet">
      <div className="demo-inputs">
        <h3>离职前直属上级的资格</h3>
        {(Object.keys(qualifications) as (keyof typeof qualifications)[]).map((key) => (
          <Choice key={key} checked={permissions[key]} change={(value) => setPermissions({ ...permissions, [key]: value })}>
            {qualifications[key]}
          </Choice>
        ))}
      </div>
      <div className="demo-result" role="status">
        <h3>离职后的交接单</h3>
        <dl className="demo-ledger">
          {rows.map(([key, label, action]) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd data-hold={!result[key]}>{result[key] ? action : "暂缓"}</dd>
              <dd>{result.reasons[key]}</dd>
            </div>
          ))}
        </dl>
        <p className="demo-explain">历史作者保留，草稿需单独处理。暂缓项留给管理人员跟进。</p>
      </div>
    </div>
  );
}

function Assignment() {
  const [actor, setActor] = useState({ assign: true, claim: false, self: true });
  const { allowed, reason } = simulateAssignment(actor);
  const target = actor.self ? "本人" : "同事";
  return (
    <div className="demo-sheet">
      <div className="demo-inputs">
        <h3>操作人持有的权限</h3>
        <Choice checked={actor.assign} change={(assign) => setActor({ ...actor, assign })}>分配权</Choice>
        <Choice checked={actor.claim} change={(claim) => setActor({ ...actor, claim })}>领取权</Choice>
        <fieldset>
          <legend>这次要分给谁？</legend>
          {[true, false].map((self) => (
            <label key={String(self)}>
              <input type="radio" name="recipient" checked={actor.self === self} onChange={() => setActor({ ...actor, self })} />
              {self ? "本人" : "同事"}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="demo-result" role="status">
        <h3>公海客户 → {target}</h3>
        <div className="demo-verdict">{allowed ? "允许分配" : "拒绝分配"}</div>
        <p>{reason}</p>
        <p className="demo-explain">{allowed ? "负责人变为" + target + "，客户离开公海，登记分配历史。" : "客户仍在公海，负责人和版本不变，不新增分配历史。"}</p>
      </div>
    </div>
  );
}

export function Simulation({ supply }: { supply: boolean }) {
  const [reset, setReset] = useState(0);
  const secondHash = supply ? "#split" : "#assignment";
  const [second, setSecond] = useState(false);
  useEffect(() => {
    function followLink() {
      const hash = window.location.hash;
      setSecond((current) => selectAlternate(hash, secondHash, current));
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, [secondHash]);
  const target = readingTarget(secondHash, second);
  const Scene = supply ? second ? Split : Returns : second ? Assignment : Handover;
  const prompt = supply
    ? second ? "同一笔采购分给两家供应商。如果第二家预留后出错，第一家的库存会还回去吗？" : "试着取消退货确认，或改变新单的箱规，看看旧单到底扣了几瓶。"
    : second ? "试着把同一位客户分给自己和同事。这里只检查分配动作，假设其他接收资格均满足。" : "小林负责甲的来访和一条独立提醒，还要给同事名下的乙回电。取消接收来访的权限，看看乙的回电提醒能否照常移交。";
  return (
    <section id="demo" className="simulation" aria-label="交互式业务演示">
      <div id={secondHash.slice(1)} className="demo-bar">
        <div className="demo-modes">
          <a href="#demo" aria-current={!second ? "location" : undefined}>{supply ? "旧单退货" : "离职交接"}</a>
          <a href={secondHash} aria-current={second ? "location" : undefined}>{supply ? "跨供应商拆单" : "公海分配"}</a>
        </div>
        <button type="button" onClick={() => setReset((value) => value + 1)}>重置</button>
      </div>
      <p className="demo-prompt">{prompt}</p>
      <Scene key={reset} />
      <div className="demo-foot">
        <span>虚构数据 · 仅在浏览器内计算</span>
        <a href={target}>{second ? supply ? "阅读拆单复盘 ↓" : "阅读权限复盘 →" : "阅读复盘 ↓"}</a>
      </div>
    </section>
  );
}
