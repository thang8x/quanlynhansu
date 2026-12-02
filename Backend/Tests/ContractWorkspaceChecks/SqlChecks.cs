using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Repositories;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

public static class SqlChecks
{
    private static string Query(string name) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.HopDongLaoDong.HopDong_{name}.sql");
    public static async Task Run(Action<bool,string> check)
    {
        var config = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory()).AddJsonFile("appsettings.json").Build();
        var builder = new SqlConnectionStringBuilder(config.GetConnectionString("DefaultConnection")) { ConnectTimeout = 10 };
        await using var connection = new SqlConnection(builder.ConnectionString);
        await connection.OpenAsync();
        await using (var fixture = connection.CreateCommand()) {
            fixture.CommandText = """
CREATE TABLE #FContracts (Id char(15), MaNhanVien char(6), SoHopDongLaoDong nvarchar(30), MaLoaiHopDong char(5), MaBoPhan char(2), MaChucVu char(4), NgayKyHopDong date, NgayBatDau date, NgayKetThuc date NULL, LuongCoBan decimal(18,2), TongThuNhap decimal(18,2), TrangThaiHopDong varchar(20));
CREATE TABLE #FEmployees (MaNhanVien char(6), Ho nvarchar(10), TenDem nvarchar(30), Ten nvarchar(20));
CREATE TABLE #FReception (Id bigint, MaNhanVien char(6), Ho nvarchar(10), TenDem nvarchar(30), Ten nvarchar(20));
CREATE TABLE #FCodes (MaKey char(5), TenGiaTri nvarchar(100));
CREATE TABLE #FDepartments (MaBoPhan char(2), TenBoPhan nvarchar(100));
CREATE TABLE #FPositions (MaChucVu char(4), TenChucVu nvarchar(100));
CREATE TABLE #FJobs (Id bigint, MaNhanVien char(6), MaBoPhan char(2), MaChucVu char(4), NgayBoNhiem date, NgayKetThuc date NULL, IsActive bit);
INSERT #FEmployees VALUES ('000001',N'Nguyen',N'Van',N'An'),('000002',N'Tran',N'Minh',N'Binh'),('000003',N'Le',N'Thi',N'Chi'),('000004',N'Pham',N'Van',N'Dung'),('000006',N'Vo',N'Thi',N'Giang');
INSERT #FReception VALUES (1,'000001',N'Old',N'Name',N'A'),(2,'000001',N'Other',N'Name',N'B'),(3,'000005',N'Cu',N'Van',N'Cu'),(4,'000005',N'Moi',N'Van',N'Em');
INSERT #FCodes VALUES ('07001',N'Thu viec'),('07002',N'Co thoi han');
INSERT #FDepartments VALUES ('01',N'Old department'),('02',N'Current department');
INSERT #FPositions VALUES ('CV01',N'Old role'),('CV02',N'Current role');
DECLARE @D date=CONVERT(date,GETDATE());
INSERT #FJobs VALUES (1,'000001','02','CV02',DATEADD(DAY,-1,@D),NULL,1),(2,'000001','01','CV01',DATEADD(DAY,10,@D),NULL,1);
INSERT #FContracts VALUES
('A1','000001','OLD-AN','07002','01','CV01',DATEADD(DAY,-200,@D),DATEADD(DAY,-190,@D),DATEADD(DAY,-1,@D),100,200,'ACTIVE'),
('A2','000001','PROBATION-AN','07001','01','CV01',DATEADD(DAY,-40,@D),DATEADD(DAY,-30,@D),DATEADD(DAY,20,@D),100,200,'ACTIVE'),
('A3','000001','CURRENT-AN','07002','01','CV01',DATEADD(DAY,-15,@D),DATEADD(DAY,-10,@D),NULL,9999999999999.99,99999999999999.99,'ACTIVE'),
('A4','000001','DRAFT-AN','07002','01','CV01',@D,DATEADD(DAY,30,@D),DATEADD(DAY,90,@D),100,200,'PENDING'),
('B1','000002','SIGNED-BINH','07002','01','CV01',DATEADD(DAY,-10,@D),DATEADD(DAY,-1,@D),DATEADD(DAY,10,@D),100,200,'SIGNED'),
('B2','000002','FUTURE-BINH','07002','01','CV01',@D,DATEADD(DAY,5,@D),DATEADD(DAY,15,@D),100,200,'ACTIVE'),
('C1','000003','TODAY-CHI','07002','01','CV01',DATEADD(DAY,-10,@D),DATEADD(DAY,-5,@D),@D,100,200,'ACTIVE'),
('D1','000004','INACTIVE-DUNG','07002',NULL,'CV01',DATEADD(DAY,-10,@D),DATEADD(DAY,-5,@D),NULL,100,200,'UNACTIVE'),
('E1','000005','RECEPTION-EM','07002','01','CV01',DATEADD(DAY,-10,@D),DATEADD(DAY,-5,@D),DATEADD(DAY,31,@D),100,200,'ACTIVE'),
('F1','000006','ONE-DAY','07002','01','CV01',@D,@D,@D,100,200,'ACTIVE');
""";
            await fixture.ExecuteNonQueryAsync();
        }
        string FixtureSql(string sql) {
            foreach (var (real,temp) in new[] { ("HopDongLaoDong","#FContracts"), ("NhanVienCongViec","#FJobs"), ("TiepNhanNhanSu","#FReception"), ("NhanVien","#FEmployees"), ("MasterCode","#FCodes"), ("BoPhan","#FDepartments"), ("ChucVu","#FPositions") }) sql=sql.Replace("dbo."+real+" ",temp+" ").Replace("dbo."+real+";",temp+";");
            return sql;
        }
        async Task<(int,List<T>)> Read<T>(bool employees, string? keyword=null, string? type=null, int offset=0, int size=10, DateTime? start=null, DateTime? end=null, bool expiring=false) where T:new() {
            await using var command=connection.CreateCommand();
            command.CommandText=FixtureSql(Query("BrowseBase")+Query("BrowseFilter")+Query(employees?"BrowseEmployees":"BrowseList"));
            foreach(var name in new[]{"Keyword","MaNhanVien","MaLoaiHopDong","MaBoPhan","MaChucVu","TrangThai"}) command.Parameters.Add(new SqlParameter("@"+name,SqlDbType.NVarChar,-1) {Value=(object?)(name=="Keyword"?keyword:name=="MaLoaiHopDong"?type:null)??DBNull.Value});
            foreach(var name in new[]{"TuNgay","DenNgay","NgayBatDauTu","NgayBatDauDen","NgayKetThucTu","NgayKetThucDen"}) command.Parameters.Add(new SqlParameter("@"+name,SqlDbType.Date) {Value=(object?)(name=="NgayBatDauTu"?start:name=="NgayKetThucDen"?end:null)??DBNull.Value});
            command.Parameters.AddWithValue("@ChiSapHetHan",expiring);
            command.Parameters.AddWithValue("@Offset",(long)offset);command.Parameters.AddWithValue("@PageSize",size);command.Parameters.AddWithValue("@SortField","maNhanVien");command.Parameters.AddWithValue("@SortDirection","ASC");
            await using var reader=await command.ExecuteReaderAsync(); await reader.ReadAsync();var count=reader.GetInt32(0); await reader.NextResultAsync();return(count,await reader.MapToListAsync<T>());
        }
        var all=await Read<NhanVienHopDongDto>(true);
        check(all.Item1==6 && all.Item2.Count==6,"SQL one row per employee, reception joins do not inflate counts");
        var an=all.Item2.Single(x=>x.MaNhanVien.Trim()=="000001");
        check(an.SoLuongHopDong==4 && an.SoHopDongHieuLuc==2 && an.CoNhieuHopDongHieuLuc && an.HopDongHienTaiId?.Trim()=="A3","SQL current contract ranks effective ACTIVE records and warns on overlap");
        check(an.MaBoPhan?.Trim()=="02" && an.TenBoPhan=="Current department","SQL employee organization uses currently effective job, ignoring future appointment");
        check(all.Item2.Single(x=>x.MaNhanVien.Trim()=="000002").HopDongHienTaiId==null,"SQL signed/future contracts are not current");
        var filtered=await Read<NhanVienHopDongDto>(true,type:"07001");
        check(filtered.Item1==1 && filtered.Item2.Single().SoLuongHopDong==4 && filtered.Item2.Single().HopDongHienTaiId?.Trim()=="A3","SQL filter retains full employee count and unfiltered current contract");
        var fallback=await Read<HopDongDto>(false,keyword:"Moi Van Em");check(fallback.Item1==1,"SQL name fallback and count use the same dataset");
        var flat=await Read<HopDongDto>(false);check(flat.Item1==10 && flat.Item2.Count==10,"SQL flat contract count is not multiplied by recruitment records");
        var page2=await Read<NhanVienHopDongDto>(true,offset:2,size:2);check(page2.Item1==6 && page2.Item2.Count==2 && page2.Item2.First().MaNhanVien.Trim()=="000003","SQL stable employee pagination");
        var empty=await Read<NhanVienHopDongDto>(true,keyword:"not-present");check(empty.Item1==0 && empty.Item2.Count==0,"SQL empty filter page");
        var today=DateTime.Today;
        var future=await Read<HopDongDto>(false,start:today.AddDays(1));check(future.Item1==2,"SQL start date filtering runs on server");
        var ending=await Read<HopDongDto>(false,end:today);check(ending.Item1==3,"SQL end date filter excludes indefinite contracts");
        var expiring=await Read<HopDongDto>(false,expiring:true,size:2);check(expiring.Item1==3 && expiring.Item2.Count==2,"SQL dashboard expiry queue is paged and excludes future/stale active contracts");
        await using var statsCommand=connection.CreateCommand();statsCommand.CommandText=FixtureSql(Query("BrowseStatistics"));
        await using var statsReader=await statsCommand.ExecuteReaderAsync();var stats=await statsReader.MapToSingleAsync<HopDongStatistics>();
        check(stats?.TongNhanVien==6 && stats.TongHopDong==10 && stats.DangHieuLuc==5 && stats.SapHetHan==3,"SQL statistics include today boundaries, exclude future/stale/inactive contracts");
        check(stats?.ChoKy==1 && stats.NhanVienNhieuHopDongHieuLuc==1,"SQL pending and overlapping employee counters");
        await statsReader.NextResultAsync();var byType=await statsReader.MapToListAsync<HopDongDistribution>();
        await statsReader.NextResultAsync();var byDepartment=await statsReader.MapToListAsync<HopDongDistribution>();
        check(byType.Sum(x=>x.SoLuong)==10 && byType.Sum(x=>x.DangHieuLuc)==5 && byType.Sum(x=>x.ChoKy)==1,"SQL contract type distribution reconciles with summary");
        check(byDepartment.Sum(x=>x.SoLuong)==10 && byDepartment.Single(x=>x.Ma=="__NONE").SoLuong==1,"SQL department chart retains unassigned contracts");
    }
}
