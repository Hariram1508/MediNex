import Medicines from './components/Medicines'
import Sales from './components/Sales'
import Patients from './components/Patients'
import Prescriptions from './components/Prescriptions'
import Inventory from './components/Inventory'
import Suppliers from './components/Suppliers'
import Reports from "./pages/Reports";
import SettingsPage from "./pages/Settings";
import { useEffect, useState } from 'react'
import api from './services/api'
import Login from './pages/Login'
import {
  LayoutDashboard, Pill, ShoppingCart, Users, FileText,
  Package, Truck, ChartNoAxesCombined, Settings, LogOut,
  Bell, Search, Menu, X, Plus, ArrowUpRight,
  ChevronDown, CalendarDays, Boxes, AlertTriangle,
  Activity, UserPlus, Receipt, TrendingUp,
  PackagePlus, ClipboardList
} from 'lucide-react'

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell
} from 'recharts'

// SALES DATA
const salesData = [
  { month: 'Jul', sales: 26000 },
  { month: 'Aug', sales: 50000 },
  { month: 'Sep', sales: 43000 },
  { month: 'Oct', sales: 60000 },
  { month: 'Nov', sales: 61000 },
  { month: 'Dec', sales: 87450 },
]

// MEDICINES
const medicines = [
  { name: 'Crocin 650', category: 'Pain Relief', price: '₹125', stock: 120, color: 'bg-blue-500', initial: 'C' },
  { name: 'Dolo 650', category: 'Pain Relief', price: '₹110', stock: 95, color: 'bg-emerald-500', initial: 'D' },
  { name: 'Calpol 650', category: 'Fever', price: '₹98', stock: 72, color: 'bg-violet-500', initial: 'C' },
  { name: 'ORS Powder', category: 'Healthcare', price: '₹35', stock: 48, color: 'bg-orange-500', initial: 'O' },
]

// SALES
const transactions = [
  { id: '#INV-1024', patient: 'Ramesh Kumar', medicine: 'Crocin 650', amount: '₹230', status: 'Completed', time: '04:20 PM' },
  { id: '#INV-1023', patient: 'Priya Sharma', medicine: 'Dolo 650', amount: '₹180', status: 'Completed', time: '03:45 PM' },
  { id: '#INV-1022', patient: 'Arun Kumar', medicine: 'Calpol 650', amount: '₹260', status: 'Pending', time: '02:30 PM' },
  { id: '#INV-1021', patient: 'Divya S', medicine: 'ORS Powder', amount: '₹140', status: 'Completed', time: '01:15 PM' },
]

// NAVIGATION
const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Medicines', icon: Pill },
  { name: 'Sales', icon: ShoppingCart },
  { name: 'Patients', icon: Users },
  { name: 'Prescriptions', icon: FileText },
  { name: 'Inventory', icon: Package },
  { name: 'Suppliers', icon: Truck },
  { name: 'Reports', icon: ChartNoAxesCombined },
  { name: 'Settings', icon: Settings },
]

// INVENTORY
const inventoryData = [
  { name: 'In Stock', value: 220, color: '#10b981' },
  { name: 'Low Stock', value: 12, color: '#f59e0b' },
  { name: 'Out of Stock', value: 16, color: '#f43f5e' },
]

// NORMALIZE SEARCH
const normalize = (value) =>
  String(value || '').toLowerCase().replace(/\s/g, '')

// STAT CARD
function StatCard({ title, value, change, icon: Icon, tone, warning }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-violet-50 text-violet-600',
    orange: 'bg-orange-50 text-orange-600',
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="absolute -bottom-10 -right-5 h-28 w-28 rounded-full bg-blue-50/70" />

      <div className="relative flex items-center gap-4">
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>
          <Icon size={27} strokeWidth={2.2} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            {value}
          </h3>

          <p className={`mt-1 flex items-center gap-1 text-xs font-semibold ${warning ? 'text-rose-500' : 'text-emerald-600'}`}>
            {warning ? <AlertTriangle size={13} /> : <ArrowUpRight size={14} />}
            {change}
          </p>
        </div>
      </div>
    </div>
  )
}

// SECTION TITLE
function SectionTitle({ title, icon: Icon, action }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-2">
      <h2 className="flex min-w-0 items-center gap-2 whitespace-nowrap text-sm font-bold text-slate-900 sm:text-base">
        <Icon className="shrink-0 text-blue-600" size={21} />
        {title}
      </h2>

      {action && (
        <button className="flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 hover:text-blue-800 sm:text-sm">
          {action}
          <ArrowUpRight size={15} />
        </button>
      )}
    </div>
  )
}

// DASHBOARD
function Dashboard({ onNavigate, search }) {

  const keyword = normalize(search)

  const filteredMedicines = medicines.filter((item) =>
    normalize(`${item.name} ${item.category}`).includes(keyword)
  )

  const filteredTransactions = transactions.filter((item) =>
    normalize(`${item.id} ${item.patient} ${item.medicine}`).includes(keyword)
  )

  return (
    <div className="space-y-6">

      {/* WELCOME */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
            Welcome Back, Admin! 👋
          </h1>

          <p className="mt-1 text-sm text-slate-500 md:text-base">
            Here's what's happening in your pharmacy today.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm">
          <CalendarDays size={17} className="text-blue-600" />
          {new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })}
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Medicines"
          value="248"
          change="+12% from last month"
          icon={Pill}
          tone="blue"
        />

        <StatCard
          title="Total Sales"
          value="₹87,450"
          change="+18% from last month"
          icon={ShoppingCart}
          tone="green"
        />

        <StatCard
          title="Total Patients"
          value="1,230"
          change="+10% from last month"
          icon={Users}
          tone="purple"
        />

        <StatCard
          title="Low Stock Items"
          value="12"
          change="Needs attention"
          icon={Boxes}
          tone="orange"
          warning
        />

      </div>

      {/* CHART + TOP MEDICINES + QUICK ACTIONS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">

        {/* SALES OVERVIEW */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-5">

          <SectionTitle
            title="Sales Overview"
            icon={ChartNoAxesCombined}
            action="View Report"
          />

          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Total revenue</p>
              <p className="text-2xl font-bold text-slate-900">₹87,450</p>
            </div>

            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600">
              +18.5%
            </span>
          </div>

          <div className="h-64 w-full">

            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={salesData}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >

                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#edf1f7"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(v) => `${v / 1000}k`}
                />

                <Tooltip
                  formatter={(v) => [
                    `₹${Number(v).toLocaleString('en-IN')}`,
                    'Sales'
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0'
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fill="url(#salesGradient)"
                  activeDot={{ r: 6 }}
                />

              </AreaChart>
            </ResponsiveContainer>

          </div>
        </section>

        {/* TOP SELLING MEDICINES */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-4">

          <SectionTitle
            title="Top Selling Medicines"
            icon={TrendingUp}
            action="View All"
          />

          <div className="space-y-5">

            {filteredMedicines.length > 0 ? (
              filteredMedicines.map((medicine, index) => (

                <div key={medicine.name} className="flex items-center gap-3">

                  <span className="w-4 shrink-0 text-sm font-bold text-slate-400">
                    {index + 1}
                  </span>

                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${medicine.color} text-sm font-extrabold text-white`}>
                    {medicine.initial}
                  </div>

                  <div className="min-w-0 flex-1">

                    <div className="flex items-center justify-between gap-2">

                      <p className="truncate text-sm font-semibold text-slate-800">
                        {medicine.name}
                      </p>

                      <span className="shrink-0 text-xs font-bold text-slate-700">
                        {medicine.price}
                      </span>

                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${medicine.color}`}
                        style={{ width: `${medicine.stock / 1.2}%` }}
                      />
                    </div>

                  </div>

                </div>

              ))
            ) : (
              <div className="py-10 text-center">
                <Search className="mx-auto text-slate-300" size={30} />
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  No medicines found
                </p>
              </div>
            )}

          </div>
        </section>

        {/* QUICK ACTIONS */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-3">

          <SectionTitle
            title="Quick Actions"
            icon={Activity}
          />

          <div className="grid grid-cols-2 gap-3">

            {[
              {
                name: 'Add Medicine',
                icon: Plus,
                color: 'bg-blue-50 text-blue-700',
                page: 'Medicines'
              },
              {
                name: 'New Sale',
                icon: ShoppingCart,
                color: 'bg-emerald-50 text-emerald-700',
                page: 'Sales'
              },
              {
                name: 'Add Patient',
                icon: UserPlus,
                color: 'bg-violet-50 text-violet-700',
                page: 'Patients'
              },
              {
                name: 'Inventory',
                icon: PackagePlus,
                color: 'bg-orange-50 text-orange-700',
                page: 'Inventory'
              }
            ].map((item) => (

              <button
                key={item.name}
                onClick={() => onNavigate(item.page)}
                className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl p-3 transition hover:scale-[1.03] hover:shadow-md ${item.color}`}
              >

                <item.icon size={25} />

                <span className="text-center text-xs font-bold">
                  {item.name}
                </span>

              </button>

            ))}

          </div>
        </section>

      </div>

      {/* RECENT SALES + INVENTORY */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">

        {/* RECENT SALES */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-8">

          <SectionTitle
            title="Recent Sales"
            icon={Receipt}
            action="View All"
          />

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px] text-left text-sm">

              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                  <th className="rounded-l-lg px-3 py-3">Invoice</th>
                  <th className="px-3 py-3">Patient</th>
                  <th className="px-3 py-3">Medicine</th>
                  <th className="px-3 py-3">Amount</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="rounded-r-lg px-3 py-3">Time</th>

                </tr>
              </thead>

              <tbody>

                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((sale) => (

                    <tr
                      key={sale.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                    >

                      <td className="px-3 py-4 font-semibold text-blue-600">
                        {sale.id}
                      </td>

                      <td className="px-3 py-4 font-medium text-slate-800">
                        {sale.patient}
                      </td>

                      <td className="px-3 py-4 text-slate-500">
                        {sale.medicine}
                      </td>

                      <td className="px-3 py-4 font-bold text-slate-800">
                        {sale.amount}
                      </td>

                      <td className="px-3 py-4">

                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          sale.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {sale.status}
                        </span>

                      </td>

                      <td className="px-3 py-4 text-slate-500">
                        {sale.time}
                      </td>

                    </tr>

                  ))
                ) : (

                  <tr>
                    <td colSpan="6" className="py-10 text-center text-slate-400">
                      No sales found
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>
        </section>

        {/* INVENTORY STATUS */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-4">

          <SectionTitle
            title="Inventory Status"
            icon={Boxes}
            action="View All"
          />

          <div className="flex flex-col items-center gap-3 sm:flex-row xl:flex-col 2xl:flex-row">

            <div className="relative h-44 w-44 shrink-0">

              <ResponsiveContainer width="100%" height="100%">
                <PieChart>

                  <Pie
                    data={inventoryData}
                    dataKey="value"
                    innerRadius={55}
                    outerRadius={78}
                    paddingAngle={4}
                    stroke="none"
                  >

                    {inventoryData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}

                  </Pie>

                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                <span className="text-2xl font-extrabold text-slate-900">
                  92%
                </span>

                <span className="text-xs text-slate-500">
                  Stock OK
                </span>

              </div>

            </div>

            <div className="w-full space-y-4">

              {inventoryData.map((item) => (

                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-sm"
                >

                  <span className="flex items-center gap-2 text-slate-600">

                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: item.color }}
                    />

                    {item.name}

                  </span>

                  <strong className="text-slate-900">
                    {item.value}
                  </strong>

                </div>

              ))}

            </div>

          </div>
        </section>

      </div>

      {/* ALERT */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">

        <div className="flex items-start gap-3">

          <AlertTriangle className="mt-0.5 text-amber-600" size={21} />

          <div>

            <h3 className="font-bold text-amber-900">
              Inventory attention required
            </h3>

            <p className="mt-1 text-sm text-amber-800">
              12 medicines are running low. Review inventory and restock before they run out.
            </p>

            <button
              onClick={() => onNavigate('Inventory')}
              className="mt-2 text-sm font-bold text-amber-900 underline"
            >
              Review inventory
            </button>

          </div>
        </div>
      </section>

    </div>
  )
}

// PLACEHOLDER PAGE
function PlaceholderPage({ page }) {

  const icons = {
    Medicines: Pill,
    Sales: ShoppingCart,
    Patients: Users,
    Prescriptions: FileText,
    Inventory: Package,
    Suppliers: Truck,
    Reports: ChartNoAxesCombined,
    Settings: Settings,
  }

  const Icon = icons[page] || ClipboardList

  return (

    <div className="flex min-h-[65vh] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

      <div>

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
          <Icon size={38} />
        </div>

        <h2 className="mt-5 text-2xl font-extrabold text-slate-900">
          {page}
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          The {page.toLowerCase()} module will be implemented in the upcoming development steps.
        </p>

        <span className="mt-5 inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
          PharmaPro module
        </span>

      </div>

    </div>

  )
}

// MAIN APP
export default function App() {

  const [active, setActive] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [admin, setAdmin] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    const token = sessionStorage.getItem('accessToken')

    if (!token) {
      setAuthLoading(false)
      return
    }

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

  const handleLogin = async (credentials) => {
    setLoginLoading(true)
    setLoginError('')

    try {
      const { data } = await api.post('/auth/login', credentials)
      sessionStorage.setItem('accessToken', data.data.token)
      setAdmin(data.data.admin)
    } catch (error) {
      setLoginError(error.message)
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken')
    setAdmin(null)
  }

  const navigate = (page) => {
    setActive(page)
    setSidebarOpen(false)
    setSearch('')
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101d38] text-sm font-semibold text-white">
        Checking administrator session…
      </div>
    )
  }

  if (!admin) {
    return (
      <Login
        onSubmit={handleLogin}
        error={loginError}
        loading={loginLoading}
      />
    )
  }

  return (

    <div className="min-h-screen bg-[#f5f7fc]">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (

        <button
          aria-label="Close sidebar overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />

      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col bg-[#101d38] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >

        {/* LOGO */}
        <div className="flex h-24 shrink-0 items-center justify-between border-b border-white/10 px-6">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-400 shadow-lg shadow-blue-500/20">
              <Plus size={34} strokeWidth={3.5} />
            </div>

            <div>

              <h1 className="text-xl font-extrabold tracking-tight">
                Pharma<span className="text-cyan-400">Pro</span>
              </h1>

              <p className="text-[11px] text-slate-400">
                Management System
              </p>

            </div>

          </div>

          <button
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={21} />
          </button>

        </div>

        {/* NAVIGATION */}
        <nav className="sidebar-nav flex-1 space-y-1 overflow-y-auto px-3 py-6">

          {navigation.map((item) => {

            const Icon = item.icon
            const selected = active === item.name

            return (

              <button
                key={item.name}
                onClick={() => navigate(item.name)}
                className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                  selected
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >

                <Icon size={20} />

                {item.name}

                {item.name === 'Inventory' && (

                  <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    12
                  </span>

                )}

              </button>

            )

          })}

        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="shrink-0 border-t border-white/10 p-4">

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >

            <LogOut size={20} />

            Logout

          </button>

          <div className="mt-4 rounded-2xl bg-gradient-to-br from-blue-900 to-blue-700 p-4 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/15">

              <Pill size={27} className="text-cyan-200" />

            </div>

            <p className="mt-2 text-sm font-bold">
              Better Health
            </p>

            <p className="text-xs text-blue-200">
              Brighter Tomorrow
            </p>

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen lg:ml-[255px]">

        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl md:px-7">

          <div className="flex min-w-0 flex-1 items-center gap-3">

            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={23} />
            </button>

            {/* SEARCH */}
            <div className="flex max-w-xl flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">

              <Search size={19} className="shrink-0 text-slate-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicines, patients..."
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />

              {search && (

                <button
                  onClick={() => setSearch('')}
                  className="text-slate-500 hover:text-slate-900"
                >
                  <X size={16} />
                </button>

              )}

            </div>

          </div>

          {/* PROFILE */}
          <div className="flex items-center gap-3 md:gap-5">

            <button className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100">

              <Bell size={21} />

              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-rose-500" />

            </button>

            <div className="hidden items-center gap-3 sm:flex">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {admin.email.charAt(0).toUpperCase()}
              </div>

              <div className="hidden md:block">

                <p className="text-sm font-bold text-slate-800">
                  {admin.email}
                </p>

                <p className="text-xs text-slate-400">
                  Administrator
                </p>

              </div>

              <ChevronDown size={16} className="text-slate-400" />

            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="mx-auto max-w-[1700px] space-y-6 p-4 md:p-7">

{active === 'Dashboard' ? (
  <Dashboard onNavigate={navigate} />
) : active === 'Medicines' ? (
  <Medicines search={search} />
) : active === 'Sales' ? (
  <Sales />
) : active === 'Patients' ? (
  <Patients />
) : active === 'Prescriptions' ? (
  <Prescriptions />
) : active === 'Inventory' ? (
  <Inventory />
) : active === 'Suppliers' ? (
  <Suppliers />
) : active === 'Reports' ? (
  <Reports />
) : active === "Settings" ? (
  <SettingsPage />
) : (
  <PlaceholderPage page={active} />
)}



          <footer className="py-2 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} PharmaPro Management System. All rights reserved.
          </footer>

        </div>

      </main>

    </div>

  )
}
