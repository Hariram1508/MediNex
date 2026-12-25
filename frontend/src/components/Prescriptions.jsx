
import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import {
  localToday, medicineFromApi, patientFromApi, prescriptionFromApi
} from '../services/records'
import {
  FileText, Plus, Search, Eye, Pencil, Trash2, X,
  Printer, User, Pill, Clock, CheckCircle2, AlertCircle, Save
} from 'lucide-react'

const getEmptyForm = () => ({
  patientId: '',
  doctor: '',
  date: localToday(),
  validUntil: '',
  diagnosis: '',
  medicines: [
    {
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      quantity: 1
    }
  ],
  notes: '',
  status: 'Pending'
})

const dateFormat = (date) => {
  if (!date) return 'Not specified'
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[character])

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
          <Icon size={24} />
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700',
    Dispensed: 'bg-emerald-50 text-emerald-700',
    Expired: 'bg-rose-50 text-rose-700'
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  )
}

function PrescriptionModal({ prescription, patients, medicines, onClose, onSave }) {
  const [form, setForm] = useState(
    prescription ? {
      ...prescription,
      medicines: prescription.medicines.map(m => ({ ...m }))
    } : getEmptyForm()
  )

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field, value) => {
    setForm(previous => ({ ...previous, [field]: value }))
    setError('')
  }

  const updateMedicine = (index, field, value) => {
    setForm(previous => ({
      ...previous,
      medicines: previous.medicines.map((medicine, i) =>
        i === index ? { ...medicine, [field]: value } : medicine
      )
    }))
    setError('')
  }

  const addMedicine = () => {
    setForm(previous => ({
      ...previous,
      medicines: [
        ...previous.medicines,
        { name: '', dosage: '', frequency: '', duration: '', quantity: 1 }
      ]
    }))
  }

  const removeMedicine = (index) => {
    setForm(previous => ({
      ...previous,
      medicines: previous.medicines.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.patientId) {
      setError('Please select a patient.')
      return
    }

    if (!form.doctor.trim()) {
      setError('Doctor name is required.')
      return
    }

    if (!form.diagnosis.trim()) {
      setError('Enter the prescription diagnosis or consultation note.')
      return
    }

    if (!form.medicines.length || form.medicines.some(m =>
      !m.name.trim() || !m.dosage.trim() ||
      !m.frequency.trim() || !m.duration.trim() ||
      Number(m.quantity) < 1
    )) {
      setError('Complete all medicine details and quantities.')
      return
    }

    if (!form.date) {
      setError('Prescription date is required.')
      return
    }

    if (form.validUntil && form.validUntil < form.date) {
      setError('Validity date cannot be before prescription date.')
      return
    }

    setSaving(true)
    try {
      await onSave(form)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100'

  const labelClass = 'mb-1.5 block text-xs font-bold text-slate-600'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText size={22} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {prescription ? 'Edit Prescription' : 'Create Prescription'}
              </h2>
              <p className="text-xs text-slate-500">Enter the details from the authorized prescription.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100">
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6">

          <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-slate-800">
            <User size={17} className="text-blue-600" />
            Patient & Doctor Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Select Patient *</label>
              <select
                value={form.patientId}
                onChange={e => update('patientId', e.target.value)}
                className={inputClass}
              >
                <option value="">Select patient</option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} ({patient.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Doctor Name *</label>
              <input
                value={form.doctor}
                onChange={e => update('doctor', e.target.value)}
                placeholder="Enter prescribing doctor"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Prescription Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={e => update('date', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Valid Until</label>
              <input
                type="date"
                min={form.date}
                value={form.validUntil}
                onChange={e => update('validUntil', e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Diagnosis / Consultation Notes *</label>
              <textarea
                rows={2}
                value={form.diagnosis}
                onChange={e => update('diagnosis', e.target.value)}
                placeholder="Enter information from the prescription"
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          <div className="my-6 border-t border-slate-100" />

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
              <Pill size={18} className="text-violet-600" />
              Prescribed Medicines
            </h3>
            <button
              type="button"
              onClick={addMedicine}
              className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
            >
              <Plus size={15} /> Add Medicine
            </button>
          </div>

          <div className="space-y-4">
            {form.medicines.map((medicine, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-700">
                    Medicine #{index + 1}
                  </span>
                  {form.medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedicine(index)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelClass}>Medicine Name *</label>
                    <input
                      list="prescription-medicines"
                      value={medicine.name}
                      onChange={e => updateMedicine(index, 'name', e.target.value)}
                      placeholder="Medicine name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Dosage *</label>
                    <input
                      value={medicine.dosage}
                      onChange={e => updateMedicine(index, 'dosage', e.target.value)}
                      placeholder="As written by doctor"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Frequency *</label>
                    <input
                      value={medicine.frequency}
                      onChange={e => updateMedicine(index, 'frequency', e.target.value)}
                      placeholder="As written by doctor"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Duration *</label>
                    <input
                      value={medicine.duration}
                      onChange={e => updateMedicine(index, 'duration', e.target.value)}
                      placeholder="As prescribed"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      value={medicine.quantity}
                      onChange={e => updateMedicine(index, 'quantity', Number(e.target.value))}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <datalist id="prescription-medicines">
            {medicines.map(medicine => <option key={medicine.id} value={medicine.name} />)}
          </datalist>

          <div className="mt-5">
            <label className={labelClass}>Additional Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={e => update('notes', e.target.value)}
              placeholder="Additional pharmacy notes..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="mt-4">
            <label className={labelClass}>Prescription Status</label>
            <select
              value={form.status}
              onChange={e => update('status', e.target.value)}
              className={inputClass}
            >
              <option>Pending</option>
              <option>Dispensed</option>
              <option>Expired</option>
            </select>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
              <Save size={17} />
              {saving ? 'Saving…' : prescription ? 'Update Prescription' : 'Save Prescription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PrescriptionDetails({ prescription, patients, onClose, onPrint }) {
  if (!prescription) return null

  const patient = patients.find(p => p.id === prescription.patientId)

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Prescription Details</h2>
            <p className="mt-1 text-xs text-slate-500">{prescription.id}</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-blue-50 p-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">{prescription.patient}</h3>
              <p className="mt-1 text-xs text-slate-500">{prescription.patientId}</p>
            </div>
            <StatusBadge status={prescription.status} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-xs text-slate-400">Prescribing Doctor</p>
              <p className="mt-1 text-sm font-bold text-slate-800">{prescription.doctor}</p>
            </div>
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-xs text-slate-400">Patient Reference</p>
              <p className="mt-1 text-sm font-bold text-slate-800">{patient?.id || prescription.patientId}</p>
            </div>
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-xs text-slate-400">Prescription Date</p>
              <p className="mt-1 text-sm font-bold text-slate-800">{dateFormat(prescription.date)}</p>
            </div>
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-xs text-slate-400">Valid Until</p>
              <p className="mt-1 text-sm font-bold text-slate-800">{dateFormat(prescription.validUntil)}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-extrabold text-slate-800">Diagnosis / Notes</h3>
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{prescription.diagnosis}</p>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-800">
              <Pill size={17} className="text-blue-600" /> Medicines
            </h3>
            <div className="space-y-3">
              {prescription.medicines.map((medicine, index) => (
                <div key={index} className="rounded-xl border border-slate-200 p-4">
                  <p className="font-bold text-slate-800">{medicine.name}</p>
                  <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                    <p className="text-slate-500">Dosage: <strong className="text-slate-800">{medicine.dosage}</strong></p>
                    <p className="text-slate-500">Frequency: <strong className="text-slate-800">{medicine.frequency}</strong></p>
                    <p className="text-slate-500">Duration: <strong className="text-slate-800">{medicine.duration}</strong></p>
                    <p className="text-slate-500">Quantity: <strong className="text-slate-800">{medicine.quantity}</strong></p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {prescription.notes && (
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-xs font-bold text-amber-800">Additional Notes</p>
              <p className="mt-2 text-sm text-amber-900">{prescription.notes}</p>
            </div>
          )}

          <button
            onClick={() => onPrint(prescription)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Printer size={17} /> Print Prescription Record
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Prescriptions({ search: globalSearch = '' }) {
  const [prescriptions, setPrescriptions] = useState([])
  const [patients, setPatients] = useState([])
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/prescriptions'),
      api.get('/patients'),
      api.get('/medicines')
    ])
      .then(([prescriptionsResponse, patientsResponse, medicinesResponse]) => {
        if (!active) return
        setPrescriptions(prescriptionsResponse.data.data.map(prescriptionFromApi))
        setPatients(patientsResponse.data.data.map(patientFromApi))
        setMedicines(medicinesResponse.data.data.map(medicineFromApi))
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

  const stats = useMemo(() => ({
    total: prescriptions.length,
    pending: prescriptions.filter(p => p.status === 'Pending').length,
    dispensed: prescriptions.filter(p => p.status === 'Dispensed').length,
    expired: prescriptions.filter(p => p.status === 'Expired').length
  }), [prescriptions])

  const filtered = useMemo(() => {
    const term = `${globalSearch} ${search}`.trim().toLowerCase()

    return prescriptions.filter(p => {
      const matchesSearch =
        `${p.id} ${p.patient} ${p.patientId} ${p.doctor} ${p.diagnosis}`
          .toLowerCase().includes(term)

      const matchesStatus =
        statusFilter === 'All' || p.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [prescriptions, globalSearch, search, statusFilter])

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (prescription) => {
    setSelected(null)
    setEditing(prescription)
    setModalOpen(true)
  }

  const savePrescription = async (form) => {
    const payload = {
      patient: form.patientId,
      doctor: form.doctor,
      date: form.date,
      validUntil: form.validUntil || undefined,
      diagnosis: form.diagnosis,
      notes: form.notes,
      status: form.status,
      medicines: form.medicines.map(item => ({
        medicine: medicines.find(medicine =>
          medicine.name.toLowerCase() === item.name.trim().toLowerCase()
        )?.id,
        name: item.name,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
        quantity: Number(item.quantity)
      }))
    }

    const request = editing
      ? api.put(`/prescriptions/${editing.id}`, payload)
      : api.post('/prescriptions', payload)
    const { data } = await request
    const saved = prescriptionFromApi(data.data)
    setPrescriptions(previous => editing
      ? previous.map(item => item.id === saved.id ? saved : item)
      : [saved, ...previous])
    setError('')
    setMessage(editing
      ? 'Prescription updated successfully.'
      : 'Prescription created successfully.')
    setModalOpen(false)
    setEditing(null)
  }

  const confirmDelete = async () => {
    try {
      await api.delete(`/prescriptions/${deleting.id}`)
      setPrescriptions(previous => previous.filter(item => item.id !== deleting.id))
      setDeleting(null)
      setError('')
      setMessage('Prescription deleted successfully.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const printPrescription = (prescription) => {
    const printWindow = window.open('', '_blank')

    if (!printWindow) {
      setMessage('Please allow pop-ups to print the prescription record.')
      return
    }

    const medicineRows = prescription.medicines.map(m => `
      <tr>
        <td>${escapeHtml(m.name)}</td>
        <td>${escapeHtml(m.dosage)}</td>
        <td>${escapeHtml(m.frequency)}</td>
        <td>${escapeHtml(m.duration)}</td>
        <td>${escapeHtml(m.quantity)}</td>
      </tr>
    `).join('')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${escapeHtml(prescription.id)} - Prescription Record</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 35px; color: #1e293b; }
          h1 { color: #1d4ed8; margin-bottom: 5px; }
          .muted { color: #64748b; font-size: 13px; }
          .section { margin-top: 25px; padding: 15px; border: 1px solid #e2e8f0; border-radius: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { padding: 12px; border: 1px solid #e2e8f0; text-align: left; font-size: 13px; }
          th { background: #eff6ff; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>PharmaPro</h1>
        <p class="muted">Prescription Management Record - ${escapeHtml(prescription.id)}</p>
        <div class="section">
          <h3>Patient Information</h3>
          <p><strong>Patient:</strong> ${escapeHtml(prescription.patient)}</p>
          <p><strong>Patient ID:</strong> ${escapeHtml(prescription.patientId)}</p>
          <p><strong>Doctor:</strong> ${escapeHtml(prescription.doctor)}</p>
          <p><strong>Date:</strong> ${escapeHtml(dateFormat(prescription.date))}</p>
          <p><strong>Valid Until:</strong> ${escapeHtml(dateFormat(prescription.validUntil))}</p>
          <p><strong>Diagnosis:</strong> ${escapeHtml(prescription.diagnosis)}</p>
        </div>
        <h3>Medicine Details</h3>
        <table>
          <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Quantity</th></tr></thead>
          <tbody>${medicineRows}</tbody>
        </table>
        <div class="section">
          <strong>Additional Notes:</strong>
          <p>${escapeHtml(prescription.notes || 'None')}</p>
          <p><strong>Record Status:</strong> ${escapeHtml(prescription.status)}</p>
        </div>
        <p class="muted">Administrative copy. Verify the original authorized prescription before dispensing.</p>
        <script>window.onload = () => window.print()</script>
      </body>
      </html>
    `)

    printWindow.document.close()
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText size={27} className="text-blue-600" />
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
              Prescriptions Management
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Manage prescription records and dispensing status.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <Plus size={18} /> New Prescription
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading && <p className="rounded-xl bg-white p-4 text-sm text-slate-500">Loading prescriptions…</p>}

      {message && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} /> {message}
          </span>
          <button onClick={() => setMessage('')}><X size={17} /></button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Prescriptions" value={stats.total} note="All records" icon={FileText} color="bg-blue-50 text-blue-600" />
        <StatCard title="Pending" value={stats.pending} note="Awaiting dispensing" icon={Clock} color="bg-amber-50 text-amber-600" />
        <StatCard title="Dispensed" value={stats.dispensed} note="Marked as dispensed" icon={CheckCircle2} color="bg-emerald-50 text-emerald-600" />
        <StatCard title="Expired" value={stats.expired} note="Expired records" icon={AlertCircle} color="bg-rose-50 text-rose-600" />
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Prescription Directory</h2>
            <p className="mt-1 text-xs text-slate-500">Search and manage prescription records.</p>
          </div>
          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
            {filtered.length} Records
          </span>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-blue-400">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search prescription, patient or doctor..."
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
            {search && <button onClick={() => setSearch('')}><X size={16} /></button>}
          </div>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Dispensed">Dispensed</option>
            <option value="Expired">Expired</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Prescription</th>
                <th className="px-4 py-4">Patient</th>
                <th className="px-4 py-4">Doctor</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Medicines</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(prescription => (
                <tr key={prescription.id} className="border-b border-slate-100 transition hover:bg-blue-50/30">
                  <td className="px-5 py-4">
                    <p className="font-bold text-blue-600">{prescription.id}</p>
                    <p className="mt-1 text-xs text-slate-400">{prescription.diagnosis}</p>
                  </td>

                  <td className="px-4 py-4">
                    <p className="font-bold text-slate-800">{prescription.patient}</p>
                    <p className="mt-1 text-xs text-slate-400">{prescription.patientId}</p>
                  </td>

                  <td className="px-4 py-4 text-slate-600">{prescription.doctor}</td>

                  <td className="px-4 py-4 text-slate-600">{dateFormat(prescription.date)}</td>

                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-bold text-violet-700">
                      {prescription.medicines.length} Medicines
                    </span>
                  </td>

                  <td className="px-4 py-4"><StatusBadge status={prescription.status} /></td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <button title="View" onClick={() => setSelected(prescription)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50">
                        <Eye size={17} />
                      </button>
                      <button title="Edit" onClick={() => openEdit(prescription)} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50">
                        <Pencil size={17} />
                      </button>
                      <button title="Print" onClick={() => printPrescription(prescription)} className="rounded-lg p-2 text-violet-600 hover:bg-violet-50">
                        <Printer size={17} />
                      </button>
                      <button title="Delete" onClick={() => setDeleting(prescription)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50">
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <FileText size={36} className="mx-auto text-slate-300" />
                    <p className="mt-3 font-bold text-slate-600">No prescriptions found</p>
                    <p className="mt-1 text-xs text-slate-400">Try another search or create a new record.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
          <span>Showing {filtered.length} of {prescriptions.length} prescriptions</span>
          <span>PharmaPro Prescription Management</span>
        </div>
      </section>

      {modalOpen && (
        <PrescriptionModal
          prescription={editing}
          patients={patients}
          medicines={medicines}
          onClose={() => {
            setModalOpen(false)
            setEditing(null)
          }}
          onSave={savePrescription}
        />
      )}

      {selected && (
        <PrescriptionDetails
          prescription={selected}
          patients={patients}
          onClose={() => setSelected(null)}
          onPrint={printPrescription}
        />
      )}

      {deleting && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Trash2 size={27} />
            </div>
            <h2 className="mt-4 text-center text-xl font-extrabold text-slate-900">Delete Prescription?</h2>
            <p className="mt-2 text-center text-sm leading-6 text-slate-500">
              Delete record <strong className="text-slate-800">{deleting.id}</strong>?
              This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleting(null)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={confirmDelete} className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
