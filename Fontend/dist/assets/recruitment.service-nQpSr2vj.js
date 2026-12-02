import{M as N}from"./employee.documents-BUvKisih.js";import{ao as o,aq as y}from"./index-CmjSkPLr.js";const E={DRAFT:"Nháp",PENDING:"Chờ ký",SIGNED:"Ký",ACTIVE:"Hiệu lực",EXP:"Hết hạn",UNACTIVE:"Hết hiệu lực"};function K(n,a){return(n?E[n]:void 0)||(a==null?void 0:a.trim())||n||"—"}function M(n){const a=String(n||"").trim().toUpperCase(),e={1:"DRAFT",2:"PENDING",3:"SIGNED",4:"ACTIVE",5:"EXP",6:"UNACTIVE",7:"UNACTIVE"}[a]||a;return["DRAFT","PENDING","SIGNED","ACTIVE","EXP","UNACTIVE"].includes(e)?e:null}function V(n){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const a=new Date(n+"T00:00:00.000Z");return!Number.isNaN(a.getTime())&&a.toISOString().slice(0,10)===n}function H(n){return n?n.slice(0,10).split("-").reverse().join("/"):"—"}function O(n){return n==null?"—":new Intl.NumberFormat("vi-VN",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)}const C=`
  id maNhanVien ngayTiepNhanHoSo ho tenDem ten hoTen gioiTinh ngaySinh
  soCCCD ngayCap noiCap
  soDienThoai email tongThuNhapThoaThuan luongCoBan luongThuViec tiepNhan
  maBoPhanDuKien tenBoPhan maChucVuDuKien tenChucVu ngayBatDauLamViec
  trangThai ghiChu hodApprovedDate hodApprovedBy hrApprovedDate hrApprovedBy ownerSignedDate
`,d=o`
  query DanhSachTuyenDung($keyword: String) {
    danhSachTuyenDung(keyword: $keyword) { isResults message data { ${C} } }
  }
`,I=o`
  query ThongTinTuyenDung($id: Long!) {
    thongTinTuyenDung(id: $id) { isResults message data { ${C} } }
  }
`,S=o`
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
`,P=o`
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
`,R=o`
  mutation CreateTuyenDung($input: TuyenDungCreateInput!) {
    createTuyenDung(input: $input) {
      isResults
      message
      data
    }
  }
`,f=o`
  mutation UpdateTuyenDung($input: TuyenDungUpdateInput!) {
    updateTuyenDung(input: $input) {
      isResults
      message
      data
    }
  }
`,w=o`
  mutation ConfirmNhanViec($input: ConfirmNhanViecInput!) {
    confirmNhanViec(input: $input) {
      isResults
      message
      data
    }
  }
`,B=o`
  mutation UpdateTuyenDungStatus($input: UpdateTuyenDungStatusInput!) {
    updateTuyenDungStatus(input: $input) {
      isResults
      message
      data
    }
  }
`,_=o`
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
`,A=o`
  mutation TaoNhanVienTuTuyenDung($input: NhanVienTuTuyenDungInput!) {
    taoNhanVienTuTuyenDung(input: $input) {
      isResults
      message
    }
  }
`,p={1:"TUYEN_DUNG",2:"TIEP_NHAN",3:"KHONG_TUYEN",4:"KHONG_NHAN_VIEC",5:"DA_NHAN_VIEC",6:"DA_TAO_HO_SO_NHAN_VIEN"},g=n=>n?n.slice(0,10):null;function c(n){var t;h(n.id);const a=(t=Object.entries(p).find(([e,i])=>e===String(n.trangThai)||i===n.trangThai))==null?void 0:t[0];if(!a)throw new Error("Trạng thái tuyển dụng không hợp lệ: "+n.trangThai);return{...n,id:String(n.id),hoTen:n.hoTen||[n.ho,n.tenDem,n.ten].filter(Boolean).join(" "),gioiTinh:n.gioiTinh||"",tiepNhan:n.tiepNhan===!0,maBoPhanDuKien:n.maBoPhanDuKien||"",maChucVuDuKien:n.maChucVuDuKien||"",ngaySinh:g(n.ngaySinh),trangThai:a,ngayTiepNhan:g(n.ngayTiepNhanHoSo),ngayBatDauLamViec:g(n.ngayBatDauLamViec),tenBoPhanDuKien:n.tenBoPhan||n.maBoPhanDuKien||"—",tenChucVuDuKien:n.tenChucVu||n.maChucVuDuKien||"—",soCCCD:n.soCCCD||"",ngayCap:g(n.ngayCap),noiCap:n.noiCap||"",soDienThoai:n.soDienThoai||"",email:n.email||"",ho:n.ho||"",tenDem:n.tenDem||"",ten:n.ten||""}}function h(n){if(typeof n=="string"&&!/^\d+$/.test(n))throw new Error("ID hồ sơ không hợp lệ.");const a=Number(n);if(!Number.isSafeInteger(a)||a<=0)throw new Error("ID hồ sơ vượt phạm vi số nguyên an toàn hoặc không hợp lệ.");return a}function T(n){if(n==null||!Number.isFinite(n)||n<0)throw new Error("Thu nhập phải là số hợp lệ, lớn hơn hoặc bằng 0.");return n}function D(n){return{ngayTiepNhan:n.ngayTiepNhan?n.ngayTiepNhan+"T00:00:00+07:00":null,ho:n.ho.trim(),tenDem:n.tenDem.trim(),ten:n.ten.trim(),gioiTinh:n.gioiTinh,soCCCD:n.soCCCD.trim()||null,ngayCap:n.ngayCap?n.ngayCap+"T00:00:00+07:00":null,noiCap:n.noiCap.trim()||null,soDienThoai:n.soDienThoai.trim()||null,email:n.email.trim()||null,tongThuNhapThoaThuan:T(n.tongThuNhapThoaThuan),luongCoBan:T(n.luongCoBan),luongThuViec:T(n.luongThuViec),maBoPhanDuKien:n.maBoPhanDuKien,maChucVuDuKien:n.maChucVuDuKien}}async function s(n,a,t={},e=!0){var m;const u=(m=(await y.query({query:n,variables:t,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:m[a];if(!u||e&&u.isResults!==!0||u.data==null)throw new Error((u==null?void 0:u.message)||"Không thể tải dữ liệu tuyển dụng.");return u.data}async function r(n,a,t){var u;const i=(u=(await y.mutate({mutation:n,variables:{input:t},errorPolicy:"none"})).data)==null?void 0:u[a];if((i==null?void 0:i.isResults)!==!0)throw new Error((i==null?void 0:i.message)||"Không thể lưu hồ sơ tuyển dụng.");return i}const l={async getIssuePlaces(){return(await s(N,"danhSachMasterCode",{phanLoai:"03"})).filter(a=>a!==null).map(a=>({value:a.maKey,label:a.tenGiaTri}))},async getPositions(n=null){return(await s(P,"danhSachChucVu",{maBoPhan:n||null})).filter(t=>t!==null).map(t=>({value:t.maChucVu,label:t.tenChucVu}))},async getCatalogs(n=null){const[a,t]=await Promise.all([s(S,"danhSachBoPhan"),l.getPositions(n)]);return{departments:a.filter(e=>e!==null).map(e=>({value:e.maBoPhan,label:e.tenBoPhan})),positions:t}},async list(n=""){return(await s(d,"danhSachTuyenDung",{keyword:n.trim()||null})).filter(a=>a!==null).map(c)},async getDetail(n){return c(await s(I,"thongTinTuyenDung",{id:h(n)}))},getEmployeeSource:n=>s(_,"tuyenDungForNhanVien",{id:h(n)}),async createEmployeeFromRecruitment(n){var t;const a=await l.getEmployeeSource(n);if(h(a.tuyenDungId)!==h(n))throw new Error("TUYENDUNG_INVALID_INPUT");if(!((t=a.maNhanVien)!=null&&t.trim()))throw new Error("TIEPNHAN_EMPLOYEE_CODE_REQUIRED");return r(A,"taoNhanVienTuTuyenDung",{tuyenDungId:h(n),thongTinNhanVien:{maNhanVien:a.maNhanVien,ho:a.ho,tenDem:a.tenDem,ten:a.ten,gioiTinh:a.gioiTinh,ngaySinh:a.ngaySinh,noiSinh:"03001",email:a.email,soDienThoai:a.soDienThoai,danToc:"01001",tonGiao:"02000",diaChiThuongTru:"-",diaChiLienHe:"-",trinhDoHocVan:"04004",trinhDoChuyenMon:"05001",cccd:a.soCCCD,ngayCap:a.ngayCap,noiCap:a.noiCap,ngayTuyenDung:a.ngayBatDauLamViec}})},create:n=>r(R,"createTuyenDung",D(n)),update:(n,a)=>r(f,"updateTuyenDung",{id:h(n),...D(a)}),async confirmStart(n,a){if(!V(a))throw new Error("Vui lòng chọn ngày nhận việc hợp lệ.");if(!["1","2"].includes(n.trangThai))throw new Error("Hồ sơ không còn ở trạng thái có thể nhận việc.");return r(w,"confirmNhanViec",{id:h(n.id),ngayBatDauLamViec:a+"T00:00:00+07:00"})},transition:(n,a)=>r(B,"updateTuyenDungStatus",{id:h(n),trangThai:p[a]})};export{H as a,E as b,K as c,O as d,M as n,l as r,V as v};
