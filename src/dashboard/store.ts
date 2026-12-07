import type { Client, Invoice, Campaign, ReturnCall, Task, Issue, CallLog } from './types'

export const KEYS = {
  clients:   'ac_crm_clients_v4',
  invoices:  'ac_crm_invoices_v3',
  campaigns: 'ac_crm_campaigns_v3',
  returns:   'ac_crm_returns_v3',
  tasks:     'ac_crm_tasks_v3',
  issues:    'ac_crm_issues_v3',
  calllogs:  'ac_crm_calllogs_v2',
  verticals: 'ac_crm_verticals_v2',
  vendors:   'ac_crm_vendors_v2',
  reminders: 'ac_crm_reminders_v2',
}

export const DEFAULT_VERTICALS = ['Auto Insurance','Debt Settlement','Health','Home Insurance','Home Services','Personal Finance','Pet Insurance','Solar','Other']
export const DEFAULT_VENDORS: string[] = []

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch { return fallback }
}

export function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* noop */ }
}

export const SEED_CLIENTS:   Client[]     = []
export const SEED_INVOICES:  Invoice[]    = []
export const SEED_CAMPAIGNS: Campaign[]   = []
export const SEED_RETURNS:   ReturnCall[] = []
export const SEED_TASKS:     Task[]       = []
export const SEED_CALLLOGS:  CallLog[]    = []
export const SEED_ISSUES:    Issue[]      = []
