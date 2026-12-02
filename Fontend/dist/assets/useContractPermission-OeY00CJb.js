import{ao as u,Q as m,ap as N,i as s,aq as l,p as d}from"./index-CmjSkPLr.js";import{e as P}from"./employee.service-B59Z7M_Z.js";import{r as C}from"./recruitment.service-nQpSr2vj.js";const L=u`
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
`,V=u`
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
`,A=u`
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
`,B=u`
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
`;class h extends Error{}function $(n){if(n instanceof h)return m(n);if(n instanceof Error&&!("graphQLErrors"in n)&&!("networkError"in n)){const a=N(n.message);return s(a==="COMMON_UNKNOWN_ERROR"?"COMMON_NETWORK_ERROR":a)}return m(n)}function M(){return{maNhanVien:"",soHopDongLaoDong:"",maLoaiHopDong:"",maChucVu:"",ngayKyHopDong:"",ngayBatDau:"",ngayKetThuc:"",luongCoBan:0,mucDongBHXH:0,luongPhuCap:0,tongThuNhap:0,luongThuViec:0,trangThaiHopDong:"DRAFT",ghiChu:"",phuCaps:[]}}function y(n){var a,o;return{maNhanVien:n.maNhanVien.trim(),soHopDongLaoDong:n.soHopDongLaoDong.trim(),maLoaiHopDong:n.maLoaiHopDong.trim(),maChucVu:((a=n.maChucVu)==null?void 0:a.trim())||void 0,ngayKyHopDong:n.ngayKyHopDong,ngayBatDau:n.ngayBatDau,ngayKetThuc:n.ngayKetThuc||void 0,luongCoBan:n.luongCoBan,mucDongBHXH:n.mucDongBHXH??void 0,luongPhuCap:n.luongPhuCap??void 0,tongThuNhap:n.tongThuNhap,luongThuViec:n.luongThuViec,trangThaiHopDong:n.trangThaiHopDong.trim(),ghiChu:((o=n.ghiChu)==null?void 0:o.trim())||void 0,phuCaps:(n.phuCaps||[]).map(i=>{var e;return{maPhuCap:i.maPhuCap.trim(),soTien:i.soTien,tyLe:i.tyLe??void 0,mucTinh:i.mucTinh??void 0,ghiChu:((e=i.ghiChu)==null?void 0:e.trim())||void 0}})}}function f(n,a){var o;if(a.trangThai!=="5")throw new h(s("TIEPNHAN_INVALID_STATUS"));if(!((o=a.maNhanVien)!=null&&o.trim()))throw new h(s("TIEPNHAN_EMPLOYEE_CODE_REQUIRED"));return y({...n,maLoaiHopDong:"07001",maNhanVien:a.maNhanVien,maChucVu:a.maChucVuDuKien,ngayBatDau:a.ngayBatDauLamViec||"",luongCoBan:a.luongCoBan??0,tongThuNhap:a.tongThuNhapThoaThuan??0,luongThuViec:a.luongThuViec??0,ghiChu:a.ghiChu||""})}function b(n){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const a=new Date(n+"T00:00:00Z");return Number.isFinite(a.getTime())&&a.toISOString().slice(0,10)===n}function q(n,a=!1){const o={},i=["soHopDongLaoDong","maLoaiHopDong","ngayKyHopDong","ngayBatDau","maNhanVien","trangThaiHopDong",...a?["maChucVu","ngayKetThuc"]:[]];for(const t of i)String(n[t]??"").trim()||(o[t]="Vui lòng nhập trường này.");for(const t of["ngayKyHopDong","ngayBatDau","ngayKetThuc"])n[t]&&!b(n[t])&&(o[t]="Ngày không hợp lệ.");n.ngayBatDau&&n.ngayKyHopDong&&n.ngayBatDau<n.ngayKyHopDong&&(o.ngayBatDau="Ngày bắt đầu phải lớn hơn hoặc bằng ngày ký."),n.ngayKetThuc&&n.ngayKetThuc<n.ngayBatDau&&(o.ngayKetThuc="Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");for(const t of["luongCoBan","mucDongBHXH","luongPhuCap","tongThuNhap","luongThuViec"]){const g=n[t];["mucDongBHXH","luongPhuCap"].includes(t)&&g==null||(typeof g!="number"||!Number.isFinite(g)||g<0)&&(o[t]="Số tiền phải lớn hơn hoặc bằng 0.")}const e=new Set;return(n.phuCaps||[]).forEach((t,g)=>{const c=t.maPhuCap.trim();c&&e.has(c)&&(o["phuCaps."+g+".maPhuCap"]="Phụ cấp đã được chọn."),e.add(c),t.maPhuCap.trim()||(o["phuCaps."+g+".maPhuCap"]="Vui lòng nhập mã phụ cấp.");for(const D of["soTien","tyLe","mucTinh"]){const r=t[D];D!=="soTien"&&r==null||(typeof r!="number"||!Number.isFinite(r)||r<0)&&(o["phuCaps."+g+"."+D]="Giá trị phải lớn hơn hoặc bằng 0.")}}),o}async function p(n,a,o={}){var t;const e=(t=(await l.query({query:n,variables:o,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:t[a];if(e==null)throw new h(a==="thongTinHopDong"?s("HOPDONG_NOT_FOUND"):"Máy chủ không trả về dữ liệu hợp đồng.");return e}async function T(n,a,o){var t;const e=(t=(await l.mutate({mutation:n,variables:{input:o},errorPolicy:"none"})).data)==null?void 0:t[a];if(!e)throw new h("Máy chủ không trả về kết quả hợp đồng.");return{...e,message:e.success?e.message||"Thao tác thành công.":m(e.message)}}const H={async generateContractNumber(n,a){const o=await p(_,"taoSoHopDongLaoDong",{maLoaiHopDong:n,ngayKyHopDong:a});if(typeof o!="string"||!o.trim())throw new h(s("HOPDONG_CREATE_FAILED"));return o.trim()},generateProbationContractNumber(){const a=new Date().toISOString().split("T")[0];return H.generateContractNumber("07001",a)},async getAllowanceCatalog(){const n=await p(L,"danhSachDanhMucPhuCap");if(!n.isResults)throw new h(n.message||"Không thể tải danh mục phụ cấp.");return n.data||[]},async getDepartmentAllowances(n=null){const a=await p(E,"timKiemPhuCapTheoBoPhan",{maBoPhan:(n==null?void 0:n.trim())||null});if(!a.isResults)throw new h(a.message||"Không thể tải phụ cấp theo bộ phận.");return(a.data||[]).filter(o=>o.isActive!==!1)},async getCatalogs(n=null){const[a,o]=await Promise.all([P.masterCodes("07"),C.getCatalogs(n)]);return{types:a.map(i=>({value:i.maKey,label:i.tenGiaTri})),...o}},getList:n=>p(V,"danhSachHopDong",{input:n}),getById:n=>p(A,"thongTinHopDong",{id:n}),getEmployeeHistory:n=>p(B,"lichSuHopDongLaoDong",{maNhanVien:n}),getExpiringContracts:()=>p(S,"kiemTraThoiHanHopDong"),create:n=>T(K,"createHopDong",y(n)),changeStatus:(n,a,o)=>T(O,"chuyenTrangThaiHopDong",{id:n,trangThaiMoi:a.trim(),ghiChu:(o==null?void 0:o.trim())||void 0}),update:n=>T(R,"suaHopDong",{id:n.id,...y(n)}),async createProbationFromRecruitment(n,a){const o=await C.getDetail(a);return H.create(f(n,o))}};function k(){const n=d(),a={HOPDONG_VIEW:["contracts","view"],HOPDONG_CREATE:["contracts","create"],HOPDONG_STATUS_UPDATE:["contracts","approve"],NHANVIEN_CREATE:["employees","create"]};return o=>n.can(...a[o])}export{h as C,$ as a,f as b,H as c,M as e,k as u,q as v};
