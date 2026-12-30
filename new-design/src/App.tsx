import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const paths: Record<string, ReactNode> = {
  brand: <><path d="m3 11 9-8 9 8M5 10v10h14V10"/><path d="M12 16.5 9.8 14a1.4 1.4 0 0 1 2.2-1.7 1.4 1.4 0 0 1 2.2 1.7Z"/></>,
  home: <><rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><rect x="14.5" y="14.5" width="6" height="6" rx="1"/></>,
  swap: <path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>,
  pie: <><path d="M11 3a9 9 0 1 0 10 10H11Z"/><path d="M15 3.5a8 8 0 0 1 5.5 5.5H15Z"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  users: <><path d="M3 20v-2a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4v2m5 0v-2a4 4 0 0 0-3-4M16 4a3.5 3.5 0 0 1 0 7"/><circle cx="9.5" cy="7.5" r="3.5"/></>,
  invite: <><circle cx="9" cy="7" r="3.5"/><path d="M2 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2m3-13v6m-3-3h6"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>, down: <path d="m6 9 6 6 6-6"/>, plus: <path d="M12 5v14M5 12h14"/>,
  wallet: <><path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14v9H6a3 3 0 0 1-3-3V7"/><path d="M20 13h-4a2 2 0 0 0 0 4h4"/></>,
  income: <path d="M17 7 7 17M7 7v10h10"/>, expense: <path d="m7 17 10-10M7 7h10v10"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>, menu: <path d="M4 6h16M4 12h16M4 18h16"/>, close: <path d="m6 6 12 12M18 6 6 18"/>,
  cart: <><path d="M3 4h2l2.5 11h10.7l2.5-7H6"/><circle cx="9" cy="19.5" r="1"/><circle cx="17" cy="19.5" r="1"/></>,
  car: <><path d="m5 10 2-5h10l2 5m-15 0h16v8H4Zm2 8v2m12-2v2M7 14h2m6 0h2"/></>,
  bulb: <><path d="M9 18h6m-5 3h4m-5-6c0-2-3-2.5-3-6a6 6 0 1 1 12 0c0 3.5-3 4-3 6Z"/></>,
  bag: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/></>,
  plane: <path d="m22 2-7 20-4-9-9-4 20-7Zm0 0L11 13"/>,
  shield: <><path d="M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function PiggyBank() {
  return <svg className="h-full w-full" viewBox="0 0 410 220" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="pig" x1="171" y1="75" x2="314" y2="183" gradientUnits="userSpaceOnUse"><stop stopColor="#e0caff"/><stop offset=".58" stopColor="#ad87f7"/><stop offset="1" stopColor="#8656e5"/></linearGradient>
      <linearGradient id="snout" x1="305" y1="115" x2="348" y2="156" gradientUnits="userSpaceOnUse"><stop stopColor="#e5ccff"/><stop offset="1" stopColor="#ad82f4"/></linearGradient>
      <linearGradient id="coin" x1="242" y1="18" x2="269" y2="69" gradientUnits="userSpaceOnUse"><stop stopColor="#fff1a7"/><stop offset="1" stopColor="#ffbd64"/></linearGradient>
      <linearGradient id="orbit" x1="68" y1="178" x2="366" y2="66" gradientUnits="userSpaceOnUse"><stop stopColor="#b29aee" stopOpacity=".25"/><stop offset=".55" stopColor="#b29aee" stopOpacity=".7"/><stop offset="1" stopColor="#b29aee" stopOpacity=".15"/></linearGradient>
    </defs>
    <circle cx="245" cy="111" r="99" fill="#ece2ff" fillOpacity=".75"/>
    <circle cx="245" cy="111" r="79" fill="#e7d9ff" fillOpacity=".7"/>
    <ellipse cx="225" cy="126" rx="167" ry="51" stroke="url(#orbit)" strokeWidth="1.5" transform="rotate(-15 225 126)"/>
    <ellipse cx="246" cy="189" rx="102" ry="13" fill="#a787ec" fillOpacity=".24"/>
    <path d="M158 128c-19 1-25-14-16-20 9-6 17 8 8 13-8 4-16-1-19-9" stroke="#a271ec" strokeWidth="5" strokeLinecap="round"/>
    <path d="m186 155 4 27c1 8 20 8 23 1l7-21m62-4 5 24c2 8 20 8 23 0l7-29" fill="#8f5ce4"/>
    <path d="M154 128c0-34 33-58 81-58 25 0 42 4 58 16 8 6 17 15 22 26l14 2c10 2 12 10 10 21-2 12-8 19-21 22-14 17-40 24-76 24-48 0-88-19-88-53Z" fill="url(#pig)"/>
    <path d="M261 94c-2-17 1-32 8-37 7-4 25 12 32 31-10-3-24 0-33 8" fill="#a777ef"/>
    <path d="M269 88c-1-9 0-20 3-22 5-2 15 8 20 17-9-1-16 1-23 5Z" fill="#c49bfa"/>
    <path d="M183 112c5-11 19-20 32-23" stroke="#f8ebff" strokeOpacity=".65" strokeWidth="4" strokeLinecap="round"/>
    <path d="M217 83c10-3 23-4 33-2" stroke="#7441bc" strokeWidth="5" strokeLinecap="round"/>
    <ellipse cx="303" cy="111" rx="3.6" ry="4.5" fill="#492981"/>
    <ellipse cx="294" cy="128" rx="10" ry="5" fill="#e7a6f1" fillOpacity=".82"/>
    <ellipse cx="329" cy="133" rx="17" ry="20" transform="rotate(18 329 133)" fill="url(#snout)"/>
    <path d="m324 129-1 5m10-3-1 5" stroke="#8455c1" strokeWidth="3" strokeLinecap="round"/>
    <g transform="rotate(-18 250 45)">
      <ellipse cx="253" cy="46" rx="20" ry="24" fill="#dda357"/>
      <ellipse cx="248" cy="44" rx="20" ry="24" fill="url(#coin)"/>
      <ellipse cx="248" cy="44" rx="14" ry="18" stroke="#e7a74f" strokeWidth="1.6"/>
      <text x="248" y="48" textAnchor="middle" fill="#925318" fontSize="12" fontWeight="800">Rp</text>
    </g>
    <path d="M125 61v18m-9-9h18m224 1v16m-8-8h16M95 145v12m-6-6h12" stroke="#9e76ea" strokeWidth="2.4" strokeLinecap="round"/>
    <path d="M323 39v12m-6-6h12m48 101v12m-6-6h12" stroke="#c09af5" strokeWidth="2.4" strokeLinecap="round"/>
    <circle cx="151" cy="48" r="3" fill="#be9ff5"/><circle cx="361" cy="117" r="3" fill="#b894f3"/><circle cx="130" cy="170" r="3" fill="#b894f3"/><circle cx="313" cy="24" r="2.5" fill="#b894f3"/>
  </svg>
}

const navigation = [
  { name: 'Ringkasan', icon: 'home' }, { name: 'Transaksi', icon: 'swap' }, { name: 'Budgeting', icon: 'pie' },
  { name: 'Rencana Keuangan', icon: 'target' }, { name: 'Arisan', icon: 'users' }, { name: 'Undangan Keluarga', icon: 'invite' },
]
const mobileTabs = [
  { page: 'Ringkasan', label: 'Beranda', icon: 'brand' },
  { page: 'Transaksi', label: 'Transaksi', icon: 'swap' },
  { page: 'Budgeting', label: 'Anggaran', icon: 'pie' },
  { page: 'Arisan', label: 'Arisan', icon: 'users' },
]
const mobileMoreLinks = navigation.filter(item => !mobileTabs.some(tab => tab.page === item.name))
const categories = [
  { name: 'Kebutuhan Rumah', icon: 'cart', text: 'text-[#7042c8]', bg: 'bg-[#f0e9ff]', bar: 'bg-[#9165ec]' },
  { name: 'Transportasi', icon: 'car', text: 'text-[#256757]', bg: 'bg-[#def5ec]', bar: 'bg-[#53ba9a]' },
  { name: 'Tagihan Bulanan', icon: 'bulb', text: 'text-[#895019]', bg: 'bg-[#fff1dc]', bar: 'bg-[#ecaa56]' },
  { name: 'Lainnya', icon: 'wallet', text: 'text-[#7042c8]', bg: 'bg-[#f0e9ff]', bar: 'bg-[#9165ec]' },
]
const now = new Date()
const rupiah = (amount: number) => `Rp${new Intl.NumberFormat('id-ID').format(amount)}`
const monthLabel = (date: Date) => date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
const monthAt = (offset: number) => new Date(now.getFullYear(), now.getMonth() + offset, 1)
const monthKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}`
type Transaction = { id: string; title: string; amount: number; type: 'in' | 'out'; category: string; date: Date }
type Goal = { id: string; title: string; saved: number; target: number; icon: string }
type Arisan = { id: string; title: string; contribution: number; members: number; paid: boolean }
type Invite = { id: string; name: string; email: string; groupId?: string }
type Profile = { name: string; email: string }
type FormKind = 'transaction' | 'budget' | 'goal' | 'save' | 'arisan' | 'invite' | 'arisanInvite' | 'profile'
const seedTransactions: Transaction[] = [0, -1, -2].flatMap((offset) => {
  const month = monthAt(offset)
  const rows: [number, string, number, Transaction['type'], string][] = [
    [24, 'Belanja mingguan', 430000, 'out', categories[0].name], [21, 'Bonus proyek', 2250000, 'in', 'Penghasilan'],
    [16, 'Listrik dan internet', 850000, 'out', categories[2].name], [15, 'Gaji bulanan', 3900000, 'in', 'Penghasilan'],
    [14, 'Belanja kebutuhan rumah', 1720000, 'out', categories[0].name], [13, 'Bensin dan tol', 650000, 'out', categories[1].name],
    [10, 'Makan bersama keluarga', 550000, 'out', 'Lainnya'], [8, 'Penghasilan tambahan', 1500000, 'in', 'Penghasilan'],
    [5, 'Belanja awal bulan', 750000, 'out', categories[0].name], [2, 'Gaji bulanan', 7000000, 'in', 'Penghasilan'],
    [1, 'Keperluan keluarga', 950000, 'out', 'Lainnya'],
  ]
  return rows.map(([day, title, amount, type, category], index) => ({ id: `${offset}-${index}`, title, type, category, amount: Math.round(amount * (1 + offset * .09) / 1000) * 1000, date: new Date(month.getFullYear(), month.getMonth(), day) }))
})
const card = 'min-w-0 rounded-[20px] border border-[#eae6f2] bg-white shadow-[0_2px_5px_#29134a04]'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[11px] bg-[#7442d4] px-4 text-sm font-bold text-white hover:bg-[#6234bb]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[11px] border border-[#e8e2ef] bg-white px-3 text-sm font-semibold text-[#423653] hover:bg-[#f7f3ff]'
const field = 'min-h-11 w-full rounded-xl border border-[#ded5eb] bg-white px-3 text-sm text-[#261c35]'
const muted = 'text-sm text-[#645a74]'
const pct = (a: number, b: number) => b > 0 ? Math.round(a / b * 100) : 0

function Badge({ icon, color = 'text-[#7042c8]', bg = 'bg-[#f0e9ff]' }: { icon: string; color?: string; bg?: string }) {
  return <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${color} ${bg}`}><Icon name={icon} size={19}/></span>
}

function InviteList({ items, onRemove }: { items: Invite[]; onRemove: (id: string) => void }) {
  return items.map(invite => <div key={invite.id} className="mt-3 flex items-center gap-2 rounded-xl border border-[#eee8f3] p-2 sm:gap-3 sm:p-3">
    <Badge icon="mail"/>
    <div className="min-w-0 flex-1 break-words text-sm"><p className="font-bold">{invite.name}</p><p className={muted}>{invite.email}</p></div>
    <button type="button" className={secondary} onClick={() => onRemove(invite.id)} aria-label={`Hapus draf untuk ${invite.name}`}>Hapus</button>
  </div>)
}

function Progress({ value, color, label }: { value: number; color: string; label: string }) {
  return <div role="progressbar" aria-label={label} aria-valuenow={Math.min(100, value)} className="h-[7px] overflow-hidden rounded-full bg-[#f0edf5]"><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, value)}%` }}/></div>
}

function CashChart({ rows }: { rows: Transaction[] }) {
  const weeks = Array.from({ length: 4 }, (_, i) => {
    const group = rows.filter(item => Math.min(3, Math.floor((item.date.getDate() - 1) / 7)) === i)
    return { income: group.filter(item => item.type === 'in').reduce((sum, item) => sum + item.amount, 0), expense: group.filter(item => item.type === 'out').reduce((sum, item) => sum + item.amount, 0) }
  })
  const step = Math.max(2000000, Math.ceil(Math.max(...weeks.flatMap(w => [w.income, w.expense])) / 4 / 1000000) * 1000000)
  return <>
    <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#645a74]"><span className="flex items-center gap-2"><i className="size-2.5 rounded-[3px] bg-[#9061ed]"/>Uang Masuk</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-[3px] bg-[#d8c5fa]"/>Uang Keluar</span></div>
    <div className="grid grid-cols-[2.4rem_minmax(0,1fr)] gap-x-2" role="img" aria-label={weeks.map((w, i) => `Minggu ${i + 1}: masuk ${rupiah(w.income)}, keluar ${rupiah(w.expense)}`).join('; ')}>
      <div className="relative h-[164px] text-xs text-[#645a74]">{[4, 3, 2, 1, 0].map(n => <span key={n} className="absolute left-0 -translate-y-1/2" style={{ top: `${(4-n)*25}%` }}>{n ? `${n * step / 1000000} jt` : '0'}</span>)}</div>
      <div className="relative h-[164px]">
        {[0, 25, 50, 75, 100].map(y => <div key={y} className="absolute w-full border-t border-dashed border-[#eae4f0]" style={{ top: `${y}%` }}/>)}
        <div className="absolute inset-0 grid grid-cols-4">{weeks.map((w, i) => <div key={i} className="flex items-end justify-center gap-1.5 px-1 sm:gap-2.5">
          {[w.income, w.expense].map((amount, j) => <div key={j} title={rupiah(amount)} className={`w-[32%] max-w-9 rounded-t-md ${j ? 'bg-[#d8c5fa]' : 'bg-[#9061ed]'}`} style={{ height: `${amount / (step * 4) * 100}%` }}/>)}
        </div>)}</div>
      </div>
      <div className="col-start-2 mt-2.5 grid grid-cols-4 text-center text-xs text-[#645a74]">{weeks.map((_, i) => <span key={i}>Minggu {i+1}</span>)}</div>
    </div>
  </>
}

export default function App() {
  const [page, setPage] = useState('Ringkasan')
  const [moreOpen, setMoreOpen] = useState(false)
  const [monthsAgo, setMonthsAgo] = useState(0)
  const [transactions, setTransactions] = useState(seedTransactions)
  const [budgets, setBudgets] = useState<Record<string, number>>({ [categories[0].name]: 3500000, [categories[1].name]: 1500000, [categories[2].name]: 1000000 })
  const [goals, setGoals] = useState<Goal[]>([{ id: 'emergency', title: 'Dana Darurat', saved: 7500000, target: 15000000, icon: 'shield' }, { id: 'holiday', title: 'Liburan Keluarga', saved: 3200000, target: 8000000, icon: 'plane' }])
  const [arisans, setArisans] = useState<Arisan[]>([{ id: 'family', title: 'Arisan Keluarga', contribution: 250000, members: 8, paid: false }])
  const [invites, setInvites] = useState<Invite[]>([])
  const [profile, setProfile] = useState<Profile>({ name: 'Fajar Pratama', email: 'fajar@example.com' })
  const [filter, setFilter] = useState('all')
  const [transactionType, setTransactionType] = useState<Transaction['type']>('out')
  const [form, setForm] = useState<{ kind: FormKind; id?: string } | null>(null)
  const [notice, setNotice] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const moreDialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    if (form && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [form])
  const period = monthAt(-monthsAgo)
  const monthly = transactions.filter(t => monthKey(t.date) === monthKey(period)).sort((a, b) => b.date.getTime() - a.date.getTime())
  const income = monthly.filter(t => t.type === 'in').reduce((sum, t) => sum + t.amount, 0)
  const expense = monthly.filter(t => t.type === 'out').reduce((sum, t) => sum + t.amount, 0)
  const isDashboard = page === 'Ringkasan'
  const initials = profile.name.split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase('id-ID')
  const familyInvites = invites.filter(invite => !invite.groupId)
  const isInviteForm = form?.kind === 'invite' || form?.kind === 'arisanInvite'
  const isProfileForm = form?.kind === 'profile'
  const invitedGroup = form?.kind === 'arisanInvite' ? arisans.find(group => group.id === form.id) : undefined

  function go(next: string) {
    moreDialog.current?.close()
    setPage(next); setNotice(''); window.scrollTo(0, 0)
  }
  function open(kind: FormKind, id?: string) {
    moreDialog.current?.close()
    setNotice(''); setTransactionType('out'); setForm({ kind, id })
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    const data = new FormData(event.currentTarget)
    const value = (key: string) => String(data.get(key) ?? '').trim()
    const amount = Number(value('amount'))
    const id = globalThis.crypto.randomUUID()
    const title = value('title')
    if (form.kind === 'transaction') {
      const date = new Date(`${value('date')}T12:00:00`)
      setTransactions(items => [{ id, title, amount, type: transactionType, category: transactionType === 'in' ? 'Penghasilan' : value('category'), date }, ...items])
      if (monthKey(date) !== monthKey(period)) setNotice('Transaksi dicatat. Pilih bulan sesuai tanggal transaksi untuk melihatnya.')
      else setNotice('Transaksi berhasil dicatat.')
    }
    if (form.kind === 'budget') { setBudgets(items => ({ ...items, [value('category')]: amount })); setNotice('Anggaran diperbarui.') }
    if (form.kind === 'goal') { setGoals(items => [...items, { id, title, target: amount, saved: 0, icon: 'target' }]); setNotice('Rencana baru ditambahkan.') }
    if (form.kind === 'save') { setGoals(items => items.map(g => g.id === form.id ? { ...g, saved: g.saved + amount } : g)); setNotice('Tabungan dicatat. Saldo arus kas tidak berubah.') }
    if (form.kind === 'arisan') { setArisans(items => [...items, { id, title, contribution: amount, members: Number(value('members')), paid: false }]); setNotice('Grup arisan ditambahkan.') }
    if (isInviteForm) {
      setInvites(items => [...items, { id, name: title, email: value('email'), groupId: invitedGroup?.id }])
      setNotice('Draf undangan dibuat. Tidak ada email yang dikirim.')
    }
    if (isProfileForm) { setProfile({ name: title, email: value('email') }); setNotice('Profil diperbarui untuk sesi ini.') }
    dialog.current?.close()
  }
  function removeInvite(id: string) {
    setInvites(items => items.filter(invite => invite.id !== id))
    setNotice('Draf undangan dihapus.')
  }
  const monthControl = <label className={`${secondary} relative px-3.5`}><Icon name="calendar" size={17}/><span>{monthLabel(period)}</span><Icon name="down" size={15}/><select aria-label="Pilih periode" value={monthsAgo} onChange={e => { setMonthsAgo(Number(e.target.value)); setNotice('') }} className="absolute inset-0 w-full cursor-pointer opacity-0">{Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{monthLabel(monthAt(-i))}</option>)}</select></label>

  function budgetList() {
    return <div className="grid gap-4">{categories.filter(c => budgets[c.name]).map(c => {
      const limit = budgets[c.name]
      const used = monthly.filter(t => t.type === 'out' && t.category === c.name).reduce((sum, t) => sum + t.amount, 0)
      return <div key={c.name}>
        <div className="mb-2.5 flex items-center gap-2.5"><Badge icon={c.icon} color={c.text} bg={c.bg}/><span className="min-w-0 flex-1 text-sm font-bold">{c.name}</span><span className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${c.bg} ${c.text}`}>{pct(used, limit)}%</span></div>
        <Progress value={pct(used, limit)} color={c.bar} label={c.name}/>
        <div className="mt-1.5 flex flex-wrap justify-between gap-x-2 text-sm"><span className="font-semibold">{rupiah(used)}</span><span className={muted}>dari {rupiah(limit)}</span></div>
      </div>
    })}</div>
  }

  function transactionList(items: Transaction[]) {
    if (!items.length) return <p className={`${muted} py-8 text-center`}>Belum ada transaksi untuk pilihan ini.</p>
    return <div className="divide-y divide-[#f0edf5]">{items.map(t => {
      const category = categories.find(c => c.name === t.category)
      return <div key={t.id} className="flex items-center gap-3 py-3">
        <Badge icon={t.type === 'in' ? 'bag' : category?.icon ?? 'wallet'} color={t.type === 'in' ? 'text-[#256757]' : category?.text} bg={t.type === 'in' ? 'bg-[#def5ec]' : category?.bg}/>
        <div className="min-w-0 flex-1"><p className="break-words text-sm font-bold">{t.title}</p><p className={muted}>{t.category} · {t.date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p></div>
        <span className={`shrink-0 text-sm font-bold tabular-nums ${t.type === 'in' ? 'text-[#247358]' : 'text-[#352642]'}`}>{t.type === 'in' ? '+' : '−'}{rupiah(t.amount)}</span>
      </div>
    })}</div>
  }

  const descriptions: Record<string, string> = {
    Transaksi: 'Catat dan pantau uang masuk serta uang keluar keluarga.',
    Budgeting: 'Tentukan batas belanja bulanan untuk setiap kategori.',
    'Rencana Keuangan': 'Siapkan tujuan bersama dan pantau perkembangan tabungan.',
    Arisan: 'Kelola grup, catat iuran, dan siapkan undangan arisan.',
    'Undangan Keluarga': 'Siapkan draf undangan untuk anggota keluarga.',
  }
  const formTitles = { transaction: 'Tambah Transaksi', budget: 'Atur Anggaran', goal: 'Buat Rencana', save: 'Catat Tabungan', arisan: 'Buat Arisan', invite: 'Buat Draf Undangan', arisanInvite: 'Undangan Arisan', profile: 'Edit Profil' }

  return <div className="min-h-screen bg-[#f8f7fc] text-[#261c35]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[246px] flex-col overflow-y-auto border-r border-[#ebe6f2] bg-white px-[18px] lg:flex">
      <button onClick={() => go('Ringkasan')} className="mt-6 flex min-h-12 items-center gap-3 rounded-xl px-2 text-left">
        <span className="grid size-[43px] shrink-0 place-items-center rounded-[13px] bg-[#7849df] text-white shadow-[0_4px_8px_#7849df35]"><Icon name="brand" size={25}/></span>
        <span><span className="block text-[21px] leading-tight font-extrabold tracking-[-.6px]">RuangDana<span className="text-[#7849df]">.</span></span><span className="block text-sm font-medium text-[#645a74]">Keuangan Keluarga</span></span>
      </button>
      <nav aria-label="Navigasi utama" className="mt-10 grid gap-1.5">
        {navigation.map((item, index) => <div key={item.name}>
          {(index === 0 || index === 4) && <p className={`${index ? 'mt-6' : ''} mb-2 px-3 text-sm font-bold text-[#645a74]`}>{index ? 'Keluarga' : 'Menu Utama'}</p>}
          <button onClick={() => go(item.name)} aria-current={page === item.name ? 'page' : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm ${page === item.name ? 'bg-[#efe8ff] font-extrabold text-[#6734c8]' : 'font-semibold text-[#524660] hover:bg-[#f7f4fc]'}`}><Icon name={item.icon} size={19}/><span>{item.name}</span>{page === item.name && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-[#7849df]"/>}</button>
        </div>)}
      </nav>
      <div className="mt-auto pt-6">
        <div className="mb-5 rounded-xl bg-[#f7f3ff] px-3 py-3"><p className="text-sm font-bold text-[#6740a6]">Mode demo</p><p className={muted}>Perubahan hanya berlaku selama sesi ini.</p></div>
        <div className="border-t border-[#efeaf5] py-3">
          <button onClick={() => open('profile')} aria-haspopup="dialog" className="flex min-h-11 w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[#f7f3ff]">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e9dcff] text-sm font-extrabold text-[#6734c8]">{initials}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{profile.name}</span><span className="block text-sm font-semibold text-[#6734c8]">Edit Profil</span></span>
            <Icon name="chevron" size={15}/>
          </button>
        </div>
      </div>
    </aside>

    <div className="lg:pl-[246px]">
      <header className="border-b border-[#ebe6f2] bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-[66px] max-w-[1500px] items-center justify-between gap-2 px-4 sm:px-7 xl:px-8">
          <button onClick={() => go('Ringkasan')} className="inline-flex min-h-11 items-center gap-2.5 rounded-xl text-left lg:hidden">
            <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#7849df] text-white"><Icon name="brand" size={23}/></span>
            <span className="text-lg font-extrabold tracking-[-.04em]">RuangDana<span className="text-[#7849df]">.</span></span>
          </button>
          <div className="hidden items-center gap-3 text-sm font-semibold lg:flex">
            <span className="text-[#645a74]">Keuangan Keluarga</span><span className="text-[#645a74]"><Icon name="chevron" size={15}/></span><span>{page}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button onClick={() => go('Undangan Keluarga')} className={secondary}><span className="grid size-7 place-items-center rounded-lg bg-[#efe8ff] text-[#7042c8]"><Icon name="users" size={16}/></span><span className="sr-only sm:not-sr-only">Keluarga Pratama</span><span className="hidden sm:inline"><Icon name="chevron" size={14}/></span></button>
            <button onClick={() => open('profile')} aria-label={`Edit Profil: ${profile.name}`} aria-haspopup="dialog" className="grid size-11 shrink-0 place-items-center rounded-full border border-[#e8dafa] bg-[#f1e8ff] text-sm font-extrabold text-[#6734c8] hover:bg-[#e9dcff]">{initials}</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1500px] px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-7 sm:pt-7 lg:pb-10 xl:px-8">
        {isDashboard ? <>
          <section className="relative isolate overflow-hidden rounded-[22px] border border-[#e9defa] bg-linear-to-r from-[#f3edff] via-[#f0e6ff] to-[#e9dcff]">
            <div className="relative z-10 flex min-h-[224px] max-w-[540px] flex-col items-start justify-center px-5 py-6 sm:px-7 lg:px-8">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8dbfa] bg-white/70 px-3 py-1.5 text-sm font-bold text-[#673bad]"><Icon name="brand" size={15}/> Keuangan Keluarga</span>
              <h1 className="text-[clamp(1.78rem,3.2vw,2.65rem)] leading-[1.08] font-extrabold tracking-[-.047em]">Halo, Keluarga Pratama!</h1>
              <p className="mt-2.5 max-w-[345px] text-sm leading-relaxed text-[#554269] sm:text-[15px]">Kelola keuangan hari ini, wujudkan impian keluarga bersama.</p>
              <button onClick={() => open('transaction')} className={`${button} mt-5 shadow-[0_4px_8px_#7746cf29]`}><Icon name="plus" size={19}/> Tambah Transaksi</button>
            </div>
            <div className="pointer-events-none relative -mt-9 ml-auto h-[104px] w-[68%] min-[460px]:absolute min-[460px]:inset-y-0 min-[460px]:right-0 min-[460px]:mt-0 min-[460px]:h-full min-[460px]:w-[42%] lg:right-3 lg:w-[42%]"><PiggyBank/></div>
          </section>

          <section className="mt-6" aria-labelledby="summary">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div><h2 id="summary" className="text-[22px] leading-tight font-extrabold tracking-[-.035em]">Ringkasan Keuangan</h2><p className={`${muted} mt-1`}>Pantau kondisi keuangan keluarga dalam satu tempat.</p></div>
              {monthControl}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:gap-4">
              {[
                { label: 'Saldo Periode', amount: income - expense, icon: 'wallet', bg: 'bg-[#efe7ff]', color: 'text-[#7042c8]', foot: 'Selisih uang masuk dan keluar' },
                { label: 'Uang Masuk', amount: income, icon: 'income', bg: 'bg-[#def5ec]', color: 'text-[#247358]', foot: 'Total pemasukan periode ini' },
                { label: 'Uang Keluar', amount: expense, icon: 'expense', bg: 'bg-[#fce9ec]', color: 'text-[#a03d56]', foot: 'Total pengeluaran periode ini' },
              ].map((stat, index) => <article key={stat.label} className={`${card} ${index === 0 ? 'col-span-2 sm:col-span-1' : ''} p-3 sm:p-4 xl:p-5`}>
                <div className={`flex ${index === 0 ? 'items-center' : 'flex-wrap items-center gap-y-1 [&>span:first-child]:size-8 sm:[&>span:first-child]:size-10'} gap-x-2.5 text-sm font-bold text-[#574966]`}><Badge icon={stat.icon} color={stat.color} bg={stat.bg}/>{stat.label}</div>
                <p className="mt-3 break-words text-[clamp(1.25rem,2.25vw,1.8rem)] leading-tight font-extrabold tracking-[-.045em] tabular-nums">{rupiah(stat.amount)}</p>
                <p className={`${muted} mt-1.5 ${index ? 'hidden sm:block' : ''}`}>{stat.foot}</p>
              </article>)}
            </div>
          </section>

          <div className="mt-4 grid items-start gap-4 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            <section className={`${card} p-4 sm:p-5`}><h2 className="text-xl font-extrabold tracking-[-.035em]">Arus Kas</h2><p className={`${muted} mt-0.5 mb-4`}>Uang masuk dan keluar per minggu</p><CashChart rows={monthly}/></section>
            <section className={`${card} p-4 sm:p-5`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-2"><div><h2 className="text-xl font-extrabold tracking-[-.035em]">Budgeting</h2><p className={muted}>Pemakaian anggaran bulanan</p></div><button onClick={() => go('Budgeting')} className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-bold text-[#6734c8] hover:underline">Lihat semua <Icon name="chevron" size={15}/></button></div>
              {budgetList()}
            </section>
          </div>
          <section className={`${card} mt-4 p-4 sm:p-5`}><div className="flex flex-wrap items-center justify-between gap-x-2"><div><h2 className="text-xl font-extrabold tracking-[-.035em]">Transaksi Terakhir</h2><p className={muted}>Aktivitas keuangan di periode ini</p></div><button onClick={() => { setFilter('all'); go('Transaksi') }} className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-bold text-[#6734c8] hover:underline">Lihat semua <Icon name="chevron" size={15}/></button></div>{transactionList(monthly.slice(0, 3))}</section>
        </> : <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#e9defa] bg-linear-to-r from-[#f3edff] to-[#eadfff] p-5 sm:p-7">
            <div><h1 className="text-3xl font-extrabold tracking-[-.04em]">{page}</h1><p className={`${muted} mt-2`}>{descriptions[page]}</p></div>
            <button className={button} onClick={() => open(page === 'Transaksi' ? 'transaction' : page === 'Budgeting' ? 'budget' : page === 'Rencana Keuangan' ? 'goal' : page === 'Arisan' ? 'arisan' : 'invite')}><Icon name="plus" size={18}/>{page === 'Transaksi' ? 'Tambah Transaksi' : page === 'Budgeting' ? 'Atur Anggaran' : page === 'Rencana Keuangan' ? 'Buat Rencana' : page === 'Arisan' ? 'Buat Arisan' : 'Buat Draf Undangan'}</button>
          </div>
          {page === 'Transaksi' && <section className={`${card} p-4 sm:p-5`}><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div role="group" aria-label="Filter transaksi" className="flex flex-wrap gap-1.5">{[['all', 'Semua'], ['in', 'Uang Masuk'], ['out', 'Uang Keluar']].map(([id, title]) => <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id} className={`${secondary} ${filter === id ? '!bg-[#efe8ff] !text-[#6734c8]' : ''}`}>{title}</button>)}</div>{monthControl}</div>{transactionList(monthly.filter(t => filter === 'all' || filter === t.type))}</section>}
          {page === 'Budgeting' && <section className={`${card} p-4 sm:p-5`}><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-extrabold">Anggaran per Kategori</h2>{monthControl}</div>{budgetList()}</section>}
          {page === 'Rencana Keuangan' && <div className="grid gap-4 sm:grid-cols-2">{goals.map(goal => <article key={goal.id} className={`${card} p-5`}><div className="mb-4 flex items-center gap-3"><Badge icon={goal.icon}/><h2 className="text-lg font-extrabold">{goal.title}</h2></div><Progress label={goal.title} value={pct(goal.saved, goal.target)} color="bg-[#9165ec]"/><p className={`${muted} mt-2`}><strong className="text-[#261c35]">{rupiah(goal.saved)}</strong> dari {rupiah(goal.target)} · {pct(goal.saved, goal.target)}%</p><button onClick={() => open('save', goal.id)} className={`${secondary} mt-4`}><Icon name="plus" size={16}/> Catat Tabungan</button></article>)}</div>}
          {page === 'Arisan' && <div className="grid items-start gap-4 xl:grid-cols-2">{arisans.map(group => {
            const groupInvites = invites.filter(invite => invite.groupId === group.id)
            return <article key={group.id} className={`${card} p-4 sm:p-5`}>
              <div className="mb-3 flex items-center gap-3"><Badge icon="users"/><h2 className="min-w-0 break-words text-lg font-extrabold">{group.title}</h2></div>
              <p className={muted}>{group.members} anggota · {rupiah(group.contribution)} per putaran</p>
              <p className="mt-2 text-sm font-bold">{group.paid ? 'Iuran tercatat' : 'Iuran belum dicatat'}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button aria-pressed={group.paid} onClick={() => setArisans(items => items.map(item => item.id === group.id ? { ...item, paid: !item.paid } : item))} className={secondary}>{group.paid ? 'Batalkan pencatatan' : 'Tandai sudah bayar'}</button>
                <button onClick={() => open('arisanInvite', group.id)} aria-haspopup="dialog" className={button}><Icon name="invite" size={18}/> Undang Peserta</button>
              </div>
              <div className="mt-5 border-t border-[#efeaf5] pt-4">
                <h3 className="mb-1 text-sm font-extrabold">Draf Undangan <span className="ml-1 rounded-full bg-[#f0e9ff] px-2 py-0.5 text-xs text-[#6734c8]">{groupInvites.length}</span></h3>
                {!groupInvites.length && <p className={muted}>Belum ada draf undangan untuk grup ini.</p>}
                <InviteList items={groupInvites} onRemove={removeInvite}/>
              </div>
            </article>
          })}</div>}
          {page === 'Undangan Keluarga' && <section className={`${card} p-5`}><h2 className="mb-2 text-xl font-extrabold">Draf Undangan</h2><p className={muted}>{familyInvites.length ? `${familyInvites.length} draf tersimpan di sesi ini. Tidak ada email yang dikirim.` : 'Belum ada draf. Tambahkan nama dan email anggota keluarga untuk membuat draf undangan.'}</p><InviteList items={familyInvites} onRemove={removeInvite}/></section>}
        </>}
      </main>
    </div>
    <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 border-t border-[#eae4f3] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-5px_24px_#321b5c0d] lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-[1fr_1.15fr_1.15fr_.8fr_1fr] gap-0.5 px-1.5 py-1.5 sm:grid-cols-5">
        {mobileTabs.map(tab => <button key={tab.page} onClick={() => go(tab.page)} aria-current={tab.page === page ? 'page' : undefined} className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-center text-sm font-bold leading-tight ${tab.page === page ? 'text-[#6734c8]' : 'text-[#645a74] hover:bg-[#f8f4ff]'}`}>
          <span className={`grid h-7 w-10 place-items-center rounded-full ${tab.page === page ? 'bg-[#efe8ff]' : ''}`}><Icon name={tab.icon} size={20}/></span>
          <span className="[overflow-wrap:anywhere]">{tab.label}</span>
        </button>)}
        <button onClick={() => { moreDialog.current?.showModal(); setMoreOpen(true) }} aria-haspopup="dialog" aria-expanded={moreOpen} aria-controls="mobile-more" className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-center text-sm font-bold leading-tight ${mobileMoreLinks.some(item => item.name === page) ? 'text-[#6734c8]' : 'text-[#645a74] hover:bg-[#f8f4ff]'}`}>
          <span className={`grid h-7 w-10 place-items-center rounded-full ${mobileMoreLinks.some(item => item.name === page) ? 'bg-[#efe8ff]' : ''}`}><Icon name="menu" size={20}/></span>
          Lainnya
        </button>
      </div>
    </nav>
    <dialog ref={moreDialog} id="mobile-more" aria-labelledby="mobile-more-title" onClose={() => setMoreOpen(false)} className="fixed inset-x-0 top-auto bottom-0 mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-lg rounded-t-[24px] border border-[#e8ddf2] bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-[#261c35] shadow-xl backdrop:bg-[#21132e]/50">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 id="mobile-more-title" className="text-xl font-extrabold">Menu Lainnya</h2>
        <button onClick={() => moreDialog.current?.close()} aria-label="Tutup menu lainnya" className="grid size-11 place-items-center rounded-xl bg-[#f7f3ff] text-[#6734c8]"><Icon name="close" size={19}/></button>
      </div>
      <div className="grid gap-1.5">
        {mobileMoreLinks.map(item => <button key={item.name} onClick={() => go(item.name)} aria-current={page === item.name ? 'page' : undefined} className={`flex min-h-14 items-center gap-3 rounded-xl px-2 text-left text-sm font-bold ${page === item.name ? 'bg-[#f7f3ff] text-[#6734c8]' : 'hover:bg-[#f7f3ff]'}`}>
          <Badge icon={item.icon}/><span className="flex-1">{item.name}</span><Icon name="chevron" size={16}/>
        </button>)}
        <button onClick={() => open('profile')} aria-haspopup="dialog" className="flex min-h-14 items-center gap-3 rounded-xl px-2 text-left text-sm font-bold hover:bg-[#f7f3ff]">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f0e9ff] text-[#6734c8]">{initials}</span><span className="flex-1">Edit Profil</span><Icon name="chevron" size={16}/>
        </button>
      </div>
      <p className={`${muted} mt-3 rounded-xl bg-[#f7f3ff] px-3 py-2`}>Mode demo · Perubahan hanya berlaku selama sesi ini.</p>
    </dialog>
    {notice && <div role="status" className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] left-4 z-40 flex items-center justify-between gap-3 rounded-xl border border-[#ded0f2] bg-white px-4 py-1 text-sm font-semibold shadow-lg sm:left-auto lg:bottom-4"><span>{notice}</span><button aria-label="Tutup pesan" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#f0e9ff]" onClick={() => setNotice('')}><Icon name="close" size={17}/></button></div>}
    <dialog ref={dialog} onClose={() => setForm(null)} aria-labelledby="dialog-title" className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md rounded-[20px] border border-[#e8ddf2] bg-white p-5 text-[#261c35] shadow-xl backdrop:bg-[#21132e]/50 sm:p-6">
      {form && <form onSubmit={submit} className="grid gap-3">
        <div className="flex items-center justify-between gap-2"><h2 id="dialog-title" className="text-xl font-extrabold">{formTitles[form.kind]}</h2><button type="button" className="grid size-11 place-items-center rounded-lg hover:bg-[#f0e9ff]" aria-label="Tutup dialog" onClick={() => dialog.current?.close()}><Icon name="close"/></button></div>
        {invitedGroup && <div className="flex items-center gap-3 rounded-xl bg-[#f7f3ff] p-3"><Badge icon="users"/><div className="min-w-0 break-words"><p className="text-sm font-extrabold">{invitedGroup.title}</p><p className={muted}>{rupiah(invitedGroup.contribution)} per putaran</p></div></div>}
        {isProfileForm && <p className={muted}>Ubah nama tampilan dan alamat email untuk sesi demo ini.</p>}
        {form.kind === 'transaction' && <label className="grid gap-1 text-sm font-bold">Jenis transaksi<select className={field} value={transactionType} onChange={e => setTransactionType(e.target.value as Transaction['type'])}><option value="out">Uang Keluar</option><option value="in">Uang Masuk</option></select></label>}
        {form.kind !== 'save' && form.kind !== 'budget' && <label className="grid gap-1 text-sm font-bold">{isProfileForm ? 'Nama tampilan' : form.kind === 'arisanInvite' ? 'Nama peserta' : form.kind === 'invite' ? 'Nama anggota keluarga' : 'Nama'}<input autoFocus={isInviteForm || isProfileForm} className={field} name="title" required pattern={'.*\\S.*'} title="Masukkan nama yang tidak kosong" maxLength={70} defaultValue={isProfileForm ? profile.name : undefined} placeholder={form.kind === 'transaction' ? 'Contoh: Belanja mingguan' : undefined}/></label>}
        {(form.kind === 'budget' || (form.kind === 'transaction' && transactionType === 'out')) && <label className="grid gap-1 text-sm font-bold">Kategori<select className={field} name="category">{categories.map(c => <option key={c.name}>{c.name}</option>)}</select></label>}
        {!isInviteForm && !isProfileForm && <label className="grid gap-1 text-sm font-bold">{form.kind === 'goal' ? 'Target tabungan (Rp)' : form.kind === 'arisan' ? 'Iuran per putaran (Rp)' : 'Jumlah (Rp)'}<input className={field} name="amount" type="number" inputMode="numeric" min="1" max="100000000000" required placeholder="0"/></label>}
        {form.kind === 'transaction' && <label className="grid gap-1 text-sm font-bold">Tanggal<input className={field} name="date" type="date" defaultValue={(monthsAgo ? period : now).toLocaleDateString('sv-SE')} min={monthAt(-11).toLocaleDateString('sv-SE')} max={new Date(now.getFullYear(), now.getMonth()+1, 0).toLocaleDateString('sv-SE')} required/></label>}
        {form.kind === 'arisan' && <label className="grid gap-1 text-sm font-bold">Jumlah anggota<input className={field} name="members" type="number" min="2" max="1000" required/></label>}
        {(isInviteForm || isProfileForm) && <label className="grid gap-1 text-sm font-bold">Alamat email<input className={field} name="email" type="email" maxLength={160} defaultValue={isProfileForm ? profile.email : undefined} required/>{isInviteForm && <span className={muted}>Prototipe ini tidak mengirim email.</span>}</label>}
        <div className="mt-2 flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={() => dialog.current?.close()}>Batal</button><button type="submit" className={button}>{isInviteForm ? 'Simpan Draf' : isProfileForm ? 'Simpan Profil' : 'Simpan'}</button></div>
      </form>}
    </dialog>
  </div>
}
