import{R as u,Y as i}from"./index--3B1Gkpr.js";const o={code:"maNhanVien",lastName:"ho",middleName:"tenDem",firstName:"ten",gender:"gioiTinh",birthDate:"ngaySinh",ethnicity:"danToc",religion:"tonGiao",birthPlace:"noiSinh",address:"diaChiThuongTru",currentAddress:"diaChiLienHe",email:"email",phone:"soDienThoai",education:"trinhDoHocVan",specialization:"trinhDoChuyenMon",identityNumber:"cccd",identityIssuedDate:"ngayCap",identityIssuedPlace:"noiCap",startDate:"ngayTuyenDung",bankAccount:"soTaiKhoanNganHang",bank:"nganHang",insuranceNumber:"soBaoHiemXaHoi",taxCode:"maSoThueCaNhan",taxIssuedDate:"ngayCapMaSo",dependents:"soNguoiPhuThuoc",status:"trangThaiNhanVien",endDate:"ngayNghiViec"},s=new Set(["birthDate","identityIssuedDate","startDate","taxIssuedDate","endDate"]);function c(n){const a={id:n.maNhanVien,code:n.maNhanVien,name:String(n.hoTen??""),status:""};for(const[e,t]of Object.entries(o)){const h=n[t];a[e]=h==null?"":s.has(e)?String(h).slice(0,10):h}return a.gender=n.gioiTinh==="M"?"Nam":n.gioiTinh==="F"?"Nữ":n.gioiTinh==="O"?"Khác":"",a}function r(n){if(n==null||n==="")return null;const a=String(n).trim();if(!a)return null;if(!/^\d{4}-\d{2}-\d{2}$/.test(a))throw new Error("Ngày không hợp lệ.");const e=`${a}T00:00:00.000Z`,t=new Date(e);if(Number.isNaN(t.getTime())||t.toISOString().slice(0,10)!==a)throw new Error("Ngày không hợp lệ.");return e}function m(n){const a={};for(const[e,t]of Object.entries(o)){const h=typeof n[e]=="string"?String(n[e]).trim():n[e];a[t]=s.has(e)?r(h):h===""||h==null?null:h}return a.gioiTinh=n.gender==="Nam"?"M":n.gender==="Nữ"?"F":n.gender==="Khác"?"O":null,a.soNguoiPhuThuoc=a.soNguoiPhuThuoc==null?null:Number(a.soNguoiPhuThuoc),a}function N(n){return u(n)}const T=i`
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
`,d=i`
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
`,l=i`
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
`,V=i`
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
`,y=i`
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
`,p=i`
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
`,E=i`
  query PhatSinhMaNhanVien {
    phatSinhMaNhanVien {
      isResults
      message
      data
    }
  }
`,D=i`
  mutation ThemNhanVien($input: NhanVienCreateInput!) {
    themNhanVien(input: $input) {
      isResults
      message
    }
  }
`,S=i`
  mutation SuaNhanVien($input: NhanVienUpdateInput!) {
    suaNhanVien(input: $input) {
      isResults
      message
    }
  }
`;export{D as C,T as E,l as M,S as U,m as a,d as b,V as c,y as d,N as e,p as f,E as g,o as h,c as m};
