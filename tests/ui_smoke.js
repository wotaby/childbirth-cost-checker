const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const exe = process.env.PW_CHROMIUM || undefined;
  const b = await chromium.launch(exe ? { executablePath: exe, args: ['--no-sandbox'] } : {});
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  let fail = [];
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  if (sw > 390) fail.push('horizontal scroll ' + sw);
  await p.fill('#roomUpgradeFee','73102'); await p.fill('#prenatalCheckupSelfPay','30000');
  const t = id => p.textContent('#' + id);
  if ((await t('outNet')).trim() !== '122,907円') fail.push('T01 outNet ' + await t('outNet'));
  if ((await t('rTeate')).trim() !== '653,366円') fail.push('T01 teate');
  // T04 retire trap
  await p.check('#retireBeforeBirth'); await p.check('#workedOnRetirementDay');
  if (!(await p.textContent('#alerts')).includes('退職日に出勤')) fail.push('retire alert missing');
  if ((await t('rTeate')).trim() !== '0円') fail.push('T04 teate not zero');
  // persistence
  const stored = await p.evaluate(() => localStorage.getItem('childbirth_cost_checker_v1'));
  if (!stored || !stored.includes('"workedOnRetirementDay":true')) fail.push('localStorage not saved');
  await p.reload();
  if (!(await p.isChecked('#workedOnRetirementDay'))) fail.push('persist after reload');
  // reset
  await p.click('#reset');
  if (await p.isChecked('#workedOnRetirementDay')) fail.push('reset failed');
  if (!(await p.textContent('body')).includes('参考目安（2026年12月時点）')) fail.push('badge missing');
  if (!(await p.textContent('body')).includes('免責事項')) fail.push('disclaimer missing');
  if (errs.length) fail.push('console errors: ' + errs.join(' | '));
  await b.close();
  if (fail.length) { console.log('UI FAIL', fail); process.exit(1); }
  console.log('UI PASS');
})();
