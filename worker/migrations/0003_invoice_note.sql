-- A note printed on the invoice (editable while the invoice is a draft).
-- Demo invoices have no notes, so the template table is unchanged.
ALTER TABLE invoices ADD COLUMN note TEXT NOT NULL DEFAULT '';
