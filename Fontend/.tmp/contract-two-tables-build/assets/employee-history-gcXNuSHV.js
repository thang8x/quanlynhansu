import{aq as t,R as g}from"./index-d63XOoxV.js";const N=t`
  query DanhSachNhanVien($keyword: String) {
    danhSachNhanVien(keyword: $keyword) {
      isResults
      message
      data {
        maNhanVien
        hoTen
        ho
        tenDem
        ten
        gioiTinh
        ngaySinh
        danToc
        tonGiao
        noiSinh
        diaChiThuongTru
        diaChiLienHe
        email
        soDienThoai
        cccd
        ngayCap
        ngayTuyenDung
        trangThaiNhanVien
        tenNoiSinh
        tenNoiCap
        maBoPhan
        maChucVu
        tenBoPhan
        tenChucVu
      }
    }
  }
`,T=t`
  query ThongTinNhanVien($maNhanVien: String!) {
    thongTinNhanVien(maNhanVien: $maNhanVien) {
      isResults
      message
      data {
        maNhanVien
        hoTen
        ho
        tenDem
        ten
        gioiTinh
        ngaySinh
        danToc
        tonGiao
        noiSinh
        diaChiThuongTru
        diaChiLienHe
        email
        soDienThoai
        trinhDoHocVan
        trinhDoChuyenMon
        cccd
        ngayCap
        noiCap
        ngayTuyenDung
        soTaiKhoanNganHang
        nganHang
        soBaoHiemXaHoi
        maSoThueCaNhan
        ngayCapMaSo
        soNguoiPhuThuoc
        trangThaiNhanVien
        ngayNghiViec
      }
    }
  }
`,l=t`
  query DanhSachMasterCode($phanLoai: String!) {
    danhSachMasterCode(phanLoai: $phanLoai) {
      isResults
      message
      data {
        maKey
        tenGiaTri
      }
    }
  }
`,d=t`
  query DanhSachNhanVienKinhNghiem($maNhanVien: String!) {
    danhSachNhanVienKinhNghiem(maNhanVien: $maNhanVien) {
      isResults
      message
      data {
        boPhan
        chucVu
        id
        loaiHinhLamViec
        maNhanVien
        tenCongTy
        thangNamBatDau
        thangNamKetThuc
        tinhThanhPho
      }
    }
  }
`,p=t`
  query DanhSachNhanVienQuanHe($maNhanVien: String!) {
    danhSachNhanVienQuanHe(maNhanVien: $maNhanVien) {
      isResults
      message
      data {
        daMat
        hoTen
        id
        loaiQuanHe
        maNhanVien
        nguoiPhuThuoc
        sinhNam
        tuoi
      }
    }
  }
`,D=t`
  query DanhSachNhanVienQuaTrinhDaoTao($maNhanVien: String!) {
    danhSachNhanVienQuaTrinhDaoTao(maNhanVien: $maNhanVien) {
      isResults
      message
      data {
        chungChi
        id
        maNhanVien
        mucDaoTao
        noiDungDaoTao
        thangNamHoanThanh
        truongDaoTao
      }
    }
  }
`,V=t`
  query PhatSinhMaNhanVien {
    phatSinhMaNhanVien {
      isResults
      message
      data
    }
  }
`,y=t`
  mutation ThemNhanVien($input: NhanVienCreateInput!) {
    themNhanVien(input: $input) {
      isResults
      message
    }
  }
`,E=t`
  mutation SuaNhanVien($input: NhanVienUpdateInput!) {
    suaNhanVien(input: $input) {
      isResults
      message
    }
  }
`,s={code:"maNhanVien",lastName:"ho",middleName:"tenDem",firstName:"ten",gender:"gioiTinh",birthDate:"ngaySinh",ethnicity:"danToc",religion:"tonGiao",birthPlace:"noiSinh",address:"diaChiThuongTru",currentAddress:"diaChiLienHe",email:"email",phone:"soDienThoai",education:"trinhDoHocVan",specialization:"trinhDoChuyenMon",identityNumber:"cccd",identityIssuedDate:"ngayCap",identityIssuedPlace:"noiCap",startDate:"ngayTuyenDung",bankAccount:"soTaiKhoanNganHang",bank:"nganHang",insuranceNumber:"soBaoHiemXaHoi",taxCode:"maSoThueCaNhan",taxIssuedDate:"ngayCapMaSo",dependents:"soNguoiPhuThuoc",status:"trangThaiNhanVien",endDate:"ngayNghiViec"},r=new Set(["birthDate","identityIssuedDate","startDate","taxIssuedDate","endDate"]);function S(a){const n={id:a.maNhanVien,code:a.maNhanVien,name:String(a.hoTen??""),status:""};for(const[e,h]of Object.entries(s)){const o=a[h];n[e]=o==null?"":r.has(e)?String(o).slice(0,10):o}return n.gender=a.gioiTinh==="M"?"Nam":a.gioiTinh==="F"?"Nữ":a.gioiTinh==="O"?"Khác":"",n}function m(a){if(a==null||a==="")return null;const n=String(a).trim();if(!n)return null;if(!/^\d{4}-\d{2}-\d{2}$/.test(n))throw new Error("Ngày không hợp lệ.");const e=`${n}T00:00:00.000Z`,h=new Date(e);if(Number.isNaN(h.getTime())||h.toISOString().slice(0,10)!==n)throw new Error("Ngày không hợp lệ.");return e}function C(a){const n={};for(const[e,h]of Object.entries(s)){const o=typeof a[e]=="string"?String(a[e]).trim():a[e];n[h]=r.has(e)?m(o):o===""||o==null?null:o}return n.gioiTinh=a.gender==="Nam"?"M":a.gender==="Nữ"?"F":a.gender==="Khác"?"O":null,n.soNguoiPhuThuoc=n.soNguoiPhuThuoc==null?null:Number(n.soNguoiPhuThuoc),n}function H(a){return g(a)}const P=()=>({kinhNghiem:[],quanHe:[],quaTrinhDaoTao:[]}),i=a=>(a==null?void 0:a.trim())||null;function u(a){if(!a)return null;const n=a.trim();if(!n)return null;if(!/^\d{2}\/\d{4}$/.test(n)&&!/^\d{4}-\d{2}(?:-\d{2}(?:T.*)?)?$/.test(n))throw new Error("Tháng năm không hợp lệ.");const e=/^\d{2}\/\d{4}$/.test(n)?`${n.slice(3)}-${n.slice(0,2)}`:n.slice(0,7);if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(e)||Number(e.slice(0,4))<1)throw new Error("Tháng năm không hợp lệ.");return e}function M(a){return{kinhNghiem:a.kinhNghiem.map(n=>{const e=u(n.thangNamBatDau),h=u(n.thangNamKetThuc);if(e&&h&&h<e)throw new Error("Tháng kết thúc không được trước tháng bắt đầu.");if(!["1","2","3"].includes(String(n.loaiHinhLamViec)))throw new Error("Loại hình làm việc không hợp lệ.");return{boPhan:i(n.boPhan),chucVu:i(n.chucVu),loaiHinhLamViec:String(n.loaiHinhLamViec),tenCongTy:i(n.tenCongTy),thangNamBatDau:e,thangNamKetThuc:h,tinhThanhPho:i(n.tinhThanhPho)}}),quanHe:a.quanHe.map(n=>{if(!n.loaiQuanHe||!["M","B","C","O"].includes(n.loaiQuanHe))throw new Error("Loại quan hệ không hợp lệ.");if(!i(n.hoTen))throw new Error("Vui lòng nhập họ tên người thân.");if(typeof n.daMat!="boolean"||typeof n.nguoiPhuThuoc!="boolean")throw new Error("Vui lòng chọn thông tin đã mất và người phụ thuộc.");if(n.sinhNam!=null&&(!Number.isInteger(Number(n.sinhNam))||Number(n.sinhNam)<1||Number(n.sinhNam)>new Date().getFullYear()))throw new Error("Năm sinh không hợp lệ.");return{daMat:n.daMat,hoTen:i(n.hoTen),loaiQuanHe:i(n.loaiQuanHe),nguoiPhuThuoc:n.nguoiPhuThuoc,sinhNam:n.sinhNam==null?null:Number(n.sinhNam)}}),quaTrinhDaoTao:a.quaTrinhDaoTao.map(n=>{if(!n.mucDaoTao||!["C","N","L"].includes(n.mucDaoTao))throw new Error("Loại đào tạo không hợp lệ.");return{chungChi:i(n.chungChi),mucDaoTao:i(n.mucDaoTao),noiDungDaoTao:i(n.noiDungDaoTao),truongDaoTao:i(n.truongDaoTao),thangNamHoanThanh:u(n.thangNamHoanThanh)}})}}export{y as C,N as E,l as M,E as U,P as a,u as b,M as c,C as d,H as e,s as f,T as g,d as h,p as i,D as j,V as k,S as m};
