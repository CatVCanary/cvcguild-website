import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
try {
  await fs.mkdir('camp-review',{recursive:true});
  for (const width of [1440,393]) {
    const page=await browser.newPage({viewport:{width,height:width===393?852:1000}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8000/game-house/',{waitUntil:'networkidle'});
    assert.equal(await page.locator('.camp-floor .camp-table').count(),10);
    assert.equal(await page.locator('.camp-directory-list a').count(),10);
    assert.equal(await page.locator('.camp-floor .camp-table:visible').count(),10);
    assert.ok(await page.locator('.camp-scene-art').evaluateAll(imgs=>imgs.length===2&&imgs.every(img=>img.complete&&img.naturalWidth>0)));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'arrival overflow');
    await page.screenshot({path:'camp-review/arrival-'+width+'.png',fullPage:true});
    await page.locator('.camp-table[href="#play-senet"]').click();
    await page.locator('#senet-hosts').waitFor({state:'visible'});
    assert.equal(await page.locator('#extra-title').textContent(),'Senet');
    assert.equal(await page.locator('#extra-board-frame canvas').count(),1);
    const board=await page.locator('#extra-board-frame').boundingBox(), controls=await page.locator('.extra-console').boundingBox();
    assert.ok(board.y<controls.y,'board precedes controls');
    assert.ok(board.width<=width,'board fits viewport');
    await page.locator('#lesson-next').click();
    assert.match(await page.locator('#lesson-step').textContent(),/2 of 9/);
    await page.locator('#extra-actions button').first().click();
    const before=await page.evaluate(()=>ExtraTables.campSnapshot());
    assert.equal(before.phase,'move');
    await page.locator('#lesson-hint').click();
    assert.match(await page.locator('#lesson-hint-text').textContent(),/available action/);
    const after=await page.evaluate(()=>ExtraTables.campSnapshot());
    assert.deepEqual(before,after,'hint may not mutate match');
    await page.locator('#extra-actions button').first().click();
    assert.notEqual((await page.evaluate(()=>ExtraTables.campSnapshot())).revision,before.revision);
    assert.ok(await page.locator('#host-question').isDisabled(),'unconfigured AI must not masquerade as live');
    assert.equal(await page.locator('#host-chat-form').isVisible(),false);
    assert.equal(await page.locator('footer .footer-guild-mark img').count(),1);
    const savedBefore=await page.evaluate(()=>ExtraTables.campSnapshot());
    await page.locator('#practice-toggle').click();
    assert.equal((await page.evaluate(()=>ExtraTables.campSnapshot())).practice,true);
    await page.locator('#extra-actions button').first().click();
    await page.locator('#practice-toggle').click();
    const savedAfter=await page.evaluate(()=>ExtraTables.campSnapshot());
    assert.equal(savedAfter.practice,false);
    assert.deepEqual(savedAfter.pieces,savedBefore.pieces);
    assert.deepEqual(savedAfter.pending,savedBefore.pending);
    assert.equal(savedAfter.turn,savedBefore.turn);
    assert.equal(savedAfter.phase,savedBefore.phase);
    assert.match(await page.locator('#practice-status').textContent(),/saved match untouched/);
    await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});
    await page.screenshot({path:'camp-review/senet-'+width+'.png',fullPage:true});
    await page.locator('#extra-game .back-link').click();
    await page.locator('.camp-table[href="#play-ur"]').click();
    await page.locator('#extra-title').waitFor({state:'visible'});
    assert.match(await page.locator('#extra-title').textContent(),/Royal Game of Ur/);
    assert.equal(await page.locator('#senet-hosts').isVisible(),true);
    await page.locator('#extra-game .back-link').click();
    assert.equal(await page.locator('#hounds-set [data-peg-hole]').count(),59);
    assert.equal(await page.locator('#hounds-set [data-piece="hound-peg"]').count(),5);
    assert.equal(await page.locator('#hounds-set [data-piece="jackal-peg"]').count(),5);
    assert.equal(await page.locator('#roman-set [data-roman-mark]').count(),36);
    assert.equal(await page.locator('#roman-set [data-piece="roman-dark"]').count(),15);
    assert.equal(await page.locator('#roman-set [data-piece="roman-light"]').count(),15);
    for(const [key,title] of [['hounds',/Hounds and Jackals/],['ludus',/Duodecim/]]){
      await page.locator('.camp-table[href="#play-'+key+'"]').click();
      await page.locator('#extra-title').waitFor({state:'visible'});
      assert.match(await page.locator('#extra-title').textContent(),title);
      await page.locator('#extra-actions button').first().click();
      await page.locator('#extra-game .back-link').click();
    }
    // Every illustration links to the real game, including the second pavilion.
    for(const key of ['pachisi','chaupar','yut','slahal','astragaloi']){
      const link=page.locator('.camp-table[href="#play-'+key+'"]');
      await link.scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
      const scroll=await page.locator('#camp-pan').evaluate(e=>e.scrollLeft);
      await link.click();
      await page.locator('#senet-hosts').waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>ExtraTables.campSnapshot().game),key);
      await page.locator('#lesson-next').click();
      assert.match(await page.locator('#lesson-step').textContent(),/^2 of /);
      await page.locator('#extra-actions button').first().click();
      await page.locator('#extra-game .back-link').click();
      await page.waitForTimeout(100);
      assert.ok(Math.abs(await page.locator('#camp-pan').evaluate(e=>e.scrollLeft)-scroll)<5,'return-to-table position');
    }
    await page.locator('.camp-table[href="#play"]').click();
    await page.locator('#morris-host-mount #senet-hosts').waitFor({state:'visible'});
    const original=await page.evaluate(()=>CampMorris.snapshot());
    await page.locator('#practice-toggle').click();
    assert.equal((await page.evaluate(()=>CampMorris.snapshot())).practice,true);
    await page.locator('.point.legal').first().click();
    await page.locator('#practice-toggle').click();
    assert.deepEqual((await page.evaluate(()=>CampMorris.snapshot())).pieces,original.pieces);
    await page.locator('#lesson-next').click();
    assert.match(await page.locator('#lesson-step').textContent(),/^2 of /);
    await page.locator('#game .back-link').click();
    const rail=page.locator('#camp-pan');
    await rail.evaluate(e=>e.scrollTo({left:0,behavior:'instant'}));
    await page.waitForTimeout(60);
    await page.locator('.pan-right').click();
    await page.waitForTimeout(500);
    assert.ok(await rail.evaluate(e=>e.scrollLeft)>0);
    await rail.evaluate(e=>e.scrollTo({left:e.scrollWidth,behavior:'instant'}));
    await page.waitForTimeout(100);
    await page.screenshot({path:'camp-review/gher-'+width+'.png',fullPage:true});
    for(const [kind,n] of [['pachisi-pawn',16],['chaupar-pawn',16],['cowrie',6],['long-die',3],['yut-mal',8],['yut-stick',4],['tally-stick',10],['slahal-bone',4],['knucklebone',4]]){
      assert.equal(await page.locator('.gher-scene [data-piece="'+kind+'"]').count(),n);
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {await browser.close();}
