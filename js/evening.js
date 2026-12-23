'use strict';
/* Один фон на вечер, поверх него — погода, персонаж и эфир. */
const Evening = (() => {
  const R=Spr.R, ink='#261e30', gold='#ffce72';
  const box=document.getElementById('evening'), text=box.querySelector('output');
  const look={skin:'#efb17c',hair:'#472b2b',hairStyle:'short',shirt:'#e4d6b9',pants:'#35314c',tie:'#bc5440'};
  let room,elapsed,mode,channel,stories,images,home,finish;
  function bevel(x,y,w,h,c) {
    R(x,y,w,h,ink); R(x+1,y+1,w-2,h-2,c);
    R(x+1,y+1,w-2,1,U.shade(c,32)); R(x+1,y+h-3,w-2,2,U.shade(c,-25));
  }
  function glow(g,x,y,r,c) {
    const light=g.createRadialGradient(x,y,1,x,y,r);
    light.addColorStop(0,c); light.addColorStop(1,c.slice(0,7)+'00');
    R(x-r,y-r,r*2,r*2,light);
  }
  function plant(x,y) {
    for(let j=0;j<3;j++){
      const h=25+j*9;
      R(x+j*4,y-h,2,h,'#364032');
      for(let i=0;i<5;i++){
        const a=x+j*4+(i%2?0:-9),b=y-h+i*5;
        R(a,b,10,4,'#203336'); R(a+1,b-1,8,3,'#517452'); R(a+2,b-1,5,1,'#98a851');
      }
    }
    bevel(x-6,y,22,17,'#b55a41'); bevel(x-8,y-2,26,6,'#dd8952');
  }
  function frame(x,y,award) {
    bevel(x,y,26,30,'#693534'); R(x+3,y+3,20,24,'#ffe1a2');
    if(award){
      R(x+7,y+7,12,2,'#814431'); R(x+9,y+11,8,1,'#814431');
      R(x+10,y+17,6,7,'#ae4931'); R(x+9,y+15,8,5,'#d7902d'); R(x+10,y+15,5,2,gold);
    } else {
      R(x+5,y+5,16,18,'#5690ac'); R(x+5,y+15,16,8,'#3c5868'); Spr.duck(x+7,y+10);
    }
  }
  function skyline(x,w) {
    bevel(x-5,20,w+10,100,'#563440');
    Spr.ramp(x,25,w,89,'#17183d',home.weather==='Ясно'?'#d97e77':'#626c91',4);
    for(let j=0;j<49;j++) R(x+(j*43)%w,26+(j*j*7)%44,1,1,'#ffe6a7');
    for(let i=-7;i<=7;i++){
      const l=Math.round(Math.sqrt(49-i*i));
      R(x+30-l,43+i,l*2,1,'#ffe2a1');
    }
    for(let j=0;j<2;j++) for(let i=0;i<w;i+=16){
      const y=60+(i*7+G.day*3+j*13)%29+j*14;
      const c=j?'#202039':'#424164';
      R(x+i,y,16,114-y,c); R(x+i+3,y-4,8,4,c);
      for(let b=y+4;b<111;b+=6) for(let a=2;a<15;a+=5)
        R(x+i+a,b,2,3,(a*b+i+j)%5<2?'#efb472':'#66618a');
    }
    for(let i=0;i<w;i+=48) bevel(x+i,23,5,94,'#523844');
    bevel(x,54,w,4,'#593b44'); bevel(x-9,114,w+18,7,'#ad6e4e');
    for(const s of [-1,1]) for(let i=0;i<6;i++){
      const a=x+(s===1?w:0)+s*(i*4-9);
      const c=['#713645','#a5524c','#874043'][i%3];
      R(a,18,5,105+i%3*3,c); R(a,21,1,97,'#512739'); R(a,84,5,4,gold);
    }
    bevel(x-19,14,w+38,5,'#986044');
  }
  function sofa(level) {
    const c=level>=6?'#426465':level>=3?'#95514a':'#825039';
    const left=level>=3?84:104;
    bevel(left+6,186,9,17,'#683b32'); bevel(226,186,9,17,'#683b32');
    bevel(left,141,244-left,54,c);
    for(let i=left+7;i<225;i+=20) {
      R(i,153,3,3,U.shade(c,-25)); R(i,156,3,1,U.shade(c,32));
    }
    bevel(left,176,244-left,13,U.shade(c,12));
    for(const a of [left-4,226]) bevel(a,162,21,35,c);
    if(level>=2) {
      bevel(194,155,25,22,'#d49349');
      for(let i=0;i<5;i++) R(198+i*4,158,2,15,'#994638');
    }
  }
  function background() {
    const cv=document.createElement('canvas');
    cv.width=W; cv.height=H;
    const g=cv.getContext('2d'); Spr.use(g);
    const l=home.level;
    Spr.ramp(0,0,W,192,l>=5?'#274049':'#583545',l>=5?'#65716a':'#9b5a46',5);
    for(let i=0;i<W;i+=12) R(i,0,2,185,'#ffdb9a0d');
    for(let y=184;y<H;y+=9) for(let x=-(y*7%53);x<W;x+=53){
      R(x,y,53,9,ink);R(x,y,52,8,(x+y)%3?'#764032':'#834932');
      R(x+2,y+1,48,1,'#b66a4144'); R(x+7,y+4,22,1,'#49243b44');
    }
    bevel(0,176,W,10,'#633337'); bevel(0,0,W,9,'#754137');
    const margin=l>=6?0:l>=3?16:32;
    for(const a of [0,W-margin]) if(margin) {
      R(a,0,margin,H,'#291d30'); R(a+4,0,margin-8,H,'#382336');
    }
    const w=l>=5?224:l>=2?176:128;
    skyline(155-(w-128)/2,w);
    bevel(97,204,288,46,l>=4?'#33545d':'#883e40');
    for(let i=100;i<380;i+=8) for(const y of [207,242]) R(i,y,4,4,'#dda45c');
    for(let i=108;i<375;i+=20) for(let j=-4;j<=4;j++) R(i-Math.abs(j),226+j,2*Math.abs(j)+1,1,'#dc965544');
    R(74,191,177,14,'#21142b77');
    sofa(l);
    // Торшер с бахромой
    R(67,119,4,80,ink); R(68,119,1,80,gold); bevel(55,197,28,5,'#aa6041');
    for(let i=0;i<28;i++){
      const a=12+Math.floor(i/4);
      R(69-a,99+i,a*2,1,i<3?'#98432e':'#ffc462'); R(60,99+i,4,1,'#ee9044');
    }
    for(let i=51;i<88;i+=4) R(i,127,2,4,'#e78a35');
    glow(g,69,122,105,'#ffaf3980');
    bevel(300,168,114,33,l>=4?'#774537':'#5b3432');
    for(let i=304;i<410;i+=36){ bevel(i,172,34,23,'#914939'); R(i+13,177,8,2,gold); }
    plant(422,185);
    const shelf=l>=6?362:325;
    bevel(shelf,85,76,6,'#a86141');
    for(let i=0;i<6;i++) bevel(shelf+i*5,66+i%3*3,6,19-i%3*3,['#aa4e3c','#588587','#e39646'][i%3]);
    if(l>=1 || home.ducks) Spr.duck(shelf+37,76);
    if(home.ducks){ Spr.duck(shelf+49,76,true); Spr.duck(shelf+61,76,false,true); }
    if(l>=3) frame(49,44,false);
    if(l>=4) frame(79,44,true);
    if(l>=7) plant(10,183);
    if(home.gift) { frame(395,36,true); Spr.duck(403,49); }
    // Стол, письма и чашка
    for(const i of [192,272]) bevel(i,221,6,14,'#693533');
    bevel(182,210,107,15,'#b37044');
    if(home.tired) for(let i=0;i<3;i++){
      R(211+i*2,207-i*2,25,5,'#fff0c3'); R(213+i*2,208-i*2,15,1,'#847474');
    }
    R(253,202,11,9,'#f8deaf'); R(254,202,9,2,'#62312a'); R(264,204,3,4,'#f8deaf');
    glow(g,250,106,154,'#6075c529');
    return cv;
  }
  function weather(t) {
    const w=home.level>=5?224:home.level>=2?176:128, x=155-(w-128)/2;
    if(home.weather==='Туман') R(x+15,62,w-30,50,'#c9cedc55');
    if(['Дождь','Снег'].includes(home.weather)){
      const rain=home.weather==='Дождь';
      for(let i=0;i<70;i++){
        const a=(i*37+Math.floor(t*(rain?15:3)))%(w-30)+15;
        const y=26+(i*19+Math.floor(t*(rain?90:13)))%81;
        if(a%48>4 && (y<49 || y>57)) R(x+a,y,rain?1:2,rain?5:2,'#d7f2ff9a');
      }
    }
  }
  function render(g,dt) {
    elapsed+=dt;
    if(finish && elapsed>=16 && !mode) return end();
    g.drawImage(room,0,0); Spr.use(g);
    const t=elapsed;
    weather(t);
    const big=home.level>=4, wide=home.level>=7;
    const width=wide?120:big?96:72, height=wide?70:big?56:42;
    const x=355-width/2,y=159-height;
    bevel(x-5,y-5,width+(big?10:19),height+14,big?'#373146':'#764a3b');
    if(!big) for(let i=0;i<2;i++) bevel(x+width+3,y+6+i*10,7,7,'#cfa277');
    const i=mode==='tv'?channel:Math.floor(t/5)%stories.length;
    if(images[i].naturalWidth) g.drawImage(images[i],x,y,width,height);
    for(let j=0;j<height;j+=3) R(x,y+j,width,1,'#081b3529');
    R(x+width-4,163,3,2,'#9af29b');
    glow(g,350,148,118,Math.sin(t*5)>0?'#70d5ff42':'#70d5ff32');
    const pose=mode || ['tv','cup','paper','phone','tv'][Math.floor(t/3)%5];
    const tired=home.tired && pose==='tv';
    g.save(); g.scale(3,3);
    Spr.person(53,61+(Math.sin(t*2)>0.9?1:0),look,{sit:true,dir:pose==='tv'?'right':'down',
      arms:pose==='paper'?'docs':pose,mood:tired?'sleep':G.career.last==='promo'?'happy':'normal'});
    g.restore();
    for(let j=0;j<3;j++) R(256+Math.sin(t*3+j)*2,199-(t*6+j*4)%12,2,2,'#fff8cf66');
    if(!mode && text.dataset.story!==stories[i].head) {
      text.dataset.story=stories[i].head;
      text.textContent='КРЯ ТВ   ·   '+stories[i].head;
    }
  }
  function select(key) {
    if(key==='end') return end();
    if(key==='tv') channel=(channel+1)%stories.length;
    delete text.dataset.story;
    mode=key==='back'?'':key;
    const n=stories[channel];
    if(key==='tv') text.textContent='КРЯ ТВ · '+n.head+' — '+n.lede;
    if(key==='paper') text.textContent=stories.map(n=>n.head+' — '+n.lede).join('\n\n');
    if(key==='photo') {
      text.replaceChildren();
      for(const h of G.career.history.slice(-7).reverse()) {
        const row=document.createElement('div'), photo=new Image();
        photo.src=News.art(h.verdict==='promo'?'board':h.ducks>=h.plan?'duck':'tower');
        row.append(photo,'День '+h.day+' · '+h.ducks+' уток · '+h.score+' из 100');
        text.append(row);
      }
    }
    if(key==='phone') text.textContent='Секретарь · '+(G.living.active.length?'Завтра загляните в газету. Ждут ответа: '+G.living.active.map(e=>Living.rules[e.key].title).join(', '):'До завтра!')+'\n'+G.lastReport.notes.join('\n');
    box.classList.toggle('reading',!!mode);
    text.scrollTop=0;
  }
  function end() {
    if(!finish) return;
    const next=finish;
    finish=null; box.classList.add('hidden'); next();
  }
  function start(next) {
    home=G.living.home;
    finish=next; elapsed=0; mode=''; channel=0;
    stories=[...G.living.edition.slice().reverse(),...G.news.filter(n=>!n.story)].slice(0,8);
    if(!stories.length) stories.push(News.make('recap',{ducks:Math.floor(G.ducks),plan:G.plan,ok:G.ducks>=G.plan}));
    images=stories.map(n=>{const im=new Image(); im.src=News.art(n.img); return im;});
    room=background();
    delete text.dataset.story;
    box.querySelector('header').textContent='Дома   ·   День '+G.day+'   ·   '+home.weather+'   ·   '+Sim.RANKS[G.career.rank];
    box.classList.remove('hidden','reading');
    G.phase='evening';
  }
  box.onclick=e=>{ if(e.target.dataset.view) select(e.target.dataset.view); };
  return {render,start,end};
})();
