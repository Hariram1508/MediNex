import Medicines from './components/Medicines'
import Sales from './components/Sales'
import Patients from './components/Patients'
import Prescriptions from './components/Prescriptions'
import Inventory from './components/Inventory'
import Suppliers from './components/Suppliers'
import Login from './pages/Login'
import Reports from './pages/Reports'
import SettingsPage from './pages/Settings'
import api from './services/api'
import { localToday, medicineFromApi } from './services/records'
import { useEffect, useState } from 'react'
import {
  Activity, AlertTriangle, ArrowUpRight, Bell, Boxes,
  ChartNoAxesCombined, ChevronDown, FileText, LayoutDashboard,
  LogOut, Menu, Package, Pill, Search, Settings, ShoppingCart,
  Truck, Users, X
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'


const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Medicines', icon: Pill },
  { name: 'Sales', icon: ShoppingCart },
  { name: 'Patients', icon: Users },
  { name: 'Prescriptions', icon: FileText },
  { name: 'Inventory', icon: Package },
  { name: 'Suppliers', icon: Truck },
  { name: 'Reports', icon: ChartNoAxesCombined },
  { name: 'Settings', icon: Settings }
]

const money = amount => `₹${Number(amount || 0).toLocaleString('en-IN', {
  maximumFractionDigits: 2
})}`

function Dashboard({ admin, onNavigate }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/reports', { params: { period: '30d' } }),
      api.get('/patients'),
      api.get('/sales')
    ])
      .then(([reportResponse, patientsResponse, salesResponse]) => {
        if (!active) return
        setData({
          report: reportResponse.data.data,
          patients: patientsResponse.data.data,
          sales: salesResponse.data.data
        })
      })
      .catch(requestError => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const report = data?.report
  const summary = report?.summary || {}
  const recentSales = (data?.sales || []).slice(0, 5)
  const inventory = report?.inventory || []
  const metrics = [
    { title: 'Total Medicines', value: summary.totalMedicines || 0, icon: Pill, tone: 'blue' },
    { title: 'Revenue · 30 days', value: money(summary.revenue), icon: ShoppingCart, tone: 'green' },
    { title: 'Total Patients', value: data?.patients.length || 0, icon: Users, tone: 'purple' },
    { title: 'Low Stock Items', value: summary.lowStock || 0, icon: AlertTriangle, tone: 'orange' }
  ]
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-violet-50 text-violet-600',
    orange: 'bg-orange-50 text-orange-600'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
            Welcome back, {admin.email}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Live pharmacy data from your database.</p>
        </div>
        <p className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          {new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })}
        </p>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">Could not load dashboard data: {error}</p>}
      {loading && <p className="rounded-xl bg-white p-4 text-sm text-slate-500">Loading dashboard…</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ title, value, icon: Icon, tone }) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tones[tone]}`}>
              <Icon size={23} />
            </div>
            <p className="mt-4 text-sm font-medium text-slate-500">{title}</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Revenue overview</h2>
              <p className="mt-1 text-xs text-slate-500">Completed sales for the last 30 days</p>
            </div>
            <button onClick={() => onNavigate('Reports')} className="flex items-center gap-1 text-sm font-semibold text-blue-600">
              Reports <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={report?.trend || []}>
                <defs>
                  <linearGradient id="dashboardRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef2f7" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={value => value >= 1000 ? `₹${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : `₹${value}`} />
                <Tooltip formatter={value => money(value)} />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fill="url(#dashboardRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-slate-900"><Boxes size={19} className="text-blue-600" /> Inventory status</h2>
          <p className="mt-1 text-xs text-slate-500">Current medicine counts by stock level</p>
          <div className="mt-6 space-y-4">
            {inventory.map(item => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <strong className="text-slate-900">{item.value}</strong>
              </div>
            ))}
            {!inventory.length && !loading && <p className="text-sm text-slate-500">No inventory records yet.</p>}
          </div>
          <button onClick={() => onNavigate('Inventory')} className="mt-6 text-sm font-semibold text-blue-600">Open inventory</button>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-900">Recent sales</h2>
              <p className="mt-1 text-xs text-slate-500">Latest saved invoices</p>
            </div>
            <button onClick={() => onNavigate('Sales')} className="text-sm font-semibold text-blue-600">View sales</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Amount</th></tr>
              </thead>
              <tbody>
                {recentSales.map(sale => (
                  <tr key={sale._id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold text-blue-600">{sale.invoiceNumber}</td>
                    <td className="px-4 py-3 text-slate-700">{sale.patient?.name || sale.customerName || 'Walk-in customer'}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(sale.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3 font-bold">{money(sale.totalAmount)}</td>
                  </tr>
                ))}
                {!recentSales.length && !loading && <tr><td colSpan="4" className="py-10 text-center text-slate-500">No sales recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-center gap-2 font-bold text-blue-900"><Activity size={19} /> Quick actions</div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ['Add medicine', 'Medicines', Pill],
              ['New sale', 'Sales', ShoppingCart],
              ['Add patient', 'Patients', Users],
              ['Manage suppliers', 'Suppliers', Truck]
            ].map(([label, page, Icon]) => (
              <button key={page} onClick={() => onNavigate(page)} className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl bg-white p-3 text-xs font-semibold text-slate-700 shadow-sm hover:text-blue-600">
                <Icon size={20} />{label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default function App() {
  const [active, setActive] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [admin, setAdmin] = useState(null)
  const [authLoading, setAuthLoading] = useState(
    () => Boolean(sessionStorage.getItem('accessToken'))
  )
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [alerts, setAlerts] = useState([])

  useEffect(() => {
    if (!admin) return
    let active = true
    api.get('/medicines')
      .then(({ data }) => {
        if (!active) return
        const today = new Date(`${localToday()}T00:00:00`)
        const meds = data.data.map(medicineFromApi)
        const nextAlerts = []
        for (const med of meds) {
          if (med.stock <= 0) {
            nextAlerts.push({ id: `out-${med.id}`, title: `${med.name} is out of stock`, page: 'Inventory', tone: 'rose' })
          } else if (med.stock <= med.threshold) {
            nextAlerts.push({ id: `low-${med.id}`, title: `${med.name} low stock (${med.stock} left)`, page: 'Inventory', tone: 'amber' })
          }
          if (med.expiry) {
            const expiry = new Date(`${med.expiry}T00:00:00`)
            const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
            if (diffDays < 0) {
              nextAlerts.push({ id: `exp-${med.id}`, title: `${med.name} (${med.batch}) has expired`, page: 'Medicines', tone: 'rose' })
            } else if (diffDays <= 90) {
              nextAlerts.push({ id: `soon-${med.id}`, title: `${med.name} expires in ${diffDays}d`, page: 'Medicines', tone: 'amber' })
            }
          }
        }
        setAlerts(nextAlerts.slice(0, 8))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [admin, active])

  useEffect(() => {
    if (!sessionStorage.getItem('accessToken')) return

    api.get('/auth/me')
      .then(({ data }) => setAdmin(data.data))
      .catch(() => sessionStorage.removeItem('accessToken'))
      .finally(() => setAuthLoading(false))
  }, [])

  useEffect(() => {
    const expireSession = () => setAdmin(null)
    window.addEventListener('auth:expired', expireSession)
    return () => window.removeEventListener('auth:expired', expireSession)
  }, [])

  const handleLogin = async credentials => {
    setLoginLoading(true)
    setLoginError('')
    try {
      const { data } = await api.post('/auth/login', credentials)
      sessionStorage.setItem('accessToken', data.data.token)
      setAdmin(data.data.admin)
    } catch (requestError) {
      setLoginError(requestError.message)
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken')
    setAdmin(null)
  }

  const navigate = page => {
    setActive(page)
    setSidebarOpen(false)
    setAlertsOpen(false)
    setProfileOpen(false)
    setSearch('')
  }

  if (authLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#101d38] text-sm font-semibold text-white">Checking administrator session…</div>
  }

  if (!admin) {
    return <Login onSubmit={handleLogin} error={loginError} loading={loginLoading} />
  }

  return (
    <div className="min-h-screen bg-[#f5f7fc]">
      {sidebarOpen && <button aria-label="Close sidebar overlay" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col bg-[#101d38] text-white transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-24 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-400 text-2xl font-bold">+</div>
            <div><h1 className="text-xl font-extrabold">Pharma<span className="text-cyan-400">Pro</span></h1><p className="text-[11px] text-slate-400">Management System</p></div>
          </div>
          <button aria-label="Close navigation" className="lg:hidden" onClick={() => setSidebarOpen(false)}><X size={21} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          {navigation.map(({ name, icon: Icon }) => (
            <button key={name} onClick={() => navigate(name)} className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-semibold transition ${active === name ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
              <Icon size={20} />{name}
            </button>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          <button onClick={handleLogout} className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"><LogOut size={20} />Logout</button>
          <p className="mt-3 text-center text-xs text-blue-200">Administrator access</p>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-[255px]">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl md:px-7">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button aria-label="Open navigation" onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"><Menu size={23} /></button>
            <div className="flex max-w-xl flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
              <Search size={19} className="shrink-0 text-slate-400" />
              <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search medicines, patients, prescriptions, or suppliers..." className="w-full min-w-0 bg-transparent text-sm outline-none" />
              {search && <button aria-label="Clear search" onClick={() => setSearch('')} className="text-slate-500"><X size={16} /></button>}
            </div>
          </div>
          <div className="relative flex items-center gap-3">
            <button
              aria-label="Notifications"
              aria-expanded={alertsOpen}
              onClick={() => {
                setAlertsOpen(open => !open)
                setProfileOpen(false)
              }}
              className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100"
            >
              <Bell size={21} />
              {alerts.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>

            {alertsOpen && (
              <div className="absolute right-0 top-14 z-50 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <p className="text-sm font-bold text-slate-800">Alerts ({alerts.length})</p>
                  <button onClick={() => setAlertsOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                </div>
                <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                  {alerts.length ? alerts.map(alert => (
                    <button
                      key={alert.id}
                      onClick={() => navigate(alert.page)}
                      className={`block w-full rounded-xl p-2.5 text-left text-xs font-semibold transition ${
                        alert.tone === 'rose'
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      {alert.title}
                    </button>
                  )) : (
                    <p className="py-4 text-center text-xs text-slate-500">All stock and expiry levels look healthy.</p>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setProfileOpen(open => !open)
                setAlertsOpen(false)
              }}
              className="hidden items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-100 sm:flex"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">{admin.email.charAt(0).toUpperCase()}</div>
              <div className="hidden text-left md:block"><p className="text-sm font-bold text-slate-800">{admin.email}</p><p className="text-xs text-slate-400">Administrator</p></div>
              <ChevronDown size={16} className="text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-14 z-50 w-48 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <button onClick={() => navigate('Settings')} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100">
                  <Settings size={16} /> Settings
                </button>
                <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="mx-auto max-w-[1700px] space-y-6 p-4 md:p-7">
          {active === 'Dashboard' ? <Dashboard admin={admin} onNavigate={navigate} />
            : active === 'Medicines' ? <Medicines search={search} />
              : active === 'Sales' ? <Sales search={search} />
                : active === 'Patients' ? <Patients search={search} />
                  : active === 'Prescriptions' ? <Prescriptions search={search} />
                    : active === 'Inventory' ? <Inventory search={search} />
                      : active === 'Suppliers' ? <Suppliers search={search} />
                        : active === 'Reports' ? <Reports />
                          : <SettingsPage admin={admin} onLogout={handleLogout} />}
          <footer className="py-2 text-center text-xs text-slate-400">© {new Date().getFullYear()} PharmaPro Management System.</footer>
        </div>
      </main>
    </div>
  )
}
