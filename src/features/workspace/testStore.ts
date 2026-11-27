import type { Workspace } from './query';
import type { ProfileInput } from './schema';
import type { FormCode, TaxInputs } from '@/features/tax/engine';
import { ACCESS_DAYS } from '@/config/taxRates';

const STORAGE_KEY = 'taxeasy_test_workspace_v1';

const emptyWorkspace = (): Workspace => ({
  profile: {
    id: 'test-user',
    business_name: '',
    address: '',
    rdo_code: '',
    tin: '',
    taxpayer_type: 'sole',
    tax_option: 'graduated',
    vat_registered: false,
    small_corporation: false,
    created_at: new Date().toISOString(),
  },
  subscriptions: [],
  filings: [],
});

export function readTestWorkspace(): Workspace {
  if (typeof window === 'undefined') return emptyWorkspace();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyWorkspace();
    const parsed = JSON.parse(raw) as Partial<Workspace>;
    return {
      profile: { ...emptyWorkspace().profile, ...parsed.profile },
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      filings: Array.isArray(parsed.filings) ? parsed.filings : [],
    };
  } catch {
    return emptyWorkspace();
  }
}

function writeTestWorkspace(ws: Workspace) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ws));
}

export function saveTestProfile(data: ProfileInput) {
  const ws = readTestWorkspace();
  ws.profile = { ...ws.profile, ...data };
  writeTestWorkspace(ws);
}

export function unlockTestQuarter(quarter: number, year: number) {
  const ws = readTestWorkspace();
  const now = new Date();
  const expires = new Date(now.getTime() + ACCESS_DAYS * 86_400_000);
  const rest = ws.subscriptions.filter((s) => !(s.quarter === quarter && s.year === year));
  ws.subscriptions = [
    {
      id: `test-sub-${year}-q${quarter}`,
      user_id: 'test-user',
      quarter,
      year,
      paid_at: now.toISOString(),
      expires_at: expires.toISOString(),
    },
    ...rest,
  ];
  writeTestWorkspace(ws);
}

export function saveTestFiling(data: {
  form: FormCode;
  quarter: number;
  year: number;
  inputs: TaxInputs;
  status: 'Draft' | 'Generated' | 'Filed';
}) {
  const ws = readTestWorkspace();
  const now = new Date().toISOString();
  const existing = ws.filings.find(
    (f) => f.form === data.form && f.quarter === data.quarter && f.year === data.year,
  );
  const row = {
    id: existing?.id ?? `test-filing-${data.form}-${data.year}-q${data.quarter}`,
    user_id: 'test-user',
    form: data.form,
    quarter: data.quarter,
    year: data.year,
    inputs: data.inputs as unknown as Workspace['filings'][number]['inputs'],
    status: data.status,
    filed_at: data.status === 'Filed' ? now : existing?.filed_at ?? null,
    updated_at: now,
  };
  ws.filings = [
    row,
    ...ws.filings.filter(
      (f) => !(f.form === data.form && f.quarter === data.quarter && f.year === data.year),
    ),
  ];
  writeTestWorkspace(ws);
  return row;
}