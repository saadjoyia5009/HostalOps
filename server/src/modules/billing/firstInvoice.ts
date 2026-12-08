import { Bill } from './model'

const roomRentByFloorAndType: Record<number, Record<string, number>> = {
  0: { Single: 7000, Double: 4500, Triple: 2500 },
  1: { Single: 8000, Double: 5500, Triple: 3500 },
  2: { Single: 8500, Double: 6000, Triple: 3000 },
}

const currentMonth = () => {
  const now = new Date()
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`
}

export async function createFirstMonthlyInvoice({ student, room, floorNumber, subscription, session }: any) {
  const month = currentMonth()
  const roomRent = roomRentByFloorAndType[Number(floorNumber)]?.[room.type] || Number(room.rent) || 0
  if (roomRent <= 0) throw new Error('The allocated room has no valid monthly rent.')

  const items = [
    { name: 'Room Rent', amount: roomRent, category: 'Rent' },
    ...(subscription ? [{ name: subscription.planName, amount: Number(subscription.monthlyFee), category: 'Mess' }] : []),
  ]
  const totalAmount = items.reduce((total, item) => total + item.amount, 0)
  const dueDate = new Date(Date.now() + 10 * 86400000)
  const existing = await Bill.findOne({ studentId: student._id, month }).lean()
  if (existing) return { bill: existing, created: false }
  const bill = await Bill.findOneAndUpdate(
    { studentId: student._id, month },
    {
      $setOnInsert: {
        studentId: student._id,
        studentName: student.name,
        month,
        items,
        totalAmount,
        dueDate,
        status: 'Pending',
        revisions: [{
          revisionId: `REV-${Date.now()}`,
          type: 'Initial Generation',
          reason: 'First invoice created after room allocation',
          adjustedBy: 'System',
          snapshotItems: items,
        }],
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, ...(session ? { session } : {}) },
  )
  return { bill, created: true }
}
