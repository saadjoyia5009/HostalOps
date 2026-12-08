import { Router } from 'express'
import { authenticate, type AuthRequest } from '../../middlewares/auth'
import { AppError } from '../../middlewares/errorHandler'
import { Bill } from '../billing/model'
import crypto from 'crypto'
import { User } from '../auth/model'
import { Payment, PaymentCard } from './model'

export const paymentsRouter = Router()
paymentsRouter.use(authenticate)

paymentsRouter.get('/', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const filter = authUser?.role === 'admin' ? {} : { studentId: authUser?.id }
    const list = await Payment.find(filter).sort({ paidAt: -1 }).lean()
    res.json({ success: true, data: list })
  } catch (e) {
    next(e)
  }
})

const cardSchema = {
  cardholderName: (value: unknown) => typeof value === 'string' && value.trim().length >= 2,
  cardNumber: (value: unknown) => typeof value === 'string' && /^\d{13,19}$/.test(value.replace(/\s/g, '')),
  expiry: (value: unknown) => typeof value === 'string' && /^(0[1-9]|1[0-2])\/\d{2}$/.test(value),
  cvv: (value: unknown) => typeof value === 'string' && /^\d{3,4}$/.test(value),
}

const cardBrand = (number: string) => (number.startsWith('4') ? 'Visa' : number.startsWith('5') ? 'Mastercard' : 'Card')
const cardPayload = (body: any) => {
  if (!Object.values(cardSchema).every((check) => check(body[check === cardSchema.cardholderName ? 'cardholderName' : check === cardSchema.cardNumber ? 'cardNumber' : check === cardSchema.expiry ? 'expiry' : 'cvv']))) {
    throw new AppError(400, 'Provide a valid cardholder name, card number, expiry date, and CVV.')
  }
  const number = body.cardNumber.replace(/\s/g, '')
  const [expiryMonth, year] = body.expiry.split('/').map(Number)
  return {
    cardholderName: body.cardholderName.trim(),
    brand: cardBrand(number),
    last4: number.slice(-4),
    expiryMonth,
    expiryYear: 2000 + year,
    providerToken: `tok_${crypto.randomUUID()}`,
  }
}

paymentsRouter.get('/methods', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const [user, cards] = await Promise.all([
      User.findById(authUser?.id).select('name jazzCashNumber easypaisaNumber').lean(),
      PaymentCard.find({ studentId: authUser?.id }).sort({ createdAt: -1 }).lean(),
    ])
    res.json({ success: true, data: { name: user?.name || '', jazzCashNumber: user?.jazzCashNumber || '', easypaisaNumber: user?.easypaisaNumber || '', cards } })
  } catch (error) {
    next(error)
  }
})

paymentsRouter.put('/methods/wallets', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const normalize = (value: unknown) => String(value || '').replace(/[^0-9+]/g, '')
    const jazzCashNumber = normalize(req.body.jazzCashNumber)
    const easypaisaNumber = normalize(req.body.easypaisaNumber)
    if ((jazzCashNumber && jazzCashNumber.length < 10) || (easypaisaNumber && easypaisaNumber.length < 10)) {
      throw new AppError(400, 'Enter valid mobile wallet numbers.')
    }
    await User.findByIdAndUpdate(authUser?.id, { jazzCashNumber, easypaisaNumber })
    res.json({ success: true, data: { jazzCashNumber, easypaisaNumber } })
  } catch (error) {
    next(error)
  }
})

paymentsRouter.post('/methods/cards', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const card = await PaymentCard.create({ studentId: authUser?.id, ...cardPayload(req.body) })
    res.status(201).json({ success: true, data: card.toObject() })
  } catch (error) {
    next(error)
  }
})

paymentsRouter.patch('/methods/cards/:id', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const card = await PaymentCard.findOneAndUpdate({ _id: req.params.id, studentId: authUser?.id }, cardPayload(req.body), { new: true }).lean()
    if (!card) throw new AppError(404, 'Saved card not found.')
    res.json({ success: true, data: card })
  } catch (error) {
    next(error)
  }
})

paymentsRouter.delete('/methods/cards/:id', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const deleted = await PaymentCard.findOneAndDelete({ _id: req.params.id, studentId: authUser?.id }).lean()
    if (!deleted) throw new AppError(404, 'Saved card not found.')
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

paymentsRouter.post('/', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const { billId, method = 'Card' } = req.body
    const bill = await Bill.findById(billId)
    if (!bill) throw new AppError(404, 'Bill not found.')
    if (authUser?.role !== 'admin' && bill.studentId.toString() !== authUser?.id) {
      throw new AppError(403, 'Not authorized to pay this bill.')
    }
    if (bill.status === 'Paid') throw new AppError(400, 'Bill is already paid.')

    const payment = await Payment.create({
      billId: bill._id,
      studentId: bill.studentId,
      studentName: bill.studentName,
      amount: bill.totalAmount,
      method,
      receiptNo: `RCP-${Date.now()}`,
      transactionId: `TXN-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      status: 'Completed',
    })

    bill.status = 'Paid'
    await bill.save()

    res.status(201).json({ success: true, data: payment })
  } catch (e) {
    next(e)
  }
})
