// Локальный сервер на 8817, Playwright и Chrome. Профиль и слоты временные.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1152,height:710}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    await page.goto('http://127.0.0.1:8817/');
    async function home(rank){
      await page.evaluate(rank=>{
        document.getElementById('title').classList.add('hidden');
        UI.close();UI.closeDialog();
        G.phase='day'; G.time=1079; G.career.rank=rank;
        G.ducks=3400; G.flags.kg=1300; G.flags.defects=62;
        Sim.money(13000,'sales');
        dbg.skip(1);
      },rank);
      await page.click('#b-hear');
      for(let i=0;i<32 && await page.evaluate(()=>G.phase==='board');i++) await page.keyboard.press('Enter');
      await page.click('#b-next');
      await page.waitForSelector('#evening:not(.hidden)');
      await page.waitForTimeout(950);
    }
    await home(0);
    assert.match(await page.textContent('#evening output'),/покупатели/i);
    const frame=()=>page.evaluate(()=>document.getElementById('game').toDataURL());
    const first=await frame();
    await page.waitForTimeout(550);
    assert(first!==await frame());
    for(const key of ['paper','phone','photo','tv','back']) {
      await page.click('[data-view="'+key+'"]');
      if(key==='photo') assert(await page.locator('#evening output img').count());
    }
    await page.click('[data-view="end"]');
    await page.waitForFunction(()=>G.day===2);
    await page.waitForTimeout(1200);
    assert.equal(await page.evaluate(()=>G.mods.quote),3.75);
    await page.setViewportSize({width:667,height:375});
    await page.evaluate(()=>{UI.closeDialog();G.phase='day';UI.openPanel('docs','news');});
    await page.locator('[data-act=respond]').first().click();
    assert(await page.evaluate(()=>G.living.active.some(e=>e.choice)));
    await home(3);
    assert(await page.evaluate(()=>G.living.home.level>=6));
    await page.waitForFunction(()=>G.day===3,null,{timeout:30000});
    await page.waitForTimeout(1200);
    await home(4);
    await page.evaluate(()=>Game.save());
    await page.reload();
    await page.click('#btn-continue');
    await page.waitForFunction(()=>G.day===4);
    assert.deepEqual(errors,[]);
    console.log('Board, apartment, skip, auto, press and reload OK');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
