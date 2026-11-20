-- When an invoice was marked as sent (NULL for drafts).
ALTER TABLE invoices ADD COLUMN sent_at TEXT;

ALTER TABLE tpl_invoices ADD COLUMN sent_minute INTEGER;

-- Existing sent and paid invoices: the time of their latest "sent" activity event,
-- or the creation time (the demo data creates and sends an invoice in one step).
UPDATE invoices
SET sent_at = COALESCE(
  (SELECT MAX(a.created_at) FROM activities AS a
   WHERE a.workspace_id = invoices.workspace_id AND a.entity_id = invoices.id
     AND a.type = 'invoice_sent'),
  created_at
)
WHERE status IN ('sent', 'paid');

UPDATE tpl_invoices SET sent_minute = created_minute WHERE status IN ('sent', 'paid');
