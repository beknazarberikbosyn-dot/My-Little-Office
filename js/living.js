'use strict';
/* Правила остаются в коде. В слот попадают только факты, решения и сроки. */
const Living = (() => {
  const initial = () => ({
    trust:50, city:0, closed:0, recent:[], active:[], archive:[], effects:[],
    edition:[], home:{level:0}, waste:0, completed:0, briefs:[], contacts:{},
  });
  const value = key => G.living.effects.reduce((s,e)=>s+(e[key]||0),0);
  const quote = () => 3*(100+U.clamp(value('supply'),-15,35))/100;
  function morning() {
    const w=G.living;
    // На фестивале город сам создаёт спрос, даже без участия офиса.
    if(G.day%7===4) {
      w.effects.push({demand:5,until:G.day});
      Sim.addNews({head:'На пруду открылась ярмарка №'+Math.ceil(G.day/7),lede:'Гости скупают плавучие сувениры. Спрос сегодня выше на 5%.',img:'pond',tag:'Афиша'});
    }
    G.mods.quote=quote();
    G.mods.coop=G.mods.quote>=3.6 && w.trust>=60 && w.city>0;
    G.mods.quota=G.mods.quote>=3.6 && !G.mods.coop ? 400 : 500;
    G.mods.demand=U.clamp(value('demand'),-10,15);
    G.price*=1+G.mods.demand/100;
    G.mods.pace=1+U.clamp(value('pace'),-10,10)/100;
    for(const n of w.edition) Sim.addNews({...n});
    if(w.trust>=60 && w.city>=1 && !G.sched.some(e=>e.key==='city_order'))
      Sim.queue({type:'doc',key:'city_order',t:600});
  }
  function cityOrder() {
    return {key:'city_order',title:'Заказ городского бассейна',kind:'invoice',from:'Мэрия',sign:'Управление заплывов',
      body:'Для уроков плавания нужны инструкторы, которые точно не утонут. Доплатим за партию по итогам смены.',
      rows:[['План','2 400 уток к 18:00'],['Доплата','$900'],['Срыв','−$250 и потеря доверия']],
      approve(){ G.contracts.city=true; return 'Город ждёт инструкторов.'; },reject:()=> 'Мэрия обойдётся надувными кругами.'};
  }
  function chat(a,b) {
    const key=[a.uid,b.uid].sort().join('/');
    const count=G.living.contacts[key]=(G.living.contacts[key]||0)+1;
    if(count>=2 || Math.min(a.sanity,b.sanity)<35)
      G.flags.pair={name:a.name+' и '+b.name,ids:[a.uid,b.uid],conflict:Math.min(a.sanity,b.sanity)<35};
  }

  // Первое сообщение, промежуточные выпуски, два исхода. Решение доступно до финала.
  const rules={
    rubber:{
      title:'Национальный дефицит резины', img:'storm', priority:9,
      when:f=>f.surge || f.kg>=1250 || f.kg>=1000 && f.stock>700,
      start:'«Кря» скупает каучук. На бирже сырья закончились даже ластики',
      impact:{supply:25}, action:'Создать общий резерв', cost:450,
      steps:['Шинный завод перешёл на выпуск ободов. Каучук отпускают по талонам',
        'Министр промышленности вызывает покупателей резины на ковёр. Ковёр пока тканевый',
        'Репортёры нашли стратегический запас в ванных горожан'],
      recover:f=>f.kg<=500 && f.stock<400,
      good:['Резерв открыт. Поставщики дали «Кря» скидку за экономию',{supply:-10,city:2,trust:5}],
      bad:['Резерв достался ГусьКорп. Остальные платят за срочность',{supply:15,goose:4,trust:-3}],
    },
    tourism:{
      title:'Утиный туризм',img:'pond',priority:5,when:f=>f.made>=G.plan && (f.fulfilled || f.civic || G.living.completed>=2),
      start:'На проходной выстроилась очередь за автографом утки',action:'Открыть экскурсионное бюро',cost:380,
      impact:{demand:5},steps:['Гостиницы ввели тариф «с ванной». Душевые стоят пустыми'],
      recover:f=>f.civic,good:['Запущен поезд «Пляж — конвейер». Билеты пищат',{demand:12,trust:5,city:1}],
      bad:['Автобусы уехали на гусиную ферму. Там есть парковка',{demand:-4,goose:2}],
    },
    defect:{
      title:'Бракованная партия',img:'duck',priority:10,when:f=>f.defects>=45 || f.defects>=30 && f.downtime>=40,
      start:'Покупатели требуют объяснить, почему утки плавают на боку',impact:{trust:-4,demand:-4},
      action:'Объявить отзыв',cost:400,steps:['В лаборатории пытаются отличить брак от синхронного плавания'],
      recover:f=>f.recall,good:['Отзыв принят. Покупателям вернули уток в вертикальном положении',{trust:7,demand:3}],
      bad:['Магазины вернули партию за счёт завода',{cash:-650,trust:-6,demand:-7}],
    },
    truck:{
      title:'Исчезновение фургона',img:'tower',priority:7,when:f=>f.breach || f.fulfilled && f.made>3400,
      start:'Фургон с утками исчез между складом и проходной',action:'Оплатить поиск по накладным',cost:220,
      steps:['Диспетчер слышит в трубке тысячи свидетелей. Все пищат одновременно'],
      recover:f=>f.fulfilled,good:['Фургон нашёлся в очереди на мойку. Страховая возместит простой',{cash:420,trust:3}],
      bad:['Груз признан бесхозным. Сеть магазинов сменила перевозчика',{cash:-350,city:-1,demand:-4}],
    },
    strike:{
      title:'Забастовка уборщиков',img:'shredder',priority:6,when:()=>G.living.waste>=85,
      start:'Дворники сложили из утиных коробок вторую ратушу',impact:{pace:-5},action:'Оплатить переработку',cost:300,
      steps:['Мэрия ведёт переговоры через щель для макулатуры'],recover:f=>f.civic,
      good:['Картон пошёл на билеты. Дворники вернулись на маршрут',{trust:4,city:2,pace:3}],
      bad:['Введён сбор за каждую лишнюю коробку',{cash:-480,city:-1,pace:-4}],
    },
    symbol:{
      title:'Герб города',img:'pond',priority:4,when:f=>G.living.trust>=65 && (f.civic || G.living.home.ducks),
      start:'На эскизе нового герба лев уступил место утке',action:'Подарить городу права',cost:150,
      steps:['Геральдисты спорят, с какой стороны у пищалки парадный вход','Ратуша заказала жёлтую краску на весь бюджет'],
      recover:f=>f.cityOK,good:['Утку выбрали символом города. Лев возглавил отдел жалоб',{city:3,trust:5,demand:8}],
      bad:['Герб остался без клюва. Мэрия отказалась платить роялти',{city:-2,trust:-2}],
    },
    alumni:{
      title:'За проходной',img:'hire',priority:8,when:f=>f.ex && (f.turnover>=2 || f.star || f.conflict),
      start:'{name} в прямом эфире рассказывает о жизни в «Кря»',action:'Опубликовать извинения',cost:180,
      steps:['«Записки из-под стола» возглавили книжный рейтинг. Автор — {name}'],
      recover:f=>f.severance,good:['{name} открывает школу наставников при фабрике',{trust:7,pace:5}],
      bad:['{name} ведёт расследования на первом канале. Начали с «Кря»',{trust:-8,goose:3}],
    },
    bosses:{
      title:'Кризис руководства',img:'board',priority:5,when:f=>f.promotions>=2 && (f.low>=2 || f.raised || f.turnover>=2),
      start:'На каждого уставшего работника назначили по начальнику',impact:{pace:-4},
      action:'Упразднить лишние визы',cost:260,steps:['Первую подпись на отмену подписей поставили вчера. Осталось сорок'],
      recover:f=>f.low===0 && G.bonuses>0,good:['Совещания сократили до одного кивка',{pace:8,trust:3}],
      bad:['Для борьбы с очередью создан отдел очередей',{pace:-7,trust:-3}],
    },
    bubble:{
      title:'Пузырь на бирже',img:'chart_down',priority:6,when:f=>f.volume>=8000 || f.swing>25 && f.invested>3000,
      start:'Заводские деньги хлынули на биржу. Брокеры арендуют третий этаж',impact:{stock:3},
      action:'Раскрыть финансовую отчётность',cost:320,steps:['В оценку фабрики включили будущих утят','Аудиторы просят показать хотя бы одно яйцо'],
      recover:f=>f.bonds>=3000 && !f.debt && f.profit>=0,
      good:['После проверки рынок остыл без паники',{stock:-2,trust:4}],
      bad:['Бумажные миллионы растаяли. Биржа пересчитала активы фабрики',{stock:-10,trust:-4,demand:-3}],
    },
    tech:{
      title:'Война пищалок',img:'goose',priority:7,when:f=>f.fake || f.caught || f.leaks>=2,
      start:'«Кря» и ГусьКорп одновременно патентуют тишину между двумя писками',
      action:'Зарегистрировать прототип',cost:360,steps:['Гусев представил опытный образец. Прессу попросили заткнуть уши'],
      recover:f=>f.defended && !f.leaks,good:['Патент остался у «Кря». Гусев переходит на свист',{goose:-5,pace:5,trust:3}],
      bad:['ГусьКорп первой вышла на полки магазинов',{goose:5,demand:-5}],
    },
    spy:{
      title:'Сорванная операция',img:'spy',priority:9,when:f=>f.fled || f.leaks && f.failed,
      start:'Секретная операция «Тише воды» попала в утренний эфир',action:'Провести независимую проверку',cost:340,
      steps:['Газета опубликовала схему охраны. На схеме один кот'],
      recover:f=>f.defended && !f.leaks,good:['Канал утечки закрыт. Кот получил допуск',{trust:5,goose:-3}],
      bad:['Архив чертежей поступил в продажу вместе с ксероксом',{trust:-6,goose:4,stock:-4}],
    },
    court:{
      title:'«ГусьКорп» против «Кря»',img:'tape',priority:11,when:f=>f.exposed,
      start:'Гусев готовит иск из-за записи переговоров',action:'Передать редакции оригинал',cost:120,
      steps:['Суд заслушал обе стороны записи, включая сторону Б'],
      recover:f=>f.won,good:['Архив суда подтвердил подлинность записи. Гусев отзывает претензии',{trust:5,city:1,goose:-3}],
      bad:['Публичные слушания закончились в пользу ГусьКорп',{trust:-5,city:-1,goose:3}],
    },
    duo:{
      title:'У кулера',img:'hire',priority:4,when:f=>f.pair && (f.pair.conflict || f.raised || f.low || G.bonuses),
      start:'{name} спорят о том, кому принадлежит идея складной утки',action:'Организовать совместную мастерскую',cost:280,
      steps:['{name} делят чертёж. Бухгалтерия настаивает на делении вдоль'],
      recover:(f,e)=>e.ids.every(id=>Sim.present().some(a=>a.uid===id && a.sanity>50 && (a.bonus || a.raised))),
      good:['{name} открывают конструкторское бюро. Первая лицензия у «Кря»',{pace:6,trust:4}],
      bad:['Патентный спор расколол отдел. Кулер переехал в коридор',{pace:-5,trust:-2}],
    },
  };
  // Подсказки о решениях в других системах. Прямой ответ редакции необязателен.
  const hints={
    rubber:'Снизьте закупки до 500 кг и остаток на складе ниже 400 кг.',
    tourism:'Поддержите городскую инициативу или благотворительность.',
    defect:'Согласуйте замену партии, если поступит запрос магазина.',
    truck:'Подтвердите маршрут новой успешной поставкой.',
    strike:'Договоритесь с городом через социальный проект.',
    symbol:'Выполните заказ мэрии.',
    alumni:'Выплатите компенсацию по претензии.',
    bosses:'Премируйте команду и удержите рассудок каждого от 40.',
    bubble:'Закройте долг, избегайте убытков и вложите от $3 000 в облигации.',
    tech:'Защитите чертежи и завершите смену без утечек.',
    spy:'Добудьте доказательства и не допустите новых утечек.',
    court:'Отклоните предложение Гусева о компенсации.',
    duo:'Поддержите обоих коллег премиями или повышением и поднимите рассудок выше 50.',
  };
  function facts() {
    const w=G.living, a=G.flags, c=G.contracts;
    const team=Sim.present(), past=w.recent.slice(-2);
    const left=[...new Set([...G.emps,...G.alumni])].filter(e=>e.leftDay===G.day && e.trait!=='spy');
    const ex=left.find(e=>e.trait==='star') || left[0];
    const cityOK=c.city && G.ducks>=2400;
    const fulfilled=Number(!!c.legit && G.ducks>=600)+Number(!!cityOK);
    const breach=!!(c.fake || c.legit && G.ducks<600 || c.city && !cityOK);
    const caught=G.spiesCaught, fake=G.news.some(n=>['fake_blueprint','double_agent'].includes(n.key));
    const low=team.filter(e=>e.sanity<40).length;
    const made=Math.floor(G.ducks);
    const f={
      surge:past.length===2 && a.kg>=1000 && a.kg>past[0].kg+past[1].kg, downtime:a.downtime||0, kg:a.kg||0, stock:Math.floor(G.rubber), made, defects:Math.floor(a.defects||0),
      fulfilled, breach, cityOK, civic:!!(a.civic || G.ledger.charity || cityOK), recall:a.recall,
      low, raised:a.raised, pair:a.pair, ex:ex && ex.name+' '+ex.surname, star:ex?.trait==='star',
      turnover:left.length+past.reduce((s,p)=>s+p.left,0), conflict:low>=3 || a.pair?.conflict,
      promotions:G.career.history.slice(-4).filter(h=>h.verdict==='promo').length+Number(!!a.raised)+past.filter(p=>p.raised).length,
      leaks:G.leaks, caught, fake, defended:caught || fake || a.blocked || team.some(e=>e.evidence),
      failed:team.some(e=>e.searched && e.trait==='spy' && !e.evidence), fled:a.fled,
      exposed:a.exposedGoose, won:a.won, severance:a.severance,
      invested:Market.stocksValue(), volume:a.volume||0, bonds:G.market.bondsDone||0, debt:Office.debt(),
      swing:Math.max(...Object.values(G.market.t).filter(k=>k.shares).map(k=>100*Math.abs(k.price/k.open-1)),0),
      profit:G.cash+Market.stocksValue()-Office.debt()-G.dayStart,
    };
    w.recent=[...past,{left:left.length,raised:a.raised,kg:f.kg}];
    w.completed+=fulfilled;
    w.waste=Math.min(150,w.waste+Math.ceil(made/100)+NPC.litter().length);
    const ids=new Set(team.map(e=>String(e.uid)));
    for(const key of Object.keys(w.contacts)) if(!key.split('/').every(id=>ids.has(id))) delete w.contacts[key];
    return f;
  }
  const units={supply:'% к сырью',demand:'% к спросу',pace:'% к темпу',stock:'% QUAK',goose:'% GOOS',trust:' доверия',city:' к отношениям с мэрией',cash:' $'};
  function apply(fx,days) {
    const w=G.living;
    if(fx.cash) Sim.money(fx.cash,'contracts');
    if(fx.stock) Market.jump('QUAK',fx.stock);
    if(fx.goose) Market.jump('GOOS',fx.goose);
    w.trust=U.clamp(w.trust+(fx.trust||0),0,100);
    w.city=U.clamp(w.city+(fx.city||0),-5,5);
    if(fx.supply || fx.demand || fx.pace) w.effects.push({...fx,until:G.day+days});
  }
  function advance(e,f) {
    const w=G.living, r=rules[e.key];
    const stage=++e.stage, done=stage===e.duration;
    if(stage>1 && r.recover(f,e)) e.recovered=true;
    if(e.key==='court' && G.flags.settled) e.settled=true;
    const helped=(e.choice || e.recovered) && !e.settled;
    let [head,fx]=done ? (helped?r.good:r.bad) : stage===1 ? [r.start,r.impact||{}] :
      [r.steps[stage-2],helped && !e.relief ? {trust:1} : {}];
    if(stage>1 && helped) e.relief=true;
    if(e.key==='rubber' && stage===3 && !helped && w.trust<40) {
      head='Инспекция оштрафовала «Кря» за накопление сырья';
      fx={cash:-300,city:-1};
    }
    if(e.key==='court' && e.settled && done) head='Мировая подписана. Гусев распорядился обрамить извинения';
    if(e.key==='alumni' && done && !helped && e.star) {
      head='{name} запускает собственную фабрику и ведёт деловое шоу';
      fx={trust:-4,demand:-6};
    }
    apply(fx,done?3:e.duration-1);
    const change=Object.entries(fx).map(([k,v])=>(v>0?'+':'')+v+units[k]).join(', ');
    const response=helped ? (e.choice ? '«Кря» приняла меры. ' : 'Смена курса дала результат. ') :
      w.trust<40 ? 'Горожане требуют проверки. ' : 'Редакция следит за развитием событий. ';
    const tip=!done && !helped && !e.settled ? ' '+hints[e.key] : '';
    const n={head:head.replace('{name}',e.name),img:r.img,prio:r.priority,story:e.id,
      tag:(stage===1?'С места событий':'Продолжение')+' · '+stage+'/'+e.duration,
      lede:r.title+'. '+response+change+(fx.supply || fx.pace || fx.demand ? ' (на '+(done?3:e.duration-1)+' дн.)':'')+tip,
      tone:done ? helped?'good':'warn':'neutral'};
    e.history.push({day:G.day,head:n.head,fx});
    w.edition.push(n);
    if(done) {
      if(e.key==='duo' && helped) {
        // Навык остаётся с человеком, даже если его стол займёт другой сотрудник.
        for(const uid of e.ids) {
          const person=G.emps.find(a=>a.uid===uid && !a.vacant && !a.fired && !a.quit);
          if(person) person.skill+=2;
        }
        n.lede+=' Участникам мастерской в штате +2 к навыку.';
      }
      e.result=helped?'good':'bad';
      e.end=G.day;
      w.archive.push(e);
      if(helped && ['tourism','symbol'].includes(e.key)) w.home.ducks=true;
    }
  }
  function close(notes) {
    const w=G.living;
    if(w.closed>=G.day) return;
    w.closed=G.day;
    w.effects=w.effects.filter(x=>x.until>G.day);
    w.edition=[];
    const f=facts();
    if(G.contracts.city) {
      apply(f.cityOK?{cash:900,city:1,trust:3}:{cash:-250,city:-1,trust:-2});
      notes.push(f.cityOK?'Мэрия приняла заказ, +$900.':'Городской заказ сорван, −$250.');
    }
    apply({trust:(f.civic?4:0)+f.fulfilled+(f.made>=G.plan && !f.defects?1:0)
      -Math.min(4,G.leaks*2)-G.innocentFired*3-(f.breach?2:0)-(G.flags.raid || G.flags.bribe?4:0)
      -(G.ledger.interest<-400?2:0)+(f.caught?2:0),city:f.civic?1:0});
    for(const e of w.active) advance(e,f);
    w.active=w.active.filter(e=>!e.end);
    w.archive=w.archive.slice(-24);
    const candidates=Object.keys(rules).filter(k=>!w.active.some(e=>e.key===k) &&
      !w.archive.some(e=>e.key===k && G.day-e.end<10) && rules[k].when(f))
      .sort((a,b)=>rules[b].priority-rules[a].priority);
    for(const key of candidates.slice(0,3-w.active.length)) {
      const r=rules[key];
      const e={key,id:key+'-'+G.day,category:key==='strike'?'city':key==='duo' || key==='alumni'?'staff':'company',stage:0,duration:r.steps.length+2,history:[],
        name:key==='duo'?f.pair.name:f.ex,star:key==='alumni' && f.star,ids:key==='duo'?f.pair.ids:undefined};
      if(key==='strike') w.waste=0;
      if(key==='duo') delete w.contacts[e.ids.slice().sort().join('/')];
      w.active.push(e);
      advance(e,f);
    }
    w.edition.sort((a,b)=>a.prio-b.prio);
    if(w.trust>=70) w.home.gift=true;
    w.home.tired=G.firedCount>=2 || f.profit<0 || f.low>=4;
    w.home.weather=['Ясно','Дождь','Туман','Ясно','Снег'][(G.day-1)%5];
    notes.push('Общественное доверие '+w.trust+'/100. Брак: '+f.defects+'. Сюжеты в газете: '+w.active.length+'.');
  }
  function respond(id) {
    const e=G.living.active.find(x=>x.id===id);
    if(!e || e.choice || e.recovered || e.settled || G.phase!=='day') return;
    const r=rules[e.key];
    if(G.cash<r.cost) return Sim.toast('Недостаточно средств.','bad');
    Sim.money(-r.cost,'office');
    e.choice=G.day;
    Sim.addNews({head:r.title+' — решение принято',lede:r.action+'. Бюджет '+U.money(r.cost)+'. Продолжение в следующем выпуске.',tag:'Пресс-служба',img:r.img});
  }
  function panel() {
    const w=G.living;
    return '<div class="city-strip">Доверие '+w.trust+'/100 · Мэрия '+w.city+' · Спрос '+(G.mods.demand||0)+'% · Госзаказ от 60 доверия и +1 мэрии'+
      w.active.map(e=>{
        const r=rules[e.key];
        return '<div>'+r.title+' · '+e.stage+'/'+e.duration+' '+(e.settled?'Мировая заключена':e.choice || e.recovered?'Меры приняты':
          '<button class="btn" data-act="respond" data-id="'+e.id+'">'+r.action+' · '+U.money(r.cost)+'</button>')+'</div>';
      }).join('')+'</div>';
  }
  return {initial,quote,morning,close,respond,panel,chat,cityOrder,rules};
})();
