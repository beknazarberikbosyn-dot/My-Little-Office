// node tests/office.cjs — симуляция без браузера и локальных слотов игрока.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const dummy = new Proxy({}, { get: () => () => {} });
const context = vm.createContext({UI:dummy, Sfx:dummy, World:dummy, Saves:dummy, assert});
for (const file of ['util','data','map','news','living','market','office','content','hire','sim','npc']) {
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+file+'.js','utf8'),context,{filename:file+'.js'});
}
vm.runInContext(`
let seed = 524;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const reload = () => Sim.restore(JSON.parse(JSON.stringify(Sim.snapshot())));
Sim.newGame();
const cases = () => G.sched.filter(ev => ev.key?.startsWith('case_')).map(ev=>ev.key);
const seen = new Set();
for (let i=0;i<7;i++) {
  assert.equal(cases().length,2);
  for(const k of cases()) {
    assert(!seen.has(k));
    seen.add(k);
    assert(Content.makeDoc(k).rows.length);
  }
  const recent = G.career.recent.join();
  reload();
  assert.equal(recent,G.career.recent.join());
  Sim.nextDay();
}
Sim.newGame();
NPC.deliverDoc(Content.makeDoc('case_school'));
reload();
Sim.decideDoc(G.inbox[0],true);
assert(G.news.length);
reload();
Sim.nextDay();
reload();
const follow = G.sched.find(ev=>ev.key==='cases_school');
assert(follow);
Content.makeDoc(follow.key).approve();
assert.equal(G.career.sequels.length,0);
Sim.newGame();
NPC.deliverDoc(Content.makeDoc('credit'));
reload();
Sim.decideDoc(G.inbox[0],true);
assert.equal(G.cash,24000);
assert.equal(Sim.endDay().profit,-Sim.payrollNow()-CFG.OVERHEAD);
Sim.applyVerdict('promo',95);
Sim.nextDay();
const morning = JSON.stringify(Sim.snapshot());
Office.repay();
assert.equal(Office.debt(),0);
const paid = G.cash;
G.sched = G.sched.filter(ev=>ev.type==='collect');
G.time = 840;
Sim.minute();
assert(!NPC.staff().some(a=>a.kind==='collector'));
Sim.restore(JSON.parse(morning));
G.sched = G.sched.filter(ev=>ev.type==='collect');
G.time = 840;
Sim.minute();
assert(NPC.staff().some(a=>a.kind==='collector'));
assert(G.cash < paid-900);
assert.equal(Office.debt(),0);
Office.order(1);
assert.equal(G.flags.order,undefined);
Office.order(0);
reload();
G.career.rank = 4;
Office.order(3);
assert.equal(G.flags.order,0);
Sim.newGame();
for (const e of G.emps) {
  assert.equal(new Set(Array.from({length:5},()=>Sim.askWork(e))).size,5);
}
const before = G.cash;
Market.buy('IBN',8000);
assert(Market.buy('IBN',5000) > 0);
assert(G.market.t.IBN.cost > 12000);
Market.sell('IBN');
assert(G.cash < before);
Market.buy('GOOS',8000);
reload();
assert(G.market.t.GOOS.shares > 0);
assert(Market.buyBonds(10000));
assert(Market.buyBonds(1000));
reload();
assert.equal(G.market.bonds,11000);
assert(!Market.buyBonds(G.cash+1));
assert(!Market.buyBonds(NaN));
assert.equal(Sim.endDay().bonds,11000);
Sim.newGame();
const legacy=JSON.parse(JSON.stringify(Sim.snapshot()));
delete legacy.market.t.GOLD;
Sim.restore(legacy);
for(const id of ['QUAK','GOLD','SLVR','OIL','COPR','RUBR']){
  const count=Market.buy(id,1500);
  assert(count>0);
  reload();
  assert.equal(G.market.t[id].shares,count);
  assert(Market.sell(id)>0);
}
const cash=G.cash;
assert(Market.buyBonds(cash));
assert.equal(G.cash,0);
assert(Math.abs(Sim.endDay().investPnL-cash*0.03-(cash-CFG.START_CASH))<1e-6);
Sim.newGame();
let agent = G.emps.find(e=>e.trait==='spy');
const random = Math.random;
Math.random=()=>0.1;
Sim.turn(agent);
Math.random=random;
assert(agent.doubleAgent);
const id = agent.id;
agent.taskId = 1;
reload();
assert(G.sched.some(ev=>ev.type==='mission'));
G.sched = G.sched.filter(ev=>ev.type==='mission');
G.time+=30;
Sim.minute();
assert.equal(G.flags.intercept,1);
const mole = G.emps.find(e=>e.id!==id);
mole.trait='spy';
Sim.queue({t:G.time,type:'leak',eid:mole.id});
Sim.minute();
assert(mole.evidence && !G.leaks && !G.flags.intercept);
G.emps[id].taskId = 2;
mole.evidence=false;
Sim.nextDay();
G.sched=G.sched.filter(ev=>ev.type==='mission');
G.time = 630;
Sim.minute();
assert(G.emps[mole.id].evidence);
assert.equal(G.emps[id].missionDay,2);
G.emps[id].taskId = 0;
Sim.nextDay();
G.sched=G.sched.filter(ev=>ev.type==='mission');
G.time = 630;
Sim.minute();
assert(G.news.some(n=>n.head.includes('мычит')));
assert.equal(Sim.endDay().spies,G.emps.filter(e=>e.trait==='spy' && !e.doubleAgent).length);
Sim.newGame();
for (let day=1;day<=5;day++) {
  G.phase='day';
  for(;G.time<1080;G.time++){
    Sim.minute();
    NPC.update(0.62);
    for (const d of G.inbox.slice()) if (d.key.startsWith('case_')) Sim.decideDoc(d,true);
  }
  assert(Number.isFinite(Sim.endDay().profit));
  Sim.nextDay();
}
`,context);
console.log('Office simulation OK');

const panel = {classList:dummy, querySelector:()=>null};
context.document = {getElementById:()=>panel, querySelectorAll:()=>[]};
context.Spr = dummy;
vm.runInContext(fs.readFileSync(__dirname+'/../js/ui.js','utf8'),context);
vm.runInContext(`
Sim.newGame();
G.phase='day';
G.career.rank=4;
G.career.due=2;
UI.openPanel('terminal','balance');
const html=()=>document.getElementById('panel').innerHTML;
assert.equal(html().split('data-act="order"').length-1,4);
assert(html().includes('data-act="repay"'));
UI.openPanel('terminal','market');
assert(html().includes('0.8%'));
assert.equal(html().split('data-v="max"').length-1,11);
G.emps[0].doubleAgent=true;
UI.openDossier(G.emps[0]);
assert.equal(html().split('data-act="mission"').length-1,3);
`,context);
console.log('Terminal and dossier OK');
