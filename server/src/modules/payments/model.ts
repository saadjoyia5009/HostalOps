import { Schema, model } from 'mongoose'

const paymentSchema = new Schema(
  {
    billId: { type: Schema.Types.ObjectId, ref: 'Bill', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    amount: { type: Number, required: true },
    method: {
      type: String,
      enum: ['Card', 'BankTransfer', 'JazzCash', 'EasyPaisa', 'Cash'],
      default: 'Card',
    },
    receiptNo: { type: String, required: true, unique: true },
    transactionId: { type: String, required: true },
    status: { type: String, enum: ['Completed', 'Pending', 'Failed'], default: 'Completed' },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const Payment = model('Payment', paymentSchema)

const paymentCardSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    cardholderName: { type: String, required: true, trim: true },
    brand: { type: String, required: true },
    last4: { type: String, required: true, minlength: 4, maxlength: 4 },
    expiryMonth: { type: Number, required: true, min: 1, max: 12 },
    expiryYear: { type: Number, required: true, min: 2000 },
    providerToken: { type: String, required: true, select: false },
  },
  { timestamps: true },
)

export const PaymentCard = model('PaymentCard', paymentCardSchema)
