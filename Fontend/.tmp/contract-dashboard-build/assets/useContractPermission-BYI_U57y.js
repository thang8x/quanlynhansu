import{aq as u,R as C,ar as d,i as D,as as l,p as L}from"./index-e_kQWUyD.js";import{e as P}from"./employee.service-Dl2aYlVZ.js";import{r as y}from"./recruitment.service-B66Nv_i2.js";const V=u`
  query DanhSachDanhMucPhuCap {
    danhSachDanhMucPhuCap {
      isResults
      message
      data {
        maPhuCap
        tenPhuCap
        loaiTinh
        donViThoiGian
      }
    }
  }
`,E=u`
  query TimKiemPhuCapTheoBoPhan($maBoPhan: String!) {
    timKiemPhuCapTheoBoPhan(maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        batBuoc
        createdAt
        createdBy
        ghiChu
        id
        isActive
        loaiApDung
        maBoPhan
        maChucVu
        maPhuCap
        mucTinh
        ngayHetHieuLuc
        ngayHieuLuc
        soTien
        tenPhuCap
        tyLe
        updatedAt
        updatedBy
      }
    }
  }
`,B=u`
  query DanhSachHopDong($input: DanhSachHopDongInput!) {
    danhSachHopDong(input: $input) {
      pageIndex
      pageSize
      totalRecords
      totalPages
      items {
        id
        maNhanVien
        tenNhanVien
        soHopDongLaoDong
        maLoaiHopDong
        tenLoaiHopDong
        maBoPhan
        tenBoPhan
        soNgayConLai
        maChucVu
        tenChucVu
        ngayKyHopDong
        ngayBatDau
        ngayKetThuc
        luongCoBan
        mucDongBHXH
        luongPhuCap
        tongThuNhap
        luongThuViec
        trangThaiHopDong
        tenTrangThaiHopDong
      }
    }
  }
`,S=u`
  query ThongTinHopDong($id: String!) {
    thongTinHopDong(id: $id) {
      id
      maNhanVien
      tenNhanVien
      soHopDongLaoDong
      maLoaiHopDong
      tenLoaiHopDong
      maChucVu
      tenChucVu
      ngayKyHopDong
      ngayBatDau
      ngayKetThuc
      luongCoBan
      mucDongBHXH
      luongPhuCap
      tongThuNhap
      luongThuViec
      ngayDuyetHopDong
      nguoiKyDuyet
      trangThaiHopDong
      ghiChu
      phuCaps {
        maHopDong
        maPhuCap
        tenPhuCap
        soTien
        tyLe
        mucTinh
        ghiChu
        isActive
      }
    }
  }
`,A=u`
  query LichSuHopDongLaoDong($maNhanVien: String!) {
    lichSuHopDongLaoDong(maNhanVien: $maNhanVien) {
      id
      maNhanVien
      tenNhanVien
      soHopDongLaoDong
      maLoaiHopDong
      tenLoaiHopDong
      maChucVu
      tenChucVu
      maBoPhan
      tenBoPhan
      ngayKyHopDong
      ngayBatDau
      ngayKetThuc
      luongCoBan
      mucDongBHXH
      luongPhuCap
      tongThuNhap
      luongThuViec
      ngayDuyetHopDong
      nguoiKyDuyet
      trangThaiHopDong
      tenTrangThaiHopDong
      ghiChu
      phuCaps {
        maPhuCap
        tenPhuCap
        soTien
        tyLe
        mucTinh
        ghiChu
        isActive
      }
    }
  }
`,K=u`
  query KiemTraThoiHanHopDong {
    kiemTraThoiHanHopDong {
      totalRecords
      items {
        id
        maNhanVien
        tenNhanVien
        soHopDongLaoDong
        maLoaiHopDong
        ngayBatDau
        ngayKetThuc
        soNgayConLai
        trangThaiHopDong
      }
    }
  }
`,O=u`
  mutation CreateHopDong($input: CreateHopDongInput!) {
    createHopDong(input: $input) {
      success
      message
      data {
        id
        maNhanVien
        soHopDongLaoDong
        trangThaiHopDong
      }
    }
  }
`,R=u`
  mutation ChuyenTrangThaiHopDong($input: ChuyenTrangThaiHopDongInput!) {
    chuyenTrangThaiHopDong(input: $input) {
      success
      message
      data {
        id
        trangThaiHopDong
      }
    }
  }
`,_=u`
  mutation SuaHopDong($input: UpdateHopDongInput!) {
    suaHopDong(input: $input) {
      success
      message
      data {
        id
        trangThaiHopDong
      }
    }
  }
`,I=u`
  query TaoSoHopDongLaoDong($maLoaiHopDong: String!, $ngayKyHopDong: Date!) {
    taoSoHopDongLaoDong(maLoaiHopDong: $maLoaiHopDong, ngayKyHopDong: $ngayKyHopDong)
  }
`,v=u`
  query KiemTraHoSoBHXH($maNV: String!) {
    kiemTraHoSoBHXH(maNV: $maNV) {
      isResults
      message
      data
    }
  }
`,w=u`
  query DanhSachNhanVienHopDong($input: DanhSachHopDongInput!) {
    danhSachNhanVienHopDong(input: $input) {
      pageIndex pageSize totalRecords totalPages
      items {
        maNhanVien tenNhanVien maBoPhan tenBoPhan maChucVu tenChucVu
        soLuongHopDong soHopDongHieuLuc coNhieuHopDongHieuLuc
        hopDongHienTaiId soHopDongHienTai tenLoaiHopDongHienTai
        ngayBatDau ngayKetThuc trangThaiHopDong
      }
    }
  }
`,b=u`
  query ThongKeHopDong {
    thongKeHopDong { tongNhanVien tongHopDong dangHieuLuc sapHetHan ngayThongKe }
  }
`,$=u`
  query HopDongTheoNhanVien($maNhanVien: String!, $pageIndex: Int!, $pageSize: Int!) {
    hopDongTheoNhanVien(maNhanVien: $maNhanVien, pageIndex: $pageIndex, pageSize: $pageSize) {
      pageIndex pageSize totalRecords totalPages
      items {
        id maNhanVien tenNhanVien soHopDongLaoDong maLoaiHopDong tenLoaiHopDong
        ngayKyHopDong ngayBatDau ngayKetThuc luongCoBan tongThuNhap
        trangThaiHopDong tenTrangThaiHopDong
      }
    }
  }
`,q=u`
  query ThongKeHopDongDashboard {
    thongKeHopDong {
      tongNhanVien tongHopDong dangHieuLuc sapHetHan ngayThongKe
      choKy nhanVienNhieuHopDongHieuLuc
      theoLoaiHopDong { ma ten soLuong dangHieuLuc choKy }
      theoBoPhan { ma ten soLuong dangHieuLuc choKy }
    }
  }
`;class h extends Error{}function x(n){if(n instanceof h)return C(n);if(n instanceof Error&&!("graphQLErrors"in n)&&!("networkError"in n)){const a=d(n.message);return D(a==="COMMON_UNKNOWN_ERROR"?"COMMON_NETWORK_ERROR":a)}return C(n)}function F(){return{maNhanVien:"",soHopDongLaoDong:"",maLoaiHopDong:"",maChucVu:"",ngayKyHopDong:"",ngayBatDau:"",ngayKetThuc:"",luongCoBan:0,mucDongBHXH:0,luongPhuCap:0,tongThuNhap:0,luongThuViec:0,trangThaiHopDong:"DRAFT",ghiChu:"",phuCaps:[]}}function N(n){var a,o;return{maNhanVien:n.maNhanVien.trim(),soHopDongLaoDong:n.soHopDongLaoDong.trim(),maLoaiHopDong:n.maLoaiHopDong.trim(),maChucVu:((a=n.maChucVu)==null?void 0:a.trim())||void 0,ngayKyHopDong:n.ngayKyHopDong,ngayBatDau:n.ngayBatDau,ngayKetThuc:n.maLoaiHopDong==="07003"?null:n.ngayKetThuc||null,luongCoBan:n.luongCoBan,mucDongBHXH:n.mucDongBHXH??void 0,luongPhuCap:n.luongPhuCap??void 0,tongThuNhap:n.tongThuNhap,luongThuViec:n.luongThuViec,trangThaiHopDong:n.trangThaiHopDong.trim(),ghiChu:((o=n.ghiChu)==null?void 0:o.trim())||void 0,phuCaps:(n.phuCaps||[]).map(e=>{var i;return{maPhuCap:e.maPhuCap.trim(),soTien:e.soTien,tyLe:e.tyLe??void 0,mucTinh:e.mucTinh??void 0,ghiChu:((i=e.ghiChu)==null?void 0:i.trim())||void 0}})}}function M(n){var a,o;return{id:n.id,soHopDongLaoDong:n.soHopDongLaoDong.trim(),maLoaiHopDong:n.maLoaiHopDong.trim(),maChucVu:((a=n.maChucVu)==null?void 0:a.trim())||void 0,ngayKyHopDong:n.ngayKyHopDong,ngayBatDau:n.ngayBatDau,ngayKetThuc:n.maLoaiHopDong==="07003"?null:n.ngayKetThuc||null,luongCoBan:n.luongCoBan,mucDongBHXH:n.mucDongBHXH??void 0,luongPhuCap:n.luongPhuCap??void 0,tongThuNhap:n.tongThuNhap,luongThuViec:n.luongThuViec,ghiChu:((o=n.ghiChu)==null?void 0:o.trim())||void 0,phuCaps:(n.phuCaps||[]).map(e=>{var i;return{maPhuCap:e.maPhuCap.trim(),soTien:e.soTien,tyLe:e.tyLe??void 0,mucTinh:e.mucTinh??void 0,ghiChu:((i=e.ghiChu)==null?void 0:i.trim())||void 0}})}}function k(n,a){var o;if(a.trangThai!=="5")throw new h(D("TIEPNHAN_INVALID_STATUS"));if(!((o=a.maNhanVien)!=null&&o.trim()))throw new h(D("TIEPNHAN_EMPLOYEE_CODE_REQUIRED"));return N({...n,maLoaiHopDong:"07001",maNhanVien:a.maNhanVien,maChucVu:a.maChucVuDuKien,ngayBatDau:a.ngayBatDauLamViec||"",luongCoBan:a.luongCoBan??0,tongThuNhap:a.tongThuNhapThoaThuan??0,luongThuViec:a.luongThuViec??0,ghiChu:a.ghiChu||""})}function f(n){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const a=new Date(n+"T00:00:00Z");return Number.isFinite(a.getTime())&&a.toISOString().slice(0,10)===n}function z(n,a=!1){const o={},e=["soHopDongLaoDong","maLoaiHopDong","ngayKyHopDong","ngayBatDau","maNhanVien","trangThaiHopDong",...a?["maChucVu","ngayKetThuc"]:[]];for(const t of e)String(n[t]??"").trim()||(o[t]="Vui lòng nhập trường này.");for(const t of["ngayKyHopDong","ngayBatDau","ngayKetThuc"])n[t]&&!f(n[t])&&(o[t]="Ngày không hợp lệ.");n.ngayBatDau&&n.ngayKyHopDong&&n.ngayBatDau<n.ngayKyHopDong&&(o.ngayBatDau="Ngày bắt đầu phải lớn hơn hoặc bằng ngày ký."),n.ngayKetThuc&&n.ngayKetThuc<n.ngayBatDau&&(o.ngayKetThuc="Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");for(const t of["luongCoBan","mucDongBHXH","luongPhuCap","tongThuNhap","luongThuViec"]){const g=n[t];["mucDongBHXH","luongPhuCap"].includes(t)&&g==null||(typeof g!="number"||!Number.isFinite(g)||g<0)&&(o[t]="Số tiền phải lớn hơn hoặc bằng 0.")}const i=new Set;return(n.phuCaps||[]).forEach((t,g)=>{const s=t.maPhuCap.trim();s&&i.has(s)&&(o["phuCaps."+g+".maPhuCap"]="Phụ cấp đã được chọn."),i.add(s),t.maPhuCap.trim()||(o["phuCaps."+g+".maPhuCap"]="Vui lòng nhập mã phụ cấp.");for(const r of["soTien","tyLe","mucTinh"]){const c=t[r];r!=="soTien"&&c==null||(typeof c!="number"||!Number.isFinite(c)||c<0)&&(o["phuCaps."+g+"."+r]="Giá trị phải lớn hơn hoặc bằng 0.")}}),o}async function p(n,a,o={}){var t;const i=(t=(await l.query({query:n,variables:o,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:t[a];if(i==null)throw new h(a==="thongTinHopDong"?D("HOPDONG_NOT_FOUND"):"Máy chủ không trả về dữ liệu hợp đồng.");return i}async function H(n,a,o={}){var e,i;try{return await p(n,a,o)}catch(t){const g=t;throw[...(g==null?void 0:g.graphQLErrors)||[],...((i=(e=g==null?void 0:g.networkError)==null?void 0:e.result)==null?void 0:i.errors)||[]].some(r=>{const c=r.message||"";return(c.includes(a)||a==="thongKeHopDong"&&c.includes("HopDongStatistics"))&&/does not exist|cannot query field|unknown field/i.test(c)})?new h("HOPDONG_API_UNAVAILABLE"):t}}async function T(n,a,o){var t;const i=(t=(await l.mutate({mutation:n,variables:{input:o},errorPolicy:"none"})).data)==null?void 0:t[a];if(!i)throw new h("Máy chủ không trả về kết quả hợp đồng.");return{...i,message:i.success?i.message||"Thao tác thành công.":C(i.message)}}const m={async hasInsuranceRecord(n){const a=await p(v,"kiemTraHoSoBHXH",{maNV:n.trim()});if(a.isResults!==!0||typeof a.data!="boolean")throw new h(a.message||"Không thể kiểm tra hồ sơ BHXH.");return a.data},async generateContractNumber(n,a){const o=await p(I,"taoSoHopDongLaoDong",{maLoaiHopDong:n,ngayKyHopDong:a});if(typeof o!="string"||!o.trim())throw new h(D("HOPDONG_CREATE_FAILED"));return o.trim()},generateProbationContractNumber(){const a=new Date().toISOString().split("T")[0];return m.generateContractNumber("07001",a)},async getAllowanceCatalog(){const n=await p(V,"danhSachDanhMucPhuCap");if(!n.isResults)throw new h(n.message||"Không thể tải danh mục phụ cấp.");return n.data||[]},async getDepartmentAllowances(n=null){const a=await p(E,"timKiemPhuCapTheoBoPhan",{maBoPhan:(n==null?void 0:n.trim())||null});if(!a.isResults)throw new h(a.message||"Không thể tải phụ cấp theo bộ phận.");return(a.data||[]).filter(o=>o.isActive!==!1)},async getCatalogs(n=null){const[a,o]=await Promise.all([P.masterCodes("07"),y.getCatalogs(n)]);return{types:a.map(e=>({value:e.maKey,label:e.tenGiaTri})),...o}},getEmployees:n=>H(w,"danhSachNhanVienHopDong",{input:n}),getDashboardStatistics:()=>H(q,"thongKeHopDong"),getStatistics:()=>H(b,"thongKeHopDong"),getEmployeeContracts:(n,a=1,o=10)=>H($,"hopDongTheoNhanVien",{maNhanVien:n.trim(),pageIndex:a,pageSize:o}),getList:n=>p(B,"danhSachHopDong",{input:n}),async getById(n){var i;const a=await p(S,"thongTinHopDong",{id:n});if(!((i=a.phuCaps)!=null&&i.some(t=>{var g;return!((g=t.tenPhuCap)!=null&&g.trim())})))return a;let o;try{o=await m.getAllowanceCatalog()}catch{return a}const e=new Map(o.map(t=>[t.maPhuCap.trim(),t.tenPhuCap]));return{...a,phuCaps:a.phuCaps.map(t=>{var g,s;return{...t,tenPhuCap:((g=t.tenPhuCap)==null?void 0:g.trim())||((s=e.get(t.maPhuCap.trim()))==null?void 0:s.trim())||void 0}})}},getEmployeeHistory:n=>p(A,"lichSuHopDongLaoDong",{maNhanVien:n}),getExpiringContracts:()=>p(K,"kiemTraThoiHanHopDong"),create:n=>T(O,"createHopDong",N(n)),changeStatus:(n,a,o)=>T(R,"chuyenTrangThaiHopDong",{id:n,trangThaiMoi:a.trim(),ghiChu:(o==null?void 0:o.trim())||void 0}),update:n=>T(_,"suaHopDong",M(n)),async createProbationFromRecruitment(n,a){const o=await y.getDetail(a);return m.create(k(n,o))}};function Y(){const n=L(),a={HOPDONG_VIEW:["contracts","view"],HOPDONG_CREATE:["contracts","create"],HOPDONG_STATUS_UPDATE:["contracts","approve"],NHANVIEN_CREATE:["employees","create"]};return o=>n.can(...a[o])}export{h as C,x as a,k as b,m as c,F as e,Y as u,z as v};
