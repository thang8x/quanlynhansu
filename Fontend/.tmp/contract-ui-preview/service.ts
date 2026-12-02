const items = [
{ id:'HD001',maNhanVien:'000042',tenNhanVien:'Nguyễn Hoàng Anh',soHopDongLaoDong:'HĐLĐ-2026-0042',maLoaiHopDong:'07002',tenLoaiHopDong:'Hợp đồng xác định thời hạn',ngayKyHopDong:'2026-10-01',ngayBatDau:'2026-10-01',ngayKetThuc:'2027-10-01',luongCoBan:18500000,tongThuNhap:24500000,trangThaiHopDong:'ACTIVE'},
{ id:'HD002',maNhanVien:'000042',tenNhanVien:'Nguyễn Hoàng Anh',soHopDongLaoDong:'HĐTV-2026-0042',maLoaiHopDong:'07001',tenLoaiHopDong:'Hợp đồng thử việc',ngayKyHopDong:'2026-08-01',ngayBatDau:'2026-08-01',ngayKetThuc:'2026-09-30',luongCoBan:16000000,tongThuNhap:20825000,trangThaiHopDong:'EXP'},
{ id:'HD003',maNhanVien:'000087',tenNhanVien:'Trần Ngọc Linh',soHopDongLaoDong:'HĐLĐ-2026-0087',maLoaiHopDong:'07003',tenLoaiHopDong:'Hợp đồng không thời hạn',ngayKyHopDong:'2025-01-01',ngayBatDau:'2025-01-01',ngayKetThuc:null,luongCoBan:9999999999999.99,tongThuNhap:99999999999999.99,trangThaiHopDong:'ACTIVE'}
];
const employees = [
{maNhanVien:'000042',tenNhanVien:'Nguyễn Hoàng Anh',tenBoPhan:'Phòng Nhân sự',tenChucVu:'Chuyên viên nhân sự',soLuongHopDong:3,soHopDongHieuLuc:1,coNhieuHopDongHieuLuc:false,hopDongHienTaiId:'HD001',soHopDongHienTai:'HĐLĐ-2026-0042',tenLoaiHopDongHienTai:'Xác định thời hạn',ngayBatDau:'2026-10-01',ngayKetThuc:'2027-10-01',trangThaiHopDong:'ACTIVE'},
{maNhanVien:'000087',tenNhanVien:'Trần Ngọc Linh',tenBoPhan:'Phòng Tài chính',tenChucVu:'Kế toán trưởng',soLuongHopDong:4,soHopDongHieuLuc:2,coNhieuHopDongHieuLuc:true,hopDongHienTaiId:'HD003',soHopDongHienTai:'HĐLĐ-2026-0087',tenLoaiHopDongHienTai:'Không xác định thời hạn',ngayBatDau:'2025-01-01',ngayKetThuc:null,trangThaiHopDong:'ACTIVE'},
{maNhanVien:'000105',tenNhanVien:'Lê Minh Đức',tenBoPhan:'Công nghệ thông tin',tenChucVu:'Chuyên viên CNTT',soLuongHopDong:1,soHopDongHieuLuc:0,coNhieuHopDongHieuLuc:false,hopDongHienTaiId:null,trangThaiHopDong:null},
{maNhanVien:'000126',tenNhanVien:'Phạm Thùy Dương',tenBoPhan:'Khối Vận hành',tenChucVu:'Điều phối viên',soLuongHopDong:2,soHopDongHieuLuc:1,hopDongHienTaiId:'HD004',soHopDongHienTai:'HĐLĐ-2026-0126',tenLoaiHopDongHienTai:'Xác định thời hạn',ngayBatDau:'2025-12-01',ngayKetThuc:'2026-12-01',trangThaiHopDong:'ACTIVE'}
];

employees[0].soLuongHopDong=2;
const page=(items,total=items.length,pageIndex=1,pageSize=5)=>({items,totalRecords:total,pageIndex,pageSize,totalPages:Math.ceil(total/pageSize)});
const expiring=[{...items[0],ngayKetThuc:'2026-12-12',soNgayConLai:14,tenBoPhan:'Phòng Nhân sự'},{...items[2],ngayKetThuc:'2026-12-01',soNgayConLai:3,tenBoPhan:'Phòng Tài chính'}];
const pending=[{...items[0],id:'HD0105',maNhanVien:'000105',tenNhanVien:'Lê Minh Đức',tenBoPhan:'Công nghệ thông tin',soHopDongLaoDong:'HĐLĐ-2026-0105',ngayKyHopDong:'2026-11-18',trangThaiHopDong:'PENDING'},{...items[0],id:'HD0126',maNhanVien:'000126',tenNhanVien:'Phạm Thùy Dương',tenBoPhan:'Khối Vận hành',soHopDongLaoDong:'HĐLĐ-2026-0126',ngayKyHopDong:'2026-11-22',trangThaiHopDong:'PENDING'}];
const statistics={tongNhanVien:128,tongHopDong:256,dangHieuLuc:119,sapHetHan:2,ngayThongKe:'2026-11-28',choKy:2,nhanVienNhieuHopDongHieuLuc:1,
 theoLoaiHopDong:[{ma:'07001',ten:'Hợp đồng thử việc',soLuong:80,dangHieuLuc:30,choKy:0},{ma:'07002',ten:'Hợp đồng xác định thời hạn',soLuong:120,dangHieuLuc:60,choKy:2},{ma:'07003',ten:'Hợp đồng không xác định thời hạn',soLuong:56,dangHieuLuc:29,choKy:0}],
 theoBoPhan:[{ma:'HR',ten:'Phòng Nhân sự',soLuong:68,dangHieuLuc:34,choKy:0},{ma:'FI',ten:'Phòng Tài chính',soLuong:52,dangHieuLuc:26,choKy:0},{ma:'IT',ten:'Công nghệ thông tin',soLuong:44,dangHieuLuc:20,choKy:1},{ma:'OP',ten:'Khối Vận hành',soLuong:40,dangHieuLuc:18,choKy:1},{ma:'FO',ten:'Bộ phận Lễ tân',soLuong:32,dangHieuLuc:13,choKy:0},{ma:'FB',ten:'Ẩm thực',soLuong:20,dangHieuLuc:8,choKy:0}]};
export const contractService={
 getEmployees:async(input)=>page(input.maBoPhan?employees.filter(row=>({'000042':'HR','000087':'FI','000105':'IT','000126':'OP'})[row.maNhanVien]===input.maBoPhan):employees,input.maBoPhan?1:128,1,10),
 getList:async(input={})=>input.chiSapHetHan?page(expiring,2):input.trangThaiHopDong==='PENDING'?page(pending,2):page(items,256,1,10),
 getEmployeeContracts:async(code)=>page(items.filter(row=>row.maNhanVien===code),items.filter(row=>row.maNhanVien===code).length,1,10),
 getStatistics:async()=>statistics,getDashboardStatistics:async()=>statistics,
 getCatalogs:async()=>({types:[{value:'07002',label:'Xác định thời hạn'}],departments:statistics.theoBoPhan.map(row=>({value:row.ma,label:row.ten})),positions:[]})};
