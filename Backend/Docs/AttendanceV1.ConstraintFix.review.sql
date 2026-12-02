-- Review only: run against HRMS after inspecting the actual existing constraint.
-- Nguon is char(1); Phase 1.0 explicitly inserts A. No table or data is recreated.
ALTER TABLE dbo.DuLieuChamCongGoc DROP CONSTRAINT CK_DuLieuChamCongGoc_Nguon;
ALTER TABLE dbo.DuLieuChamCongGoc WITH CHECK ADD CONSTRAINT CK_DuLieuChamCongGoc_Nguon CHECK (Nguon='A');
-- The old UNKNOWN default exceeds LoaiSuKien char(1). The API always supplies I/O/U.
ALTER TABLE dbo.DuLieuChamCongGoc DROP CONSTRAINT DF__DuLieuCha__LoaiS__58F12BAE;
ALTER TABLE dbo.DuLieuChamCongGoc ADD CONSTRAINT DF_DuLieuChamCongGoc_LoaiSuKien DEFAULT ('U') FOR LoaiSuKien;
