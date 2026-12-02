import{d as p}from"./report-download-DgLxNkRj.js";import{ap as H,an as i}from"./index-i0D_GVhw.js";import{i as g}from"./insurance-records-T8x-h4Ng.js";const m=i`
  query InsuranceRecords($pageIndex: Int!, $pageSize: Int!) {
    danhSachHoSoBHXH(pageIndex: $pageIndex, pageSize: $pageSize) {
      isResults
      message
      data {
        pageIndex
        pageSize
        totalRecords
        items {
          maNV
          hoTen
          gioiTinh
          ngaySinh
          maBoPhan
          tenBoPhan
          maChucVu
          tenChucVu
          soDienThoai
          diaChiThuongTru
          diaChiLienHe
          dangKyLanDau
          soSoBHXH
          maSoThueCaNhan
          maTheBHYT
          maNoiKhamChuaBenh
          tenNoiKhamChuaBenh
          ngayThamGiaCoQuan
          coQuanCapBaoHiemXaHoi
          tinhThanhPho
          trangThaiSo
          ngayLapToKhai
          ngayCapSo
          ngayChotSoBHXH
          ngayNghiViec
          soQuyetDinh
          createdAt
          createdBy
          updatedAt
          updatedBy
        }
      }
    }
  }
`,B=i`
  mutation CreateInsuranceDeclaration($maNV: String!, $input: BHXHToKhaiInput!) {
    lapToKhaiBHXH(maNV: $maNV, input: $input) {
      isResults
      message
      data
    }
  }
`,l=i`
  mutation UpdateInsuranceDeclaration($maNV: String!, $input: BHXHToKhaiInput!) {
    capNhatToKhaiBHXH(maNV: $maNV, input: $input) {
      isResults
      message
      data
    }
  }
`,S=i`
  mutation IssueInsuranceBook($maNV: String!, $ngayCapSo: LocalDate!) {
    capSoBHXH(maNV: $maNV, ngayCapSo: $ngayCapSo) {
      isResults
      message
      data
    }
  }
`,f=i`
  mutation CloseInsuranceBook($maNV: String!, $input: BHXHChotSoInput!) {
    chotSoBHXH(maNV: $maNV, input: $input) {
      isResults
      message
      data
    }
  }
`,N=i`
  mutation DeleteInsuranceRecord($maNV: String!) {
    xoaHoSoBHXH(maNV: $maNV) {
      isResults
      message
      data
    }
  }
`,c={BHXH_HO_SO_NOT_FOUND:"Hồ sơ BHXH không còn tồn tại.",BHXH_EMPLOYEE_NOT_FOUND:"Không tìm thấy nhân viên đã chọn.",BHXH_HO_SO_ALREADY_EXISTS:"Nhân viên đã có hồ sơ BHXH. Hãy cập nhật hồ sơ hiện có.",BHXH_INVALID_SO_SO:g,REFERENCE_CONFLICT:"Hồ sơ đang được sử dụng nên không thể xóa."};class h extends Error{}function R(a,n){if(a instanceof h)return a.message;if(a instanceof Error&&Object.hasOwn(c,a.message))return c[a.message];const t=a==null?void 0:a.graphQLErrors;return t!=null&&t.some(({extensions:e})=>["AUTH_NOT_AUTHORIZED","FORBIDDEN"].includes((e==null?void 0:e.code)??""))?"Bạn không có quyền thực hiện thao tác này.":n}async function r(a,n,t){const{data:e}=await H.query({query:m,variables:{pageIndex:a,pageSize:n},fetchPolicy:"no-cache",context:t?{queryDeduplication:!1,fetchOptions:{signal:t}}:void 0}),o=e==null?void 0:e.danhSachHoSoBHXH;if(!(o!=null&&o.isResults)||!o.data)throw new h(c[(o==null?void 0:o.message)??""]||"Không thể tải danh sách hồ sơ BHXH.");return o.data}const X=200;async function*d(a){let n=1,t=1;for(;n<=t;){a.throwIfAborted();const e=await r(n++,X,a);t=Math.ceil(e.totalRecords/e.pageSize),yield e.items}}async function $(a){const n=new Map;for await(const t of d(a))for(const e of t)n.set(e.maNV,e);return[...n.values()]}async function C(a,n,t){if(n>0){const o=(await r(n,20,t)).items.find(s=>s.maNV===a);if(o)return o}for await(const e of d(t)){const o=e.find(s=>s.maNV===a);if(o)return o}throw new h(c.BHXH_HO_SO_NOT_FOUND)}async function u(a,n,t,e){const{data:o}=await H.mutate({mutation:a,variables:t}),s=o==null?void 0:o[n];if(!(s!=null&&s.isResults)||s.data!==!0)throw new h(c[(s==null?void 0:s.message)??""]||e)}const O=(a,n,t)=>u(t?l:B,t?"capNhatToKhaiBHXH":"lapToKhaiBHXH",{maNV:a,input:n},"Không thể lưu tờ khai BHXH."),V=(a,n)=>u(S,"capSoBHXH",{maNV:a,ngayCapSo:n},"Không thể cấp sổ BHXH."),_=(a,n)=>u(f,"chotSoBHXH",{maNV:a,input:n},"Không thể chốt sổ BHXH."),D=a=>u(N,"xoaHoSoBHXH",{maNV:a},"Không thể xóa hồ sơ BHXH."),w=a=>p(`/api/bhxh/ho-so/${encodeURIComponent(a)}/to-khai.pdf`,{},"pdf",`TK1-TS-${a}.pdf`);export{$ as a,_ as c,D as d,C as f,w as g,V as i,r as l,R as r,O as s};
