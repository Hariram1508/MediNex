
import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import {
  localToday,
  medicineCategories,
  medicineFromApi,
  medicineToApi,
  medicineUnits,
  movementFromApi
} from '../services/records'
import {
  Boxes, PackagePlus, PackageMinus, AlertTriangle, CalendarClock,
  Search, Plus, X, Eye, Pencil, Trash2, Save, Package,
  CheckCircle2, ArrowUpRight, ArrowDownRight, ClipboardList
} from 'lucide-react'

const emptyForm = {
  name: '',
  generic: '',
  brand: '',
  category: 'Tablet',
  batch: '',
  supplier: '',
  quantity: 0,
  minimum: 10,
  unit: 'Strips',
  price: '',
  gst: 5,
  expiry: ''
}

const dateLabel = date => date
  ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    })
  : 'Not set'

const inputStyle = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100'

function getStockStatus(item) {
  if (item.quantity <= 0) return 'Out of Stock'
  if (item.quantity <= item.minimum) return 'Low Stock'
  return 'In Stock'
}

function StockBadge({ item }) {
  const status = getStockStatus(item)
  const styles = {
    'In Stock': 'bg-emerald-50 text-emerald-700',
    'Low Stock': 'bg-amber-50 text-amber-700',
    'Out of Stock': 'bg-rose-50 text-rose-700'
  }
  return <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${styles[status]}`}>{status}</span>
}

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

function MedicineModal({ medicine, onClose, onSave }) {
  const [form, setForm] = useState(medicine ? { ...medicine } : { ...emptyForm })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const categoryOptions = form.category && !medicineCategories.includes(form.category)
    ? [form.category, ...medicineCategories]
    : medicineCategories

  const unitOptions = form.unit && !medicineUnits.includes(form.unit)
    ? [form.unit, ...medicineUnits]
    : medicineUnits

  const update = (key, value) => {
    setForm(old => ({ ...old, [key]: value }))
    setError('')
  }

  const submit = async event => {
    event.preventDefault()
    if (!form.name.trim() || !form.batch.trim() || !form.supplier.trim()) {
      setError('Medicine name, batch number and supplier are required.')
      return
    }
    if (
      form.price === '' ||
      Number(form.price) <= 0 ||
      Number(form.quantity) < 0 ||
      Number(form.minimum) < 0 ||
      Number(form.gst) < 0 ||
      Number(form.gst) > 100
    ) {
      setError('Enter valid price (> 0), stock, minimum, and GST (0–100) values.')
      return
    }
    if (!form.expiry) {
      setError('Please enter the batch expiry date.')
      return
    }
    setSaving(true)
    try {
      await onSave({
        ...form,
        quantity: Number(form.quantity),
        stock: Number(form.quantity),
        minimum: Number(form.minimum),
        threshold: Number(form.minimum),
        price: Number(form.price),
        gst: Number(form.gst ?? 5)
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const field = (label, key, type = 'text', placeholder = '') => (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-slate-600">{label}</label>
      <input type={type} value={form[key] ?? ''} placeholder={placeholder}
        readOnly={key === 'quantity' && Boolean(medicine)}
        onChange={e => update(key, e.target.value)}
        min={type === 'number' ? 0 : undefined}
        step={key === 'price' || key === 'gst' ? '0.01' : undefined}
        className={inputStyle} />
    </div>
  )

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">{medicine ? 'Edit Medicine Stock' : 'Add Medicine to Inventory'}</h2>
            <p className="mt-1 text-xs text-slate-500">Enter the medicine and batch details.</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100"><X size={20} /></button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {field('Medicine Name *', 'name', 'text', 'Enter medicine name')}
            {field('Generic Name', 'generic', 'text', 'Generic composition')}
            {field('Brand / Manufacturer', 'brand', 'text', 'Manufacturer / brand')}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Category</label>
              <select value={form.category} onChange={e => update('category', e.target.value)} className={inputStyle}>
                {categoryOptions.map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
            {field('Batch Number *', 'batch', 'text', 'Enter batch number')}
            {field('Supplier *', 'supplier', 'text', 'Supplier name')}
            {field('Current Quantity', 'quantity', 'number')}
            {field('Minimum Stock Level', 'minimum', 'number')}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Stock Unit</label>
              <select value={form.unit} onChange={e => update('unit', e.target.value)} className={inputStyle}>
                {unitOptions.map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
            {field('Unit Price (₹) *', 'price', 'number', '0.00')}
            {field('GST (%)', 'gst', 'number', '5')}
            {field('Expiry Date *', 'expiry', 'date')}
          </div>

          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600">Cancel</button>
            <button disabled={saving} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"><Save size={17} /> {saving ? 'Saving…' : 'Save Medicine'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function StockMovementModal({ medicine, type, onClose, onSave }) {
  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async event => {
    event.preventDefault()
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      setError('Enter a valid quantity of at least 1.')
      return
    }
    if (type === 'Stock Out' && quantity > medicine.quantity) {
      setError(`Only ${medicine.quantity} ${medicine.unit} are currently available.`)
      return
    }
    if (type === 'Stock In' && medicine.quantity + Number(quantity) > 1000000) {
      setError('The resulting stock quantity is too large.')
      return
    }
    setSaving(true)
    try {
      await onSave(Number(quantity), note)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${type === 'Stock In' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
          {type === 'Stock In' ? <PackagePlus size={27} /> : <PackageMinus size={27} />}
        </div>
        <h2 className="mt-4 text-center text-xl font-extrabold text-slate-900">{type}</h2>
        <p className="mt-1 text-center text-sm text-slate-500">{medicine.name} · Available: {medicine.quantity} {medicine.unit}</p>

        <div className="mt-5">
          <label className="mb-1.5 block text-xs font-bold text-slate-600">Quantity *</label>
          <input type="number" min="1" step="1" value={quantity} onChange={e => { setQuantity(Number(e.target.value)); setError('') }} className={inputStyle} />
        </div>
        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-bold text-slate-600">Reason / Reference</label>
          <textarea rows="2" value={note} onChange={e => setNote(e.target.value)} placeholder="Enter transaction reason..." className={`${inputStyle} resize-none`} />
        </div>
        {error && <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600">Cancel</button>
          <button disabled={saving} className={`flex-1 rounded-xl py-3 text-sm font-bold text-white disabled:opacity-60 ${type === 'Stock In' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-orange-600 hover:bg-orange-700'}`}>{saving ? 'Saving…' : `Confirm ${type}`}</button>
        </div>
      </form>
    </div>
  )
}

function DetailModal({ medicine, onClose }) {
  if (!medicine) return null
  const status = getStockStatus(medicine)
  const remaining = Math.max(0, Math.min(100, medicine.minimum ? medicine.quantity / (medicine.minimum * 2) * 100 : 100))

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Package size={24} /></div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">{medicine.name}</h2>
              <p className="text-xs text-slate-500">{medicine.id} · {medicine.batch}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-slate-100"><X size={19} /></button>
        </div>
        <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-4">
          <div><p className="text-xs text-slate-500">Current stock</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{medicine.quantity} <span className="text-sm">{medicine.unit}</span></p></div>
          <StockBadge item={medicine} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
          {[
            ['Category', medicine.category],
            ['Minimum Stock', `${medicine.minimum} ${medicine.unit}`],
            ['Supplier', medicine.supplier],
            ['Unit Price', `₹${medicine.price}`],
            ['Expiry Date', dateLabel(medicine.expiry)],
            ['Batch Number', medicine.batch]
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-100 p-3">
              <p className="text-xs text-slate-400">{label}</p>
              <p className="mt-1 break-words font-bold text-slate-800">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <div className="mb-2 flex justify-between text-xs"><span className="font-bold text-slate-600">Stock level indicator</span><span className="text-slate-500">{status}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${status === 'In Stock' ? 'bg-emerald-500' : status === 'Low Stock' ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${remaining}%` }} /></div>
        </div>
      </div>
    </div>
  )
}

export default function Inventory({ search: globalSearch = '' }) {
  const [items, setItems] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [movement, setMovement] = useState(null)
  const [details, setDetails] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useState('')

  const loadInventory = async () => {
    try {
      const [medicinesResponse, movementsResponse] = await Promise.all([
        api.get('/medicines'),
        api.get('/inventory/movements')
      ])
      setItems(medicinesResponse.data.data.map(medicineFromApi))
      setHistory(movementsResponse.data.data.map(movementFromApi))
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([api.get('/medicines'), api.get('/inventory/movements')])
      .then(([medicinesResponse, movementsResponse]) => {
        if (!active) return
        setItems(medicinesResponse.data.data.map(medicineFromApi))
        setHistory(movementsResponse.data.data.map(movementFromApi))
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

  const stats = useMemo(() => {
    const today = new Date(`${localToday()}T00:00:00`)
    const soonDate = new Date(today)
    soonDate.setDate(today.getDate() + 90)
    return {
      total: items.length,
      available: items.filter(x => x.quantity > x.minimum).length,
      low: items.filter(x => x.quantity > 0 && x.quantity <= x.minimum).length,
      out: items.filter(x => x.quantity <= 0).length,
      expiring: items.filter(x => {
        const expiry = new Date(`${x.expiry}T00:00:00`)
        return expiry >= today && expiry <= soonDate
      }).length
    }
  }, [items])

  const filtered = useMemo(() => items.filter(item => {
    const term = `${globalSearch} ${search}`.trim().toLowerCase()
    const matches = `${item.name} ${item.id} ${item.batch} ${item.supplier} ${item.category}`.toLowerCase().includes(term)
    const status = getStockStatus(item)
    return matches && (filter === 'All' || filter === status)
  }), [items, globalSearch, search, filter])

  const notify = text => {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3500)
  }

  const saveMedicine = async form => {
    const request = editing
      ? api.put(`/medicines/${editing.id}`, medicineToApi(form))
      : api.post('/medicines', medicineToApi(form))
    const { data } = await request
    const saved = medicineFromApi(data.data)
    setItems(old => editing
      ? old.map(item => item.id === saved.id ? saved : item)
      : [saved, ...old])
    setError('')
    setModal(false)
    setEditing(null)
    notify(editing ? 'Medicine inventory details updated.' : 'Medicine added to inventory.')
  }

  const saveMovement = async (quantity, note) => {
    const { medicine, type } = movement
    await api.post('/inventory/movement', {
      medicineId: medicine.id,
      type,
      quantity,
      note
    })
    await loadInventory()
    setMovement(null)
    notify(`${type} recorded successfully.`)
  }

  const deleteMedicine = async () => {
    try {
      await api.delete(`/medicines/${deleting.id}`)
      setItems(old => old.filter(item => item.id !== deleting.id))
      setDeleting(null)
      notify('Medicine removed from inventory.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Boxes size={27} className="text-blue-600" />
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">Inventory & Stock Management</h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">Monitor medicine quantities, batches and expiry dates.</p>
        </div>
        <button onClick={() => { setEditing(null); setModal(true) }} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">
          <Plus size={18} /> Add Medicine
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading && <p className="rounded-xl bg-white p-4 text-sm text-slate-500">Loading inventory…</p>}

      {message && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          <span className="flex items-center gap-2"><CheckCircle2 size={17} />{message}</span>
          <button onClick={() => setMessage('')}><X size={16} /></button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Medicines" value={stats.total} note="Unique inventory items" icon={Boxes} color="bg-blue-50 text-blue-600" />
        <StatCard title="In Stock" value={stats.available} note="Above minimum level" icon={CheckCircle2} color="bg-emerald-50 text-emerald-600" />
        <StatCard title="Low Stock" value={stats.low} note="Reorder may be needed" icon={AlertTriangle} color="bg-amber-50 text-amber-600" />
        <StatCard title="Out of Stock" value={stats.out} note="No available quantity" icon={PackageMinus} color="bg-rose-50 text-rose-600" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 lg:col-span-2">
          <div className="flex items-center gap-2 font-extrabold text-amber-900"><AlertTriangle size={19} /> Stock Alerts</div>
          <p className="mt-1 text-xs text-amber-700">Medicines at or below their minimum stock level.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {items.filter(x => x.quantity <= x.minimum).map(x => (
              <button key={x.id} onClick={() => setDetails(x)} className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-left hover:border-amber-400">
                <span className="block text-xs font-bold text-slate-800">{x.name}</span>
                <span className="mt-1 block text-[11px] text-amber-700">{x.quantity} {x.unit} remaining</span>
              </button>
            ))}
            {items.every(x => x.quantity > x.minimum) && <p className="text-sm text-amber-800">No low-stock medicines currently.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
          <div className="flex items-center gap-2 font-extrabold text-violet-900"><CalendarClock size={19} /> Expiry Watch</div>
          <p className="mt-1 text-xs text-violet-700">Batches expiring within 90 days.</p>
          <p className="mt-3 text-3xl font-extrabold text-violet-900">{stats.expiring}</p>
          <p className="mt-1 text-xs text-violet-700">Batches need review</p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Medicine Inventory</h2>
            <p className="mt-1 text-xs text-slate-500">Manage stock quantities and batch information.</p>
          </div>
          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">{filtered.length} Items</span>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
            <Search size={18} className="text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicine, batch or supplier..." className="w-full bg-transparent py-3 text-sm outline-none" />
          </div>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400">
            <option>All</option><option>In Stock</option><option>Low Stock</option><option>Out of Stock</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Medicine</th>
                <th className="px-4 py-4">Batch</th>
                <th className="px-4 py-4">Quantity</th>
                <th className="px-4 py-4">Minimum</th>
                <th className="px-4 py-4">Expiry</th>
                <th className="px-4 py-4">Supplier</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-blue-50/30">
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-800">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.id} · {item.category}</p>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{item.batch}</td>
                  <td className="px-4 py-4 font-extrabold text-slate-800">{item.quantity} <span className="text-xs font-normal text-slate-400">{item.unit}</span></td>
                  <td className="px-4 py-4 text-slate-600">{item.minimum} {item.unit}</td>
                  <td className="px-4 py-4 text-slate-600">{dateLabel(item.expiry)}</td>
                  <td className="px-4 py-4 text-slate-600">{item.supplier}</td>
                  <td className="px-4 py-4"><StockBadge item={item} /></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <button title="View details" onClick={() => setDetails(item)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Eye size={17} /></button>
                      <button title="Stock in" onClick={() => setMovement({ medicine: item, type: 'Stock In' })} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"><PackagePlus size={17} /></button>
                      <button title="Stock out" disabled={item.quantity === 0} onClick={() => setMovement({ medicine: item, type: 'Stock Out' })} className="rounded-lg p-2 text-orange-600 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-30"><PackageMinus size={17} /></button>
                      <button title="Edit" onClick={() => { setEditing(item); setModal(true) }} className="rounded-lg p-2 text-violet-600 hover:bg-violet-50"><Pencil size={17} /></button>
                      <button title="Delete" onClick={() => setDeleting(item)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="8" className="py-14 text-center text-slate-400">No inventory items found.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">Showing {filtered.length} of {items.length} inventory items</div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><ClipboardList size={19} className="text-blue-600" /> Stock Movement History</h2>
          <p className="mt-1 text-xs text-slate-500">Recent incoming and outgoing stock entries.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-5 py-3">Reference</th><th className="px-4 py-3">Medicine</th><th className="px-4 py-3">Movement</th><th className="px-4 py-3">Quantity</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Note</th></tr>
            </thead>
            <tbody>
              {history.map(row => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 font-bold text-slate-600">{row.id}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{row.medicine}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${row.type === 'Stock In' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
                      {row.type === 'Stock In' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{row.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold">{row.quantity}</td>
                  <td className="px-4 py-3 text-slate-500">{dateLabel(row.date)}</td>
                  <td className="px-4 py-3 text-slate-500">{row.note}</td>
                </tr>
              ))}
              {!history.length && <tr><td colSpan="6" className="py-10 text-center text-slate-400">No stock movements recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal && <MedicineModal medicine={editing} onClose={() => { setModal(false); setEditing(null) }} onSave={saveMedicine} />}
      {movement && <StockMovementModal medicine={movement.medicine} type={movement.type} onClose={() => setMovement(null)} onSave={saveMovement} />}
      {details && <DetailModal medicine={details} onClose={() => setDetails(null)} />}

      {deleting && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><Trash2 size={25} /></div>
            <h2 className="mt-4 text-center text-lg font-extrabold text-slate-900">Remove Medicine?</h2>
            <p className="mt-2 text-center text-sm text-slate-500">Remove <strong>{deleting.name}</strong> from this inventory list?</p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setDeleting(null)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600">Cancel</button>
              <button onClick={deleteMedicine} className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
