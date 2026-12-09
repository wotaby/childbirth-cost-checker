const { compute } = require('../calc.js');
const cases = [
 { id:'T01', input:{deliveryFee:519805, roomUpgradeFee:73102, prenatalCheckupSelfPay:30000, stdMonthlyWage:300000, incomeTaxRate:0.10},
   exp:{ichijikinTotal:500000, shussanTeateTotal:653366, ninpuSupportTotal:100000, pensionExemptValue:0, medicalDeduction:0, taxSavingEstimate:0, netBirthOutOfPocket:122907, netHouseholdBalance:-630459} },
 { id:'T02', input:{deliveryFee:648309, painlessAddFee:150000, painlessSubsidy:100000, roomUpgradeFee:105934, prenatalCheckupSelfPay:50000, stdMonthlyWage:360000, incomeTaxRate:0.20},
   exp:{ichijikinTotal:500000, shussanTeateTotal:784000, ninpuSupportTotal:100000, medicalDeduction:148309, taxSavingEstimate:44493, netBirthOutOfPocket:309750, netHouseholdBalance:-574250} },
 { id:'T03', input:{deliveryFee:450000, csectionInsurance10:480000, highCostTier:'u', prenatalCheckupSelfPay:40000, privateInsuranceBenefit:150000, stdMonthlyWage:280000},
   exp:{csectionSelfPay:87740, shussanTeateTotal:609560, medicalDeduction:0, taxSavingEstimate:0, netBirthOutOfPocket:-72260, netHouseholdBalance:-781820} },
 { id:'T04', input:{deliveryFee:520000, prenatalCheckupSelfPay:30000, retireBeforeBirth:true, enrolledOneYearPlus:true, workedOnRetirementDay:true, stdMonthlyWage:300000},
   exp:{shussanTeateTotal:0, ninpuSupportTotal:100000, medicalDeduction:0, netBirthOutOfPocket:50000, netHouseholdBalance:-50000} },
 { id:'T05', input:{birthsCount:2, deliveryFee:1050000, prenatalCheckupSelfPay:60000, insuranceType:'kokuho_dep', isLowIncomeUnder2M:true, totalIncomeFor5Pct:1500000, incomeTaxRate:0.05},
   exp:{ichijikinTotal:1000000, shussanTeateTotal:0, ninpuSupportTotal:150000, pensionExemptValue:268800, medicalDeduction:35000, taxSavingEstimate:5250, netBirthOutOfPocket:104750, netHouseholdBalance:-314050} },
 { id:'T06', input:{deliveryFee:404411, prenatalCheckupSelfPay:20000, insuranceType:'hifuyo'},
   exp:{shussanTeateTotal:0, pensionExemptValue:0, medicalDeduction:0, netBirthOutOfPocket:-75589, netHouseholdBalance:-175589} }
];
let fail = 0;
for (const c of cases) {
  const r = compute(c.input);
  for (const k in c.exp) if (r[k] !== c.exp[k]) { fail++; console.log('FAIL', c.id, k, 'got', r[k], 'exp', c.exp[k]); }
  if (c.id === 'T04' && !r.alerts.some(a => a.id === 'retire')) { fail++; console.log('FAIL T04 alert'); }
  if (c.id === 'T06' && !r.alerts.some(a => a.id === 'diff')) { fail++; console.log('FAIL T06 diff alert'); }
  console.log('T' === c.id[0] ? c.id + ' checked' : '');
}
if (fail) { console.log('CASES FAIL', fail); process.exit(1); }
console.log('CASES PASS');
