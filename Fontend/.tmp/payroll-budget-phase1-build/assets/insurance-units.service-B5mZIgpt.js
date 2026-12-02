import{as as s,aq as t}from"./index-BWS2mbjX.js";const o=t`
  fragment InsuranceUnitFields on BHXHDonViDto {
    id
    maDonVi
    tenDonVi
    capDonVi
    idDonViCha
    tenTinhThanh
    diaChi
    dienThoai
    email
    maCoQuanBHXH
    maDinhDanhLienThong
    ngayHieuLuc
    ngayHetHieuLuc
    ngayDongBo
    ngayTao
    ngayCapNhat
    nguonDuLieu
    trangThai
  }
`,h=t`
  query InsuranceUnitList($pageIndex: Int!, $pageSize: Int!) {
    danhSachBHXHDonVi(pageIndex: $pageIndex, pageSize: $pageSize) {
      isResults
      message
      data {
        totalPages
        items {
          ...InsuranceUnitFields
        }
      }
    }
  }
  ${o}
`,d=t`
  mutation InsuranceUnitCreate($input: BHXHDonViInput!) {
    createBHXHDonVi(input: $input) {
      isResults
      message
      data {
        ...InsuranceUnitFields
      }
    }
  }
  ${o}
`,g=t`
  mutation InsuranceUnitUpdate($id: Long!, $input: BHXHDonViInput!) {
    updateBHXHDonVi(id: $id, input: $input) {
      isResults
      message
      data {
        ...InsuranceUnitFields
      }
    }
  }
  ${o}
`,l=t`
  mutation InsuranceUnitDelete($id: Long!) {
    deleteBHXHDonVi(id: $id) {
      isResults
      message
      data
    }
  }
`,p={BHXH_DON_VI_NOT_FOUND:"Đơn vị BHXH không còn tồn tại.",BHXH_DON_VI_ALREADY_EXISTS:"Mã đơn vị hoặc mã định danh đã được sử dụng.",INVALID_INPUT:"Dữ liệu đơn vị BHXH không hợp lệ.",REFERENCE_CONFLICT:"Đơn vị đang được tham chiếu. Hãy kiểm tra các đơn vị trực thuộc và hồ sơ liên quan."};class c extends Error{}function I(n,a){return n instanceof c?n.message:a}function u(n,a){if(!(n!=null&&n.isResults)||n.data==null)throw new c(p[(n==null?void 0:n.message)??""]??a);return n.data}async function m(n){const a=[];let e=1,r;do{const{data:i}=await s.query({query:h,variables:{pageIndex:e,pageSize:200},fetchPolicy:"no-cache",context:{fetchOptions:{signal:n},queryDeduplication:!1}}),H=u(i==null?void 0:i.danhSachBHXHDonVi,"Không thể tải danh sách đơn vị BHXH.");a.push(...H.items),r=H.totalPages,e++}while(e<=r&&!n.aborted);return a}async function B(n,a){const{data:e}=await s.mutate({mutation:a===void 0?d:g,variables:a===void 0?{input:n}:{id:a,input:n}});return u(a===void 0?e==null?void 0:e.createBHXHDonVi:e==null?void 0:e.updateBHXHDonVi,"Không thể lưu đơn vị BHXH.")}async function X(n){const{data:a}=await s.mutate({mutation:l,variables:{id:n}}),e="Không thể xóa đơn vị BHXH.";if(!u(a==null?void 0:a.deleteBHXHDonVi,e))throw new c(e)}export{X as d,m as l,B as s,I as u};
