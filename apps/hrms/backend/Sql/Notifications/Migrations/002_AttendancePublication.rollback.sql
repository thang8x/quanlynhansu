-- Roll application/feature back first. Retain all immutable publications and outbox history.
-- Disable these entry points without DROP or deletion; existing notification delivery remains V2.
EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_PreparePublication @MaBoPhan nvarchar(2),@TuNgay date,@DenNgay date,@MauId bigint,@Actor nvarchar(100),@RequestKey varchar(200),@Global bit,@AllowedDepartment nvarchar(100)=NULL AS THROW 51090,N''Publication feature rolled back.'',1;';
