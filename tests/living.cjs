// node tests/living.cjs
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const stub=new Proxy({},{get:()=>()=>{}});
const slots=new Map();
const localStorage={getItem:k=>slots.get(k),setItem:(k,v)=>slots.set(k,v),removeItem:k=>slots.delete(k)};
const ctx=vm.createContext({UI:stub,World:stub,Sfx:stub,localStorage,assert,console});
for(const name of ['util','data','map','living','news','market','office','content','hire','sim','npc','saves','board'])
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8'),ctx,{filename:name+'.js'});
vm.runInContext(`
let seed=5432;
Math.random=()=> (seed=seed*16807%2147483647)/2147483647;
function reset(){ Sim.newGame(); G.phase='day'; }
function load(){
  const before=JSON.stringify(G.living);
  assert(Sim.save());
  Sim.restore(Saves.read());
  assert.equal(JSON.stringify(G.living),before);
  G.phase='day';
}
function advance(managed=false){
  const r=Sim.endDay(), money=G.cash;
  assert.equal(Sim.endDay(),r);
  assert.equal(G.cash,money);
  if(managed){
    const score=Board.score(r), verdict=Board.getVerdict(r,score);
    assert.notEqual(verdict,'fired','day '+G.day+' score '+score.total);
    Sim.applyVerdict(verdict,score.total);
  } else Sim.applyVerdict('stay',70);
  G.phase='verdict';
  load();
  assert(G.ended);
  Sim.nextDay();
  assert(!G.ended);
}
reset();
const old=JSON.parse(JSON.stringify(Sim.snapshot()));
delete old.living;
delete old.mid.mods.quote;
Sim.restore(old);
assert.equal(G.living.trust,50);
assert(Content.makeDoc('rubber_legit').rows[2][1].includes('3.00'));
old.v=2;delete old.mid;Sim.restore(old);
assert.equal(G.living.active.length,0);
assert.equal(G.cash,old.cash);
advance();
assert(!G.living.active.length);
const trigger={
 rubber(){Content.makeDoc('rubber_legit').approve(); Content.makeDoc('rubber_legit').approve();Sim.phoneAction('rubber');},
 tourism(){G.ducks=3100; G.contracts.legit=true;},
 defect(){G.flags.defects=50;},
 truck(){G.contracts.legit=true;},
 strike(){G.living.waste=90;},
 symbol(){G.living.trust=65;Content.makeDoc('case_museum').approve();},
 alumni(){Sim.fire(G.emps.find(e=>e.trait==='star'));},
 bosses(){G.career.history.push({verdict:'promo'});Content.makeDoc('raise').approve();},
 bubble(){Market.buy('IBN',9000);},
 tech(){Sim.fire(G.emps.find(e=>e.trait==='spy'));},
 spy(){G.flags.fled=true;G.leaks=1;},
 court(){G.flags.exposedGoose=true;},
 duo(){G.emps[0].sanity=20;Living.chat(G.emps[0],G.emps[1]);},
};
for(const key of Object.keys(Living.rules)) for(const help of [true,false]){
  reset();trigger[key]();load();advance();
  const e=G.living.active.find(a=>a.key===key);
  assert(e,key);
  assert(G.news.some(n=>n.story===e.id));
  if(key==='rubber'){
    assert.equal(G.mods.quota,400);assert.equal(G.mods.quote,3.75);
  }
  if(help){
    const money=G.cash;
    Living.respond(e.id);load();Living.respond(e.id);
    assert.equal(G.cash,money-Living.rules[key].cost);
  }
  for(let i=1;i<e.duration;i++){ if(key==='rubber' && !help) G.flags.kg=900; advance(); }
  const end=G.living.archive.find(a=>a.id===e.id);
  assert.equal(end.history.length,e.duration);
  assert.equal(end.result,help?'good':'bad',key);
  if(key==='rubber'){
    assert.equal(G.mods.quote,help?2.7:3.45);
    for(let i=0;i<3;i++)advance();
    assert.equal(G.mods.quote,3);
  }
}
reset();
G.living.trust=65;G.living.city=1;
advance();
assert(G.sched.some(e=>e.key==='city_order'));
Content.makeDoc('city_order').approve();G.ducks=2500;
assert.equal(Sim.endDay().contracts,900);
Sim.applyVerdict('promo',95);
load();assert.equal(G.living.home.level,2);
// В стресс-сценарии совет не завершает карьеру даже при отрицательной кассе.
for(const managed of [true,false]){
  reset();
  let articles=0,max=0,minCash=G.cash,headlines=[],stories=0;
  for(let day=1;day<=30;day++){
    G.phase='day';
    for(;G.time<1080;G.time++){
      Sim.minute();NPC.update(0.62);
      if(managed){
        if(!G.visitor && G.time%20===0){
          const suspect=Sim.present().find(e=>!e.doubleAgent && (e.evidence || e.suspicion>25) && NPC.canCall(e));
          if(suspect) Sim.callIn(suspect);
        }
        if(G.visitor?.state==="visit") {
          const e=G.visitor;
          if(!e.evidence && e.suspicion>25) Sim.search(e);
          if(e.evidence && !e.doubleAgent){Sim.fire(e);Sim.endVisit(e,'fire');}
          else {Sim.soul(e);Sim.endVisit(e,'back');}
        }
        if(G.time===600 && G.career.rank>=3) Office.order(2);
        if(G.time%120===0) {Sim.phoneAction("music");Sim.phoneAction("coffee");}
        if(G.time===560) for(const e of G.living.active) Living.respond(e.id);
        for(const d of G.inbox.slice()){
          if(d.key==='resume' && ['normal','star'].includes(d.cand.trait)) Sim.decideDoc(d,true);
          else if(d.key==="rubber_legit") Sim.decideDoc(d,G.rubber<580);
          else Sim.decideDoc(d,["contract_legit","insurance","city_order","raise","cases_twins","coffee_machine","massage","case_museum","case_parade"].includes(d.key));
        }
      } else {
        for(const d of G.inbox.slice()){
          if(d.key==='resume' && ['normal','star'].includes(d.cand.trait)) Sim.decideDoc(d,true);
          else if(['rubber_legit','contract_legit','insurance','city_order','raise','cases_twins'].includes(d.key)) Sim.decideDoc(d,true);
        }
      }
      if(G.time===750) load();
    }
    for(const n of G.news.filter(n=>['city','filler'].includes(n.key))){
      assert(!headlines.includes(n.head));headlines=[...headlines,n.head].slice(-10);
    }
    articles+=G.news.length;
    max=Math.max(max,G.living.active.length);
    stories+=G.living.edition.length;
    assert(max<=3 && G.living.effects.length<15 && G.news.length<=40);
    assert(Number.isFinite(G.cash) && G.price>0 && G.mods.quote>=2.55);
    advance(managed);
    minCash=Math.min(minCash,G.cash);
  }
  assert(articles>60 && stories>0);
  console.log({managed,rank:G.career.rank,days:30,articles,stories,max,minCash,finalCash:G.cash,trust:G.living.trust,bytes:JSON.stringify(Sim.snapshot()).length});
}
reset();
G.time=1075;
Sim.phoneAction('rubber');
advance();
load();
assert.equal(G.sched.filter(ev=>ev.type==='deliver' && ev.urgent && ev.t===555).length,1);
G.time=555;
Sim.minute();
assert(G.secondGrade>0);
load();
assert(G.secondGrade>0);
reset();
G.flags.kg=1250;
advance();
G.flags.kg=400;
advance();
assert(G.living.active.find(e=>e.key==='rubber').recovered);
`,ctx);
console.log('Living world OK');
