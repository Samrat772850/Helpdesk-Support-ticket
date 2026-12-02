import { useCallback, useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  LayoutDashboard, Ticket, Users, Search, Plus, Clock, CheckCircle2,
  AlertCircle, Menu, Waves, MoreHorizontal, Activity, X, Filter,
  RefreshCw, CalendarDays, LoaderCircle, ShieldCheck, UserPlus,
  MessageSquare, History, Pencil, UserCheck, Send, ClipboardList
} from 'lucide-react'
import {
  getTickets, createTicket, closeTicket, updateTicket, getStaff,
  createStaff, setStaffActive, assignTicket, addTicketComment, getTicket
} from './services/ticketApi'

const emptyTicket = { subject: '', description: '', priority: 'medium' }
const emptyStaff = { name: '', email: '', role: 'agent' }
const dateText = value => value ? new Date(value).toLocaleString() : '—'
const errorText = error => {
  const message = error?.response?.data?.message
  return Array.isArray(message) ? message.join(', ') : message || error?.message || 'Request failed.'
}

function App() {
  const [page, setPage] = useState('overview')
  const [tickets, setTickets] = useState([])
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [ticketModal, setTicketModal] = useState(false)
  const [staffModal, setStaffModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [ticketForm, setTicketForm] = useState(emptyTicket)
  const [staffForm, setStaffForm] = useState(emptyStaff)
  const [selected, setSelected] = useState(null)
  const [comment, setComment] = useState('')
  const [internal, setInternal] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const result = await getTickets()
      if (!result?.success || !Array.isArray(result.data)) throw new Error('Unexpected tickets API response.')
      setTickets(result.data)
    } catch (e) { setError(errorText(e)) }
    finally { setLoading(false) }
  }, [])

  const refreshStaff = useCallback(async () => {
    try {
      const result = await getStaff()
      setStaff(Array.isArray(result?.data) ? result.data : [])
    } catch (e) { setError(errorText(e)) }
  }, [])

  useEffect(() => { refresh(); refreshStaff() }, [refresh, refreshStaff])
  useEffect(() => { if (page === 'staff') refreshStaff() }, [page, refreshStaff])
  useEffect(() => { if (notice) { const t = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(t) } }, [notice])

  const filtered = useMemo(() => tickets.filter(t => {
    const q = search.toLowerCase()
    return (filter === 'all' || t.status === filter) &&
      (!q || `${t.id} ${t.subject} ${t.description} ${t.assignee?.name || ''}`.toLowerCase().includes(q))
  }), [tickets, search, filter])

  async function run(action, success) {
    setBusy(true); setError('')
    try { await action(); setNotice(success); await refresh(); if (page === 'staff') await refreshStaff() }
    catch (e) { setError(errorText(e)) }
    finally { setBusy(false) }
  }

async function submitTicket(e) {
  e.preventDefault();

  if (busy) return;

  const wasEditing = Boolean(editTarget);

  setBusy(true);
  setError('');

  try {
    // Save changes to backend
    if (wasEditing) {
      await updateTicket(editTarget.id, ticketForm);
    } else {
      await createTicket(ticketForm);
    }

    // Immediately close modal and details drawer
    flushSync(() => {
      setTicketModal(false);
      setSelected(null);
      setEditTarget(null);
      setTicketForm(emptyTicket);
    });

    // Show success notification
    setNotice(
      wasEditing
        ? 'Ticket updated successfully.'
        : 'Ticket created successfully.'
    );

    // Refresh ticket list after closing modal
    await refresh();

  } catch (e) {
    setError(errorText(e));
  } finally {
    setBusy(false);
  }
}

  async function submitStaff(e) {
    e.preventDefault()
    await run(async () => {
      await createStaff(staffForm); setStaffModal(false); setStaffForm(emptyStaff); await refreshStaff()
    }, 'Staff member added.')
  }

  async function openTicket(ticket) {
    setError('')
    try {
      const result = await getTicket(ticket.id)
      setSelected(result?.data || ticket)
    } catch (e) { setError(errorText(e)) }
  }

  async function reloadSelected() {
    if (!selected) return
    const result = await getTicket(selected.id)
    setSelected(result?.data || selected)
  }

  async function submitComment(e) {
    e.preventDefault()
    if (!comment.trim() || !selected) return
    await run(async () => {
      await addTicketComment(selected.id, { message: comment.trim(), isInternal: internal, authorName: 'Administrator' })
      setComment(''); await reloadSelected()
    }, internal ? 'Internal note added.' : 'Comment added.')
  }

  const stats = [
    ['Total tickets', tickets.length, Ticket],
    ['Open tickets', tickets.filter(t => t.status === 'open').length, Clock],
    ['Resolved', tickets.filter(t => t.status === 'closed').length, CheckCircle2],
    ['High priority', tickets.filter(t => t.priority === 'high' && t.status === 'open').length, AlertCircle],
  ]
  const nav = [
    ['overview', 'Overview', LayoutDashboard],
    ['tickets', 'All Tickets', Ticket],
    ['staff', 'Staff Management', Users],
  ]

  return <div className="app-shell min-h-screen text-slate-200">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" /><div className="noise-overlay" />
    {sidebarOpen && <button className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setSidebarOpen(false)} />}
    <div className="relative flex min-h-screen">
      <aside className={`sidebar-glass fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/[.07] p-5 transition-transform md:sticky md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-10 flex items-center gap-3"><div className="brand-icon"><Waves size={23}/></div><div><h1 className="text-lg font-extrabold text-white">HELPDESK</h1><p className="text-[10px] uppercase tracking-[.25em] text-cyan-400">Support workspace</p></div></div>
        <p className="section-label">Workspace</p>
        <nav className="mt-3 space-y-2">{nav.map(([key,label,Icon]) => <button key={key} onClick={() => {setPage(key);setSidebarOpen(false);setSelected(null)}} className={`nav-item w-full ${page===key?'nav-active':''}`}><Icon size={18}/><span>{label}</span>{key==='tickets'&&<span className="ml-auto text-xs text-slate-500">{tickets.length}</span>}</button>)}</nav>
        <div className="mt-auto rounded-2xl border border-cyan-300/15 bg-cyan-400/[.06] p-4"><div className="mb-3 flex justify-between"><ShieldCheck className="text-cyan-300"/><span className="status-dot"/></div><p className="text-sm font-semibold text-white">Workspace connected</p><p className="mt-1 text-xs text-slate-400">Live data from your support API.</p></div>
        <div className="mt-5 flex items-center gap-3 border-t border-white/[.07] pt-5"><div className="avatar">A</div><div><p className="text-sm font-semibold text-white">Administrator</p><p className="text-xs text-slate-500">Workspace admin</p></div></div>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="header-glass sticky top-0 z-30 flex items-center justify-between border-b border-white/[.07] px-5 py-4 md:px-9">
          <div className="flex items-center gap-3"><button onClick={()=>setSidebarOpen(true)} className="rounded-xl border border-white/10 p-2 md:hidden"><Menu size={19}/></button><div><p className="text-[11px] text-slate-500">Workspace / {nav.find(n=>n[0]===page)?.[1]}</p><h2 className="mt-1 text-lg font-bold text-white">{page==='overview'?'Command Center':page==='staff'?'Staff Management':'Ticket Workspace'}</h2></div></div>
          <button onClick={()=>{refresh();if(page==='staff')refreshStaff()}} className="rounded-xl border border-white/10 p-2.5 text-slate-400 hover:text-cyan-300"><RefreshCw size={17}/></button>
        </header>
        <div className="mx-auto max-w-[1550px] p-5 md:p-9">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300"><Activity size={13}/> Live workspace data</div><h1 className="text-2xl font-bold text-white md:text-3xl">{page==='overview'?'Support Overview':page==='staff'?'Your Support Team':'All Tickets'}</h1><p className="mt-2 text-sm text-slate-400">{page==='staff'?'Manage agents and assign support ownership.':'Monitor requests, priorities and resolution progress.'}</p></div>{page!=='staff'&&<button onClick={()=>{setEditTarget(null);setTicketForm(emptyTicket);setTicketModal(true)}} className="primary-button"><Plus size={17}/> Create Ticket</button>}{page==='staff'&&<button onClick={()=>setStaffModal(true)} className="primary-button"><UserPlus size={17}/> Add Staff</button>}</div>
          {error&&<div className="mb-4 flex justify-between rounded-xl border border-rose-400/20 bg-rose-400/[.07] p-3 text-sm text-rose-200">{error}<button onClick={()=>setError('')}><X size={16}/></button></div>}
          {notice&&<div className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[.07] p-3 text-sm text-emerald-200">{notice}</div>}
          {page==='overview'&&<section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([label,value,Icon])=><div key={label} className="glass-card rounded-2xl p-5"><div className="stat-icon"><Icon size={19}/></div><p className="mt-5 text-sm text-slate-400">{label}</p><p className="mt-1 text-3xl font-bold text-white">{loading?'—':value}</p></div>)}</section>}
          {page==='staff'?<section className="glass-card overflow-hidden rounded-2xl"><div className="border-b border-white/[.07] p-5"><h3 className="font-bold text-white">Team directory</h3><p className="mt-1 text-xs text-slate-500">Manage agents available for ticket assignment.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="table-head"><tr><th className="px-6 py-4">Member</th><th className="px-6 py-4">Role</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Action</th></tr></thead><tbody className="divide-y divide-white/[.06]">{staff.map(member=><tr key={member.id} className="table-row"><td className="px-6 py-4"><p className="font-medium text-white">{member.name}</p><p className="text-xs text-slate-500">{member.email}</p></td><td className="px-6 py-4 capitalize text-slate-300">{member.role}</td><td className="px-6 py-4"><span className={`status-badge ${member.isActive?'open':'closed'}`}>{member.isActive?'Active':'Inactive'}</span></td><td className="px-6 py-4 text-right"><button disabled={busy} onClick={()=>run(async()=>{await setStaffActive(member.id,!member.isActive);await refreshStaff()},member.isActive?'Staff deactivated.':'Staff activated.')} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:border-cyan-300/30">{member.isActive?'Deactivate':'Activate'}</button></td></tr>)}{!staff.length&&<tr><td colSpan="4" className="p-10 text-center text-slate-500">No staff members yet. Add your first agent.</td></tr>}</tbody></table></div></section>:<section className="glass-card overflow-hidden rounded-2xl"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[.07] p-5"><div><h3 className="font-bold text-white">{page==='overview'?'Recent Tickets':'Ticket Queue'}</h3><p className="mt-1 text-xs text-slate-500">Select a ticket to view details, assignment and history.</p></div><div className="flex flex-wrap gap-2"><div className="search-box flex items-center gap-2 rounded-xl px-3 py-2"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tickets..." className="w-36 bg-transparent text-xs outline-none"/></div><select value={filter} onChange={e=>setFilter(e.target.value)} className="filter-select rounded-xl px-3 py-2 text-xs"><option value="all">All status</option><option value="open">Open</option><option value="closed">Closed</option></select></div></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="table-head"><tr><th className="px-6 py-4">Ticket</th><th className="px-6 py-4">Created</th><th className="px-6 py-4">Priority</th><th className="px-6 py-4">Assignee</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Action</th></tr></thead><tbody className="divide-y divide-white/[.06]">{filtered.map(t=><tr key={t.id} className="table-row"><td className="px-6 py-4"><button onClick={()=>openTicket(t)} className="text-left"><p className="font-medium text-slate-200 hover:text-cyan-300">{t.subject}</p><p className="mt-1 text-xs text-slate-500">#{t.id} · {t.description}</p></button></td><td className="px-6 py-4 text-xs text-slate-500"><CalendarDays size={13} className="mr-1 inline"/>{dateText(t.createdAt)}</td><td className="px-6 py-4"><span className={`priority-badge ${t.priority}`}>{t.priority}</span></td><td className="px-6 py-4 text-xs text-slate-400">{t.assignee?.name||'Unassigned'}</td><td className="px-6 py-4"><span className={`status-badge ${t.status}`}>{t.status}</span></td><td className="px-6 py-4 text-right"><div className="flex justify-end gap-2"><button onClick={()=>{setEditTarget(t);setTicketForm({subject:t.subject,description:t.description,priority:t.priority});setTicketModal(true)}} className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-cyan-300" title="Edit"><Pencil size={14}/></button>{t.status==='open'&&<button disabled={busy} onClick={()=>run(()=>closeTicket(t.id),'Ticket closed.')} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 hover:text-emerald-300">Close</button>}</div></td></tr>)}{!loading&&!filtered.length&&<tr><td colSpan="6" className="p-12 text-center text-slate-500">No tickets found.</td></tr>}</tbody></table></div></section>}
          <p className="mt-6 text-[10px] tracking-wider text-slate-600">HELPDESK MANAGEMENT SYSTEM · ADMIN WORKSPACE</p>
        </div>
      </main>
    </div>
    {ticketModal&&<div className="modal-backdrop fixed inset-0 z-[70] flex items-center justify-center p-4"><form onSubmit={submitTicket} className="glass-card w-full max-w-lg rounded-2xl p-6"><div className="mb-5 flex justify-between"><div><h2 className="font-bold text-white">{editTarget?'Edit ticket':'Create ticket'}</h2><p className="mt-1 text-xs text-slate-400">Ticket information</p></div><button type="button" onClick={()=>setTicketModal(false)}><X/></button></div><label className="form-label">Subject</label><input required className="form-input mb-4" value={ticketForm.subject} onChange={e=>setTicketForm({...ticketForm,subject:e.target.value})}/><label className="form-label">Description</label><textarea required rows="4" className="form-input mb-4" value={ticketForm.description} onChange={e=>setTicketForm({...ticketForm,description:e.target.value})}/><label className="form-label">Priority</label><select className="form-input mb-6" value={ticketForm.priority} onChange={e=>setTicketForm({...ticketForm,priority:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select><div className="flex justify-end gap-2"><button type="button" onClick={()=>setTicketModal(false)} className="secondary-button">Cancel</button><button type="submit" disabled={busy} className="primary-button">
  {busy ? 'Saving…' : 'Save ticket'}
</button></div></form></div>}
    {staffModal&&<div className="modal-backdrop fixed inset-0 z-[70] flex items-center justify-center p-4"><form onSubmit={submitStaff} className="glass-card w-full max-w-lg rounded-2xl p-6"><div className="mb-5 flex justify-between"><div><h2 className="font-bold text-white">Add team member</h2><p className="mt-1 text-xs text-slate-400">Create an agent or administrator record.</p></div><button type="button" onClick={()=>setStaffModal(false)}><X/></button></div><label className="form-label">Full name</label><input required className="form-input mb-4" value={staffForm.name} onChange={e=>setStaffForm({...staffForm,name:e.target.value})}/><label className="form-label">Email address</label><input required type="email" className="form-input mb-4" value={staffForm.email} onChange={e=>setStaffForm({...staffForm,email:e.target.value})}/><label className="form-label">Role</label><select className="form-input mb-6" value={staffForm.role} onChange={e=>setStaffForm({...staffForm,role:e.target.value})}><option value="agent">Agent</option><option value="admin">Admin</option></select><div className="flex justify-end gap-2"><button type="button" onClick={()=>setStaffModal(false)} className="secondary-button">Cancel</button><button disabled={busy} className="primary-button">{busy?'Saving…':'Add member'}</button></div></form></div>}
    {selected&&<div className="fixed inset-0 z-[80] flex justify-end bg-black/60 backdrop-blur-sm" onClick={()=>setSelected(null)}><aside className="sidebar-glass h-full w-full max-w-2xl overflow-y-auto border-l border-white/10 p-6" onClick={e=>e.stopPropagation()}><div className="mb-6 flex items-start justify-between"><div><p className="text-xs text-cyan-300">TICKET #{selected.id}</p><h2 className="mt-2 text-xl font-bold text-white">{selected.subject}</h2><p className="mt-2 text-xs text-slate-500">{dateText(selected.createdAt)}</p></div><button onClick={()=>setSelected(null)}><X/></button></div><div className="glass-card rounded-xl p-4"><div className="mb-3 flex gap-2"><span className={`priority-badge ${selected.priority}`}>{selected.priority}</span><span className={`status-badge ${selected.status}`}>{selected.status}</span></div><p className="whitespace-pre-wrap text-sm leading-6 text-slate-300">{selected.description}</p><div className="mt-4 flex flex-wrap items-center gap-2"><select className="filter-select rounded-lg p-2 text-xs" value={selected.assignee?.id||''} onChange={async e=>{const staffId=Number(e.target.value);if(!staffId)return;await run(()=>assignTicket(selected.id,staffId),'Ticket assigned.');await reloadSelected()}}><option value="">Assign to staff…</option>{staff.filter(s=>s.isActive).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><button onClick={()=>{setEditTarget(selected);setTicketForm({subject:selected.subject,description:selected.description,priority:selected.priority});setTicketModal(true)}} className="secondary-button"><Pencil size={14}/> Edit</button></div></div><section className="mt-6"><h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><MessageSquare size={17}/> Conversation & notes</h3><div className="space-y-3">{(selected.comments||[]).map(c=><div key={c.id} className="rounded-xl border border-white/10 bg-white/[.03] p-3"><div className="flex justify-between text-xs"><strong className="text-slate-200">{c.authorName}</strong><span className="text-slate-500">{dateText(c.createdAt)}</span></div><p className="mt-2 text-sm text-slate-300">{c.message}</p>{c.isInternal&&<span className="mt-2 inline-block text-[10px] uppercase tracking-wider text-amber-300">Internal note</span>}</div>)}{!selected.comments?.length&&<p className="text-xs text-slate-500">No comments yet.</p>}</div><form onSubmit={submitComment} className="mt-4"><textarea required rows="3" value={comment} onChange={e=>setComment(e.target.value)} placeholder="Write a comment or internal note…" className="form-input"/><div className="mt-3 flex items-center justify-between"><label className="flex items-center gap-2 text-xs text-slate-400"><input type="checkbox" checked={internal} onChange={e=>setInternal(e.target.checked)}/> Internal note</label><button disabled={busy} className="primary-button"><Send size={14}/> Add message</button></div></form></section><section className="mt-7"><h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><History size={17}/> Activity timeline</h3><div className="space-y-3">{(selected.activities||[]).map(a=><div key={a.id} className="flex gap-3 border-l border-cyan-300/20 pl-4"><div><p className="text-sm text-slate-200">{a.action}</p><p className="mt-1 text-xs text-slate-500">{a.details} · {dateText(a.createdAt)}</p></div></div>)}{!selected.activities?.length&&<p className="text-xs text-slate-500">No activity recorded.</p>}</div></section></aside></div>}
  </div>
}
export default App
