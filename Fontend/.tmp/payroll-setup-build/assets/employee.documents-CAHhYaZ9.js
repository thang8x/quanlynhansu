import{an as a}from"./index-DnOH45pS.js";const i=a`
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
`,h=a`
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
`,e=a`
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
`,o=a`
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
`,t=a`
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
`,s=a`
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
`,u=a`
  query PhatSinhMaNhanVien {
    phatSinhMaNhanVien {
      isResults
      message
      data
    }
  }
`,N=a`
  mutation ThemNhanVien($input: NhanVienCreateInput!) {
    themNhanVien(input: $input) {
      isResults
      message
    }
  }
`,g=a`
  mutation SuaNhanVien($input: NhanVienUpdateInput!) {
    suaNhanVien(input: $input) {
      isResults
      message
    }
  }
`;export{N as C,i as E,e as M,g as U,h as a,o as b,t as c,s as d,u as e};
