
import { useMemo, useState } from 'react'
import {
  Building2, Users, ShoppingCart, Wallet, Plus, Search, X,
  Eye, Pencil, Trash2, Save, Phone, Mail, MapPin,
  Package, CalendarDays, CheckCircle2, Clock, AlertCircle,
  ClipboardList, ArrowUpRight, Filter, FileText
} from 'lucide-react'

const initialSuppliers = [
  {
    id: 'SUP-001',
    company: 'ABC Pharma Distributors',
    contact: 'Ravi Kumar',
    phone: '9876543210',
    email: 'abcpharma@example.com',
    address: 'Anna Nagar, Chennai',
    gst: '33ABCDE1234F1Z5',
    category: 'Medicine Distributor',
    status: 'Active'
  },
  {
    id: 'SUP-002',
    company: 'MedPlus Distributors',
    contact: 'Suresh Kumar',
    phone: '9876543211',
    email: 'medplus@example.com',
    address: 'T. Nagar, Chennai',
    gst: '33FGHIJ5678K1Z2',
    category: 'Wholesale',
    status: 'Active'
  },
  {
    id: 'SUP-003',
    company: 'HealthCare Pharma Ltd',
    contact: 'Priya',
    phone: '9876543212',
    email: 'healthcare@example.com',
    address: 'Guindy, Chennai',
    gst: '33KLMNO9876P1Z4',
    category: 'Medical Supplies',
    status: 'Active'
  },
  {
    id: 'SUP-004',
    company: 'Wellness Medical Supplies',
    contact: 'Arun',
    phone: '9876543213',
    email: 'wellness@example.com',
    address: 'Velachery, Chennai',
    gst: '33PQRST1234U1Z6',
    category: 'Wholesale',
    status: 'Inactive'
  }
]

const initialOrders = [
  {
    id: 'PO-1001',
    supplierId: 'SUP-001',
    supplier: 'ABC Pharma Distributors',
    date: '2026-12-18',
    deliveryDate: '2026-12-25',
    items: [{ name: 'Crocin 650', quantity: 100, price: 32 }],
    total: 3200,
    payment: 'Paid',
    status: 'Received'
  },
  {
    id: 'PO-1002',
    supplierId: 'SUP-002',
    supplier: 'MedPlus Distributors',
    date: '2026-12-19',
    deliveryDate: '2026-12-27',
    items: [{ name: 'Dolo 650', quantity: 80, price: 28 }],
    total: 2240,
    payment: 'Pending',
    status: 'Ordered'
  },
  {
    id: 'PO-1003',
    supplierId: 'SUP-003',
    supplier: 'HealthCare Pharma Ltd',
    date: '2026-12-20',
    deliveryDate: '2026-12-29',
    items: [{ name: 'ORS Powder', quantity: 50, price: 18 }],
    total: 900,
    payment: 'Partial',
    status: 'Processing'
  }
]

const emptySupplier = {
  company: '',
  contact: '',
  phone: '',
  email: '',
  address: '',
  gst: '',
  category: 'Medicine Distributor',
  status: 'Active'
}

const emptyOrder = {
  supplierId: '',
  date: new Date().toISOString().slice(0, 10),
  deliveryDate: '',
  items: [{ name: '', quantity: 1, price: 0 }],
  payment: 'Pending',
  status: 'Ordered'
}

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`

const dateLabel = value => value
  ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    })
  : 'Not specified'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100'

function StatCard({ title, value, note, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-extrabold text-slate-900">{value}</h3>
          <p className="mt-1 text-xs text-slate-400">{note}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  )
}

function Badge({ value }) {
  const styles = {
    Active: 'bg-emerald-50 text-emerald-700',
    Inactive: 'bg-slate-100 text-slate-600',
    Ordered: 'bg-blue-50 text-blue-700',
    Processing: 'bg-amber-50 text-amber-700',
    Received: 'bg-emerald-50 text-emerald-700',
    Cancelled: 'bg-rose-50 text-rose-700',
    Paid: 'bg-emerald-50 text-emerald-700',
    Pending: 'bg-rose-50 text-rose-700',
    Partial: 'bg-amber-50 text-amber-700'
  }

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${styles[value] || 'bg-slate-100 text-slate-600'}`}>
      {value}
    </span>
  )
}

function SupplierModal({ supplier, onClose, onSave }) {
  const [form, setForm] = useState(supplier ? { ...supplier } : { ...emptySupplier })
  const [error, setError] = useState('')

  const update = (key, value) => {
    setForm(old => ({ ...old, [key]: value }))
    setError('')
  }

  const submit = event => {
    event.preventDefault()

    if (!form.company.trim() || !form.contact.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('Company, contact person, phone and address are required.')
      return
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      setError('Enter a valid 10-digit phone number.')
      return
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a valid email address.')
      return
    }

    onSave(form)
  }

  const field = (label, key, placeholder, type = 'text') => (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-slate-600">{label}</label>
      <input type={type} value={form[key]} placeholder={placeholder}
        onChange={e => update(key, e.target.value)} className={inputClass} />
    </div>
  )

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {supplier ? 'Edit Supplier' : 'Add New Supplier'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">Enter supplier company information.</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100"><X size={20} /></button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {field('Company Name *', 'company', 'Enter company name')}
            {field('Contact Person *', 'contact', 'Contact person name')}
            {field('Phone Number *', 'phone', '10-digit mobile number', 'tel')}
            {field('Email Address', 'email', 'company@example.com', 'email')}
            {field('GST Number', 'gst', 'GST identification number')}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Supplier Category</label>
              <select value={form.category} onChange={e => update('category', e.target.value)} className={inputClass}>
                <option>Medicine Distributor</option>
                <option>Wholesale</option>
                <option>Medical Supplies</option>
                <option>Manufacturer</option>
                <option>Other</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              {field('Address *', 'address', 'Enter complete supplier address')}
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Supplier Status</label>
              <select value={form.status} onChange={e => update('status', e.target.value)} className={inputClass}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600">Cancel</button>
            <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">
              <Save size={17} /> Save Supplier
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function OrderModal({ suppliers, onClose, onSave }) {
  const [form, setForm] = useState({ ...emptyOrder, items: [{ ...emptyOrder.items[0] }] })
  const [error, setError] = useState('')

  const update = (key, value) => {
    setForm(old => ({ ...old, [key]: value }))
    setError('')
  }

  const updateItem = (index, key, value) => {
    setForm(old => ({
      ...old,
      items: old.items.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    }))
    setError('')
  }

  const addItem = () => update('items', [...form.items, { name: '', quantity: 1, price: 0 }])

  const removeItem = index => {
    update('items', form.items.filter((_, i) => i !== index))
  }

  const total = form.items.reduce((sum, item) =>
    sum + Number(item.quantity || 0) * Number(item.price || 0), 0)

  const submit = event => {
    event.preventDefault()

    if (!form.supplierId) {
      setError('Select an active supplier.')
      return
    }
    if (!form.date || !form.deliveryDate || form.deliveryDate < form.date) {
      setError('Enter a delivery date on or after the order date.')
      return
    }
    if (!form.items.length || form.items.some(item =>
      !item.name.trim() || !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1 || Number(item.price) < 0
    )) {
      setError('Enter valid medicine names, quantities and prices.')
      return
    }

    onSave({ ...form, items: form.items.map(item => ({
      ...item,
      quantity: Number(item.quantity),
      price: Number(item.price)
    })), total })
  }

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Create Purchase Order</h2>
            <p className="mt-1 text-xs text-slate-500">Record a medicine purchase from a supplier.</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100"><X size={20} /></button>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Select Supplier *</label>
              <select value={form.supplierId} onChange={e => update('supplierId', e.target.value)} className={inputClass}>
                <option value="">Choose active supplier</option>
                {suppliers.filter(s => s.status === 'Active').map(s => <option key={s.id} value={s.id}>{s.company}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Order Date *</label>
              <input type="date" value={form.date} onChange={e => update('date', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Expected Delivery *</label>
              <input type="date" min={form.date} value={form.deliveryDate} onChange={e => update('deliveryDate', e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800">Order Items</h3>
              <button type="button" onClick={addItem} className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700"><Plus size={15} /> Add Item</button>
            </div>

            <div className="space-y-3">
              {form.items.map((item, index) => (
                <div key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">Item {index + 1}</span>
                    {form.items.length > 1 && <button type="button" onClick={() => removeItem(index)} className="text-rose-500"><Trash2 size={16} /></button>}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-500">Medicine Name</label>
                      <input value={item.name} onChange={e => updateItem(index, 'name', e.target.value)} placeholder="Medicine" className={inputClass} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-500">Quantity</label>
                      <input type="number" min="1" step="1" value={item.quantity} onChange={e => updateItem(index, 'quantity', e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-500">Unit Price (₹)</label>
                      <input type="number" min="0" step="0.01" value={item.price} onChange={e => updateItem(index, 'price', e.target.value)} className={inputClass} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <p className="text-xs font-bold text-blue-700">Estimated Order Total</p>
            <p className="mt-1 text-2xl font-extrabold text-blue-900">{money(total)}</p>
            <p className="mt-1 text-[11px] text-blue-600">Calculated from quantity × unit price; taxes and other charges are not included.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Payment Status</label>
              <select value={form.payment} onChange={e => update('payment', e.target.value)} className={inputClass}>
                <option>Pending</option><option>Partial</option><option>Paid</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Order Status</label>
              <select value={form.status} onChange={e => update('status', e.target.value)} className={inputClass}>
                <option>Ordered</option><option>Processing</option><option>Received</option><option>Cancelled</option>
              </select>
            </div>
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600">Cancel</button>
            <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"><Save size={17} /> Save Purchase Order</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function SupplierDetails({ supplier, orders, onClose }) {
  if (!supplier) return null
  const supplierOrders = orders.filter(o => o.supplierId === supplier.id)
  const total = supplierOrders.reduce((sum, o) => sum + o.total, 0)

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Supplier Details</h2>
            <p className="mt-1 text-xs text-slate-500">{supplier.id}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-slate-100"><X size={20} /></button>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex items-center gap-3 rounded-2xl bg-blue-50 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600"><Building2 size={25} /></div>
            <div className="min-w-0 flex-1">
              <h3 className="font-extrabold text-slate-900">{supplier.company}</h3>
              <p className="mt-1 text-xs text-slate-500">{supplier.category}</p>
            </div>
            <Badge value={supplier.status} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['Contact Person', supplier.contact, Users],
              ['Phone Number', supplier.phone, Phone],
              ['Email Address', supplier.email || 'Not provided', Mail],
              ['Address', supplier.address, MapPin],
              ['GST Number', supplier.gst || 'Not provided', FileText]
            ].map(([label, value, Icon]) => (
              <div key={label} className="flex gap-3 rounded-xl border border-slate-100 p-3">
                <Icon size={18} className="mt-0.5 text-blue-500" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="mt-1 break-words text-sm font-bold text-slate-800">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Purchase Orders</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{supplierOrders.length}</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Order Value</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{money(total)}</p></div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-extrabold text-slate-800">Purchase History</h3>
            {supplierOrders.length ? supplierOrders.map(order => (
              <div key={order.id} className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3">
                <div><p className="text-sm font-bold text-slate-800">{order.id}</p><p className="mt-1 text-xs text-slate-400">{dateLabel(order.date)}</p></div>
                <div className="text-right"><p className="text-sm font-extrabold text-slate-800">{money(order.total)}</p><Badge value={order.status} /></div>
              </div>
            )) : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No purchase orders for this supplier yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [orders, setOrders] = useState(initialOrders)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [supplierModal, setSupplierModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [orderModal, setOrderModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useState('')

  const notify = value => {
    setMessage(value)
    window.setTimeout(() => setMessage(''), 3500)
  }

  const stats = useMemo(() => ({
    total: suppliers.length,
    active: suppliers.filter(s => s.status === 'Active').length,
    orders: orders.length,
    value: orders.reduce((sum, o) => sum + o.total, 0),
    pending: orders.filter(o => o.payment !== 'Paid').length
  }), [suppliers, orders])

  const filtered = useMemo(() => suppliers.filter(s => {
    const term = search.toLowerCase()
    const match = `${s.id} ${s.company} ${s.contact} ${s.phone} ${s.email}`.toLowerCase().includes(term)
    return match && (statusFilter === 'All' || s.status === statusFilter)
  }), [suppliers, search, statusFilter])

  const saveSupplier = form => {
    if (editing) {
      setSuppliers(old => old.map(s => s.id === editing.id ? { ...s, ...form } : s))
      notify('Supplier updated successfully.')
    } else {
      setSuppliers(old => [{ ...form, id: `SUP-${Date.now().toString().slice(-6)}` }, ...old])
      notify('Supplier registered successfully.')
    }
    setSupplierModal(false)
    setEditing(null)
  }

  const saveOrder = form => {
    const supplier = suppliers.find(s => s.id === form.supplierId)
    const order = {
      ...form,
      id: `PO-${Date.now().toString().slice(-6)}`,
      supplier: supplier.company
    }
    setOrders(old => [order, ...old])
    setOrderModal(false)
    notify('Purchase order created successfully.')
  }

  const deleteSupplier = () => {
    if (orders.some(o => o.supplierId === deleting.id)) {
      notify('Cannot delete supplier with purchase history. Mark it inactive instead.')
      setDeleting(null)
      return
    }
    setSuppliers(old => old.filter(s => s.id !== deleting.id))
    setDeleting(null)
    notify('Supplier deleted successfully.')
  }

  const updateOrder = (order, field, value) => {
    if (field === 'status' && value === 'Received' && order.status !== 'Received') {
      notify('Order marked received. Please update inventory quantities separately after verifying the delivery.')
    }
    setOrders(old => old.map(o => o.id === order.id ? { ...o, [field]: value } : o))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Building2 size={27} className="text-blue-600" />
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">Suppliers Management</h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">Manage suppliers, purchase orders and payment records.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setOrderModal(true)} className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50">
            <ShoppingCart size={17} /> Create Order
          </button>
          <button onClick={() => { setEditing(null); setSupplierModal(true) }} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">
            <Plus size={18} /> Add Supplier
          </button>
        </div>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          <span className="flex items-center gap-2"><CheckCircle2 size={17} />{message}</span>
          <button onClick={() => setMessage('')}><X size={16} /></button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Suppliers" value={stats.total} note="Registered suppliers" icon={Building2} color="bg-blue-50 text-blue-600" />
        <StatCard title="Active Suppliers" value={stats.active} note="Available suppliers" icon={Users} color="bg-emerald-50 text-emerald-600" />
        <StatCard title="Purchase Orders" value={stats.orders} note={`${stats.pending} orders with unpaid balance`} icon={ShoppingCart} color="bg-violet-50 text-violet-600" />
        <StatCard title="Total Order Value" value={money(stats.value)} note="Recorded order value" icon={Wallet} color="bg-amber-50 text-amber-600" />
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Supplier Directory</h2>
            <p className="mt-1 text-xs text-slate-500">Supplier contact and company information.</p>
          </div>
          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">{filtered.length} Suppliers</span>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
            <Search size={18} className="text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, contact or phone..." className="w-full bg-transparent py-3 text-sm outline-none" />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none">
            <option>All</option><option>Active</option><option>Inactive</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Supplier</th>
                <th className="px-4 py-4">Contact Person</th>
                <th className="px-4 py-4">Phone</th>
                <th className="px-4 py-4">Email</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id} className="border-b border-slate-100 hover:bg-blue-50/30">
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-800">{s.company}</p>
                    <p className="mt-1 text-xs text-slate-400">{s.id}</p>
                  </td>
                  <td className="px-4 py-4 text-slate-700">{s.contact}</td>
                  <td className="px-4 py-4 text-slate-600">{s.phone}</td>
                  <td className="px-4 py-4 text-slate-600">{s.email || '—'}</td>
                  <td className="px-4 py-4 text-slate-600">{s.category}</td>
                  <td className="px-4 py-4"><Badge value={s.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <button title="View" onClick={() => setSelected(s)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Eye size={17} /></button>
                      <button title="Edit" onClick={() => { setEditing(s); setSupplierModal(true) }} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"><Pencil size={17} /></button>
                      <button title="Delete" onClick={() => setDeleting(s)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="7" className="py-14 text-center text-slate-400">No suppliers found.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">Showing {filtered.length} of {suppliers.length} suppliers</div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><ClipboardList size={19} className="text-blue-600" /> Purchase Orders</h2>
            <p className="mt-1 text-xs text-slate-500">Review orders and update their payment and delivery status.</p>
          </div>
          <button onClick={() => setOrderModal(true)} className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700"><Plus size={15} /> New Order</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-5 py-4">Order ID</th><th className="px-4 py-4">Supplier</th><th className="px-4 py-4">Order Date</th><th className="px-4 py-4">Delivery Date</th><th className="px-4 py-4">Total</th><th className="px-4 py-4">Payment</th><th className="px-4 py-4">Order Status</th></tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id} className="border-b border-slate-100 hover:bg-blue-50/30">
                  <td className="px-5 py-4 font-bold text-blue-600">{order.id}</td>
                  <td className="px-4 py-4 font-semibold text-slate-700">{order.supplier}</td>
                  <td className="px-4 py-4 text-slate-500">{dateLabel(order.date)}</td>
                  <td className="px-4 py-4 text-slate-500">{dateLabel(order.deliveryDate)}</td>
                  <td className="px-4 py-4 font-extrabold text-slate-800">{money(order.total)}</td>
                  <td className="px-4 py-4">
                    <select aria-label={`Payment status for ${order.id}`} value={order.payment} onChange={e => updateOrder(order, 'payment', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold">
                      <option>Pending</option><option>Partial</option><option>Paid</option>
                    </select>
                  </td>
                  <td className="px-4 py-4">
                    <select aria-label={`Order status for ${order.id}`} value={order.status} onChange={e => updateOrder(order, 'status', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold">
                      <option>Ordered</option><option>Processing</option><option>Received</option><option>Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan="7" className="py-12 text-center text-slate-400">No purchase orders available.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {supplierModal && <SupplierModal supplier={editing} onClose={() => { setSupplierModal(false); setEditing(null) }} onSave={saveSupplier} />}
      {orderModal && <OrderModal suppliers={suppliers} onClose={() => setOrderModal(false)} onSave={saveOrder} />}
      {selected && <SupplierDetails supplier={selected} orders={orders} onClose={() => setSelected(null)} />}

      {deleting && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><Trash2 size={25} /></div>
            <h2 className="mt-4 text-center text-lg font-extrabold text-slate-900">Delete Supplier?</h2>
            <p className="mt-2 text-center text-sm text-slate-500">Delete <strong>{deleting.company}</strong>? Suppliers with purchase history cannot be deleted.</p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setDeleting(null)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600">Cancel</button>
              <button onClick={deleteSupplier} className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
