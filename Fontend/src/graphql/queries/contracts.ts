import { gql } from '@apollo/client/core';

export const ALLOWANCE_CATALOG = gql`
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
`;

export const DEPARTMENT_ALLOWANCES = gql`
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
`;

export const CONTRACT_LIST = gql`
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
`;
export const CONTRACT_DETAIL = gql`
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
`;
export const EMPLOYEE_CONTRACT_HISTORY = gql`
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
`;
export const CONTRACT_EXPIRY = gql`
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
`;
export const CREATE_CONTRACT = gql`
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
`;
export const CHANGE_CONTRACT_STATUS = gql`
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
`;

export const UPDATE_CONTRACT = gql`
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
`;

export const GENERATE_CONTRACT_NUMBER = gql`
  query TaoSoHopDongLaoDong($maLoaiHopDong: String!, $ngayKyHopDong: Date!) {
    taoSoHopDongLaoDong(maLoaiHopDong: $maLoaiHopDong, ngayKyHopDong: $ngayKyHopDong)
  }
`;

export const CHECK_EMPLOYEE_INSURANCE = gql`
  query KiemTraHoSoBHXH($maNV: String!) {
    kiemTraHoSoBHXH(maNV: $maNV) {
      isResults
      message
      data
    }
  }
`;

export const CONTRACT_EMPLOYEES = gql`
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
`;
export const CONTRACT_STATISTICS = gql`
  query ThongKeHopDong {
    thongKeHopDong { tongNhanVien tongHopDong dangHieuLuc sapHetHan ngayThongKe }
  }
`;
// Lightweight history page: allowances and full details load only when viewing a contract.
export const CONTRACT_EMPLOYEE_PAGE = gql`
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
`;

export const CONTRACT_DASHBOARD = gql`
  query ThongKeHopDongDashboard {
    thongKeHopDong {
      tongNhanVien tongHopDong dangHieuLuc sapHetHan ngayThongKe
      choKy nhanVienNhieuHopDongHieuLuc
      theoLoaiHopDong { ma ten soLuong dangHieuLuc choKy }
      theoBoPhan { ma ten soLuong dangHieuLuc choKy }
    }
  }
`;
