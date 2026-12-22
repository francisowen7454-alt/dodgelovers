import type { FinanceParams } from '../types/dodge';

export interface FinanceCalculation {
  vehiclePrice: number;
  netTradeEquity: number;
  taxableAmount: number;
  salesTax: number;
  feesTotal: number;
  totalCashOutTheDoor: number;
  principalFinanced: number;
  monthlyPayment: number;
  totalInterest: number;
  totalLoanCost: number;
  amortizationByYear: {
    year: number;
    principalPaid: number;
    interestPaid: number;
    endingBalance: number;
  }[];
}

export interface LeaseCalculation {
  grossCapCost: number;
  capCostReduction: number;
  adjustedCapCost: number;
  residualValue: number;
  depreciationTotal: number;
  monthlyDepreciation: number;
  monthlyRentCharge: number;
  monthlyBasePayment: number;
  monthlyTax: number;
  monthlyPayment: number;
  dueAtSigning: number;
}

export function formatCurrency(value: number, fractionDigits = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function calculateFinance(params: FinanceParams): FinanceCalculation {
  const vehiclePrice = Math.max(0, params.vehiclePrice);
  const netTradeEquity = params.tradeInValue - params.tradeInPayoff;
  // Many states reduce taxable basis by trade-in allowance (floor at 0)
  const taxableAmount = Math.max(0, vehiclePrice - Math.max(0, params.tradeInValue));
  const salesTax = taxableAmount * (Math.max(0, params.salesTaxRate) / 100);
  const feesTotal = Math.max(0, params.destinationFee) + Math.max(0, params.docTitleFee);
  const totalCashOutTheDoor = vehiclePrice + salesTax + feesTotal;

  const principalFinanced = Math.max(0, totalCashOutTheDoor - params.downPayment - netTradeEquity);
  const monthlyRate = Math.max(0, params.apr) / 100 / 12;
  const n = params.termMonths;

  let monthlyPayment = 0;
  if (principalFinanced > 0) {
    if (monthlyRate === 0) {
      monthlyPayment = principalFinanced / n;
    } else {
      const factor = Math.pow(1 + monthlyRate, n);
      monthlyPayment = (principalFinanced * (monthlyRate * factor)) / (factor - 1);
    }
  }

  const totalPayments = monthlyPayment * n;
  const totalInterest = Math.max(0, totalPayments - principalFinanced);
  const totalLoanCost = totalPayments + Math.max(0, params.downPayment) + Math.max(0, netTradeEquity);

  // Build yearly amortization rollup
  const amortizationByYear: FinanceCalculation['amortizationByYear'] = [];
  let balance = principalFinanced;
  const totalYears = Math.ceil(n / 12);

  for (let y = 1; y <= totalYears; y++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    const monthsThisYear = y === totalYears && n % 12 !== 0 ? n % 12 : 12;

    for (let m = 0; m < monthsThisYear; m++) {
      if (balance <= 0.01) {
        balance = 0;
        break;
      }
      const interestPortion = balance * monthlyRate;
      const principalPortion = Math.min(balance, Math.max(0, monthlyPayment - interestPortion));
      yearInterest += interestPortion;
      yearPrincipal += principalPortion;
      balance = Math.max(0, balance - principalPortion);
    }

    amortizationByYear.push({
      year: y,
      principalPaid: yearPrincipal,
      interestPaid: yearInterest,
      endingBalance: balance,
    });
  }

  return {
    vehiclePrice,
    netTradeEquity,
    taxableAmount,
    salesTax,
    feesTotal,
    totalCashOutTheDoor,
    principalFinanced,
    monthlyPayment,
    totalInterest,
    totalLoanCost,
    amortizationByYear,
  };
}

export function calculateLease(params: FinanceParams): LeaseCalculation {
  const milesPenalty = params.annualMiles === 15000 ? -3 : params.annualMiles === 12000 ? -1 : 0;
  const termAdjust = params.leaseTermMonths === 24 ? 8 : params.leaseTermMonths === 48 ? -8 : 0;
  const effectiveResidualPct = Math.min(72, Math.max(38, params.residualPct + milesPenalty + termAdjust));

  const feesTotal = params.destinationFee + params.docTitleFee;
  const grossCapCost = params.vehiclePrice + feesTotal;
  const netTradeEquity = Math.max(0, params.tradeInValue - params.tradeInPayoff);
  const capCostReduction = Math.max(0, params.leaseDueAtSigningCash) + netTradeEquity;
  const adjustedCapCost = Math.max(0, grossCapCost - capCostReduction);
  const residualValue = params.vehiclePrice * (effectiveResidualPct / 100);

  const depreciationTotal = Math.max(0, adjustedCapCost - residualValue);
  const monthlyDepreciation = depreciationTotal / params.leaseTermMonths;
  const monthlyRentCharge = (adjustedCapCost + residualValue) * params.moneyFactor;
  const monthlyBasePayment = monthlyDepreciation + monthlyRentCharge;
  const monthlyTax = monthlyBasePayment * (Math.max(0, params.salesTaxRate) / 100);
  const monthlyPayment = monthlyBasePayment + monthlyTax;

  const dueAtSigning =
    Math.max(0, params.leaseDueAtSigningCash) +
    monthlyPayment +
    params.docTitleFee * 0.5;

  return {
    grossCapCost,
    capCostReduction,
    adjustedCapCost,
    residualValue,
    depreciationTotal,
    monthlyDepreciation,
    monthlyRentCharge,
    monthlyBasePayment,
    monthlyTax,
    monthlyPayment,
    dueAtSigning,
  };
}

export function quickMonthlyEstimate(msrp: number, apr = 6.2, termMonths: 36 | 48 | 60 | 72 | 84 = 72): number {
  const down = msrp * 0.15;
  const res = calculateFinance({
    vehiclePrice: msrp,
    downPayment: down,
    tradeInValue: 0,
    tradeInPayoff: 0,
    salesTaxRate: 7.5,
    destinationFee: 1595,
    docTitleFee: 495,
    termMonths,
    apr,
    creditTierId: 'good',
    leaseTermMonths: 36,
    annualMiles: 12000,
    moneyFactor: 0.00258,
    residualPct: 56,
    leaseDueAtSigningCash: 3500,
  });
  return Math.round(res.monthlyPayment);
}
