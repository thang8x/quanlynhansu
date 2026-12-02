import{a as C}from"./employee.type-BElnmnfm.js";import{m as E}from"./employee-history-8ZV97E6q.js";import{M as V}from"./employee.documents-1gF9bOma.js";import{Y as o,$ as D}from"./index-DRu-6ds4.js";const S={DRAFT:"Nháp",PENDING:"Chờ ký",SIGNED:"Ký",ACTIVE:"Hiệu lực",EXP:"Hết hạn",UNACTIVE:"Hết hiệu lực"};function F(n,a){return(n?S[n]:void 0)||(a==null?void 0:a.trim())||n||"—"}function L(n){const a=String(n||"").trim().toUpperCase(),e={1:"DRAFT",2:"PENDING",3:"SIGNED",4:"ACTIVE",5:"EXP",6:"UNACTIVE",7:"UNACTIVE"}[a]||a;return["DRAFT","PENDING","SIGNED","ACTIVE","EXP","UNACTIVE"].includes(e)?e:null}function d(n){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const a=new Date(n+"T00:00:00.000Z");return!Number.isNaN(a.getTime())&&a.toISOString().slice(0,10)===n}function G(n){return n?n.slice(0,10).split("-").reverse().join("/"):"—"}function v(n){return n==null?"—":new Intl.NumberFormat("vi-VN",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)}const p=`
  id maNhanVien ngayTiepNhanHoSo ngayTiepNhan daTaoHoSoNhanVien createdAt createdBy updatedAt updatedBy ho tenDem ten hoTen gioiTinh ngaySinh
  soCCCD ngayCap noiCap
  soDienThoai email tongThuNhapThoaThuan luongCoBan luongThuViec tiepNhan
  maBoPhanDuKien tenBoPhan maChucVuDuKien tenChucVu ngayBatDauLamViec
  trangThai ghiChu hodApprovedDate hodApprovedBy hrApprovedDate hrApprovedBy ownerSignedDate
`,I=o`
  query DanhSachTuyenDung($keyword: String) {
    danhSachTuyenDung(keyword: $keyword) { isResults message data { ${p} } }
  }
`,P=o`
  query ThongTinTuyenDung($id: Long!) {
    thongTinTuyenDung(id: $id) { isResults message data { ${p} } }
  }
`,f=o`
  query DanhSachBoPhan {
    danhSachBoPhan {
      isResults
      message
      data {
        maBoPhan
        tenBoPhan
      }
    }
  }
`,R=o`
  query DanhSachChucVu($maBoPhan: String) {
    danhSachChucVu(maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        maChucVu
        maBoPhan
        tenChucVu
      }
    }
  }
`,w=o`
  mutation CreateTuyenDung($input: TuyenDungCreateInput!) {
    createTuyenDung(input: $input) {
      isResults
      message
      data
    }
  }
`,B=o`
  mutation UpdateTuyenDung($input: TuyenDungUpdateInput!) {
    updateTuyenDung(input: $input) {
      isResults
      message
      data
    }
  }
`,A=o`
  mutation ConfirmNhanViec($input: ConfirmNhanViecInput!) {
    confirmNhanViec(input: $input) {
      isResults
      message
      data
    }
  }
`,_=o`
  mutation UpdateTuyenDungStatus($input: UpdateTuyenDungStatusInput!) {
    updateTuyenDungStatus(input: $input) {
      isResults
      message
      data
    }
  }
`,U=o`
  query TuyenDungForNhanVien($id: Long!) {
    tuyenDungForNhanVien(id: $id) {
      isResults
      message
      data {
        tuyenDungId
        maNhanVien
        ho
        tenDem
        ten
        hoTen
        gioiTinh
        soDienThoai
        email
        ngaySinh
        soCCCD
        ngayCap
        noiCap
        maBoPhan
        tenBoPhan
        maChucVu
        tenChucVu
        ngayTiepNhan
        ngayBatDauLamViec
        trangThai
      }
    }
  }
`,$=o`
  mutation TaoNhanVienTuTuyenDung($input: NhanVienTuTuyenDungInput!) {
    taoNhanVienTuTuyenDung(input: $input) {
      isResults
      message
    }
  }
`,N={1:"TUYEN_DUNG",2:"TIEP_NHAN",3:"KHONG_TUYEN",4:"KHONG_NHAN_VIEC",5:"DA_NHAN_VIEC",6:"DA_TAO_HO_SO_NHAN_VIEN"},r=n=>n?n.slice(0,10):null;function l(n){var t;h(n.id);const a=(t=Object.entries(N).find(([e,i])=>e===String(n.trangThai)||i===n.trangThai))==null?void 0:t[0];if(!a)throw new Error("Trạng thái tuyển dụng không hợp lệ: "+n.trangThai);return{...n,id:String(n.id),hoTen:n.hoTen||[n.ho,n.tenDem,n.ten].filter(Boolean).join(" "),gioiTinh:n.gioiTinh||"",tiepNhan:n.tiepNhan===!0,maBoPhanDuKien:n.maBoPhanDuKien||"",maChucVuDuKien:n.maChucVuDuKien||"",ngaySinh:r(n.ngaySinh),trangThai:n.daTaoHoSoNhanVien&&a==="5"?"6":a,ngayTiepNhanHoSo:r(n.ngayTiepNhanHoSo),ngayTiepNhan:r(n.ngayTiepNhan),ghiChu:n.ghiChu||"",ngayBatDauLamViec:r(n.ngayBatDauLamViec),tenBoPhanDuKien:n.tenBoPhan||n.maBoPhanDuKien||"—",tenChucVuDuKien:n.tenChucVu||n.maChucVuDuKien||"—",soCCCD:n.soCCCD||"",ngayCap:r(n.ngayCap),noiCap:n.noiCap||"",soDienThoai:n.soDienThoai||"",email:n.email||"",ho:n.ho||"",tenDem:n.tenDem||"",ten:n.ten||""}}function h(n){if(typeof n=="string"&&!/^\d+$/.test(n))throw new Error("ID hồ sơ không hợp lệ.");const a=Number(n);if(!Number.isSafeInteger(a)||a<=0)throw new Error("ID hồ sơ vượt phạm vi số nguyên an toàn hoặc không hợp lệ.");return a}function T(n){if(n==null||!Number.isFinite(n)||n<0)throw new Error("Thu nhập phải là số hợp lệ, lớn hơn hoặc bằng 0.");return n}function c(n){return{ngayTiepNhanHoSo:n.ngayTiepNhanHoSo?n.ngayTiepNhanHoSo+"T00:00:00+07:00":null,ngaySinh:n.ngaySinh?n.ngaySinh+"T00:00:00+07:00":null,ghiChu:n.ghiChu.trim()||null,ngayTiepNhan:n.ngayTiepNhan?n.ngayTiepNhan+"T00:00:00+07:00":null,ho:n.ho.trim(),tenDem:n.tenDem.trim(),ten:n.ten.trim(),gioiTinh:n.gioiTinh,soCCCD:n.soCCCD.trim()||null,ngayCap:n.ngayCap?n.ngayCap+"T00:00:00+07:00":null,noiCap:n.noiCap.trim()||null,soDienThoai:n.soDienThoai.trim()||null,email:n.email.trim()||null,tongThuNhapThoaThuan:T(n.tongThuNhapThoaThuan),luongCoBan:T(n.luongCoBan),luongThuViec:T(n.luongThuViec),maBoPhanDuKien:n.maBoPhanDuKien,maChucVuDuKien:n.maChucVuDuKien}}async function s(n,a,t={},e=!0){var m;const u=(m=(await D.query({query:n,variables:t,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:m[a];if(!u||e&&u.isResults!==!0||u.data==null)throw new Error((u==null?void 0:u.message)||"Không thể tải dữ liệu tuyển dụng.");return u.data}async function g(n,a,t){var u;const i=(u=(await D.mutate({mutation:n,variables:{input:t},errorPolicy:"none"})).data)==null?void 0:u[a];if((i==null?void 0:i.isResults)!==!0)throw new Error((i==null?void 0:i.message)||"Không thể lưu hồ sơ tuyển dụng.");return i}const y={async getIssuePlaces(){return(await s(V,"danhSachMasterCode",{phanLoai:"03"})).filter(a=>a!==null).map(a=>({value:a.maKey,label:a.tenGiaTri}))},async getPositions(n=null){return(await s(R,"danhSachChucVu",{maBoPhan:n||null})).filter(t=>t!==null).map(t=>({value:t.maChucVu,label:t.tenChucVu}))},async getCatalogs(n=null){const[a,t]=await Promise.all([s(f,"danhSachBoPhan"),y.getPositions(n)]);return{departments:a.filter(e=>e!==null).map(e=>({value:e.maBoPhan,label:e.tenBoPhan})),positions:t}},async list(n=""){return(await s(I,"danhSachTuyenDung",{keyword:n.trim()||null})).filter(a=>a!==null).map(l)},async getDetail(n){return l(await s(P,"thongTinTuyenDung",{id:h(n)}))},getEmployeeSource:n=>s(U,"tuyenDungForNhanVien",{id:h(n)}),async createEmployeeFromRecruitment(n,a,t){var i;const e=await y.getEmployeeSource(n);if(h(e.tuyenDungId)!==h(n))throw new Error("TUYENDUNG_INVALID_INPUT");if(!((i=e.maNhanVien)!=null&&i.trim()))throw new Error("TIEPNHAN_EMPLOYEE_CODE_REQUIRED");return g($,"taoNhanVienTuTuyenDung",{tuyenDungId:h(n),thongTinNhanVien:{...C({...a,code:e.maNhanVien,status:"1",endDate:""}),...t?E(t):{}}})},create:n=>g(w,"createTuyenDung",c(n)),update:(n,a)=>g(B,"updateTuyenDung",{id:h(n),...c(a)}),async confirmStart(n,a){if(!d(a))throw new Error("Vui lòng chọn ngày nhận việc hợp lệ.");if(n.trangThai!=="2")throw new Error("Hồ sơ không còn ở trạng thái có thể nhận việc.");return g(A,"confirmNhanViec",{id:h(n.id),ngayBatDauLamViec:a+"T00:00:00+07:00"})},transition:(n,a)=>a==="6"?Promise.reject(new Error("Trạng thái hoàn tất được xác định từ hồ sơ nhân viên.")):g(_,"updateTuyenDungStatus",{id:h(n),trangThai:N[a]})};export{G as a,v as b,F as c,S as d,L as n,y as r,d as v};
