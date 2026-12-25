
import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import {
  localToday,
  medicineCategories,
  medicineFromApi,
  medicineToApi,
  medicineUnits
} from '../services/records'
import {
  Plus, Search, Pill, Package, AlertTriangle,
  CalendarClock, Pencil, Trash2, X, Filter,
  ChevronDown, CheckCircle2, XCircle, Boxes,
  RefreshCw
} from 'lucide-react'

const emptyForm = {
  name: '',
  generic: '',
  category: 'Pain Relief',
  brand: '',
  batch: '',
  price: '',
  stock: '',
  threshold: '20',
  unit: 'Units',
  gst: '5',
  expiry: '',
  supplier: ''
}

const getStatus = (medicine) => {
  if (medicine.stock <= 0) return 'Out of Stock'
  if (medicine.stock <= medicine.threshold) return 'Low Stock'
  return 'In Stock'
}

const money = (amount) =>
  `₹${Number(amount).toLocaleString('en-IN')}`


const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  )
}

function MedicineModal({ medicine, onClose, onSave }) {
  const [form, setForm] = useState(
    medicine ? { ...medicine } : { ...emptyForm }
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const categoryOptions = form.category && !medicineCategories.includes(form.category)
    ? [form.category, ...medicineCategories]
    : medicineCategories

  const unitOptions = form.unit && !medicineUnits.includes(form.unit)
    ? [form.unit, ...medicineUnits]
    : medicineUnits

  const update = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (
      !form.name.trim() ||
      !form.generic.trim() ||
      !form.brand.trim() ||
      !form.batch.trim() ||
      !form.expiry ||
      !form.supplier.trim()
    ) {
      setError('Please fill in all required fields.')
      return
    }

    if (
      form.price === '' ||
      form.stock === '' ||
      Number(form.price) <= 0 ||
      Number(form.stock) < 0 ||
      Number(form.threshold) < 0 ||
      Number(form.gst) < 0 ||
      Number(form.gst) > 100
    ) {
      setError('Enter valid price, stock, and GST (0–100) values.')
      return
    }

    const today = localToday()

    if (!medicine && form.expiry < today) {
      setError('Expiry date cannot be in the past.')
      return
    }

    setSaving(true)
    try {
      await onSave({
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        threshold: Number(form.threshold),
        gst: Number(form.gst ?? 5)
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {medicine ? 'Edit Medicine' : 'Add New Medicine'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter the medicine information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto">
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-700">
                Medicine Name *
              </label>
              <input
                className={inputClass}
                placeholder="Enter medicine name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Generic Name *
              </label>
              <input
                className={inputClass}
                placeholder="Enter generic name"
                value={form.generic}
                onChange={(e) => update('generic', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Category *
              </label>
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
              >
                {categoryOptions.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Brand *
              </label>
              <input
                className={inputClass}
                placeholder="Manufacturer / brand"
                value={form.brand}
                onChange={(e) => update('brand', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Batch Number *
              </label>
              <input
                className={inputClass}
                placeholder="Enter batch number"
                value={form.batch}
                onChange={(e) => update('batch', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Price (₹) *
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className={inputClass}
                placeholder="Enter price"
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                className={inputClass}
                placeholder="Enter stock quantity"
                value={form.stock}
                readOnly={Boolean(medicine)}
                onChange={(e) => update('stock', e.target.value)}
              />
              {medicine && <p className="mt-1 text-xs text-slate-400">Use Inventory stock-in/out actions to adjust existing stock.</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Low Stock Threshold
              </label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={form.threshold}
                onChange={(e) => update('threshold', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Stock Unit
              </label>
              <select
                className={inputClass}
                value={form.unit || 'Units'}
                onChange={(e) => update('unit', e.target.value)}
              >
                {unitOptions.map((unit) => (
                  <option key={unit}>{unit}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                GST (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                className={inputClass}
                value={form.gst ?? 5}
                onChange={(e) => update('gst', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Expiry Date *
              </label>
              <input
                type="date"
                className={inputClass}
                value={form.expiry}
                onChange={(e) => update('expiry', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Supplier *
              </label>
              <input
                className={inputClass}
                placeholder="Enter supplier name"
                value={form.supplier}
                onChange={(e) => update('supplier', e.target.value)}
              />
            </div>

          </div>

          {error && (
            <div className="mx-5 mb-3 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 sm:mx-7">
              <AlertTriangle size={17} />
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60"
            >
              <CheckCircle2 size={17} />
              {saving ? 'Saving…' : medicine ? 'Update Medicine' : 'Save Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Medicines({ search = '' }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [localSearch, setLocalSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMedicine, setEditingMedicine] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  useEffect(() => {
    let active = true
    api.get('/medicines')
      .then(({ data }) => {
        if (active) setItems(data.data.map(medicineFromApi))
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const combinedSearch = `${search} ${localSearch}`
    .trim()
    .toLowerCase()
    .replace(/\s/g, '')

  const filteredItems = useMemo(() => {
    return items.filter((medicine) => {
      const searchMatch = [
        medicine.name,
        medicine.generic,
        medicine.category,
        medicine.brand,
        medicine.batch,
        medicine.supplier
      ].join(' ').toLowerCase().replace(/\s/g, '').includes(combinedSearch)

      const categoryMatch =
        categoryFilter === 'All Categories' ||
        medicine.category === categoryFilter

      const statusMatch =
        statusFilter === 'All Status' ||
        getStatus(medicine) === statusFilter

      return searchMatch && categoryMatch && statusMatch
    })
  }, [items, combinedSearch, categoryFilter, statusFilter])

  const totalMedicines = items.length
  const lowStock = items.filter(
    (item) => item.stock > 0 && item.stock <= item.threshold
  ).length
  const outOfStock = items.filter((item) => item.stock <= 0).length

  const expiringSoon = items.filter((item) => {
    const today = new Date(`${localToday()}T00:00:00`)

    const expiry = new Date(`${item.expiry}T00:00:00`)
    const difference = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    )

    return difference >= 0 && difference <= 90
  }).length

  const openAddModal = () => {
    setEditingMedicine(null)
    setModalOpen(true)
  }

  const openEditModal = (medicine) => {
    setEditingMedicine(medicine)
    setModalOpen(true)
  }

  const saveMedicine = async (data) => {
    const request = editingMedicine
      ? api.put(`/medicines/${editingMedicine.id}`, medicineToApi(data))
      : api.post('/medicines', medicineToApi(data))
    const { data: response } = await request
    const saved = medicineFromApi(response.data)
    setItems(previous => editingMedicine
      ? previous.map(item => item.id === saved.id ? saved : item)
      : [saved, ...previous])
    setError('')
    setModalOpen(false)
    setEditingMedicine(null)
  }

  const deleteMedicine = async () => {
    try {
      await api.delete(`/medicines/${deleteId}`)
      setItems(previous => previous.filter(item => item.id !== deleteId))
      setDeleteId(null)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const resetFilters = () => {
    setLocalSearch('')
    setCategoryFilter('All Categories')
    setStatusFilter('All Status')
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Pill className="text-blue-600" size={25} />
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
              Medicines Management
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Manage your pharmacy medicines, pricing, stock and expiry dates.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
        >
          <Plus size={19} />
          Add Medicine
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading && <p className="rounded-xl bg-white p-4 text-sm text-slate-500">Loading medicines…</p>}

      {/* SUMMARY CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Medicines"
          value={totalMedicines}
          icon={Pill}
          color="bg-blue-50 text-blue-600"
          description="Registered medicines"
        />

        <StatCard
          title="In Stock"
          value={items.filter((item) => item.stock > item.threshold).length}
          icon={Package}
          color="bg-emerald-50 text-emerald-600"
          description="Healthy stock levels"
        />

        <StatCard
          title="Low Stock"
          value={lowStock}
          icon={AlertTriangle}
          color="bg-amber-50 text-amber-600"
          description="Requires restocking"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStock}
          icon={Boxes}
          color="bg-rose-50 text-rose-600"
          description="Currently unavailable"
        />

      </div>

      {/* EXPIRY NOTICE */}
      {expiringSoon > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
              <CalendarClock size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">
                Expiry date alert
              </h3>
              <p className="mt-1 text-xs text-amber-800">
                {expiringSoon} medicine(s) expire within the next 90 days.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FILTERS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-blue-600" />
          <h2 className="font-bold text-slate-800">Search & Filters</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-3">

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 focus-within:border-blue-400">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search name, brand, batch..."
              className="w-full bg-transparent text-sm outline-none"
            />
            {localSearch && (
              <button onClick={() => setLocalSearch('')}>
                <X size={16} className="text-slate-400" />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 pr-9 text-sm outline-none focus:border-blue-400"
            >
              <option>All Categories</option>
              {medicineCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={17} />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 pr-9 text-sm outline-none focus:border-blue-400"
            >
              <option>All Status</option>
              <option>In Stock</option>
              <option>Low Stock</option>
              <option>Out of Stock</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={17} />
          </div>

        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-500">
            Showing <strong className="text-slate-800">{filteredItems.length}</strong> of {items.length} medicines
          </p>
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            <RefreshCw size={13} />
            Reset filters
          </button>
        </div>

      </section>

      {/* MEDICINE TABLE */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">Medicine Inventory</h2>
            <p className="mt-1 text-xs text-slate-500">
              Complete list of pharmacy medicines
            </p>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
            {filteredItems.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1050px] text-left text-sm">

            <thead>
              <tr className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Medicine</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Batch No.</th>
                <th className="px-4 py-4">Price</th>
                <th className="px-4 py-4">Stock</th>
                <th className="px-4 py-4">Expiry Date</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredItems.length > 0 ? (
                filteredItems.map((medicine) => {
                  const status = getStatus(medicine)
                  const expired =
                    medicine.expiry < localToday()

                  return (
                    <tr
                      key={medicine.id}
                      className="border-b border-slate-100 transition hover:bg-blue-50/30 last:border-0"
                    >

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Pill size={21} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">
                              {medicine.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {medicine.generic}
                            </p>
                            <p className="text-xs text-slate-400">
                              {medicine.brand}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                          {medicine.category}
                        </span>
                      </td>

                      <td className="px-4 py-4 font-medium text-slate-600">
                        {medicine.batch}
                      </td>

                      <td className="px-4 py-4 font-bold text-slate-800">
                        {money(medicine.price)}
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-800">
                          {medicine.stock} units
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Min: {medicine.threshold}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className={`font-medium ${expired ? 'text-rose-600' : 'text-slate-600'}`}>
                          {formatDate(medicine.expiry)}
                        </p>
                        {expired && (
                          <p className="mt-1 text-[11px] font-bold text-rose-500">
                            Expired
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-bold ${
                          status === 'In Stock'
                            ? 'bg-emerald-50 text-emerald-700'
                            : status === 'Low Stock'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                        }`}>
                          {status === 'In Stock'
                            ? <CheckCircle2 size={13} />
                            : status === 'Low Stock'
                              ? <AlertTriangle size={13} />
                              : <XCircle size={13} />
                          }
                          {status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">

                          <button
                            onClick={() => openEditModal(medicine)}
                            title="Edit medicine"
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => setDeleteId(medicine.id)}
                            title="Delete medicine"
                            className="rounded-lg bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="8" className="py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <Search size={25} />
                    </div>
                    <h3 className="mt-3 font-bold text-slate-700">
                      No medicines found
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Try changing your search or filters.
                    </p>
                    <button
                      onClick={resetFilters}
                      className="mt-4 text-sm font-bold text-blue-600"
                    >
                      Clear filters
                    </button>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
          <p className="text-xs text-slate-500">
            Medicine stock and expiry information
          </p>
        </div>

      </section>

      {/* DELETE CONFIRMATION */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Trash2 size={26} />
            </div>

            <h2 className="mt-4 text-center text-xl font-extrabold text-slate-900">
              Delete Medicine?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete this medicine? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">

              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={deleteMedicine}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Delete
              </button>

            </div>

          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <MedicineModal
          medicine={editingMedicine}
          onClose={() => {
            setModalOpen(false)
            setEditingMedicine(null)
          }}
          onSave={saveMedicine}
        />
      )}

    </div>
  )
}
