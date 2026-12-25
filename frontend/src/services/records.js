const idOf = (record) => record._id || record.id
const dateOnly = (value) => value ? new Date(value).toISOString().slice(0, 10) : ''

export const localToday = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

export const medicineCategories = [
  'Pain Relief',
  'Fever',
  'Antibiotics',
  'Healthcare',
  'Allergy',
  'Vitamins',
  'Digestive',
  'Tablet',
  'Capsule',
  'Syrup',
  'Liquid',
  'Injection',
  'Powder',
  'Supplement',
  'Other'
]

export const medicineUnits = [
  'Units',
  'Strips',
  'Boxes',
  'Packets',
  'Bottles',
  'Packs'
]

const ageFromBirthDate = (dateOfBirth) => {
  if (!dateOfBirth) return ''
  const birth = new Date(dateOfBirth)
  if (Number.isNaN(birth.getTime())) return ''
  const today = new Date()
  return today.getFullYear() - birth.getFullYear() -
    (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0)
}

export const medicineFromApi = (medicine) => ({
  ...medicine,
  id: idOf(medicine),
  generic: medicine.generic || '',
  brand: medicine.brand || '',
  stock: medicine.quantity,
  threshold: medicine.minimum,
  expiry: dateOnly(medicine.expiry),
  gst: medicine.taxRate ?? 5
})

export const medicineToApi = (medicine) => ({
  name: medicine.name,
  generic: medicine.generic || '',
  brand: medicine.brand || '',
  category: medicine.category,
  batch: medicine.batch,
  supplier: medicine.supplier || '',
  quantity: Number(medicine.stock ?? medicine.quantity ?? 0),
  minimum: Number(medicine.threshold ?? medicine.minimum ?? 10),
  unit: medicine.unit || 'Units',
  price: Number(medicine.price),
  taxRate: Number(medicine.gst ?? medicine.taxRate ?? 5),
  expiry: medicine.expiry
})

export const patientFromApi = (patient) => ({
  ...patient,
  id: idOf(patient),
  age: patient.age ?? ageFromBirthDate(patient.dateOfBirth),
  registered: dateOnly(patient.createdAt)
})

export const patientToApi = (patient) => ({
  name: patient.name,
  age: Number(patient.age),
  gender: patient.gender,
  phone: patient.phone,
  email: patient.email || '',
  bloodGroup: patient.bloodGroup || '',
  address: patient.address || '',
  allergies: patient.allergies || '',
  medicalHistory: patient.medicalHistory || '',
  status: patient.status || 'Active'
})

export const supplierFromApi = (supplier) => ({
  ...supplier,
  id: idOf(supplier),
  company: supplier.company || supplier.name,
  contact: supplier.contactPerson || '',
  gst: supplier.gst || '',
  category: supplier.category || 'Medicine Distributor'
})

export const supplierToApi = (supplier) => ({
  name: supplier.company,
  company: supplier.company,
  contactPerson: supplier.contact,
  phone: supplier.phone,
  email: supplier.email || '',
  address: supplier.address || '',
  gst: supplier.gst || '',
  category: supplier.category || 'Medicine Distributor',
  status: supplier.status
})

export const prescriptionFromApi = (prescription) => ({
  ...prescription,
  id: idOf(prescription),
  patientId: prescription.patient?._id || prescription.patient,
  patient: prescription.patient?.name || 'Unknown patient',
  date: dateOnly(prescription.date),
  validUntil: dateOnly(prescription.validUntil),
  medicines: (prescription.medicines || []).map((medicine) => ({
    ...medicine,
    medicineId: medicine.medicine?._id || medicine.medicine || '',
    name: medicine.name || medicine.medicine?.name || ''
  }))
})

export const saleFromApi = (sale) => ({
  ...sale,
  id: sale.invoiceNumber,
  customer: sale.patient?.name || sale.customerName || 'Walk-in customer',
  phone: sale.patient?.phone || sale.customerPhone || '',
  date: sale.createdAt,
  payment: sale.paymentMethod,
  total: sale.totalAmount,
  items: (sale.items || []).reduce((count, item) => count + item.quantity, 0),
  cart: (sale.items || []).map((item) => ({
    id: item.medicine?._id || item.medicine,
    name: item.name || item.medicine?.name || 'Medicine',
    quantity: item.quantity,
    price: item.price
  })),
  subtotal: sale.subtotal,
  discount: sale.discount,
  tax: sale.tax
})

export const movementFromApi = (movement) => ({
  ...movement,
  id: idOf(movement),
  medicine: movement.medicine?.name || 'Deleted medicine',
  date: dateOnly(movement.createdAt)
})

export const purchaseOrderFromApi = (order) => ({
  ...order,
  id: idOf(order),
  supplierId: order.supplier?._id || order.supplier,
  supplier: order.supplier?.company || order.supplier?.name || 'Unknown supplier',
  date: dateOnly(order.date),
  deliveryDate: dateOnly(order.deliveryDate)
})
