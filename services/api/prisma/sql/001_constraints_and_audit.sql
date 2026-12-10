-- Apply after the first Prisma migration (copy into a new migration folder).
-- Constraints Prisma cannot express, plus the append-only audit trigger.

ALTER TABLE accounts     ADD CONSTRAINT accounts_balance_nonneg   CHECK (balance >= 0);
ALTER TABLE toll_rates   ADD CONSTRAINT toll_rates_amount_pos     CHECK (amount > 0);
ALTER TABLE transactions ADD CONSTRAINT transactions_amount_nonneg CHECK (amount >= 0);
ALTER TABLE top_ups      ADD CONSTRAINT top_ups_amount_range      CHECK (amount BETWEEN 5 AND 2000);

-- One ACTIVE tag per vehicle
CREATE UNIQUE INDEX rfid_tags_one_active_per_vehicle ON rfid_tags (vehicle_id) WHERE status = 'ACTIVE';

-- BRIN for time-range reporting
CREATE INDEX transactions_occurred_brin ON transactions USING brin (occurred_at);
CREATE INDEX audit_events_occurred_brin ON audit_events USING brin (occurred_at);

-- audit_events is append-only (NFR-ETMS-06)
CREATE OR REPLACE FUNCTION audit_events_block_change() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_events is append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_events_no_update BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION audit_events_block_change();

-- Application role: no UPDATE/DELETE on audit_events
-- (run as owner; replace etms_app with the runtime role)
-- REVOKE UPDATE, DELETE, TRUNCATE ON audit_events FROM etms_app;
