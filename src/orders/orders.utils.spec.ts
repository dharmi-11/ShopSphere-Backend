import { buildOrderSummary } from './orders.utils';

describe('buildOrderSummary', () => {
  it('should calculate subtotal and total correctly', () => {
    expect(
      buildOrderSummary([
        { quantity: 2, unitPrice: 499.5 },
        { quantity: 1, unitPrice: 1000 },
      ]),
    ).toEqual({
      subtotal: 1999,
      total: 1999,
    });
  });
});
