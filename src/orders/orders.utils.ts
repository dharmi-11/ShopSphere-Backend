export interface OrderSummaryLine {
  quantity: number;
  unitPrice: number;
}

export function buildOrderSummary(lines: OrderSummaryLine[]) {
  const subtotal = Number(
    lines
      .reduce((total, line) => total + line.quantity * line.unitPrice, 0)
      .toFixed(2),
  );

  return {
    subtotal,
    total: subtotal,
  };
}
