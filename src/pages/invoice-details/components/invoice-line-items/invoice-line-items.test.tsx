import type { InvoiceInterface } from '@shared/types';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createInvoice } from '@/testing';

import { InvoiceLineItems } from './invoice-line-items';

const invoice: InvoiceInterface = {
  ...createInvoice(),
  lineItems: [
    {
      serviceId: 'svc_paver',
      name: 'Paver Patio Repair',
      unit: '100 sq ft',
      unitPriceCents: 42000,
      quantity: 2,
    },
  ],
};

describe('InvoiceLineItems', () => {
  it('shows the unit with the price, so the quantity stays a plain number', () => {
    render(<InvoiceLineItems invoice={invoice} taxRateBps={825} />);

    expect(screen.getByRole('cell', { name: '2' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '$420.00 / 100 sq ft' })).toBeInTheDocument();
  });

  it('keeps as many columns in the totals as in the lines', () => {
    render(<InvoiceLineItems invoice={invoice} taxRateBps={825} />);

    const widths = screen
      .getAllByRole<HTMLTableRowElement>('row')
      .map((row) => [...row.cells].reduce((sum, cell) => sum + cell.colSpan, 0));

    expect(new Set(widths)).toEqual(new Set([4]));
    // The price column is hidden on phones, so each total row gives up one column of its own.
    expect(screen.getByRole('rowheader', { name: 'Subtotal' })).toHaveAttribute('colspan', '2');
  });
});
