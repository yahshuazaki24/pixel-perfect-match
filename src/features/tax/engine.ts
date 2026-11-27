import { TAX_RATES } from '@/config/taxRates';
import { TEST_MODE } from '@/config/appConfig';
export type FormCode = '2551Q' | '1701Q' | '1702Q';
export interface TaxProfile { taxpayer_type: string; tax_option: string; vat_registered: boolean; small_corporation: boolean }
export interface TaxInputs {
  month1: number; month2: number; month3: number; expenses: number; costOfSales: number;
  priorSales: number; priorTaxableIncome: number; priorGrossIncome: number;
  priorPayments: number; credits: number;
}
export const emptyInputs: TaxInputs = { month1: 0, month2: 0, month3: 0, expenses: 0, costOfSales: 0, priorSales: 0, priorTaxableIncome: 0, priorGrossIncome: 0, priorPayments: 0, credits: 0 };
export function requiredForms(profile: TaxProfile): FormCode[] {
  if (profile.vat_registered) return [];
  if (profile.taxpayer_type === 'corporation') return ['1702Q'];
  return profile.tax_option === 'eight' ? ['1701Q'] : ['2551Q', '1701Q'];
}
export function graduatedTax(income: number) {
  const bracket = [...TAX_RATES.graduated].reverse().find(b => income > b.over);
  return bracket ? bracket.base + (income - bracket.over) * bracket.rate : 0;
}
export function calculateTax(form: FormCode, profile: TaxProfile, input: TaxInputs) {
  const safe = (v: number) => (Number.isFinite(v) && v >= 0 ? v : 0);
  if (!TEST_MODE && Object.values(input).some(v => !Number.isFinite(v) || v < 0)) throw new Error('Please enter valid amounts of zero or more.');
  const month1 = safe(input.month1), month2 = safe(input.month2), month3 = safe(input.month3);
  const expenses = safe(input.expenses), costOfSales = safe(input.costOfSales);
  const priorSales = safe(input.priorSales), priorTaxableIncome = safe(input.priorTaxableIncome);
  const priorGrossIncome = safe(input.priorGrossIncome), priorPayments = safe(input.priorPayments), creditsIn = safe(input.credits);
  const sales = month1 + month2 + month3;
  const grossIncome = Math.max(0, sales - costOfSales);
  const quarterlyNet = Math.max(0, grossIncome - expenses);
  const taxableIncome = quarterlyNet + priorTaxableIncome;
  const cumulativeSales = sales + priorSales;
  const corporateRate = profile.small_corporation ? TAX_RATES.smallCorporate : TAX_RATES.corporate;
  const regularTax = taxableIncome * corporateRate;
  const mcit = (grossIncome + priorGrossIncome) * TAX_RATES.mcit;
  const taxDue = form === '2551Q' ? sales * TAX_RATES.percentage : form === '1702Q' ? Math.max(regularTax, mcit) : profile.tax_option === 'eight' ? Math.max(0, cumulativeSales - TAX_RATES.individualAllowance) * TAX_RATES.flat : graduatedTax(taxableIncome);
  // Percentage tax is quarterly: income-tax payments from earlier quarters do not offset it.
  const credits = creditsIn + (form === '2551Q' ? 0 : priorPayments);
  const balance = Math.round((taxDue - credits) * 100) / 100;
  return { sales, grossIncome, quarterlyNet, taxableIncome, cumulativeSales, regularTax, mcit, taxDue: Math.round(taxDue * 100) / 100, credits, balance, payable: Math.max(0, balance), overpayment: Math.max(0, -balance), corporateRate };
}
export const peso = (value: number) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }).format(value);
export function dueDate(form: FormCode, quarter: number, year: number) {
  if (form !== '2551Q' && quarter === 4) return 'Annual return required';
  const dates = form === '2551Q' ? [[3,25],[6,25],[9,25],[0,25]] : [[4,15],[7,15],[10,15]];
  const date = dates[quarter - 1];
  if (!date) return 'Confirm with BIR';
  return new Date(year + (quarter === 4 ? 1 : 0), date[0] ?? 0, date[1] ?? 15).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
}
export function hasAccess(expiresAt: string, now = Date.now()) { return new Date(expiresAt).getTime() > now; }
