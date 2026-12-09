(function () {
  'use strict';
  var KEY = 'childbirth_cost_checker_v1';
  var C = window.ChildbirthCalc;
  var NUM = ['deliveryFee','painlessAddFee','painlessSubsidy','roomUpgradeFee','prenatalCheckupSelfPay','csectionInsurance10','privateInsuranceBenefit','stdMonthlyWage','leaveDaysEligible','paidDaysDuringLeave','totalIncomeFor5Pct'];
  var SEL = ['birthsCount','highCostTier','insuranceType','incomeTaxRate','deliveryType','region'];
  var CHK = ['sankaComp','retireBeforeBirth','enrolledOneYearPlus','workedOnRetirementDay','applyNinpuSupport','applyPensionExemption','isLowIncomeUnder2M'];
  var INIT = { birthsCount:'1', sankaComp:true, region:'519805', deliveryType:'normal', deliveryFee:519805, painlessAddFee:0, painlessSubsidy:0, roomUpgradeFee:0,
    prenatalCheckupSelfPay:0, csectionInsurance10:0, highCostTier:'u', privateInsuranceBenefit:0, insuranceType:'shakai',
    retireBeforeBirth:false, enrolledOneYearPlus:true, workedOnRetirementDay:false, stdMonthlyWage:300000, leaveDaysEligible:98, paidDaysDuringLeave:0,
    applyNinpuSupport:true, applyPensionExemption:true, isLowIncomeUnder2M:false, totalIncomeFor5Pct:0, incomeTaxRate:'0.10' };
  var $ = function (id) { return document.getElementById(id); };
  var yen = function (v) { return Math.round(v).toLocaleString('ja-JP') + '円'; };

  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function load() { try { var r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function write(s) {
    NUM.forEach(function (k) { $(k).value = s[k]; });
    SEL.forEach(function (k) { $(k).value = s[k]; });
    CHK.forEach(function (k) { $(k).checked = !!s[k]; });
  }
  function read() {
    var s = {};
    NUM.forEach(function (k) { var v = parseFloat($(k).value); s[k] = isFinite(v) && v >= 0 ? v : 0; });
    SEL.forEach(function (k) { s[k] = $(k).value; });
    CHK.forEach(function (k) { s[k] = $(k).checked; });
    return s;
  }
  function render() {
    var s = read();
    var inp = {};
    for (var k in s) inp[k] = s[k];
    inp.birthsCount = parseInt(s.birthsCount, 10) || 1;
    inp.incomeTaxRate = parseFloat(s.incomeTaxRate);
    if (inp.deliveryType !== 'csection') inp.csectionInsurance10 = 0;
    if (inp.deliveryType !== 'painless') { inp.painlessAddFee = 0; inp.painlessSubsidy = 0; }
    var r = C.compute(inp);
    $('outNet').textContent = yen(r.netBirthOutOfPocket);
    $('outHousehold').textContent = yen(r.netHouseholdBalance);
    $('rIchijikin').textContent = yen(r.ichijikinTotal);
    $('rTeate').textContent = yen(r.shussanTeateTotal);
    $('rNinpu').textContent = yen(r.ninpuSupportTotal);
    $('rPension').textContent = yen(r.pensionExemptValue);
    $('rCsec').textContent = yen(r.csectionSelfPay);
    $('rDeduction').textContent = yen(r.medicalDeduction);
    $('rTax').textContent = yen(r.taxSavingEstimate);
    $('rGross').textContent = yen(r.totalGrossCost);
    $('shakaiBox').classList.toggle('hidden', s.insuranceType !== 'shakai');
    $('pensionRow').classList.toggle('hidden', s.insuranceType !== 'kokuho_dep');
    var ul = $('alerts'); ul.innerHTML = '';
    r.alerts.forEach(function (a) { var li = document.createElement('li'); li.className = a.level; li.textContent = a.text; ul.appendChild(li); });
    save(s);
  }
  function onChange(e) {
    if (e.target.id === 'region' && e.target.value) $('deliveryFee').value = e.target.value;
    if (e.target.id === 'birthsCount') $('leaveDaysEligible').value = e.target.value === '2' ? 154 : 98;
    render();
  }
  function init() {
    var saved = load();
    var s = {}; for (var k in INIT) s[k] = INIT[k];
    if (saved) for (k in saved) if (k in INIT) s[k] = saved[k];
    write(s);
    var form = $('inputs');
    form.addEventListener('input', onChange);
    form.addEventListener('change', onChange);
    $('reset').addEventListener('click', function () { try { localStorage.removeItem(KEY); } catch (e) {} write(INIT); render(); });
    $('copy').addEventListener('click', function () {
      var t = Array.prototype.map.call(document.querySelectorAll('.check li'), function (li) { return '・' + li.textContent; }).join('\n');
      var done = function () { $('copyMsg').textContent = 'コピーしました'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { $('copyMsg').textContent = 'コピーできませんでした'; });
      else $('copyMsg').textContent = 'この環境ではコピーできません';
    });
    render();
  }
  init();
})();
