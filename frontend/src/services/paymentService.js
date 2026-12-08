// Services layer: paymentService
import apiClient from "../lib/apiClient";
import { storageEmitter } from "./storage";

const unwrap = (response) => response.data?.data ?? response.data;
const toPayment = (payment) => ({
  id: payment._id || payment.id,
  billId: payment.billId?._id || payment.billId,
  date: payment.paidAt ? new Date(payment.paidAt).toLocaleDateString("en-GB") : "—",
  method: payment.method,
  amount: Number(payment.amount) || 0,
  status: payment.status === "Completed" ? "Paid" : payment.status,
  reference: payment.receiptNo || payment.transactionId,
});

const toCard = (card) => ({
  id: card._id || card.id,
  cardholderName: card.cardholderName,
  brand: card.brand,
  last4: card.last4,
  expiry: `${String(card.expiryMonth).padStart(2, "0")}/${String(card.expiryYear).slice(-2)}`,
});

export const paymentService = {
  async getPaymentMethods() {
    const data = unwrap(await apiClient.get("/payments/methods"));
    return { ...data, cards: (data.cards || []).map(toCard) };
  },
  async updateWallets(wallets) {
    return unwrap(await apiClient.put("/payments/methods/wallets", wallets));
  },
  async addCard(card) {
    return toCard(unwrap(await apiClient.post("/payments/methods/cards", card)));
  },
  async updateCard(id, card) {
    return toCard(unwrap(await apiClient.patch(`/payments/methods/cards/${id}`, card)));
  },
  async removeCard(id) {
    await apiClient.delete(`/payments/methods/cards/${id}`);
    storageEmitter.emit();
  },
  async getPayments() {
    return (unwrap(await apiClient.get("/payments")) || []).map(toPayment);
  },

  async payBill({
    billId,
    method = "JazzCash",
  }) {
    const payment = toPayment(unwrap(await apiClient.post("/payments", { billId, method })));
    storageEmitter.emit();
    return payment;
  },
};
