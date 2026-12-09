/* childbirth-cost-checker calc core. Rounding: Math.round (half up for non-negative values). */
(function (root) {
  'use strict';
  var PENSION_MONTHLY = 17920;
  var DEFAULTS = {
    birthsCount: 1, sankaComp: true,
    deliveryFee: 519805, painlessAddFee: 0, painlessSubsidy: 0, roomUpgradeFee: 0,
    prenatalCheckupSelfPay: 0, csectionInsurance10: 0, highCostTier: 'u',
    privateInsuranceBenefit: 0,
    insuranceType: 'shakai', // shakai | kokuho_dep (国保・国民年金第1号) | hifuyo (被扶養者・第3号)
    retireBeforeBirth: false, enrolledOneYearPlus: true, workedOnRetirementDay: false,
    stdMonthlyWage: 300000, leaveDaysEligible: 98, paidDaysDuringLeave: 0,
    applyNinpuSupport: true, applyPensionExemption: true,
    isLowIncomeUnder2M: false, totalIncomeFor5Pct: 0, incomeTaxRate: 0.10
  };
  function n(v) { v = Number(v); return isFinite(v) ? v : 0; }
  function highCostLimit(tier, ins10) {
    switch (tier) {
      case 'a': return 270300 + Math.round(Math.max(0, ins10 - 901000) * 0.01);
      case 'i': return 179100 + Math.round(Math.max(0, ins10 - 597000) * 0.01);
      case 'u': return 85800 + Math.round(Math.max(0, ins10 - 286000) * 0.01);
      case 'e': return 61500;
      case 'o': return 36900;
      default: return 85800 + Math.round(Math.max(0, ins10 - 286000) * 0.01);
    }
  }
  function compute(raw) {
    var d = {}, k;
    for (k in DEFAULTS) d[k] = DEFAULTS[k];
    for (k in (raw || {})) if (raw[k] !== undefined) d[k] = raw[k];
    var births = Math.max(1, Math.round(n(d.birthsCount)));
    var ichijikinTotal = (d.sankaComp ? 500000 : 488000) * births;
    var ins10 = Math.max(0, n(d.csectionInsurance10));
    var csectionCopay30 = Math.round(ins10 * 0.3);
    var hcLimit = highCostLimit(d.highCostTier, ins10);
    var csectionSelfPay = ins10 > 0 ? Math.min(csectionCopay30, hcLimit) : 0;
    var medEligiblePaid = n(d.deliveryFee) + Math.max(0, n(d.painlessAddFee) - n(d.painlessSubsidy)) +
      csectionSelfPay + n(d.prenatalCheckupSelfPay);
    var totalGrossCost = medEligiblePaid + n(d.roomUpgradeFee);
    var ninpuSupportTotal = d.applyNinpuSupport ? (50000 + 50000 * births) : 0;
    var isShakai = d.insuranceType === 'shakai';
    var isEligibleForTeate = isShakai && (!d.retireBeforeBirth || (!!d.enrolledOneYearPlus && !d.workedOnRetirementDay));
    var dailyBase = Math.round((n(d.stdMonthlyWage) / 30) / 10) * 10;
    var dailyBenefit = Math.round(dailyBase * 2 / 3);
    var teateDays = Math.max(0, n(d.leaveDaysEligible) - n(d.paidDaysDuringLeave));
    var shussanTeateTotal = isEligibleForTeate ? dailyBenefit * teateDays : 0;
    var exMonths = (d.insuranceType === 'kokuho_dep' && d.applyPensionExemption) ? (births >= 2 ? 15 : 13) : 0;
    var pensionExemptValue = exMonths * PENSION_MONTHLY;
    var netMedicalExpense = Math.max(0, medEligiblePaid - (ichijikinTotal + n(d.privateInsuranceBenefit)));
    var threshold = d.isLowIncomeUnder2M ? Math.round(n(d.totalIncomeFor5Pct) * 0.05) : 100000;
    if (threshold > 100000) threshold = 100000;
    var medicalDeduction = Math.min(2000000, Math.max(0, netMedicalExpense - threshold));
    var taxSavingEstimate = Math.round(medicalDeduction * (n(d.incomeTaxRate) + 0.10));
    var netBirthOutOfPocket = totalGrossCost - ichijikinTotal - n(d.privateInsuranceBenefit) - taxSavingEstimate;
    var netHouseholdBalance = netBirthOutOfPocket - shussanTeateTotal - ninpuSupportTotal - pensionExemptValue;
    var alerts = [];
    if (isShakai && d.retireBeforeBirth && d.workedOnRetirementDay)
      alerts.push({ id: 'retire', level: 'danger', text: '退職日に出勤すると、資格喪失後の出産手当金は全額不支給になります。退職日は有給休暇・欠勤扱いにし、出勤しないよう確認してください。' });
    if (isShakai && d.retireBeforeBirth && !d.enrolledOneYearPlus)
      alerts.push({ id: 'retire1y', level: 'danger', text: '退職日前日まで継続1年以上の被保険者期間がない場合、退職後の出産手当金は対象外です。' });
    alerts.push({ id: 'deduct', level: 'warn', text: '医療費控除では出産育児一時金・民間保険の給付金は差し引きます。出産手当金・妊婦のための支援給付は差し引きません。' });
    if (n(d.deliveryFee) < ichijikinTotal)
      alerts.push({ id: 'diff', level: 'warn', text: '直接支払制度で費用が一時金を下回る場合、差額は退院後に加入先の保険者へ請求しないと受け取れません（目安 ' + (ichijikinTotal - n(d.deliveryFee)) + '円）。' });
    if (d.insuranceType === 'kokuho_dep' && !d.applyPensionExemption)
      alerts.push({ id: 'pension', level: 'warn', text: '国民年金第1号の産前産後免除・育児免除は届出が必要です。未届出だと最大13〜15か月分の保険料が免除されません。' });
    if (d.insuranceType === 'kokuho_dep' && d.applyPensionExemption)
      alerts.push({ id: 'pension2', level: 'info', text: '国民年金の産前産後・育児免除は届出制です。忘れずに市区町村窓口で手続きしてください。' });
    alerts.push({ id: 'subsidy', level: 'info', text: '無痛分娩の自治体助成や帝王切開の限度額適用認定（マイナ保険証等）は、事前に対象条件・手続きを確認してください。' });
    return {
      ichijikinTotal: ichijikinTotal, csectionCopay30: csectionCopay30, highCostLimit: hcLimit,
      csectionSelfPay: csectionSelfPay, medEligiblePaid: medEligiblePaid, totalGrossCost: totalGrossCost,
      ninpuSupportTotal: ninpuSupportTotal, isEligibleForTeate: isEligibleForTeate,
      dailyBase: dailyBase, dailyBenefit: dailyBenefit, shussanTeateTotal: shussanTeateTotal,
      exMonths: exMonths, pensionExemptValue: pensionExemptValue,
      netMedicalExpense: netMedicalExpense, threshold: threshold, medicalDeduction: medicalDeduction,
      taxSavingEstimate: taxSavingEstimate, netBirthOutOfPocket: netBirthOutOfPocket,
      netHouseholdBalance: netHouseholdBalance, alerts: alerts
    };
  }
  var api = { compute: compute, DEFAULTS: DEFAULTS, PENSION_MONTHLY: PENSION_MONTHLY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ChildbirthCalc = api;
})(typeof window !== 'undefined' ? window : this);
