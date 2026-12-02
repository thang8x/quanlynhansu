import{s as y}from"./index-B2AnK7WD.js";import{d,x as D,s as B,al as H,am as v,h as T,o as M,S as b,an as o,ap as l}from"./index-BRq457mU.js";const R=d({__name:"AppSelect",setup(e){return(n,t)=>(M(),D(T(y),H(v(n.$attrs)),{default:B(()=>[b(n.$slots,"default")]),_:3},16))}}),K=[{key:"maSoBHXH",label:"Mã số BHXH",max:20,code:!0},{key:"maQuyetDinh",label:"Mã quyết định",max:50},{key:"nguonPhatSinh",label:"Nguồn phát sinh",max:30,code:!0},{key:"maThamChieuNguon",label:"Mã tham chiếu nguồn",max:100},{key:"lyDoBienDong",label:"Lý do biến động",max:500},{key:"ghiChu",label:"Ghi chú",max:255}],q=[{key:"tuThang",label:"Từ tháng",required:!0},{key:"denThang",label:"Đến tháng"},{key:"ngayApDung",label:"Ngày áp dụng",required:!0},{key:"ngayPhatSinh",label:"Ngày phát sinh"},{key:"ngayKeKhai",label:"Ngày kê khai"}],A=[{key:"mucLuongDongCu",label:"Mức lương đóng cũ"},{key:"mucLuongDongMoi",label:"Mức lương đóng mới"},{key:"luongChucDanh",label:"Lương chức danh"},{key:"phuCapTinhDong",label:"Phụ cấp tính đóng"},{key:"khoanBoSungTinhDong",label:"Khoản bổ sung tính đóng"}],E=[{key:"yeuCauMucLuongCu",label:"Yêu cầu mức lương cũ"},{key:"yeuCauMucLuongMoi",label:"Yêu cầu mức lương mới"},{key:"yeuCauNgayApDung",label:"Yêu cầu ngày áp dụng"},{key:"yeuCauPheDuyet",label:"Yêu cầu phê duyệt"},{key:"choPhepTuDong",label:"Cho phép tự động"},{key:"trangThai",label:"Đang hoạt động"}],O=[{value:1,label:"Tăng"},{value:0,label:"Không đổi"},{value:-1,label:"Giảm"}],c=o`
  fragment InsuranceMovementFields on BHXHBienDongDto {
    maBienDong
    maNV
    hoTen
    ngaySinh
    email
    soDienThoai
    ngayTuyenDung
    maBoPhan
    tenBoPhan
    maChucVu
    tenChucVu
    thangNam
    loaiBienDong
    mucLuongDongCu
    mucLuongDongMoi
    ngayApDung
    ghiChu
    maDonViBHXH
    maLoaiBienDong
    maSoBHXH
    tuThang
    denThang
    ngayPhatSinh
    ngayKeKhai
    lyDoBienDong
    maQuyetDinh
    luongChucDanh
    phuCapTinhDong
    khoanBoSungTinhDong
    trangThai
    nguonPhatSinh
    maThamChieuNguon
  }
`,s=o`
  fragment InsuranceMovementTypeFields on BHXHLoaiBienDongDto {
    maLoaiBienDong
    tenLoaiBienDong
    nhomBienDong
    moTa
    huongBienDong
    thuTu
    trangThai
    yeuCauMucLuongCu
    yeuCauMucLuongMoi
    yeuCauNgayApDung
    yeuCauPheDuyet
    choPhepTuDong
  }
`,I=o`
  query InsuranceMovements($maLoaiBienDong: String, $pageIndex: Int!, $pageSize: Int!) {
    result: danhSachBHXHBienDong(
      maLoaiBienDong: $maLoaiBienDong
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      isResults
      message
      data {
        totalPages
        totalRecords
        items {
          ...InsuranceMovementFields
        }
      }
    }
  }
  ${c}
`,$=o`
  query InsuranceMovement($id: Long!) {
    result: thongTinBHXHBienDong(maBienDong: $id) {
      isResults
      message
      data {
        ...InsuranceMovementFields
      }
    }
  }
  ${c}
`,L=o`
  mutation CreateInsuranceMovement($input: BHXHBienDongInput!) {
    result: createBHXHBienDong(input: $input) {
      isResults
      message
      data {
        maBienDong
      }
    }
  }
`,k=o`
  mutation UpdateInsuranceMovement($id: Long!, $input: BHXHBienDongInput!) {
    result: updateBHXHBienDong(maBienDong: $id, input: $input) {
      isResults
      message
      data {
        maBienDong
      }
    }
  }
`,C=o`
  mutation DeleteInsuranceMovement($id: Long!) {
    result: deleteBHXHBienDong(maBienDong: $id) {
      isResults
      message
      data
    }
  }
`,X=o`
  query InsuranceMovementTypes($pageIndex: Int!, $pageSize: Int!) {
    result: danhSachBHXHLoaiBienDong(pageIndex: $pageIndex, pageSize: $pageSize) {
      isResults
      message
      data {
        totalPages
        totalRecords
        items {
          ...InsuranceMovementTypeFields
        }
      }
    }
  }
  ${s}
`,S=o`
  mutation CreateInsuranceMovementType($code: String!, $input: BHXHLoaiBienDongInput!) {
    result: createBHXHLoaiBienDong(maLoaiBienDong: $code, input: $input) {
      isResults
      message
      data {
        ...InsuranceMovementTypeFields
      }
    }
  }
  ${s}
`,N=o`
  mutation UpdateInsuranceMovementType($code: String!, $input: BHXHLoaiBienDongInput!) {
    result: updateBHXHLoaiBienDong(maLoaiBienDong: $code, input: $input) {
      isResults
      message
      data {
        ...InsuranceMovementTypeFields
      }
    }
  }
  ${s}
`,_=o`
  mutation DeleteInsuranceMovementType($code: String!) {
    result: deleteBHXHLoaiBienDong(maLoaiBienDong: $code) {
      isResults
      message
      data
    }
  }
`,f={BHXH_BIEN_DONG_NOT_FOUND:"Biến động BHXH không còn tồn tại.",BHXH_LOAI_BIEN_DONG_NOT_FOUND:"Loại biến động BHXH không còn tồn tại.",BHXH_LOAI_BIEN_DONG_ALREADY_EXISTS:"Mã loại biến động đã tồn tại.",INVALID_INPUT:"Dữ liệu không hợp lệ. Hãy kiểm tra lại thông tin đã nhập.",REFERENCE_CONFLICT:"Dữ liệu đang được tham chiếu. Hãy kiểm tra nhân viên, đơn vị và loại biến động liên quan."};class h extends Error{}function w(e,n){return e instanceof h?e.message:n}function r(e,n){if(!(e!=null&&e.isResults)||e.data==null||e.data===!1)throw new h(f[(e==null?void 0:e.message)??""]??n);return e.data}async function g(e,n,t,a){const{data:i}=await l.query({query:e,variables:n,fetchPolicy:"no-cache",context:a?{fetchOptions:{signal:a},queryDeduplication:!1}:void 0});return r(i==null?void 0:i.result,t)}async function u(e,n,t){const{data:a}=await l.mutate({mutation:e,variables:n});return r(a==null?void 0:a.result,t)}async function p(e,n){const t=[];for(let a=1;!n.aborted;a++){const i=await e(a);if(t.push(...i.items),a>=i.totalPages)break}return n.throwIfAborted(),t}function P(e,n,t,a){return g(I,{maLoaiBienDong:e||null,pageIndex:n,pageSize:t},"Không thể tải biến động BHXH.",a)}function z(e,n){return p(async t=>{const a=await P(e.type,t,200,n);return{...a,items:a.items.filter(i=>{var m;return(!e.department||((m=i.maBoPhan)==null?void 0:m.trim())===e.department.trim())&&(!e.month||i.tuThang.slice(0,7)===e.month)})}},n)}const G=(e,n)=>g($,{id:e},"Không thể tải chi tiết biến động.",n),U=(e,n)=>u(n===void 0?L:k,n===void 0?{input:e}:{id:n,input:e},"Không thể lưu biến động BHXH."),V=e=>u(C,{id:e},"Không thể xóa biến động BHXH."),Y=e=>p(n=>g(X,{pageIndex:n,pageSize:200},"Không thể tải danh mục loại biến động.",e),e),Q=(e,n,t)=>u(t?S:N,{code:e,input:n},"Không thể lưu loại biến động."),j=e=>u(_,{code:e},"Không thể xóa loại biến động.");export{R as _,E as a,w as b,V as c,j as d,z as e,P as f,q as g,K as h,A as i,U as j,G as k,Y as l,O as m,Q as s};
