import{Y as i}from"./index-chaiCXGP.js";const s=i`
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
`,m=i`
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
`,g=i`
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
`,c=i`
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
`,N=i`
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
`,T=i`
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
`,r=i`
  query PhatSinhMaNhanVien {
    phatSinhMaNhanVien {
      isResults
      message
      data
    }
  }
`,l=i`
  mutation ThemNhanVien($input: NhanVienCreateInput!) {
    themNhanVien(input: $input) {
      isResults
      message
    }
  }
`,V=i`
  mutation SuaNhanVien($input: NhanVienUpdateInput!) {
    suaNhanVien(input: $input) {
      isResults
      message
    }
  }
`,E=()=>({kinhNghiem:[],quanHe:[],quaTrinhDaoTao:[]}),a=h=>(h==null?void 0:h.trim())||null;function o(h){if(!h)return null;const n=h.trim();if(!n)return null;if(!/^\d{2}\/\d{4}$/.test(n)&&!/^\d{4}-\d{2}(?:-\d{2}(?:T.*)?)?$/.test(n))throw new Error("Tháng năm không hợp lệ.");const e=/^\d{2}\/\d{4}$/.test(n)?`${n.slice(3)}-${n.slice(0,2)}`:n.slice(0,7);if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(e)||Number(e.slice(0,4))<1)throw new Error("Tháng năm không hợp lệ.");return e}function d(h){return{kinhNghiem:h.kinhNghiem.map(n=>{const e=o(n.thangNamBatDau),t=o(n.thangNamKetThuc);if(e&&t&&t<e)throw new Error("Tháng kết thúc không được trước tháng bắt đầu.");if(!["1","2","3"].includes(String(n.loaiHinhLamViec)))throw new Error("Loại hình làm việc không hợp lệ.");return{boPhan:a(n.boPhan),chucVu:a(n.chucVu),loaiHinhLamViec:String(n.loaiHinhLamViec),tenCongTy:a(n.tenCongTy),thangNamBatDau:e,thangNamKetThuc:t,tinhThanhPho:a(n.tinhThanhPho)}}),quanHe:h.quanHe.map(n=>{if(!n.loaiQuanHe||!["M","B","C","O"].includes(n.loaiQuanHe))throw new Error("Loại quan hệ không hợp lệ.");if(!a(n.hoTen))throw new Error("Vui lòng nhập họ tên người thân.");if(typeof n.daMat!="boolean"||typeof n.nguoiPhuThuoc!="boolean")throw new Error("Vui lòng chọn thông tin đã mất và người phụ thuộc.");if(n.sinhNam!=null&&(!Number.isInteger(Number(n.sinhNam))||Number(n.sinhNam)<1||Number(n.sinhNam)>new Date().getFullYear()))throw new Error("Năm sinh không hợp lệ.");return{daMat:n.daMat,hoTen:a(n.hoTen),loaiQuanHe:a(n.loaiQuanHe),nguoiPhuThuoc:n.nguoiPhuThuoc,sinhNam:n.sinhNam==null?null:Number(n.sinhNam)}}),quaTrinhDaoTao:h.quaTrinhDaoTao.map(n=>{if(!n.mucDaoTao||!["C","N","L"].includes(n.mucDaoTao))throw new Error("Loại đào tạo không hợp lệ.");return{chungChi:a(n.chungChi),mucDaoTao:a(n.mucDaoTao),noiDungDaoTao:a(n.noiDungDaoTao),truongDaoTao:a(n.truongDaoTao),thangNamHoanThanh:o(n.thangNamHoanThanh)}})}}export{l as C,s as E,g as M,V as U,o as a,m as b,c,N as d,E as e,T as f,r as g,d as m};
