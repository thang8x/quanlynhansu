import{aq as g,R as T,ar as N,i as c,as as y,p as d}from"./index-Bgra0vpZ.js";import{e as P}from"./employee.service-C4W-Dmvm.js";import{r as H}from"./recruitment.service-Dj66Uxy-.js";const L=g`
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
`,V=g`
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
`,E=g`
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
`,B=g`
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
`,A=g`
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
`,S=g`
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
`,K=g`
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
`,R=g`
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
`,O=g`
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
`,_=g`
  query TaoSoHopDongLaoDong($maLoaiHopDong: String!, $ngayKyHopDong: Date!) {
    taoSoHopDongLaoDong(maLoaiHopDong: $maLoaiHopDong, ngayKyHopDong: $ngayKyHopDong)
  }
`,v=g`
  query KiemTraHoSoBHXH($maNV: String!) {
    kiemTraHoSoBHXH(maNV: $maNV) {
      isResults
      message
      data
    }
  }
`;class h extends Error{}function f(n){if(n instanceof h)return T(n);if(n instanceof Error&&!("graphQLErrors"in n)&&!("networkError"in n)){const a=N(n.message);return c(a==="COMMON_UNKNOWN_ERROR"?"COMMON_NETWORK_ERROR":a)}return T(n)}function q(){return{maNhanVien:"",soHopDongLaoDong:"",maLoaiHopDong:"",maChucVu:"",ngayKyHopDong:"",ngayBatDau:"",ngayKetThuc:"",luongCoBan:0,mucDongBHXH:0,luongPhuCap:0,tongThuNhap:0,luongThuViec:0,trangThaiHopDong:"DRAFT",ghiChu:"",phuCaps:[]}}function l(n){var a,o;return{maNhanVien:n.maNhanVien.trim(),soHopDongLaoDong:n.soHopDongLaoDong.trim(),maLoaiHopDong:n.maLoaiHopDong.trim(),maChucVu:((a=n.maChucVu)==null?void 0:a.trim())||void 0,ngayKyHopDong:n.ngayKyHopDong,ngayBatDau:n.ngayBatDau,ngayKetThuc:n.maLoaiHopDong==="07003"?null:n.ngayKetThuc||null,luongCoBan:n.luongCoBan,mucDongBHXH:n.mucDongBHXH??void 0,luongPhuCap:n.luongPhuCap??void 0,tongThuNhap:n.tongThuNhap,luongThuViec:n.luongThuViec,trangThaiHopDong:n.trangThaiHopDong.trim(),ghiChu:((o=n.ghiChu)==null?void 0:o.trim())||void 0,phuCaps:(n.phuCaps||[]).map(e=>{var u;return{maPhuCap:e.maPhuCap.trim(),soTien:e.soTien,tyLe:e.tyLe??void 0,mucTinh:e.mucTinh??void 0,ghiChu:((u=e.ghiChu)==null?void 0:u.trim())||void 0}})}}function b(n){var a,o;return{id:n.id,soHopDongLaoDong:n.soHopDongLaoDong.trim(),maLoaiHopDong:n.maLoaiHopDong.trim(),maChucVu:((a=n.maChucVu)==null?void 0:a.trim())||void 0,ngayKyHopDong:n.ngayKyHopDong,ngayBatDau:n.ngayBatDau,ngayKetThuc:n.maLoaiHopDong==="07003"?null:n.ngayKetThuc||null,luongCoBan:n.luongCoBan,mucDongBHXH:n.mucDongBHXH??void 0,luongPhuCap:n.luongPhuCap??void 0,tongThuNhap:n.tongThuNhap,luongThuViec:n.luongThuViec,ghiChu:((o=n.ghiChu)==null?void 0:o.trim())||void 0,phuCaps:(n.phuCaps||[]).map(e=>{var u;return{maPhuCap:e.maPhuCap.trim(),soTien:e.soTien,tyLe:e.tyLe??void 0,mucTinh:e.mucTinh??void 0,ghiChu:((u=e.ghiChu)==null?void 0:u.trim())||void 0}})}}function I(n,a){var o;if(a.trangThai!=="5")throw new h(c("TIEPNHAN_INVALID_STATUS"));if(!((o=a.maNhanVien)!=null&&o.trim()))throw new h(c("TIEPNHAN_EMPLOYEE_CODE_REQUIRED"));return l({...n,maLoaiHopDong:"07001",maNhanVien:a.maNhanVien,maChucVu:a.maChucVuDuKien,ngayBatDau:a.ngayBatDauLamViec||"",luongCoBan:a.luongCoBan??0,tongThuNhap:a.tongThuNhapThoaThuan??0,luongThuViec:a.luongThuViec??0,ghiChu:a.ghiChu||""})}function w(n){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const a=new Date(n+"T00:00:00Z");return Number.isFinite(a.getTime())&&a.toISOString().slice(0,10)===n}function X(n,a=!1){const o={},e=["soHopDongLaoDong","maLoaiHopDong","ngayKyHopDong","ngayBatDau","maNhanVien","trangThaiHopDong",...a?["maChucVu","ngayKetThuc"]:[]];for(const t of e)String(n[t]??"").trim()||(o[t]="Vui lòng nhập trường này.");for(const t of["ngayKyHopDong","ngayBatDau","ngayKetThuc"])n[t]&&!w(n[t])&&(o[t]="Ngày không hợp lệ.");n.ngayBatDau&&n.ngayKyHopDong&&n.ngayBatDau<n.ngayKyHopDong&&(o.ngayBatDau="Ngày bắt đầu phải lớn hơn hoặc bằng ngày ký."),n.ngayKetThuc&&n.ngayKetThuc<n.ngayBatDau&&(o.ngayKetThuc="Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");for(const t of["luongCoBan","mucDongBHXH","luongPhuCap","tongThuNhap","luongThuViec"]){const i=n[t];["mucDongBHXH","luongPhuCap"].includes(t)&&i==null||(typeof i!="number"||!Number.isFinite(i)||i<0)&&(o[t]="Số tiền phải lớn hơn hoặc bằng 0.")}const u=new Set;return(n.phuCaps||[]).forEach((t,i)=>{const s=t.maPhuCap.trim();s&&u.has(s)&&(o["phuCaps."+i+".maPhuCap"]="Phụ cấp đã được chọn."),u.add(s),t.maPhuCap.trim()||(o["phuCaps."+i+".maPhuCap"]="Vui lòng nhập mã phụ cấp.");for(const D of["soTien","tyLe","mucTinh"]){const r=t[D];D!=="soTien"&&r==null||(typeof r!="number"||!Number.isFinite(r)||r<0)&&(o["phuCaps."+i+"."+D]="Giá trị phải lớn hơn hoặc bằng 0.")}}),o}async function p(n,a,o={}){var t;const u=(t=(await y.query({query:n,variables:o,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:t[a];if(u==null)throw new h(a==="thongTinHopDong"?c("HOPDONG_NOT_FOUND"):"Máy chủ không trả về dữ liệu hợp đồng.");return u}async function m(n,a,o){var t;const u=(t=(await y.mutate({mutation:n,variables:{input:o},errorPolicy:"none"})).data)==null?void 0:t[a];if(!u)throw new h("Máy chủ không trả về kết quả hợp đồng.");return{...u,message:u.success?u.message||"Thao tác thành công.":T(u.message)}}const C={async hasInsuranceRecord(n){const a=await p(v,"kiemTraHoSoBHXH",{maNV:n.trim()});if(a.isResults!==!0||typeof a.data!="boolean")throw new h(a.message||"Không thể kiểm tra hồ sơ BHXH.");return a.data},async generateContractNumber(n,a){const o=await p(_,"taoSoHopDongLaoDong",{maLoaiHopDong:n,ngayKyHopDong:a});if(typeof o!="string"||!o.trim())throw new h(c("HOPDONG_CREATE_FAILED"));return o.trim()},generateProbationContractNumber(){const a=new Date().toISOString().split("T")[0];return C.generateContractNumber("07001",a)},async getAllowanceCatalog(){const n=await p(L,"danhSachDanhMucPhuCap");if(!n.isResults)throw new h(n.message||"Không thể tải danh mục phụ cấp.");return n.data||[]},async getDepartmentAllowances(n=null){const a=await p(V,"timKiemPhuCapTheoBoPhan",{maBoPhan:(n==null?void 0:n.trim())||null});if(!a.isResults)throw new h(a.message||"Không thể tải phụ cấp theo bộ phận.");return(a.data||[]).filter(o=>o.isActive!==!1)},async getCatalogs(n=null){const[a,o]=await Promise.all([P.masterCodes("07"),H.getCatalogs(n)]);return{types:a.map(e=>({value:e.maKey,label:e.tenGiaTri})),...o}},getList:n=>p(E,"danhSachHopDong",{input:n}),async getById(n){var u;const a=await p(B,"thongTinHopDong",{id:n});if(!((u=a.phuCaps)!=null&&u.some(t=>{var i;return!((i=t.tenPhuCap)!=null&&i.trim())})))return a;let o;try{o=await C.getAllowanceCatalog()}catch{return a}const e=new Map(o.map(t=>[t.maPhuCap.trim(),t.tenPhuCap]));return{...a,phuCaps:a.phuCaps.map(t=>{var i,s;return{...t,tenPhuCap:((i=t.tenPhuCap)==null?void 0:i.trim())||((s=e.get(t.maPhuCap.trim()))==null?void 0:s.trim())||void 0}})}},getEmployeeHistory:n=>p(A,"lichSuHopDongLaoDong",{maNhanVien:n}),getExpiringContracts:()=>p(S,"kiemTraThoiHanHopDong"),create:n=>m(K,"createHopDong",l(n)),changeStatus:(n,a,o)=>m(R,"chuyenTrangThaiHopDong",{id:n,trangThaiMoi:a.trim(),ghiChu:(o==null?void 0:o.trim())||void 0}),update:n=>m(O,"suaHopDong",b(n)),async createProbationFromRecruitment(n,a){const o=await H.getDetail(a);return C.create(I(n,o))}};function U(){const n=d(),a={HOPDONG_VIEW:["contracts","view"],HOPDONG_CREATE:["contracts","create"],HOPDONG_STATUS_UPDATE:["contracts","approve"],NHANVIEN_CREATE:["employees","create"]};return o=>n.can(...a[o])}export{h as C,f as a,I as b,C as c,q as e,U as u,X as v};
