/** Payment terms offered in the company profile and the invoice draft form. */
export const PAYMENT_TERMS_OPTIONS = [
  { value: 0, label: 'Due on receipt' },
  ...[7, 14, 15, 30, 45, 60, 90].map((days) => ({ value: days, label: `Net ${days} days` })),
];
