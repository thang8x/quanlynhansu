-- Removes only indexes introduced by optional migration 003. Retains all data.
DROP INDEX IF EXISTS IX_ThongBaoOutbox_EmailPending ON dbo.ThongBaoOutbox;
DROP INDEX IF EXISTS IX_ThongBaoOutbox_EmailLease ON dbo.ThongBaoOutbox;
