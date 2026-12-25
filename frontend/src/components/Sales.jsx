
import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { localToday, medicineFromApi, saleFromApi } from '../services/records'
import {
  Search, Plus, Minus, Trash2, ShoppingCart, Pill,
  Receipt, IndianRupee, User, Phone, CreditCard,
  Banknote, Smartphone, CheckCircle2, X, Printer,
  History, CalendarDays, Package, Percent, ArrowRight,
  RotateCcw, AlertCircle
} from 'lucide-react'

const money = (amount) =>
  `₹${Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

function SummaryCard({ title, value, icon: Icon, color, note }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{note}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  )
}

function InvoiceModal({ invoice, onClose }) {
  if (!invoice) return null

  const printInvoice = () => window.print()

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Invoice Generated
            </h2>
            <p className="text-xs text-slate-500">
              {invoice.id}
            </p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100">
            <X size={21} />
          </button>
        </div>

        <div id="pharma-invoice" className="overflow-y-auto p-5 sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
              <PlusIcon />
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
              PharmaPro
            </h1>
            <p className="text-xs text-slate-500">
              Pharmacy Management System
            </p>
            <h2 className="mt-5 text-lg font-bold tracking-widest text-slate-800">
              TAX INVOICE
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-y border-dashed border-slate-300 py-4 text-sm">
            <div>
              <p className="text-xs text-slate-400">Invoice Number</p>
              <p className="mt-1 font-bold text-slate-800">{invoice.id}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Date</p>
              <p className="mt-1 font-bold text-slate-800">
                {new Date(invoice.date).toLocaleDateString('en-IN')}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Customer</p>
              <p className="mt-1 font-bold text-slate-800">{invoice.customer}</p>
              <p className="text-xs text-slate-500">{invoice.phone || 'No phone provided'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Payment Method</p>
              <p className="mt-1 font-bold text-slate-800">{invoice.payment}</p>
            </div>
          </div>

          <table className="mt-5 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3">Medicine</th>
                <th className="py-3 text-center">Qty</th>
                <th className="py-3 text-right">Price</th>
                <th className="py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.cart.map((item, index) => (
                <tr key={item.id || index} className="border-b border-slate-100">
                  <td className="py-3 font-semibold text-slate-800">{item.name}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{money(item.price)}</td>
                  <td className="py-3 text-right font-semibold">{money(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto mt-5 max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{money(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Discount</span>
              <span>- {money(invoice.discount)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>GST</span>
              <span>{money(invoice.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-dashed border-slate-300 pt-3 text-lg font-extrabold text-slate-900">
              <span>Total</span>
              <span>{money(invoice.total)}</span>
            </div>
          </div>

          <div className="mt-8 border-t border-dashed border-slate-300 pt-5 text-center">
            <p className="font-bold text-slate-800">Thank you for your purchase!</p>
            <p className="mt-1 text-xs text-slate-400">
              Please consult your healthcare professional for medicine guidance.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 p-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600"
          >
            Close
          </button>
          <button
            onClick={printInvoice}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Printer size={17} />
            Print Invoice
          </button>
        </div>

      </div>
    </div>
  )
}

function PlusIcon() {
  return <Plus size={29} strokeWidth={3} />
}

export default function Sales({ search: globalSearch = '' }) {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [sales, setSales] = useState([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [discount, setDiscount] = useState('0')
  const [payment, setPayment] = useState('UPI')
  const [activeTab, setActiveTab] = useState('New Sale')
  const [historySearch, setHistorySearch] = useState('')
  const [invoice, setInvoice] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.get('/medicines'), api.get('/sales')])
      .then(([medicinesResponse, salesResponse]) => {
        if (!active) return
        setProducts(medicinesResponse.data.data.map(medicineFromApi))
        setSales(salesResponse.data.data.map(saleFromApi))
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

  const categories = [
    'All',
    ...new Set(products.map((product) => product.category))
  ]

  const currentDate = localToday()

  const filteredProducts = products.filter((product) => {
    const term = `${globalSearch} ${search}`.trim().toLowerCase()
    const matchesSearch =
      `${product.name} ${product.category} ${product.batch}`
        .toLowerCase()
        .includes(term)

    const matchesCategory =
      category === 'All' || product.category === category

    return matchesSearch && matchesCategory
  })

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  )

  const discountAmount = Math.min(
    subtotal,
    Math.max(0, Number(discount) || 0)
  )

  const tax = cart.reduce((sum, item) => {
    const lineAmount = item.price * item.quantity
    const lineDiscount = subtotal > 0
      ? discountAmount * (lineAmount / subtotal)
      : 0

    return sum + (lineAmount - lineDiscount) * (item.gst / 100)
  }, 0)

  const total = subtotal - discountAmount + tax

  const addToCart = (product) => {
    if (product.expiry && product.expiry < currentDate) {
      setError(`${product.name} is expired and cannot be sold.`)
      return
    }

    if (product.stock <= 0) {
      setError(`${product.name} is out of stock.`)
      return
    }

    const existing = cart.find((item) => item.id === product.id)

    if (existing && existing.quantity >= product.stock) {
      setError(`Only ${product.stock} units available.`)
      return
    }

    setCart((previous) => {
      const found = previous.find((item) => item.id === product.id)

      if (found) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [
        ...previous,
        { ...product, quantity: 1 }
      ]
    })

    setError('')
  }

  const updateQuantity = (id, amount) => {
    const product = products.find((item) => item.id === id)

    setCart((previous) =>
      previous
        .map((item) => {
          if (item.id !== id) return item

          const nextQuantity = item.quantity + amount

          if (nextQuantity <= 0) return null

          if (nextQuantity > product.stock) {
            setError(`Only ${product.stock} units available for ${product.name}.`)
            return item
          }

          return { ...item, quantity: nextQuantity }
        })
        .filter(Boolean)
    )

    setError('')
  }

  const removeItem = (id) => {
    setCart((previous) => previous.filter((item) => item.id !== id))
    setError('')
  }

  const clearCart = () => {
    setCart([])
    setDiscount('0')
    setError('')
  }

  const completeSale = async () => {
    if (cart.length === 0) {
      setError('Please add at least one medicine.')
      return
    }

    if (!customer.trim()) {
      setError('Please enter the customer name.')
      return
    }

    if (phone && !/^[0-9]{10}$/.test(phone)) {
      setError('Enter a valid 10-digit phone number.')
      return
    }

    if (cart.some((item) => {
      const product = products.find((p) => p.id === item.id)
      return !product || product.stock < item.quantity
    })) {
      setError('Stock changed. Please check the cart quantities.')
      return
    }

    setSubmitting(true)
    try {
      const { data } = await api.post('/sales', {
        customerName: customer.trim(),
        customerPhone: phone,
        items: cart.map(item => ({
          medicine: item.id,
          quantity: item.quantity
        })),
        discount: discountAmount,
        paymentMethod: payment
      })
      const savedSale = saleFromApi(data.data)
      setProducts(previous => previous.map(product => {
        const sold = cart.find(item => item.id === product.id)
        return sold
          ? { ...product, stock: product.stock - sold.quantity }
          : product
      }))
      setSales(previous => [savedSale, ...previous])
      setInvoice(savedSale)
      setCart([])
      setCustomer('')
      setPhone('')
      setDiscount('0')
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const filteredSales = sales.filter((sale) => {
    const term = `${globalSearch} ${historySearch}`.trim().toLowerCase()
    return `${sale.id} ${sale.customer} ${sale.phone}`
      .toLowerCase()
      .includes(term)
  })

  const todaySales = sales.filter(
    (sale) => sale.date.slice(0, 10) === currentDate
  )

  const todayRevenue = todaySales.reduce(
    (sum, sale) => sum + sale.total,
    0
  )

  const todayItems = todaySales.reduce(
    (sum, sale) => sum + sale.items,
    0
  )

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100'

  return (
    <div className="space-y-6">

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #pharma-invoice, #pharma-invoice * {
            visibility: visible !important;
          }
          #pharma-invoice {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: white !important;
            color: black !important;
            padding: 20px !important;
          }
        }
      `}</style>

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Receipt size={26} className="text-blue-600" />
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
              Sales & Billing
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Create bills, manage payments and track pharmacy sales.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 shadow-sm">
          <CalendarDays size={17} className="text-blue-600" />
          {new Date().toLocaleDateString('en-IN')}
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading && <p className="rounded-xl bg-white p-4 text-sm text-slate-500">Loading sales and inventory…</p>}

      {/* SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Transactions"
          value={sales.length}
          icon={Receipt}
          color="bg-blue-50 text-blue-600"
          note="Recorded sales"
        />
        <SummaryCard
          title="Today's Revenue"
          value={money(todayRevenue)}
          icon={IndianRupee}
          color="bg-emerald-50 text-emerald-600"
          note="Today's completed sales"
        />
        <SummaryCard
          title="Today's Sales"
          value={todaySales.length}
          icon={ShoppingCart}
          color="bg-violet-50 text-violet-600"
          note="Number of invoices"
        />
        <SummaryCard
          title="Items Sold Today"
          value={todayItems}
          icon={Package}
          color="bg-orange-50 text-orange-600"
          note="Total medicine units"
        />
      </div>

      {/* TABS */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('New Sale')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${
            activeTab === 'New Sale'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingCart size={17} />
          New Sale
        </button>
        <button
          onClick={() => setActiveTab('Sales History')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${
            activeTab === 'Sales History'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <History size={17} />
          Sales History
        </button>
      </div>

      {activeTab === 'New Sale' ? (
        <div className="grid items-start gap-5 xl:grid-cols-12">

          {/* MEDICINE CATALOG */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-7">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Select Medicines
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Choose products to add to the bill.
                </p>
              </div>
              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
                {filteredProducts.length} Products
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
                <Search size={17} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search medicines..."
                  className="w-full bg-transparent py-3 text-sm outline-none"
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none"
              >
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {filteredProducts.map((product) => {
                const inCart = cart.find((item) => item.id === product.id)
                const expired = Boolean(product.expiry && product.expiry < currentDate)
                const unavailable = product.stock <= 0 || expired

                return (
                  <div
                    key={product.id}
                    className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Pill size={23} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-slate-800">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-xs text-slate-400">
                            {product.category}
                          </p>
                        </div>
                      </div>
                      {inCart && (
                        <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-bold text-blue-600">
                          {inCart.quantity} in cart
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <p className="text-lg font-extrabold text-slate-900">
                          {money(product.price)}
                        </p>
                        <p className={`mt-1 text-xs font-semibold ${
                          unavailable ? 'text-rose-600' : 'text-emerald-600'
                        }`}>
                          {expired ? 'Expired' : product.stock <= 0 ? 'Out of stock' : `${product.stock} available`}
                        </p>
                      </div>
                      <button
                        disabled={unavailable || (inCart && inCart.quantity >= product.stock)}
                        onClick={() => addToCart(product)}
                        className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                      >
                        <Plus size={15} />
                        Add
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {filteredProducts.length === 0 && (
              <div className="py-12 text-center text-sm text-slate-400">
                No medicines found.
              </div>
            )}
          </section>

          {/* BILLING CART */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-5">

            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <ShoppingCart size={20} className="text-blue-600" />
                  Current Bill
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)} total units
                </p>
              </div>
              <button
                onClick={clearCart}
                disabled={cart.length === 0}
                className="flex items-center gap-1 text-xs font-bold text-rose-500 disabled:opacity-40"
              >
                <RotateCcw size={14} />
                Clear
              </button>
            </div>

            <div className="max-h-[330px] space-y-3 overflow-y-auto p-5">

              {cart.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
                    <ShoppingCart size={30} />
                  </div>
                  <h3 className="mt-3 font-bold text-slate-700">
                    Your cart is empty
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Select medicines to start billing.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {money(item.price)} per unit
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-7 text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <p className="text-sm font-extrabold text-slate-900">
                        {money(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* CUSTOMER DETAILS */}
            <div className="border-t border-slate-100 p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-800">
                <User size={17} className="text-blue-600" />
                Customer Details
              </h3>

              <div className="space-y-3">
                <input
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="Customer name *"
                  className={inputClass}
                />
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-3.5 text-slate-400" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>
            </div>

            {/* BILL TOTALS */}
            <div className="border-t border-slate-100 bg-slate-50/60 p-5">

              <h3 className="mb-3 text-sm font-extrabold text-slate-800">
                Bill Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800">{money(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-1.5 text-slate-500">
                    <Percent size={14} />
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={subtotal}
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-2 text-right text-sm outline-none focus:border-blue-400"
                  />
                </div>

                <div className="flex justify-between text-slate-500">
                  <span>GST (product-wise)</span>
                  <span className="font-semibold text-slate-800">{money(tax)}</span>
                </div>

                <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-blue-600">{money(total)}</span>
                </div>
              </div>

              {/* PAYMENT */}
              <h3 className="mb-3 mt-5 text-sm font-extrabold text-slate-800">
                Payment Method
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { name: 'Cash', icon: Banknote },
                  { name: 'UPI', icon: Smartphone },
                  { name: 'Card', icon: CreditCard }
                ].map((method) => {
                  const Icon = method.icon
                  return (
                    <button
                      key={method.name}
                      onClick={() => setPayment(method.name)}
                      className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-bold transition ${
                        payment === method.name
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-blue-200'
                      }`}
                    >
                      <Icon size={21} />
                      {method.name}
                    </button>
                  )
                })}
              </div>

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  <AlertCircle size={16} className="shrink-0" />
                  {error}
                </div>
              )}

              <button
                onClick={completeSale}
                disabled={cart.length === 0 || submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                <CheckCircle2 size={19} />
                {submitting ? 'Processing Sale…' : 'Complete Sale'}
                <ArrowRight size={17} />
              </button>

            </div>
          </section>
        </div>
      ) : (

        /* SALES HISTORY */
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Sales Transactions
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                View all completed pharmacy invoices.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <Search size={17} className="text-slate-400" />
              <input
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search invoice or customer"
                className="w-48 bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-4">Invoice ID</th>
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Items</th>
                  <th className="px-4 py-4">Payment</th>
                  <th className="px-4 py-4">Total</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale) => (
                  <tr key={sale.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-5 py-4 font-bold text-blue-600">
                      {sale.id}
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {sale.customer}
                    </td>
                    <td className="px-4 py-4 text-slate-500">
                      {new Date(sale.date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {sale.items}
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-bold text-violet-700">
                        {sale.payment}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-extrabold text-slate-900">
                      {money(sale.total)}
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        {sale.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setInvoice(sale)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
                      >
                        <Printer size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredSales.length === 0 && (
                  <tr>
                    <td colSpan="8" className="py-14 text-center text-sm text-slate-400">
                      No sales transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
            Total records: {filteredSales.length}
          </div>
        </section>
      )}

      {/* INVOICE */}
      {invoice && (
        <InvoiceModal
          invoice={invoice}
          onClose={() => setInvoice(null)}
        />
      )}

    </div>
  )
}
