import React, { useState } from 'react'
import { useCRM } from './CRMContext'
import type { View } from './Dashboard'
import type { ClientStatus, InvoiceStatus, CampaignStatus, ReturnReason, Priority, TaskStatus, IssueStatus } from './types'
import './NewEntry.css'

type Tab = 'client' | 'invoice' | 'campaign' | 'return' | 'calllog' | 'task' | 'issue' | 'reminder'

type TabDef = { id: Tab; label: string; colorClass: string; icon: JSX.Element }

const TAB_GROUPS: { heading: string; tabs: TabDef[] }[] = [
  {
    heading: 'CRM',
    tabs: [
      { id: 'client',   label: 'Client',     colorClass: 'nt-client',   icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="6.5" cy="4" r="2.2" stroke="currentColor" strokeWidth="1.3"/><path d="M1.5 11.5c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
      { id: 'invoice',  label: 'Invoice',    colorClass: 'nt-invoice',  icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><rect x="2" y="1.5" width="9" height="10" rx="1.2" stroke="currentColor" strokeWidth="1.3"/><path d="M4.5 5h4M4.5 7h4M4.5 9h2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
      { id: 'campaign', label: 'Campaign',   colorClass: 'nt-campaign', icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 5H4L10 2V11L4 8H2V5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M4 8V11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
    ],
  },
  {
    heading: 'Activity',
    tabs: [
      { id: 'return',   label: 'Return Call', colorClass: 'nt-return',   icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M9 2H5C3.3 2 2 3.3 2 5v2c0 1.7 1.3 3 3 3h1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M8 8l2.5 2-2.5 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg> },
      { id: 'calllog',  label: 'Call Log',    colorClass: 'nt-calllog',  icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><rect x="1.5" y="1.5" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M4 5h5M4 7h5M4 9h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
    ],
  },
  {
    heading: 'Tracking',
    tabs: [
      { id: 'task',     label: 'Task',        colorClass: 'nt-task',     icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><rect x="1.5" y="1.5" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M4 6.5l2 2 3.5-3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg> },
      { id: 'issue',    label: 'Issue',       colorClass: 'nt-issue',    icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1.5L12 11.5H1L6.5 1.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M6.5 5.5v2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><circle cx="6.5" cy="9.5" r="0.65" fill="currentColor"/></svg> },
      { id: 'reminder', label: 'Reminder',    colorClass: 'nt-reminder', icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1a3.5 3.5 0 0 1 3.5 3.5c0 2-.8 3.2-.8 4H3.8c0-.8-.8-2-.8-4A3.5 3.5 0 0 1 6.5 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M5.2 8.5v.3a1.3 1.3 0 0 0 2.6 0v-.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
    ],
  },
]

const RETURN_REASONS: ReturnReason[] = ['Dead Air','Customer Service','Wrong Number','Duplicate','Under Duration','Other']
const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function NewEntry({ navigate }: { navigate: (v: View) => void }) {
  const [tab, setTab] = useState<Tab>('client')
  const [success, setSuccess] = useState('')
  const crm = useCRM()

  function flash(msg: string) {
    setSuccess(msg)
    setTimeout(() => setSuccess(''), 3000)
  }

  return (
    <div className="ne-page">
      <div className="db-view-head">
        <div>
          <h1 className="db-view-title">New Entry</h1>
          <p className="db-view-sub">Manual input pipeline</p>
        </div>
      </div>

      {success && <div className="ne-success">{success}</div>}

      <div className="ne-card">
        <div className="ne-layout">
          <nav className="ne-tabs">
            {TAB_GROUPS.map(group => (
              <div key={group.heading}>
                <p className="ne-tab-section">{group.heading}</p>
                {group.tabs.map(t => {
                  const count = t.id === 'task'     ? crm.tasks.filter(x => x.status !== 'Done').length
                              : t.id === 'issue'    ? crm.issues.filter(x => x.status !== 'Resolved').length
                              : t.id === 'reminder' ? crm.reminders.filter(x => !x.doneAt).length
                              : 0
                  return (
                    <button
                      key={t.id}
                      className={`ne-tab ${t.colorClass}${tab === t.id ? ' is-active' : ''}`}
                      onClick={() => setTab(t.id)}
                    >
                      <span className="ne-tab-icon">{t.icon}</span>
                      {t.label}
                      {count > 0 && <span className="ne-tab-count">{count}</span>}
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>
          <div className="ne-form-panel" data-tab={tab}>
            {tab === 'client'   && <ClientForm   crm={crm} flash={flash} navigate={navigate} />}
            {tab === 'invoice'  && <InvoiceForm  crm={crm} flash={flash} navigate={navigate} />}
            {tab === 'campaign' && <CampaignForm crm={crm} flash={flash} navigate={navigate} />}
            {tab === 'return'   && <ReturnForm   crm={crm} flash={flash} navigate={navigate} />}
            {tab === 'calllog'  && <CallLogForm  crm={crm} flash={flash} navigate={navigate} />}
            {tab === 'task'     && <TaskForm     crm={crm} flash={flash} navigate={navigate} />}
            {tab === 'issue'    && <IssueForm    crm={crm} flash={flash} navigate={navigate} />}
            {tab === 'reminder' && <ReminderForm crm={crm} flash={flash} navigate={navigate} />}
          </div>
          <div className="ne-recent-panel">
            <RecentPanel tab={tab} crm={crm} />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Shared helpers ─────────────────────────────────────────────────────────

type CRM = ReturnType<typeof useCRM>

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`db-field${className ? ' ' + className : ''}`}>
      <label className="db-label">{label}</label>
      {children}
    </div>
  )
}

// ── Recent panel ───────────────────────────────────────────────────────────

function Badge({ status }: { status: string }) {
  const cls = status.toLowerCase().replace(/\s+/g, '-')
  return <span className={`ne-recent-badge nr-${cls}`}>{status}</span>
}

function FormHead({ icon, label, color }: { icon: React.ReactNode; label: string; color: string }) {
  return (
    <div className="ne-form-head" style={{ color }}>
      <span className="ne-form-head-icon">{icon}</span>
      {label}
    </div>
  )
}

function RecentPanel({ tab, crm }: { tab: Tab; crm: CRM }) {
  if (tab === 'client') {
    const items = crm.clients.slice(0, 5)
    return <>
      <p className="ne-recent-heading">Clients — {crm.clients.length} total</p>
      {items.length === 0 ? <p className="ne-recent-empty">No clients yet.</p> : (
        <div className="ne-recent-list">
          {items.map(c => (
            <div key={c.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{c.name}</div>
                <div className="ne-recent-sub">{c.verticals.join(', ') || '—'}</div>
              </div>
              <div className="ne-recent-right">
                <Badge status={c.status} />
                <span className="ne-recent-val">{c.since}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  if (tab === 'invoice') {
    const items = crm.invoices.slice(0, 5)
    return <>
      <p className="ne-recent-heading">Invoices — {crm.invoices.length} total</p>
      {items.length === 0 ? <p className="ne-recent-empty">No invoices yet.</p> : (
        <div className="ne-recent-list">
          {items.map(i => (
            <div key={i.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{i.ref} · {i.clientName}</div>
                <div className="ne-recent-sub">Due {i.due || '—'}</div>
              </div>
              <div className="ne-recent-right">
                <Badge status={i.status} />
                <span className="ne-recent-val">${i.amount.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  if (tab === 'campaign') {
    const items = crm.campaigns.slice(0, 5)
    return <>
      <p className="ne-recent-heading">Campaigns — {crm.campaigns.length} total</p>
      {items.length === 0 ? <p className="ne-recent-empty">No campaigns yet.</p> : (
        <div className="ne-recent-list">
          {items.map(c => (
            <div key={c.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{c.name}</div>
                <div className="ne-recent-sub">{c.clientName} · {c.vertical}</div>
              </div>
              <div className="ne-recent-right">
                <Badge status={c.status} />
                <span className="ne-recent-val">{c.calls.toLocaleString()} calls</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  if (tab === 'return') {
    const items = crm.returns.slice(0, 5)
    return <>
      <p className="ne-recent-heading">Return Calls — {crm.returns.length} total</p>
      {items.length === 0 ? <p className="ne-recent-empty">No returns logged yet.</p> : (
        <div className="ne-recent-list">
          {items.map(r => (
            <div key={r.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{r.phone}</div>
                <div className="ne-recent-sub">{r.clientName} · {r.reason}</div>
              </div>
              <div className="ne-recent-right">
                <Badge status={r.status} />
                <span className="ne-recent-val">{r.callDate}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  if (tab === 'calllog') {
    const items = crm.calllogs.slice(0, 5)
    return <>
      <p className="ne-recent-heading">Call Log — {crm.calllogs.length} entries</p>
      {items.length === 0 ? <p className="ne-recent-empty">No call logs yet.</p> : (
        <div className="ne-recent-list">
          {items.map(l => (
            <div key={l.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{l.callerId}</div>
                <div className="ne-recent-sub">{l.buyer} · {l.vendor}</div>
              </div>
              <div className="ne-recent-right">
                <span className="ne-recent-val">{l.date}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  if (tab === 'task') {
    const items = crm.tasks.filter(t => t.status !== 'Done').slice(0, 5)
    return <>
      <p className="ne-recent-heading">Active Tasks — {crm.tasks.filter(t => t.status !== 'Done').length}</p>
      {items.length === 0 ? <p className="ne-recent-empty">No active tasks.</p> : (
        <div className="ne-recent-list">
          {items.map(t => (
            <div key={t.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{t.title}</div>
                <div className="ne-recent-sub">{t.clientName || 'No client'} · Due {t.dueDate || '—'}</div>
              </div>
              <div className="ne-recent-right">
                <Badge status={t.priority} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  if (tab === 'issue') {
    const items = crm.issues.filter(i => i.status !== 'Resolved').slice(0, 5)
    return <>
      <p className="ne-recent-heading">Open Issues — {crm.issues.filter(i => i.status !== 'Resolved').length}</p>
      {items.length === 0 ? <p className="ne-recent-empty">No open issues.</p> : (
        <div className="ne-recent-list">
          {items.map(i => (
            <div key={i.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{i.title}</div>
                <div className="ne-recent-sub">{i.clientName || '—'}</div>
              </div>
              <div className="ne-recent-right">
                <Badge status={i.priority} />
                <Badge status={i.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  if (tab === 'reminder') {
    const items = crm.reminders.filter(r => !r.doneAt).slice(0, 5)
    return <>
      <p className="ne-recent-heading">Active Reminders — {crm.reminders.filter(r => !r.doneAt).length}</p>
      {items.length === 0 ? <p className="ne-recent-empty">No active reminders.</p> : (
        <div className="ne-recent-list">
          {items.map(r => (
            <div key={r.id} className="ne-recent-row">
              <div className="ne-recent-main">
                <div className="ne-recent-name">{r.title}</div>
                <div className="ne-recent-sub">{r.tag || 'No tag'} · {r.createdAt}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  }

  return null
}

// Legacy dropdown — kept for Invoice / Campaign / Return / Issue forms
function ClientSelect({ crm, value, onChange }: { crm: CRM; value: string; onChange: (v: string) => void }) {
  return (
    <select className="db-input" value={value} onChange={e => onChange(e.target.value)}>
      <option value="">— No client —</option>
      {crm.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  )
}

// Combobox — type to filter, creates new client if name not found
function ClientCombobox({
  crm, clientId, clientNameInput, onSelect,
}: {
  crm: CRM
  clientId: string
  clientNameInput: string
  onSelect: (id: string, name: string) => void
}) {
  const [open, setOpen] = useState(false)

  const suggestions = crm.clients.filter(c =>
    !clientNameInput.trim() ? true : c.name.toLowerCase().includes(clientNameInput.toLowerCase())
  ).slice(0, 8)

  const exactMatch = crm.clients.find(
    c => c.name.toLowerCase() === clientNameInput.trim().toLowerCase()
  )
  const isNew = clientNameInput.trim() && !exactMatch

  return (
    <div style={{ position: 'relative' }}>
      <input
        className="db-input"
        value={clientNameInput}
        autoComplete="off"
        onChange={e => {
          const val = e.target.value
          const match = crm.clients.find(c => c.name.toLowerCase() === val.trim().toLowerCase())
          onSelect(match ? match.id : '', val)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
      />
      {open && (
        <div className="cb-dropdown">
          <div className="cb-option cb-clear" onMouseDown={() => { onSelect('', ''); setOpen(false) }}>— No client —</div>
          {suggestions.map(c => (
            <div
              key={c.id}
              className={`cb-option${c.id === clientId ? ' is-selected' : ''}`}
              onMouseDown={() => { onSelect(c.id, c.name); setOpen(false) }}
            >
              {c.name}
            </div>
          ))}
          {isNew && (
            <div className="cb-new">
              <span>✚ Create "{clientNameInput.trim()}"</span>
              <span style={{ fontSize: 10, opacity: 0.7 }}>Saved on submit</span>
            </div>
          )}
        </div>
      )}
      {!open && exactMatch && clientNameInput && (
        <p className="cb-hint-match">Client exists</p>
      )}
      {!open && isNew && (
        <p className="cb-hint-new">New client — will be added on save</p>
      )}
    </div>
  )
}

// ── Client form ────────────────────────────────────────────────────────────

function ClientForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [f, setF] = useState({ name: '', contact: '', email: '', verticals: [] as string[], monthlyRev: '', status: 'Onboarding' as ClientStatus, source: 'Manual' as const, tags: '' })
  const [err, setErr] = useState('')
  const [newVertical, setNewVertical] = useState('')

  function toggleVertical(v: string) {
    setF(p => ({
      ...p,
      verticals: p.verticals.includes(v) ? p.verticals.filter(x => x !== v) : [...p.verticals, v],
    }))
  }

  function addNewVertical() {
    const val = newVertical.trim()
    if (!val) return
    crm.addVertical(val)
    setF(p => ({ ...p, verticals: p.verticals.includes(val) ? p.verticals : [...p.verticals, val] }))
    setNewVertical('')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!f.name.trim()) { setErr('Name is required.'); return }
    const dup = crm.clients.find(c => c.name.toLowerCase() === f.name.trim().toLowerCase())
    if (dup) { setErr(`A client named "${dup.name}" already exists.`); return }
    crm.addClient({
      name: f.name.trim(), contact: f.contact.trim(), email: f.email.trim(),
      verticals: f.verticals, monthlyRev: Number(f.monthlyRev) || 0,
      status: f.status, source: f.source,
      since: today(), lastContact: today(),
      tags: f.tags.split(',').map(t => t.trim()).filter(Boolean),
    })
    setF({ name: '', contact: '', email: '', verticals: [], monthlyRev: '', status: 'Onboarding', source: 'Manual', tags: '' })
    setErr('')
    flash('Client added successfully.')
    navigate('clients')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="5" r="2.8" stroke="currentColor" strokeWidth="1.4"/><path d="M2 14c0-3.04 2.46-5.5 5.5-5.5S13 10.96 13 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>} label="New Client" color="#4a9ede" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <div className="db-field-row">
        <Field label="Name / Company *">
          <input className="db-input" required value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} />
        </Field>
        <Field label="Status">
          <select className="db-input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value as ClientStatus }))}>
            <option>Onboarding</option><option>Active</option><option>Inactive</option><option>At Risk</option>
          </select>
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Contact / Telegram">
          <input className="db-input" value={f.contact} onChange={e => setF(p => ({ ...p, contact: e.target.value }))} />
        </Field>
        <Field label="Email">
          <input className="db-input" type="email" value={f.email} onChange={e => setF(p => ({ ...p, email: e.target.value }))} />
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Monthly Revenue ($)">
          <input className="db-input" type="number" min="0" value={f.monthlyRev} onChange={e => setF(p => ({ ...p, monthlyRev: e.target.value }))} />
        </Field>
        <Field label="Tags">
          <input className="db-input" value={f.tags} onChange={e => setF(p => ({ ...p, tags: e.target.value }))} />
        </Field>
      </div>
      <Field label="Verticals" className="ne-span-full">
        <div className="ne-vertical-grid">
          {crm.verticals.map(v => (
            <label key={v} className={`ne-vertical-chip${f.verticals.includes(v) ? ' is-checked' : ''}`}>
              <input type="checkbox" checked={f.verticals.includes(v)} onChange={() => toggleVertical(v)} />
              {v}
            </label>
          ))}
        </div>
        <div className="ne-add-vertical">
          <input
            className="db-input"
            placeholder="New vertical…"
            value={newVertical}
            onChange={e => setNewVertical(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addNewVertical() } }}
          />
          <button type="button" className="db-btn db-btn-ghost" onClick={addNewVertical}>Add</button>
        </div>
      </Field>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Add Client</button>
      </div>
    </form>
    </>
  )
}

// ── Invoice form ───────────────────────────────────────────────────────────

function InvoiceForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [f, setF] = useState({ clientId: '', amount: '', issued: '', due: '', status: 'Outstanding' as InvoiceStatus, notes: '' })
  const [err, setErr] = useState('')
  const nextRef = 'INV-' + String(crm.invoices.length + 1).padStart(4, '0')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!f.clientId) { setErr('Select a client.'); return }
    if (!f.amount)   { setErr('Amount is required.'); return }
    const client = crm.clients.find(c => c.id === f.clientId)!
    crm.addInvoice({
      ref: nextRef, clientId: f.clientId, clientName: client.name,
      amount: Number(f.amount), issued: f.issued || today(), due: f.due,
      paidDate: '', status: f.status, notes: f.notes,
    })
    setF({ clientId: '', amount: '', issued: '', due: '', status: 'Outstanding', notes: '' })
    setErr('')
    flash(`Invoice ${nextRef} created.`)
    navigate('billing')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="2.5" y="1.5" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M5 6h5M5 8.5h5M5 11h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>} label="New Invoice" color="#7cc08a" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <div className="db-field-row">
        <Field label="Client *">
          <ClientSelect crm={crm} value={f.clientId} onChange={v => setF(p => ({ ...p, clientId: v }))} />
        </Field>
        <Field label="Amount ($) *">
          <input className="db-input" type="number" min="0" value={f.amount} onChange={e => setF(p => ({ ...p, amount: e.target.value }))} />
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Issue Date">
          <input className="db-input" value={f.issued} onChange={e => setF(p => ({ ...p, issued: e.target.value }))} />
        </Field>
        <Field label="Due Date">
          <input className="db-input" value={f.due} onChange={e => setF(p => ({ ...p, due: e.target.value }))} />
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Status">
          <select className="db-input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value as InvoiceStatus }))}>
            <option>Draft</option><option>Outstanding</option><option>Paid</option><option>Overdue</option>
          </select>
        </Field>
        <Field label="Ref">
          <input className="db-input" value={nextRef} disabled style={{ opacity: 0.5 }} />
        </Field>
      </div>
      <Field label="Notes" className="ne-span-full">
        <input className="db-input" value={f.notes} onChange={e => setF(p => ({ ...p, notes: e.target.value }))} />
      </Field>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Create Invoice</button>
      </div>
    </form>
    </>
  )
}

// ── Campaign form ──────────────────────────────────────────────────────────

function CampaignForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [f, setF] = useState({ clientId: '', name: '', vertical: crm.verticals[0] || '', calls: '', connected: '', status: 'Live' as CampaignStatus, notes: '' })
  const [err, setErr] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!f.clientId) { setErr('Select a client.'); return }
    if (!f.name.trim()) { setErr('Campaign name is required.'); return }
    const client = crm.clients.find(c => c.id === f.clientId)!
    crm.addCampaign({
      name: f.name.trim(), clientId: f.clientId, clientName: client.name,
      vertical: f.vertical, startDate: today(),
      calls: Number(f.calls) || 0, connected: Number(f.connected) || 0,
      status: f.status, notes: f.notes,
    })
    setF({ clientId: '', name: '', vertical: crm.verticals[0] || '', calls: '', connected: '', status: 'Live', notes: '' })
    setErr('')
    flash('Campaign added.')
    navigate('callgrid')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M2 6H4.5L11.5 2.5V12.5L4.5 9H2V6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M4.5 9V12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>} label="New Campaign" color="#c48fd4" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <div className="db-field-row">
        <Field label="Client *">
          <ClientSelect crm={crm} value={f.clientId} onChange={v => setF(p => ({ ...p, clientId: v }))} />
        </Field>
        <Field label="Campaign Name *">
          <input className="db-input" value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} />
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Vertical">
          <select className="db-input" value={f.vertical} onChange={e => setF(p => ({ ...p, vertical: e.target.value }))}>
            {crm.verticals.map(v => <option key={v}>{v}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className="db-input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value as CampaignStatus }))}>
            <option>Live</option><option>Paused</option><option>Ended</option>
          </select>
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Total Calls">
          <input className="db-input" type="number" min="0" value={f.calls} onChange={e => setF(p => ({ ...p, calls: e.target.value }))} />
        </Field>
        <Field label="Connected">
          <input className="db-input" type="number" min="0" value={f.connected} onChange={e => setF(p => ({ ...p, connected: e.target.value }))} />
        </Field>
      </div>
      <Field label="Notes" className="ne-span-full">
        <input className="db-input" value={f.notes} onChange={e => setF(p => ({ ...p, notes: e.target.value }))} />
      </Field>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Add Campaign</button>
      </div>
    </form>
    </>
  )
}

// ── Return Call form ───────────────────────────────────────────────────────

function ReturnForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [f, setF] = useState({ clientId: '', callId: '', phone: '', vertical: crm.verticals[0] || '', reason: 'Dead Air' as ReturnReason, callDate: '', notes: '' })
  const [err, setErr] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!f.clientId) { setErr('Select a client / vendor.'); return }
    if (!f.phone.trim()) { setErr('Phone number is required.'); return }
    const client = crm.clients.find(c => c.id === f.clientId)!
    crm.addReturn({
      callDate: f.callDate || today(), callId: f.callId.trim(),
      phone: f.phone.trim(), clientId: f.clientId, clientName: client.name,
      vertical: f.vertical, reason: f.reason, notes: f.notes,
    })
    setF({ clientId: '', callId: '', phone: '', vertical: crm.verticals[0] || '', reason: 'Dead Air', callDate: '', notes: '' })
    setErr('')
    flash('Return call logged. Vendor must be alerted within 24 hours.')
    navigate('returns')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M10.5 2.5H6C4.1 2.5 2.5 4.1 2.5 6v2c0 1.9 1.6 3.5 3.5 3.5h1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M9.5 9.5l3 2.5-3 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>} label="Return Call" color="#d4a84b" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <div className="ne-sla-notice">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="#d4a84b" strokeWidth="1.4"/><path d="M7 4.5V7.5" stroke="#d4a84b" strokeWidth="1.4" strokeLinecap="round"/><circle cx="7" cy="9.5" r="0.6" fill="#d4a84b"/></svg>
        Vendor must be alerted within 24 hours of logging.
      </div>
      <div className="db-field-row">
        <Field label="Client / Vendor *">
          <ClientSelect crm={crm} value={f.clientId} onChange={v => setF(p => ({ ...p, clientId: v }))} />
        </Field>
        <Field label="Reason *">
          <select className="db-input" value={f.reason} onChange={e => setF(p => ({ ...p, reason: e.target.value as ReturnReason }))}>
            {RETURN_REASONS.map(r => <option key={r}>{r}</option>)}
          </select>
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Phone Number *">
          <input className="db-input" value={f.phone} onChange={e => setF(p => ({ ...p, phone: e.target.value }))} />
        </Field>
        <Field label="Call ID">
          <input className="db-input" value={f.callId} onChange={e => setF(p => ({ ...p, callId: e.target.value }))} />
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Vertical">
          <select className="db-input" value={f.vertical} onChange={e => setF(p => ({ ...p, vertical: e.target.value }))}>
            {crm.verticals.map(v => <option key={v}>{v}</option>)}
          </select>
        </Field>
        <Field label="Call Date">
          <input className="db-input" value={f.callDate} onChange={e => setF(p => ({ ...p, callDate: e.target.value }))} />
        </Field>
      </div>
      <Field label="Notes" className="ne-span-full">
        <input className="db-input" value={f.notes} onChange={e => setF(p => ({ ...p, notes: e.target.value }))} />
      </Field>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Log Return Call</button>
      </div>
    </form>
    </>
  )
}

// ── Task form ──────────────────────────────────────────────────────────────

function TaskForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [f, setF] = useState({
    title: '', description: '',
    clientId: '', clientNameInput: '',
    priority: 'Medium' as Priority, status: 'Open' as TaskStatus, dueDate: '',
  })
  const [err, setErr] = useState('')

  function writeToSheet(title: string, description: string, clientName: string, priority: string, dueDate: string, status: string) {
    try {
      const scriptUrl = localStorage.getItem('ac_sheet_script_url') || ''
      const secret    = localStorage.getItem('ac_sheet_script_secret') || ''
      if (!scriptUrl) return
      const createdAt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ secret, action: 'append_task', createdAt, title, description, clientName, priority, dueDate, status }),
      }).catch(() => {})
    } catch { /* noop */ }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!f.title.trim()) { setErr('Title is required.'); return }

    let clientId = f.clientId
    let clientName = ''

    if (clientId) {
      clientName = crm.clients.find(c => c.id === clientId)?.name || f.clientNameInput
    } else if (f.clientNameInput.trim()) {
      const existing = crm.clients.find(c => c.name.toLowerCase() === f.clientNameInput.trim().toLowerCase())
      if (existing) {
        clientId = existing.id
        clientName = existing.name
      } else {
        // Create new minimal client
        clientName = f.clientNameInput.trim()
        clientId = crm.addClient({
          name: clientName, contact: '', email: '',
          verticals: [], monthlyRev: 0,
          status: 'Active', source: 'Manual',
          since: today(), lastContact: today(), tags: [],
        })
      }
    }

    crm.addTask({
      title: f.title.trim(), description: f.description.trim(),
      clientId, clientName,
      priority: f.priority, status: f.status, dueDate: f.dueDate, source: 'Manual',
    })
    writeToSheet(f.title.trim(), f.description.trim(), clientName, f.priority, f.dueDate, f.status)
    setF({ title: '', description: '', clientId: '', clientNameInput: '', priority: 'Medium', status: 'Open', dueDate: '' })
    setErr('')
    flash(clientId && !f.clientId && f.clientNameInput ? `Task created. "${clientName}" added to clients.` : 'Task created.')
    navigate('tasks')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1.5" y="1.5" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.4"/><path d="M4.5 7.5l2.5 2.5L11 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>} label="New Task" color="#5ba4cf" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <Field label="Title *" className="ne-span-full">
        <input className="db-input" value={f.title} onChange={e => setF(p => ({ ...p, title: e.target.value }))} />
      </Field>
      <Field label="Description" className="ne-span-full ne-grow">
        <textarea className="db-input" rows={3} value={f.description} onChange={e => setF(p => ({ ...p, description: e.target.value }))} style={{ resize: 'none' }} />
      </Field>
      <div className="db-field-row">
        <Field label="Client (optional)">
          <ClientCombobox
            crm={crm}
            clientId={f.clientId}
            clientNameInput={f.clientNameInput}
            onSelect={(id, name) => setF(p => ({ ...p, clientId: id, clientNameInput: name }))}
          />
        </Field>
        <Field label="Priority">
          <select className="db-input" value={f.priority} onChange={e => setF(p => ({ ...p, priority: e.target.value as Priority }))}>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Status">
          <select className="db-input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value as TaskStatus }))}>
            <option>Open</option><option>In Progress</option><option>Done</option>
          </select>
        </Field>
        <Field label="Due Date">
          <input className="db-input" value={f.dueDate} onChange={e => setF(p => ({ ...p, dueDate: e.target.value }))} />
        </Field>
      </div>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Create Task</button>
      </div>
    </form>
    </>
  )
}

// ── Call Log form ──────────────────────────────────────────────────────────

function CallLogForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [f, setF] = useState({ buyer: '', callerId: '', reason: '', vendor: '', date: '', reportingUpdated: false, vendorAlerted: false, notes: '' })
  const [err, setErr] = useState('')
  const [newVendor, setNewVendor] = useState('')
  const fmtDate = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  const buyerOptions = ['Both', ...crm.clients.map(c => c.name)]
  const vendorOptions = ['Both', ...crm.vendors]

  function addNewVendor() {
    const val = newVendor.trim()
    if (!val) return
    crm.addVendor(val)
    setF(p => ({ ...p, vendor: val }))
    setNewVendor('')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!f.buyer)           { setErr('Buyer is required.'); return }
    if (!f.callerId.trim()) { setErr('Caller ID is required.'); return }
    crm.addCallLog({
      date: f.date || fmtDate(),
      buyer: f.buyer,
      callerId: f.callerId.trim(),
      reason: f.reason.trim(),
      vendor: f.vendor,
      reportingUpdated: f.reportingUpdated,
      vendorAlerted: f.vendorAlerted,
      notes: f.notes,
      source: 'Manual',
    })
    setF({ buyer: '', callerId: '', reason: '', vendor: '', date: '', reportingUpdated: false, vendorAlerted: false, notes: '' })
    setErr('')
    flash('Call log entry added.')
    navigate('calllog')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1.5" y="1.5" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.4"/><path d="M4.5 5.5h6M4.5 7.5h6M4.5 9.5h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>} label="Call Log Entry" color="#7a9eb5" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <div className="db-field-row">
        <Field label="Buyer / Client *">
          <select className="db-input" value={f.buyer} onChange={e => setF(p => ({ ...p, buyer: e.target.value }))}>
            <option value="">— Select buyer —</option>
            {buyerOptions.map(b => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Caller ID *">
          <input className="db-input" value={f.callerId} onChange={e => setF(p => ({ ...p, callerId: e.target.value }))} />
        </Field>
      </div>
      <Field label="Reason / Dispute Description" className="ne-span-full">
        <input className="db-input" value={f.reason} onChange={e => setF(p => ({ ...p, reason: e.target.value }))} />
      </Field>
      <div className="db-field-row">
        <Field label="Vendor">
          <select className="db-input" value={f.vendor} onChange={e => setF(p => ({ ...p, vendor: e.target.value }))}>
            <option value="">— Select vendor —</option>
            {vendorOptions.map(v => <option key={v}>{v}</option>)}
          </select>
          <div className="ne-add-vertical" style={{ marginTop: 6 }}>
            <input
              className="db-input"
              placeholder="New vendor…"
              value={newVendor}
              onChange={e => setNewVendor(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addNewVendor() } }}
            />
            <button type="button" className="db-btn db-btn-ghost" onClick={addNewVendor}>Add</button>
          </div>
        </Field>
        <Field label="Date">
          <input className="db-input" value={f.date} onChange={e => setF(p => ({ ...p, date: e.target.value }))} />
        </Field>
      </div>
      <div className="db-field-row">
        <Field label="Reporting Updated?">
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', paddingTop: 6 }}>
            <input type="checkbox" checked={f.reportingUpdated} onChange={e => setF(p => ({ ...p, reportingUpdated: e.target.checked }))} style={{ width: 16, height: 16 }} />
            <span style={{ fontSize: 13, color: 'var(--fg-soft)' }}>Yes — reporting updated</span>
          </label>
        </Field>
        <Field label="Vendor Alerted?">
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', paddingTop: 6 }}>
            <input type="checkbox" checked={f.vendorAlerted} onChange={e => setF(p => ({ ...p, vendorAlerted: e.target.checked }))} style={{ width: 16, height: 16 }} />
            <span style={{ fontSize: 13, color: 'var(--fg-soft)' }}>Yes — vendor alerted</span>
          </label>
        </Field>
      </div>
      <Field label="Notes" className="ne-span-full">
        <input className="db-input" value={f.notes} onChange={e => setF(p => ({ ...p, notes: e.target.value }))} />
      </Field>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Add to Call Log</button>
      </div>
    </form>
    </>
  )
}

// ── Issue form ─────────────────────────────────────────────────────────────

function IssueForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [f, setF] = useState({ title: '', description: '', clientId: '', priority: 'Medium' as Priority, status: 'Open' as IssueStatus })
  const [err, setErr] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!f.title.trim()) { setErr('Title is required.'); return }
    const client = crm.clients.find(c => c.id === f.clientId)
    crm.addIssue({
      title: f.title.trim(), description: f.description.trim(),
      clientId: f.clientId, clientName: client?.name || '',
      priority: f.priority, status: f.status, resolution: '',
    })
    setF({ title: '', description: '', clientId: '', priority: 'Medium', status: 'Open' })
    setErr('')
    flash('Issue logged.')
    navigate('issues')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 1.5L13.5 13H1.5L7.5 1.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M7.5 6v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><circle cx="7.5" cy="11" r="0.75" fill="currentColor"/></svg>} label="Log Issue" color="#e2636b" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <Field label="Title *" className="ne-span-full">
        <input className="db-input" value={f.title} onChange={e => setF(p => ({ ...p, title: e.target.value }))} />
      </Field>
      <Field label="Description" className="ne-span-full ne-grow">
        <textarea className="db-input" rows={3} value={f.description} onChange={e => setF(p => ({ ...p, description: e.target.value }))} style={{ resize: 'none' }} />
      </Field>
      <div className="db-field-row">
        <Field label="Client (optional)">
          <ClientSelect crm={crm} value={f.clientId} onChange={v => setF(p => ({ ...p, clientId: v }))} />
        </Field>
        <Field label="Priority">
          <select className="db-input" value={f.priority} onChange={e => setF(p => ({ ...p, priority: e.target.value as Priority }))}>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
        </Field>
      </div>
      <Field label="Status">
        <select className="db-input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value as IssueStatus }))}>
          <option>Open</option><option>In Progress</option><option>Escalated</option>
        </select>
      </Field>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Log Issue</button>
      </div>
    </form>
    </>
  )
}

// ── Reminder form ──────────────────────────────────────────────────────────

function ReminderForm({ crm, flash, navigate }: { crm: CRM; flash: (m: string) => void; navigate: (v: View) => void }) {
  const [title, setTitle] = useState('')
  const [text,  setText]  = useState('')
  const [tag,   setTag]   = useState('')
  const [err,   setErr]   = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) { setErr('Title is required.'); return }
    crm.addReminder(title.trim(), text.trim(), tag.trim())
    setTitle('')
    setText('')
    setTag('')
    setErr('')
    flash('Reminder saved.')
    navigate('reminders')
  }

  return (
    <>
      <FormHead icon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 1.5a4.5 4.5 0 0 1 4.5 4.5c0 2.5-1 4-1 5H4s-1-2.5-1-5a4.5 4.5 0 0 1 4.5-4.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M6 11v.5a1.5 1.5 0 0 0 3 0V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>} label="New Reminder" color="#c9a84c" />
      <form className="ne-form" onSubmit={submit}>
      {err && <p className="ne-error">{err}</p>}
      <Field label="Title *" className="ne-span-full">
        <input className="db-input" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
      </Field>
      <Field label="Note (optional)" className="ne-span-full ne-grow">
        <textarea
          className="db-input"
          rows={3}
          value={text}
          onChange={e => setText(e.target.value)}
          style={{ resize: 'none' }}
        />
      </Field>
      <Field label="Tag (optional)">
        <input className="db-input" value={tag} onChange={e => setTag(e.target.value)} />
      </Field>
      <div className="db-form-actions">
        <button type="submit" className="db-btn">Save Reminder</button>
      </div>
    </form>
    </>
  )
}
