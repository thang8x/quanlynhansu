import { gql } from '@apollo/client/core';
export const DECISION_HEADER = gql`
  fragment DecisionHeader on QuyetDinhDto {
    id
    soQuyetDinh
    loaiQuyetDinh
    tenLoaiQuyetDinh
    phamViApDung
    cachXacDinhDoiTuong
    ngayQuyetDinh
    ngayHieuLuc
    tieuDe
    lyDo
    ghiChu
    trangThai
    daChotDanhSach
    nguoiDeXuat
    ngayDeXuat
    nguoiBanHanh
    ngayBanHanh
    createdBy
    createdAt
    updatedBy
    updatedAt
    rowVersion
    soNhanVien
    boPhans {
      maBoPhan
      tenBoPhan
    }
  }
`;
export const DECISION_DETAIL_FIELDS = gql`
  fragment DecisionDetailFields on QuyetDinhDto {
    ...DecisionHeader
    nhanViens {
      id
      maNhanVien
      hoTen
      maBoPhan
      tenBoPhan
      maChucVu
      tenChucVu
      nguonDoiTuong
      trangThai
      lyDoNgoaiLe
      boNhiems {
        id
        maBoPhanCu
        maBoPhanMoi
        maChucVuCu
        maChucVuMoi
        tenBoPhanCu
        tenBoPhanMoi
        tenChucVuCu
        tenChucVuMoi
        loaiBienDong
        ngayHieuLuc
        lyDo
      }
      luongs {
        id
        thanhPhanLuongId
        maThanhPhanLuong
        tinhDongBHXH
        tenThanhPhanLuong
        giaTriCu
        cachTinhCu
        donViGiaTriCu
        mucTinhHangMucCuId
        giaTriMoi
        cachTinhMoi
        donViGiaTriMoi
        mucTinhHangMucMoiId
        phuongThuc
        tyLeDieuChinh
        nguonGiaTri
        lyDoDieuChinh
        ngayBatDau
        ngayKetThuc
      }
    }
  }
  ${DECISION_HEADER}
`;
export const DECISION_LIST = gql`
  query Decisions($pageIndex: Int!, $pageSize: Int!) {
    danhSachQuyetDinhNhanSu(pageIndex: $pageIndex, pageSize: $pageSize) {
      isResults
      message
      data {
        pageIndex
        pageSize
        totalRecords
        items {
          ...DecisionHeader
        }
      }
    }
  }
  ${DECISION_HEADER}
`;
export const DECISION_GET = gql`
  query Decision($id: ID!) {
    thongTinQuyetDinhNhanSu(id: $id) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${DECISION_DETAIL_FIELDS}
`;
export const DECISION_CREATE = gql`
  mutation CreateDecision($input: QuyetDinhSaveInput!) {
    taoQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${DECISION_DETAIL_FIELDS}
`;
export const DECISION_UPDATE = gql`
  mutation UpdateDecision($input: QuyetDinhUpdateInput!) {
    capNhatQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${DECISION_DETAIL_FIELDS}
`;
export const DECISION_CANCEL = gql`
  mutation CancelDecision($input: QuyetDinhStatusInput!) {
    huyQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${DECISION_DETAIL_FIELDS}
`;
export const DECISION_STATUS = gql`
  mutation DecisionStatus($input: QuyetDinhStatusInput!) {
    capNhatTrangThaiQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${DECISION_DETAIL_FIELDS}
`;
export const DECISION_SALARY_COMPONENTS = gql`
  query DecisionSalaryComponents {
    danhMucThanhPhanLuongQuyetDinh {
      isResults
      message
      data {
        id
        maThanhPhan
        tenThanhPhan
        tinhDongBHXH
      }
    }
  }
`;
export const DECISION_SALARY_SNAPSHOT = gql`
  query DecisionSalarySnapshot($maNhanVien: String!, $ngayHieuLuc: Date) {
    luongNhanVienQuyetDinh(maNhanVien: $maNhanVien, ngayHieuLuc: $ngayHieuLuc) {
      isResults
      message
      data {
        id
        thanhPhanLuongId
        maThanhPhanLuong
        tinhDongBHXH
        tenThanhPhanLuong
        giaTriCu
        cachTinhCu
        donViGiaTriCu
        mucTinhHangMucCuId
        giaTriMoi
        cachTinhMoi
        donViGiaTriMoi
        mucTinhHangMucMoiId
        ngayBatDau
        ngayKetThuc
      }
    }
  }
`;
