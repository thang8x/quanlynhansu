import{$ as A,Y as h,l as W,r as _,d as Z,I as ee,e as S,f as c,k as $,s as q,t as I,h as N,j as E,g as H,X as x,q as ne,o as P,R as ae}from"./index-BA-MW6u3.js";import{M as te}from"./employee.documents-bX6vedlt.js";const Me={Draft:"Bản nháp",PendingHOD:"Chờ HOD",PendingHR:"Chờ phê duyệt",PendingBOD:"Chờ BGĐ",PendingIssue:"Đã duyệt",Issued:"Đã ban hành",Returned:"Điều chỉnh quyết định",Rejected:"Từ chối",Cancelled:"Đã hủy"},ve={Draft:"Nháp (01)",PendingHR:"Chờ phê duyệt (02)",Returned:"Điều chỉnh (03)",PendingIssue:"Đã duyệt (04)",Issued:"Ban hành (05)",Cancelled:"Hủy (99)"},ie=["Quyết định tổng hợp","Điều chuyển công tác","Bổ nhiệm chức vụ","Miễn nhiệm chức vụ","Điều chỉnh lương","Điều chỉnh phụ cấp","Điều chỉnh chế độ nhân sự"],j=[{code:"BASE",label:"Lương cơ bản",insurance:!0},{code:"POSITION",label:"Phụ cấp chức vụ",insurance:!0},{code:"LANGUAGE",label:"Phụ cấp ngoại ngữ",insurance:!1},{code:"MEAL",label:"Phụ cấp ăn ca",insurance:!1}],g=e=>JSON.parse(JSON.stringify(e));function G(e=new Date){const a=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(e);return["year","month","day"].map(n=>a.find(i=>i.type===n).value).join("-")}function R(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return!1;const a=new Date(e+"T00:00:00Z");return!Number.isNaN(a.getTime())&&a.toISOString().slice(0,10)===e}const Le=e=>e?e.slice(0,10).split("-").reverse().join("/"):"—",Ee=e=>Number.isFinite(e)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:0}).format(e)+" ₫":"—",k=e=>e.hasPercentage?NaN:Object.values(e.components).reduce((a,n)=>a+n,0),He=e=>e.hasPercentage?NaN:e.insuranceCodes?e.insuranceCodes.reduce((a,n)=>a+(e.components[n]||0),0):j.filter(a=>a.insurance).reduce((a,n)=>a+(e.components[n.code]||0),0),Re=e=>{if(e.apiStatus){const a=e.changes.flatMap(n=>n.salaryDetails||[]);return a.some(n=>n.cachTinhCu!=="CO_DINH"||n.cachTinhMoi!=="CO_DINH")||new Set(a.map(n=>n.ngayBatDau+"|"+(n.ngayKetThuc||""))).size>1?NaN:a.reduce((n,i)=>n+i.giaTriMoi-i.giaTriCu,0)}return e.changes.reduce((a,n)=>a+k(n.after)-k(n.before),0)};function be(e,a=6){var i,t;const n=[];if(e.title.trim()||n.push("Vui lòng nhập tên quyết định."),(e.types.length!==1||!((i=e.types[0])!=null&&i.trim())||(e.typeCode!==void 0?!/^09\S*$/.test(e.typeCode):!ie.includes(e.types[0])))&&n.push("Chọn đúng một loại quyết định."),!R(e.date)||!R(e.effectiveDate)?n.push("Ngày quyết định và ngày hiệu lực phải hợp lệ."):e.effectiveDate<e.date&&n.push("Ngày hiệu lực không được trước ngày quyết định."),a>=2&&e.scope==="departments"&&!e.departments.length&&n.push("Chọn ít nhất một bộ phận áp dụng."),a>=3&&!e.changes.length&&n.push("Chọn ít nhất một nhân viên."),a>=4)for(const s of e.changes)(!s.after.department||!s.after.position&&s.jobChangeType!=="M")&&n.push(s.employeeId+": thiếu bộ phận hoặc chức vụ mới."),(!R(s.effectiveDate)||s.effectiveDate<(e.apiStatus?e.effectiveDate:e.date))&&n.push(s.employeeId+": ngày hiệu lực không hợp lệ."),!e.apiStatus&&Object.keys(s.after.components).some(o=>!j.some(u=>u.code===o))&&n.push(s.employeeId+": thành phần lương chưa có trong cấu hình mẫu."),(Object.values(s.after.components).some(o=>!Number.isFinite(o)||o<0)||!e.apiStatus&&!(s.after.components.BASE>0))&&n.push(s.employeeId+": lương và phụ cấp phải hợp lệ, lương cơ bản lớn hơn 0."),e.scope==="departments"&&!e.departments.includes(s.before.department)&&!((t=s.exceptionReason)!=null&&t.trim())&&n.push(s.employeeId+": ngoài phạm vi bộ phận đã chọn.");return new Set(e.changes.map(s=>s.employeeId)).size!==e.changes.length&&n.push("Danh sách nhân viên bị trùng."),[...new Set(n)]}function Oe(e,a,n){const i=["Admin","HR Manager","HR Staff"].includes(n.role);if(e.apiStatus){const s=n.role!=="HR Staff"||n.id===e.creatorId;return a==="edit"?i&&s&&["01","03"].includes(e.apiStatus):a==="delete"?i&&s&&e.apiStatus!=="99":a==="submit"?i&&s&&["01","03"].includes(e.apiStatus):a==="issue"?i&&e.apiStatus==="04":a==="approve"?["Admin","Owner","HR Manager"].includes(n.role)&&e.apiStatus==="02":a==="return"?["Admin","Owner","HR Manager"].includes(n.role)&&["02","04"].includes(e.apiStatus):a==="reject"?i&&s&&e.apiStatus!=="99":!1}if(a==="delete"&&e.status!=="Draft")return!1;if(["edit","delete","submit"].includes(a))return i&&["Draft","Returned"].includes(e.status)&&(n.role!=="HR Staff"||e.creatorId===n.id);if(a==="issue")return i&&e.status==="PendingIssue";const t=e.approvals.find(s=>s.state==="Waiting");return!t||!["PendingHOD","PendingHR","PendingBOD"].includes(e.status)?!1:n.role==="Admin"||n.role===t.role&&(t.role!=="HOD"||!!n.department&&n.department===t.department)}const se=h`
  query DecisionDepartments {
    danhSachBoPhan {
      isResults
      message
      data {
        maBoPhan
        tenBoPhan
      }
    }
  }
`,oe=h`
  query DecisionPositions($maBoPhan: String) {
    danhSachChucVu(maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        maChucVu
        tenChucVu
        maBoPhan
      }
    }
  }
`,ue=h`
  query DecisionEmployees($maBoPhan: String) {
    danhSachNhanVien(maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        maNhanVien
        hoTen
        maBoPhan
        tenBoPhan
        maChucVu
        tenChucVu
        trangThaiNhanVien
      }
    }
  }
`;async function B(e,a,n={}){var s;const t=(s=(await A.query({query:e,variables:n,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:s[a];if(!(t!=null&&t.isResults)||!Array.isArray(t.data))throw new Error((t==null?void 0:t.message)||"Không tải được danh mục nhân sự.");return t.data}const F={async decisionTypes(){const a=(await B(te,"danhSachMasterCode",{phanLoai:"09"})).filter(n=>n!==null).map(n=>({code:n.maKey.trim(),name:n.tenGiaTri.trim()})).filter(n=>n.code.startsWith("09")&&n.name);return[...new Map(a.map(n=>[n.code,n])).values()].sort((n,i)=>n.code.localeCompare(i.code))},async departments(){return(await B(se,"danhSachBoPhan")).map(a=>({code:a.maBoPhan.trim(),name:a.tenBoPhan.trim()}))},async positions(e){return(await B(oe,"danhSachChucVu",{maBoPhan:(e==null?void 0:e.trim())||null})).map(n=>({code:n.maChucVu.trim(),name:n.tenChucVu.trim()}))},async employees(e){return(await B(ue,"danhSachNhanVien",{maBoPhan:(e==null?void 0:e.trim())||null})).map(n=>{var i,t,s,o,u;return{id:n.maNhanVien.trim(),name:n.hoTen.trim(),contract:"",salaryLoaded:!1,state:((i=n.trangThaiNhanVien)==null?void 0:i.trim())||"",snapshot:{department:((t=n.tenBoPhan)==null?void 0:t.trim())||"",departmentCode:((s=n.maBoPhan)==null?void 0:s.trim())||"",positionCode:((o=n.maChucVu)==null?void 0:o.trim())||"",position:((u=n.tenChucVu)==null?void 0:u.trim())||"",components:{BASE:0,POSITION:0}}}})}},Y=h`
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
`,C=h`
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
  ${Y}
`,he=h`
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
  ${Y}
`,re=h`
  query Decision($id: ID!) {
    thongTinQuyetDinhNhanSu(id: $id) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${C}
`,ce=h`
  mutation CreateDecision($input: QuyetDinhSaveInput!) {
    taoQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${C}
`,le=h`
  mutation UpdateDecision($input: QuyetDinhUpdateInput!) {
    capNhatQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${C}
`,de=h`
  mutation CancelDecision($input: QuyetDinhStatusInput!) {
    huyQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${C}
`,X=h`
  mutation DecisionStatus($input: QuyetDinhStatusInput!) {
    capNhatTrangThaiQuyetDinhNhanSu(input: $input) {
      isResults
      message
      data {
        ...DecisionDetailFields
      }
    }
  }
  ${C}
`,pe=h`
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
`,ge=h`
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
`,l=_([]),v=_(!1),b=_("");let D=0;const T=new Map,K={"01":"Draft","02":"PendingHR","03":"Returned","04":"PendingIssue","05":"Issued",99:"Cancelled"},d=e=>(e==null?void 0:e.slice(0,10))||"";function O(e){var n;if(!K[e.trangThai])throw new Error("Trạng thái quyết định chưa được hỗ trợ: "+e.trangThai);const a=(e.nhanViens||[]).map(i=>{const t=i.boNhiems[0],s={department:i.tenBoPhan||i.maBoPhan||"",position:i.tenChucVu||i.maChucVu||"",departmentCode:i.maBoPhan,positionCode:i.maChucVu,hasPercentage:i.luongs.some(u=>u.cachTinhCu==="TY_LE"),insuranceCodes:i.luongs.filter(u=>u.tinhDongBHXH).map(u=>u.maThanhPhanLuong||u.thanhPhanLuongId),components:Object.fromEntries(i.luongs.filter(u=>u.cachTinhCu==="CO_DINH").map(u=>[u.maThanhPhanLuong||u.thanhPhanLuongId,u.giaTriCu]))},o={department:(t==null?void 0:t.tenBoPhanMoi)||(t==null?void 0:t.maBoPhanMoi)||s.department,position:t?t.tenChucVuMoi||t.maChucVuMoi||"":s.position,departmentCode:(t==null?void 0:t.maBoPhanMoi)||s.departmentCode,positionCode:t?t.maChucVuMoi||"":s.positionCode,hasPercentage:i.luongs.some(u=>u.cachTinhMoi==="TY_LE"),insuranceCodes:i.luongs.filter(u=>u.tinhDongBHXH).map(u=>u.maThanhPhanLuong||u.thanhPhanLuongId),components:Object.fromEntries(i.luongs.filter(u=>u.cachTinhMoi==="CO_DINH").map(u=>[u.maThanhPhanLuong||u.thanhPhanLuongId,u.giaTriMoi]))};return{employeeId:i.maNhanVien,sourceType:i.nguonDoiTuong,exceptionReason:i.lyDoNgoaiLe,jobChangeType:t==null?void 0:t.loaiBienDong,before:s,after:o,effectiveDate:d(t==null?void 0:t.ngayHieuLuc)||d(e.ngayHieuLuc),employee:{id:i.maNhanVien,name:i.hoTen,contract:"",state:"",salaryLoaded:i.luongs.length>0,snapshot:g(s)},appointmentDetails:g(i.boNhiems),salaryDetails:g(i.luongs)}});return{id:e.id,code:e.soQuyetDinh||"",typeCode:e.loaiQuyetDinh.trim(),types:[e.tenLoaiQuyetDinh||e.loaiQuyetDinh],title:e.tieuDe,date:d(e.ngayQuyetDinh),effectiveDate:d(e.ngayHieuLuc),reason:e.lyDo||"",content:e.ghiChu||"",creatorId:e.createdBy,creator:e.nguoiDeXuat||e.createdBy,status:K[e.trangThai],apiStatus:e.trangThai,rowVersion:e.rowVersion,employeeCount:e.soNhanVien,detailLoaded:Array.isArray(e.nhanViens),revision:0,scope:e.phamViApDung==="ALL"?"hotel":e.phamViApDung==="EMPLOYEE"?"employees":"departments",selectionMethod:e.cachXacDinhDoiTuong,departments:[...new Set(((n=e.boPhans)==null?void 0:n.map(i=>i.tenBoPhan||i.maBoPhan||""))||a.map(i=>i.before.department))],positions:[],contractType:"",employeeState:"",changes:a,approvals:[],attachments:[],events:[{at:e.createdAt,actor:e.createdBy,action:"create",comment:"Tạo quyết định"},...e.updatedAt?[{at:e.updatedAt,actor:e.updatedBy||"",action:"update",comment:"Cập nhật gần nhất"}]:[]],...e.ngayBanHanh?{issueDate:d(e.ngayBanHanh),signer:e.nguoiBanHanh,officialCode:e.soQuyetDinh}:{}}}function z(e){const a=l.value.findIndex(n=>n.id===e.id);return a<0?l.value.unshift(e):l.value[a]=e,g(e)}async function V(e,a,n={}){var s;const t=(s=(await A.query({query:e,variables:n,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:s[a];if(!(t!=null&&t.isResults)||t.data==null)throw new Error((t==null?void 0:t.message)||"QDNS_INTERNAL_ERROR");return t.data}async function f(e,a,n){var s;const t=(s=(await A.mutate({mutation:e,variables:{input:n},errorPolicy:"none"})).data)==null?void 0:s[a];if(!(t!=null&&t.isResults)||t.data==null)throw new Error((t==null?void 0:t.message)||"QDNS_INTERNAL_ERROR");return++D,T.set(t.data.id,(T.get(t.data.id)||0)+1),v.value=!1,z(O(t.data))}function me(e){return{thanhPhanLuongId:e.thanhPhanLuongId,giaTriCu:e.giaTriCu,cachTinhCu:e.cachTinhCu,donViGiaTriCu:e.donViGiaTriCu,mucTinhHangMucCuId:e.mucTinhHangMucCuId||null,giaTriMoi:e.giaTriMoi,cachTinhMoi:e.cachTinhMoi,donViGiaTriMoi:e.donViGiaTriMoi,mucTinhHangMucMoiId:e.mucTinhHangMucMoiId||null,phuongThuc:e.phuongThuc||null,tyLeDieuChinh:e.tyLeDieuChinh??null,nguonGiaTri:e.nguonGiaTri||null,lyDoDieuChinh:e.lyDoDieuChinh||null,ngayBatDau:d(e.ngayBatDau),ngayKetThuc:d(e.ngayKetThuc)||null}}async function ye(e){var t,s;const a=await F.departments(),n=new Map,i=[];for(const o of e.changes){const u=o.after.department===o.before.department,m=a.filter(r=>r.name===o.after.department),y=u&&o.before.departmentCode?o.before.departmentCode:m.length===1?m[0].code:"",U=o.before.department!==o.after.department||o.before.position!==o.after.position,p=g(o.appointmentDetails||[]);if(U||p.length||o.jobChangeType){if(!y)throw new Error(o.employeeId+": chọn bộ phận đích hợp lệ.");n.has(y)||n.set(y,await F.positions(y));const r=n.get(y).filter(J=>J.name===o.after.position),Q=r.length===1?r[0].code:"",L=o.jobChangeType==="M"||((t=p[0])==null?void 0:t.loaiBienDong)==="M"&&!o.after.position;if(!Q&&!L)throw new Error(o.employeeId+": chức danh không thuộc bộ phận đích.");const w={maBoPhanMoi:y,maChucVuMoi:L?null:Q||null,loaiBienDong:o.jobChangeType||(L?"M":u?"B":"D"),ngayHieuLuc:o.effectiveDate,lyDo:((s=p[0])==null?void 0:s.lyDo)||null};p.length?Object.assign(p[0],w):p.push({id:"",...w})}i.push({maNhanVien:o.employeeId,nguonDoiTuong:o.sourceType||e.selectionMethod||(e.scope==="departments"?"B":"N"),lyDoNgoaiLe:o.exceptionReason||null,boNhiems:p.map(r=>({maBoPhanMoi:r.maBoPhanMoi||null,maChucVuMoi:r.maChucVuMoi||null,loaiBienDong:r.loaiBienDong,ngayHieuLuc:d(r.ngayHieuLuc),lyDo:r.lyDo||null})),luongs:(o.salaryDetails||[]).map(me)})}return{soQuyetDinh:e.code.trim()||null,loaiQuyetDinh:e.typeCode,phamViApDung:e.scope==="hotel"?"ALL":e.scope==="employees"?"EMPLOYEE":"DEPARTMENT",cachXacDinhDoiTuong:e.selectionMethod||(e.scope==="departments"?"B":"N"),ngayQuyetDinh:e.date,ngayHieuLuc:e.effectiveDate,tieuDe:e.title.trim(),lyDo:e.reason.trim()||null,ghiChu:e.content.trim()||null,nhanViens:i}}const M={records:W(()=>l.value),loading:v,error:b,get employees(){return[...new Map(l.value.flatMap(e=>e.changes).flatMap(e=>e.employee?[e.employee]:[]).map(e=>[e.id,e])).values()]},async loadList(){const e=++D;v.value=!0,b.value="";try{const a=[],n=new Set;let i=1,t;do{const s=await V(he,"danhSachQuyetDinhNhanSu",{pageIndex:i++,pageSize:100});if(e!==D)return;if(!s.items.length&&a.length<s.totalRecords)throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.");if(!Number.isInteger(s.totalRecords)||s.totalRecords<0||s.pageIndex!==i-1||t!==void 0&&t!==s.totalRecords)throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.");for(const o of s.items){if(n.has(o.id))throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.");n.add(o.id)}if(a.push(...s.items.map(o=>l.value.find(m=>m.id===o.id&&m.rowVersion===o.rowVersion&&m.detailLoaded)||O(o))),t=s.totalRecords,a.length>s.totalRecords)throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.")}while(a.length<t);e===D&&(l.value=a)}catch(a){throw e===D&&(b.value=a instanceof Error?a.message:"Không tải được quyết định."),a}finally{e===D&&(v.value=!1)}},async get(e){const a=(T.get(e)||0)+1;T.set(e,a);const n=await V(re,"thongTinQuyetDinhNhanSu",{id:e});if(T.get(e)!==a){const i=l.value.find(t=>t.id===e);if(i)return g(i)}return z(O(n))},newDraft(e){return{id:"",code:"",title:"",types:[],date:G(),effectiveDate:G(),reason:"",content:"",creatorId:e.id,creator:e.name,status:"Draft",apiStatus:"01",scope:"departments",departments:[],positions:[],contractType:"",employeeState:"",changes:[],approvals:[],attachments:[],events:[],revision:0,detailLoaded:!0}},async saveDraft(e,a){const n=await ye(e);if(e.id&&!e.rowVersion)throw new Error("Thiếu RowVersion. Vui lòng tải lại quyết định.");return e.id?f(le,"capNhatQuyetDinhNhanSu",{...n,id:e.id,rowVersion:e.rowVersion}):f(ce,"taoQuyetDinhNhanSu",n)},async remove(e,a,n){return f(de,"huyQuyetDinhNhanSu",{id:e,rowVersion:a,trangThai:"99"})},async copy(e,a){const n=await this.get(e),i=this.newDraft(a);return this.saveDraft({...n,id:"",code:"",rowVersion:void 0,apiStatus:"01",status:"Draft",date:i.date,effectiveDate:i.effectiveDate,changes:n.changes.map(t=>{var s,o;return{...t,effectiveDate:i.effectiveDate,appointmentDetails:(s=t.appointmentDetails)==null?void 0:s.map(u=>({...u,ngayHieuLuc:i.effectiveDate})),salaryDetails:(o=t.salaryDetails)==null?void 0:o.map(u=>({...u,ngayBatDau:i.effectiveDate,ngayKetThuc:null}))}})},a)},async transition(e,a,n,i,t){return f(X,"capNhatTrangThaiQuyetDinhNhanSu",{id:e,rowVersion:a,trangThai:{submit:"02",approve:"04",return:"03",reject:"99"}[n]})},async issue(e,a,n,i){return f(X,"capNhatTrangThaiQuyetDinhNhanSu",{id:e,rowVersion:a,trangThai:"05"})},employeeSnapshot(e){const a=this.employees.find(n=>n.id===e);if(!a)throw new Error("Không có dữ liệu nhân viên.");return g(a.snapshot)},salaryComponents:()=>V(pe,"danhMucThanhPhanLuongQuyetDinh"),salarySnapshot:(e,a)=>V(ge,"luongNhanVienQuyetDinh",{maNhanVien:e,ngayHieuLuc:a})},De={class:"employee-decisions"},fe={class:"ed-breadcrumb","aria-label":"Đường dẫn"},Te={key:0,class:"ed-note",role:"status"},Ce={key:1,class:"ed-error",role:"alert"},Se={class:"ed-heading"},Ie={class:"font-headline text-headline-lg"},Ne={key:0,class:"font-body text-body-md text-light-on-surface-variant mt-1"},Pe={class:"ed-actions"},Ae=Z({__name:"DecisionPage",props:{title:{},subtitle:{},screen:{}},setup(e){async function a(){try{await M.loadList()}catch{}}return ee(a),(n,i)=>{const t=ne("RouterLink");return P(),S("section",De,[c("nav",fe,[$(t,{to:"/people"},{default:q(()=>[...i[0]||(i[0]=[H("Nhân sự",-1)])]),_:1}),i[2]||(i[2]=c("span",null,"›",-1)),$(t,{to:{name:"decision-dashboard"}},{default:q(()=>[...i[1]||(i[1]=[H("Điều chuyển & quyết định",-1)])]),_:1}),i[3]||(i[3]=c("span",null,"›",-1)),c("span",null,I(e.screen),1)]),N(M).loading.value?(P(),S("p",Te,"Đang tải quyết định...")):E("",!0),N(M).error.value?(P(),S("div",Ce,[H(I(N(ae)(N(M).error.value)),1),c("button",{class:"ed-secondary",onClick:a},"Tải lại")])):E("",!0),c("header",Se,[c("div",null,[c("h1",Ie,I(e.title),1),e.subtitle?(P(),S("p",Ne,I(e.subtitle),1)):E("",!0)]),c("div",Pe,[x(n.$slots,"actions")])]),x(n.$slots,"default")])}}});export{Ae as _,ve as a,Me as b,Oe as c,Le as d,M as e,F as f,Ee as g,g as h,Re as i,G as j,He as s,be as v};
