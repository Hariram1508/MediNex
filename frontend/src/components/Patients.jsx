
import { useMemo, useState } from 'react'
import {
  Users, UserPlus, Search, Phone, Mail, MapPin,
  CalendarDays, Eye, Pencil, Trash2, X, Save,
  User, HeartPulse, Droplets, Activity, Clock,
  Filter, ChevronDown, AlertCircle, CheckCircle2,
  MoreHorizontal, FileText
} from 'lucide-react'

const initialPatients = [
  {
    id: 'PAT-1001',
    name: 'Ramesh Kumar',
    age: 35,
    gender: 'Male',
    phone: '9876543210',
    email: 'ramesh@gmail.com',
    bloodGroup: 'B+',
    address: 'Chennai, Tamil Nadu',
    registered: '2026-12-01',
    allergies: 'None',
    medicalHistory: 'Regular health checkup',
    status: 'Active'
  },
  {
    id: 'PAT-1002',
    name: 'Priya Sharma',
    age: 28,
    gender: 'Female',
    phone: '9876543211',
    email: 'priya@gmail.com',
    bloodGroup: 'O+',
    address: 'Anna Nagar, Chennai',
    registered: '2026-12-03',
    allergies: 'Dust',
    medicalHistory: 'Seasonal allergies',
    status: 'Active'
  },
  {
    id: 'PAT-1003',
    name: 'Arun Kumar',
    age: 42,
    gender: 'Male',
    phone: '9876543212',
    email: 'arun@gmail.com',
    bloodGroup: 'A+',
    address: 'Tambaram, Chennai',
    registered: '2026-12-05',
    allergies: 'None',
    medicalHistory: 'Blood pressure monitoring',
    status: 'Active'
  },
  {
    id: 'PAT-1004',
    name: 'Divya S',
    age: 31,
    gender: 'Female',
    phone: '9876543213',
    email: 'divya@gmail.com',
    bloodGroup: 'AB+',
    address: 'Velachery, Chennai',
    registered: '2026-12-08',
    allergies: 'Penicillin',
    medicalHistory: 'Previous allergy history',
    status: 'Active'
  },
  {
    id: 'PAT-1005',
    name: 'Karthik Raj',
    age: 50,
    gender: 'Male',
    phone: '9876543214',
    email: 'karthik@gmail.com',
    bloodGroup: 'O-',
    address: 'Porur, Chennai',
    registered: '2026-12-10',
    allergies: 'None',
    medicalHistory: 'Regular medication review',
    status: 'Inactive'
  },
  {
    id: 'PAT-1006',
    name: 'Sneha R',
    age: 24,
    gender: 'Female',
    phone: '9876543215',
    email: 'sneha@gmail.com',
    bloodGroup: 'B-',
    address: 'Adyar, Chennai',
    registered: '2026-12-12',
    allergies: 'None',
    medicalHistory: 'General wellness',
    status: 'Active'
  }
]

const emptyForm = {
  name: '',
  age: '',
  gender: 'Male',
  phone: '',
  email: '',
  bloodGroup: '',
  address: '',
  allergies: '',
  medicalHistory: '',
  status: 'Active'
}

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

function StatCard({ title, value, note, icon: Icon, color }) {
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
          <Icon size={24} />
        </div>
      </div>
    </div>
  )
}

function PatientModal({ patient, onClose, onSave }) {
  const [form, setForm] = useState(
    patient ? { ...patient } : { ...emptyForm }
  )
  const [error, setError] = useState('')

  const update = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }))
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!form.name.trim()) {
      setError('Patient name is required.')
      return
    }

    if (!form.age || Number(form.age) < 1 || Number(form.age) > 120) {
      setError('Enter a valid patient age (1–120).')
      return
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }

    if (
      form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      setError('Enter a valid email address.')
      return
    }

    onSave({
      ...form,
      age: Number(form.age)
    })
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100'

  const labelClass =
    'mb-1.5 block text-xs font-bold text-slate-600'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UserPlus size={22} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {patient ? 'Edit Patient' : 'Register New Patient'}
              </h2>
              <p className="text-xs text-slate-500">
                Enter patient information below.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6">

          <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-slate-800">
            <User size={17} className="text-blue-600" />
            Personal Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">

            <div className="sm:col-span-2">
              <label className={labelClass}>Patient Full Name *</label>
              <input
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="Enter full name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Age *</label>
              <input
                type="number"
                min="1"
                max="120"
                value={form.age}
                onChange={(e) => update('age', e.target.value)}
                placeholder="Enter age"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Gender *</label>
              <select
                value={form.gender}
                onChange={(e) => update('gender', e.target.value)}
                className={inputClass}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Mobile Number *</label>
              <input
                type="tel"
                maxLength={10}
                value={form.phone}
                onChange={(e) =>
                  update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="10-digit mobile number"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="example@gmail.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Blood Group</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => update('bloodGroup', e.target.value)}
                className={inputClass}
              >
                <option value="">Select blood group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                  <option key={group}>{group}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Patient Status</label>
              <select
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
                className={inputClass}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Address</label>
              <input
                value={form.address}
                onChange={(e) => update('address', e.target.value)}
                placeholder="Enter patient address"
                className={inputClass}
              />
            </div>
          </div>

          <div className="my-6 border-t border-slate-100" />

          <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-slate-800">
            <HeartPulse size={17} className="text-rose-500" />
            Medical Information
          </h3>

          <div className="space-y-4">

            <div>
              <label className={labelClass}>Known Allergies</label>
              <input
                value={form.allergies}
                onChange={(e) => update('allergies', e.target.value)}
                placeholder="Enter known allergies or None"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Medical History / Notes</label>
              <textarea
                rows={3}
                value={form.medicalHistory}
                onChange={(e) => update('medicalHistory', e.target.value)}
                placeholder="Enter relevant medical information..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
            >
              <Save size={17} />
              {patient ? 'Update Patient' : 'Save Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PatientDetails({ patient, onClose, onEdit }) {
  if (!patient) return null

  const details = [
    { label: 'Patient ID', value: patient.id },
    { label: 'Age', value: `${patient.age} years` },
    { label: 'Gender', value: patient.gender },
    { label: 'Blood Group', value: patient.bloodGroup || 'Not provided' },
    { label: 'Phone', value: patient.phone },
    { label: 'Email', value: patient.email || 'Not provided' },
    { label: 'Address', value: patient.address || 'Not provided' },
    { label: 'Registration Date', value: formatDate(patient.registered) }
  ]

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Patient Profile
          </h2>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-4 rounded-2xl bg-blue-50/70 p-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-extrabold text-white">
              {patient.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-extrabold text-slate-900">
                {patient.name}
              </h3>
              <p className="mt-1 text-xs text-slate-500">{patient.id}</p>
              <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                patient.status === 'Active'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-200 text-slate-600'
              }`}>
                {patient.status}
              </span>
            </div>
          </div>

          <h3 className="mb-3 mt-6 text-sm font-extrabold text-slate-800">
            Personal Information
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {details.map((item) => (
              <div key={item.label} className="rounded-xl border border-slate-100 p-3">
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="mt-1 break-words text-sm font-bold text-slate-800">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4">
              <h4 className="flex items-center gap-2 text-sm font-bold text-rose-700">
                <HeartPulse size={17} />
                Known Allergies
              </h4>
              <p className="mt-2 text-sm text-slate-700">
                {patient.allergies || 'Not provided'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 p-4">
              <h4 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <FileText size={17} className="text-blue-600" />
                Medical History / Notes
              </h4>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {patient.medicalHistory || 'No notes available.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => onEdit(patient)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Pencil size={17} />
            Edit Patient Information
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Patients() {
  const [patients, setPatients] = useState(initialPatients)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [genderFilter, setGenderFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [deletePatient, setDeletePatient] = useState(null)
  const [message, setMessage] = useState('')

  const stats = useMemo(() => ({
    total: patients.length,
    active: patients.filter(p => p.status === 'Active').length,
    inactive: patients.filter(p => p.status === 'Inactive').length,
    female: patients.filter(p => p.gender === 'Female').length
  }), [patients])

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const term = search.toLowerCase()

      const matchesSearch =
        `${patient.name} ${patient.id} ${patient.phone} ${patient.email}`
          .toLowerCase()
          .includes(term)

      const matchesStatus =
        statusFilter === 'All' || patient.status === statusFilter

      const matchesGender =
        genderFilter === 'All' || patient.gender === genderFilter

      return matchesSearch && matchesStatus && matchesGender
    })
  }, [patients, search, statusFilter, genderFilter])

  const openAdd = () => {
    setEditingPatient(null)
    setModalOpen(true)
  }

  const openEdit = (patient) => {
    setSelectedPatient(null)
    setEditingPatient(patient)
    setModalOpen(true)
  }

  const savePatient = (form) => {
    if (editingPatient) {
      setPatients(previous =>
        previous.map(patient =>
          patient.id === editingPatient.id
            ? { ...patient, ...form }
            : patient
        )
      )
      setMessage('Patient information updated successfully.')
    } else {
      const newPatient = {
        ...form,
        id: `PAT-${Date.now().toString().slice(-7)}`,
        registered: new Date().toISOString().slice(0, 10)
      }

      setPatients(previous => [newPatient, ...previous])
      setMessage('New patient registered successfully.')
    }

    setModalOpen(false)
    setEditingPatient(null)
  }

  const confirmDelete = () => {
    setPatients(previous =>
      previous.filter(patient => patient.id !== deletePatient.id)
    )
    setDeletePatient(null)
    setMessage('Patient deleted successfully.')
  }

  const closeMessage = () => setMessage('')

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users size={27} className="text-blue-600" />
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
              Patients Management
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Register patients and manage their information.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <UserPlus size={18} />
          Add New Patient
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {message}
          </span>
          <button onClick={closeMessage}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* STATS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={stats.total}
          note="Registered patients"
          icon={Users}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Active Patients"
          value={stats.active}
          note="Currently active"
          icon={Activity}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Inactive Patients"
          value={stats.inactive}
          note="Inactive records"
          icon={Clock}
          color="bg-orange-50 text-orange-600"
        />
        <StatCard
          title="Female Patients"
          value={stats.female}
          note="Registered female patients"
          icon={HeartPulse}
          color="bg-violet-50 text-violet-600"
        />
      </div>

      {/* PATIENT TABLE */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Patient Directory
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              View and manage all registered patients.
            </p>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
            {filteredPatients.length} Patients
          </span>
        </div>

        {/* FILTERS */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-blue-400">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, phone or email..."
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
            {search && (
              <button onClick={() => setSearch('')}>
                <X size={16} className="text-slate-400" />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400"
          >
            <option value="All">All Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">

            <thead>
              <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Patient</th>
                <th className="px-4 py-4">Patient ID</th>
                <th className="px-4 py-4">Contact</th>
                <th className="px-4 py-4">Age / Gender</th>
                <th className="px-4 py-4">Blood Group</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map((patient) => (
                <tr
                  key={patient.id}
                  className="border-b border-slate-100 transition hover:bg-blue-50/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-extrabold text-blue-700">
                        {patient.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">
                          {patient.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(patient.registered)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 font-semibold text-blue-600">
                    {patient.id}
                  </td>

                  <td className="px-4 py-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <Phone size={13} className="text-slate-400" />
                      {patient.phone}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <Mail size={13} />
                      {patient.email || 'No email'}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-slate-600">
                    {patient.age} yrs / {patient.gender}
                  </td>

                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-extrabold text-rose-600">
                      {patient.bloodGroup || 'N/A'}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                      patient.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {patient.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        title="View Details"
                        onClick={() => setSelectedPatient(patient)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit Patient"
                        onClick={() => openEdit(patient)}
                        className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        title="Delete Patient"
                        onClick={() => setDeletePatient(patient)}
                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <Users size={35} className="mx-auto text-slate-300" />
                    <p className="mt-3 font-bold text-slate-600">
                      No patients found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try another search or register a new patient.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
          <span>Showing {filteredPatients.length} of {patients.length} patients</span>
          <span>PharmaPro Patient Management</span>
        </div>
      </section>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <PatientModal
          patient={editingPatient}
          onClose={() => {
            setModalOpen(false)
            setEditingPatient(null)
          }}
          onSave={savePatient}
        />
      )}

      {/* DETAILS MODAL */}
      {selectedPatient && (
        <PatientDetails
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
          onEdit={openEdit}
        />
      )}

      {/* DELETE CONFIRMATION */}
      {deletePatient && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Trash2 size={27} />
            </div>

            <h2 className="mt-4 text-center text-xl font-extrabold text-slate-900">
              Delete Patient?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete{' '}
              <strong className="text-slate-800">
                {deletePatient.name}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeletePatient(null)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Delete Patient
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
