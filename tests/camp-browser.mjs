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
    assert.equal(await page.locator('.camp-floor .camp-table').count(),3);
    assert.equal(await page.locator('.camp-directory-list a').count(),10);
    assert.equal(await page.locator('.camp-floor .camp-table:visible').count(),3);
    assert.ok(await page.locator('.camp-scene-art').evaluate(img=>img.complete&&img.naturalWidth>0));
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
    await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});
    await page.screenshot({path:'camp-review/senet-'+width+'.png',fullPage:true});
    await page.locator('#extra-game .back-link').click();
    await page.locator('.camp-table[href="#play-ur"]').click();
    await page.locator('#extra-title').waitFor({state:'visible'});
    assert.match(await page.locator('#extra-title').textContent(),/Royal Game of Ur/);
    assert.equal(await page.locator('#senet-hosts').isVisible(),false);
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {await browser.close();}
