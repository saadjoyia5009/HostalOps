// PATTERN: Adapter | CATEGORY: Structural | ROLE: Interface Normalization

// Raw Gateway Payloads (Adaptees)
export class JazzCashRawGateway {
  static simulatePayment(amount) {
    return {
      pp_ResponseCode: "000",
      pp_ResponseMessage: "Transaction Successful",
      pp_TxnRefNo: `JC-${Date.now().toString().slice(-8)}`,
      pp_Amount: `${amount * 100}`, // In paisa
      pp_BillReference: "STD-FA2200-849",
      pp_TxnDateTime: new Date().toISOString(),
      pp_SecureHash: "e4d909c290d0fb1ca068ffaddf22cbd0",
    };
  }
}

export class EasyPaisaRawGateway {
  static simulatePayment(amount) {
    return {
      statusCode: "SUCCESS_01",
      orderId: `EP_TRX_${Date.now().toString().slice(-7)}`,
      paidAmount: amount.toFixed(2),
      currency: "PKR",
      accountHolder: "AYESHA KHAN",
      settlementTime: new Date().toLocaleTimeString(),
    };
  }
}

export class CardNetworkRawGateway {
  static simulatePayment(amount) {
    return {
      auth_code: "AUTH_882910",
      card_last4: "4242",
      captured_amount: amount,
      charge_state: "CAPTURED",
      receipt_id: `RCP-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      network: "Mastercard / 1Link",
    };
  }
}

// Payment Gateway Adapters
export class JazzCashAdapter {
  static process(amount) {
    const raw = JazzCashRawGateway.simulatePayment(amount);
    const unified = {
      gateway: "JazzCash Mobile Wallet",
      transactionId: raw.pp_TxnRefNo,
      amountPaid: Number(raw.pp_Amount) / 100,
      status: raw.pp_ResponseCode === "000" ? "SUCCESS" : "FAILED",
      reference: raw.pp_BillReference,
      timestamp: raw.pp_TxnDateTime,
    };
    return { raw, unified };
  }
}

export class EasyPaisaAdapter {
  static process(amount) {
    const raw = EasyPaisaRawGateway.simulatePayment(amount);
    const unified = {
      gateway: "EasyPaisa Direct Pay",
      transactionId: raw.orderId,
      amountPaid: Number(raw.paidAmount),
      status: raw.statusCode === "SUCCESS_01" ? "SUCCESS" : "FAILED",
      reference: raw.accountHolder,
      timestamp: raw.settlementTime,
    };
    return { raw, unified };
  }
}

export class CardAdapter {
  static process(amount) {
    const raw = CardNetworkRawGateway.simulatePayment(amount);
    const unified = {
      gateway: `Card Payment (${raw.network})`,
      transactionId: raw.receipt_id,
      amountPaid: Number(raw.captured_amount),
      status: raw.charge_state === "CAPTURED" ? "SUCCESS" : "FAILED",
      reference: `Auth Code: ${raw.auth_code} (•••• ${raw.card_last4})`,
      timestamp: new Date().toLocaleTimeString(),
    };
    return { raw, unified };
  }
}
