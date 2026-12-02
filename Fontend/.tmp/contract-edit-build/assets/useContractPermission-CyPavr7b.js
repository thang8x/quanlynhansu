import{ao as u,Q as H,ap as N,i as s,aq as y,p as d}from"./index-D0sASGM9.js";import{e as L}from"./employee.service-BNwrPRDk.js";import{r as m}from"./recruitment.service-BiWi5vOb.js";const P=u`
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
`,V=u`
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
`,E=u`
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
`,B=u`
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
`,S=u`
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
`,K=u`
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
`,O=u`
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
`,R=u`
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
`,_=u`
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
`;class g extends Error{}function q(n){if(n instanceof g)return H(n);if(n instanceof Error&&!("graphQLErrors"in n)&&!("networkError"in n)){const a=N(n.message);return s(a==="COMMON_UNKNOWN_ERROR"?"COMMON_NETWORK_ERROR":a)}return H(n)}function X(){return{maNhanVien:"",soHopDongLaoDong:"",maLoaiHopDong:"",maChucVu:"",ngayKyHopDong:"",ngayBatDau:"",ngayKetThuc:"",luongCoBan:0,mucDongBHXH:0,luongPhuCap:0,tongThuNhap:0,luongThuViec:0,trangThaiHopDong:"DRAFT",ghiChu:"",phuCaps:[]}}function l(n){var a,o;return{maNhanVien:n.maNhanVien.trim(),soHopDongLaoDong:n.soHopDongLaoDong.trim(),maLoaiHopDong:n.maLoaiHopDong.trim(),maChucVu:((a=n.maChucVu)==null?void 0:a.trim())||void 0,ngayKyHopDong:n.ngayKyHopDong,ngayBatDau:n.ngayBatDau,ngayKetThuc:n.maLoaiHopDong==="07003"?null:n.ngayKetThuc||null,luongCoBan:n.luongCoBan,mucDongBHXH:n.mucDongBHXH??void 0,luongPhuCap:n.luongPhuCap??void 0,tongThuNhap:n.tongThuNhap,luongThuViec:n.luongThuViec,trangThaiHopDong:n.trangThaiHopDong.trim(),ghiChu:((o=n.ghiChu)==null?void 0:o.trim())||void 0,phuCaps:(n.phuCaps||[]).map(e=>{var i;return{maPhuCap:e.maPhuCap.trim(),soTien:e.soTien,tyLe:e.tyLe??void 0,mucTinh:e.mucTinh??void 0,ghiChu:((i=e.ghiChu)==null?void 0:i.trim())||void 0}})}}function b(n){var a,o;return{id:n.id,soHopDongLaoDong:n.soHopDongLaoDong.trim(),maLoaiHopDong:n.maLoaiHopDong.trim(),maChucVu:((a=n.maChucVu)==null?void 0:a.trim())||void 0,ngayKyHopDong:n.ngayKyHopDong,ngayBatDau:n.ngayBatDau,ngayKetThuc:n.maLoaiHopDong==="07003"?null:n.ngayKetThuc||null,luongCoBan:n.luongCoBan,mucDongBHXH:n.mucDongBHXH??void 0,luongPhuCap:n.luongPhuCap??void 0,tongThuNhap:n.tongThuNhap,luongThuViec:n.luongThuViec,ghiChu:((o=n.ghiChu)==null?void 0:o.trim())||void 0,phuCaps:(n.phuCaps||[]).map(e=>{var i;return{maPhuCap:e.maPhuCap.trim(),soTien:e.soTien,tyLe:e.tyLe??void 0,mucTinh:e.mucTinh??void 0,ghiChu:((i=e.ghiChu)==null?void 0:i.trim())||void 0}})}}function I(n,a){var o;if(a.trangThai!=="5")throw new g(s("TIEPNHAN_INVALID_STATUS"));if(!((o=a.maNhanVien)!=null&&o.trim()))throw new g(s("TIEPNHAN_EMPLOYEE_CODE_REQUIRED"));return l({...n,maLoaiHopDong:"07001",maNhanVien:a.maNhanVien,maChucVu:a.maChucVuDuKien,ngayBatDau:a.ngayBatDauLamViec||"",luongCoBan:a.luongCoBan??0,tongThuNhap:a.tongThuNhapThoaThuan??0,luongThuViec:a.luongThuViec??0,ghiChu:a.ghiChu||""})}function w(n){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const a=new Date(n+"T00:00:00Z");return Number.isFinite(a.getTime())&&a.toISOString().slice(0,10)===n}function f(n,a=!1){const o={},e=["soHopDongLaoDong","maLoaiHopDong","ngayKyHopDong","ngayBatDau","maNhanVien","trangThaiHopDong",...a?["maChucVu","ngayKetThuc"]:[]];for(const t of e)String(n[t]??"").trim()||(o[t]="Vui lòng nhập trường này.");for(const t of["ngayKyHopDong","ngayBatDau","ngayKetThuc"])n[t]&&!w(n[t])&&(o[t]="Ngày không hợp lệ.");n.ngayBatDau&&n.ngayKyHopDong&&n.ngayBatDau<n.ngayKyHopDong&&(o.ngayBatDau="Ngày bắt đầu phải lớn hơn hoặc bằng ngày ký."),n.ngayKetThuc&&n.ngayKetThuc<n.ngayBatDau&&(o.ngayKetThuc="Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");for(const t of["luongCoBan","mucDongBHXH","luongPhuCap","tongThuNhap","luongThuViec"]){const h=n[t];["mucDongBHXH","luongPhuCap"].includes(t)&&h==null||(typeof h!="number"||!Number.isFinite(h)||h<0)&&(o[t]="Số tiền phải lớn hơn hoặc bằng 0.")}const i=new Set;return(n.phuCaps||[]).forEach((t,h)=>{const c=t.maPhuCap.trim();c&&i.has(c)&&(o["phuCaps."+h+".maPhuCap"]="Phụ cấp đã được chọn."),i.add(c),t.maPhuCap.trim()||(o["phuCaps."+h+".maPhuCap"]="Vui lòng nhập mã phụ cấp.");for(const D of["soTien","tyLe","mucTinh"]){const r=t[D];D!=="soTien"&&r==null||(typeof r!="number"||!Number.isFinite(r)||r<0)&&(o["phuCaps."+h+"."+D]="Giá trị phải lớn hơn hoặc bằng 0.")}}),o}async function p(n,a,o={}){var t;const i=(t=(await y.query({query:n,variables:o,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:t[a];if(i==null)throw new g(a==="thongTinHopDong"?s("HOPDONG_NOT_FOUND"):"Máy chủ không trả về dữ liệu hợp đồng.");return i}async function T(n,a,o){var t;const i=(t=(await y.mutate({mutation:n,variables:{input:o},errorPolicy:"none"})).data)==null?void 0:t[a];if(!i)throw new g("Máy chủ không trả về kết quả hợp đồng.");return{...i,message:i.success?i.message||"Thao tác thành công.":H(i.message)}}const C={async hasInsuranceRecord(n){const a=await p(v,"kiemTraHoSoBHXH",{maNV:n.trim()});if(a.isResults!==!0||typeof a.data!="boolean")throw new g(a.message||"Không thể kiểm tra hồ sơ BHXH.");return a.data},async generateContractNumber(n,a){const o=await p(_,"taoSoHopDongLaoDong",{maLoaiHopDong:n,ngayKyHopDong:a});if(typeof o!="string"||!o.trim())throw new g(s("HOPDONG_CREATE_FAILED"));return o.trim()},generateProbationContractNumber(){const a=new Date().toISOString().split("T")[0];return C.generateContractNumber("07001",a)},async getAllowanceCatalog(){const n=await p(P,"danhSachDanhMucPhuCap");if(!n.isResults)throw new g(n.message||"Không thể tải danh mục phụ cấp.");return n.data||[]},async getDepartmentAllowances(n=null){const a=await p(V,"timKiemPhuCapTheoBoPhan",{maBoPhan:(n==null?void 0:n.trim())||null});if(!a.isResults)throw new g(a.message||"Không thể tải phụ cấp theo bộ phận.");return(a.data||[]).filter(o=>o.isActive!==!1)},async getCatalogs(n=null){const[a,o]=await Promise.all([L.masterCodes("07"),m.getCatalogs(n)]);return{types:a.map(e=>({value:e.maKey,label:e.tenGiaTri})),...o}},getList:n=>p(E,"danhSachHopDong",{input:n}),getById:n=>p(B,"thongTinHopDong",{id:n}),getEmployeeHistory:n=>p(A,"lichSuHopDongLaoDong",{maNhanVien:n}),getExpiringContracts:()=>p(S,"kiemTraThoiHanHopDong"),create:n=>T(K,"createHopDong",l(n)),changeStatus:(n,a,o)=>T(O,"chuyenTrangThaiHopDong",{id:n,trangThaiMoi:a.trim(),ghiChu:(o==null?void 0:o.trim())||void 0}),update:n=>T(R,"suaHopDong",b(n)),async createProbationFromRecruitment(n,a){const o=await m.getDetail(a);return C.create(I(n,o))}};function U(){const n=d(),a={HOPDONG_VIEW:["contracts","view"],HOPDONG_CREATE:["contracts","create"],HOPDONG_STATUS_UPDATE:["contracts","approve"],NHANVIEN_CREATE:["employees","create"]};return o=>n.can(...a[o])}export{g as C,q as a,I as b,C as c,X as e,U as u,f as v};
