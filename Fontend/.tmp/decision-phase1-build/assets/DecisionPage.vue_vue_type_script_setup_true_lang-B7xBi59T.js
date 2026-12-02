import{$ as A,Y as h,l as W,r as _,d as Z,I as nn,e as S,f as c,k as $,s as q,t as I,h as L,j as E,g as H,X as x,q as en,o as P}from"./index-DRu-6ds4.js";import{M as an}from"./employee.documents-1gF9bOma.js";const Mn={Draft:"Bản nháp",PendingHOD:"Chờ HOD",PendingHR:"Chờ phê duyệt",PendingBOD:"Chờ BGĐ",PendingIssue:"Đã duyệt",Issued:"Đã ban hành",Returned:"Điều chỉnh quyết định",Rejected:"Từ chối",Cancelled:"Đã hủy"},vn={Draft:"Nháp (01)",PendingHR:"Chờ phê duyệt (02)",Returned:"Điều chỉnh (03)",PendingIssue:"Đã duyệt (04)",Issued:"Ban hành (05)",Cancelled:"Hủy (99)"},tn=["Quyết định tổng hợp","Điều chuyển công tác","Bổ nhiệm chức vụ","Miễn nhiệm chức vụ","Điều chỉnh lương","Điều chỉnh phụ cấp","Điều chỉnh chế độ nhân sự"],j=[{code:"BASE",label:"Lương cơ bản",insurance:!0},{code:"POSITION",label:"Phụ cấp chức vụ",insurance:!0},{code:"LANGUAGE",label:"Phụ cấp ngoại ngữ",insurance:!1},{code:"MEAL",label:"Phụ cấp ăn ca",insurance:!1}],g=n=>JSON.parse(JSON.stringify(n));function G(n=new Date){const a=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(n);return["year","month","day"].map(e=>a.find(i=>i.type===e).value).join("-")}function b(n){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const a=new Date(n+"T00:00:00Z");return!Number.isNaN(a.getTime())&&a.toISOString().slice(0,10)===n}const Ln=n=>n?n.slice(0,10).split("-").reverse().join("/"):"—",En=n=>Number.isFinite(n)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:0}).format(n)+" ₫":"—",k=n=>n.hasPercentage?NaN:Object.values(n.components).reduce((a,e)=>a+e,0),Hn=n=>n.hasPercentage?NaN:n.insuranceCodes?n.insuranceCodes.reduce((a,e)=>a+(n.components[e]||0),0):j.filter(a=>a.insurance).reduce((a,e)=>a+(n.components[e.code]||0),0),bn=n=>{if(n.apiStatus){const a=n.changes.flatMap(e=>e.salaryDetails||[]);return a.some(e=>e.cachTinhCu!=="CO_DINH"||e.cachTinhMoi!=="CO_DINH")||new Set(a.map(e=>e.ngayBatDau+"|"+(e.ngayKetThuc||""))).size>1?NaN:a.reduce((e,i)=>e+i.giaTriMoi-i.giaTriCu,0)}return n.changes.reduce((a,e)=>a+k(e.after)-k(e.before),0)};function Rn(n,a=6){var i,t;const e=[];if(n.title.trim()||e.push("Vui lòng nhập tên quyết định."),(n.types.length!==1||!((i=n.types[0])!=null&&i.trim())||(n.typeCode!==void 0?!/^09\S*$/.test(n.typeCode):!tn.includes(n.types[0])))&&e.push("Chọn đúng một loại quyết định."),!b(n.date)||!b(n.effectiveDate)?e.push("Ngày quyết định và ngày hiệu lực phải hợp lệ."):n.effectiveDate<n.date&&e.push("Ngày hiệu lực không được trước ngày quyết định."),a>=2&&n.scope==="departments"&&!n.departments.length&&e.push("Chọn ít nhất một bộ phận áp dụng."),a>=3&&!n.changes.length&&e.push("Chọn ít nhất một nhân viên."),a>=4)for(const s of n.changes)(!s.after.department||!s.after.position&&s.jobChangeType!=="M")&&e.push(s.employeeId+": thiếu bộ phận hoặc chức vụ mới."),(!b(s.effectiveDate)||s.effectiveDate<(n.apiStatus?n.effectiveDate:n.date))&&e.push(s.employeeId+": ngày hiệu lực không hợp lệ."),!n.apiStatus&&Object.keys(s.after.components).some(o=>!j.some(u=>u.code===o))&&e.push(s.employeeId+": thành phần lương chưa có trong cấu hình mẫu."),(Object.values(s.after.components).some(o=>!Number.isFinite(o)||o<0)||!n.apiStatus&&!(s.after.components.BASE>0))&&e.push(s.employeeId+": lương và phụ cấp phải hợp lệ, lương cơ bản lớn hơn 0."),n.scope==="departments"&&!n.departments.includes(s.before.department)&&!((t=s.exceptionReason)!=null&&t.trim())&&e.push(s.employeeId+": ngoài phạm vi bộ phận đã chọn.");return new Set(n.changes.map(s=>s.employeeId)).size!==n.changes.length&&e.push("Danh sách nhân viên bị trùng."),[...new Set(e)]}function On(n,a,e){const i=["Admin","HR Manager","HR Staff"].includes(e.role);if(n.apiStatus){const s=e.role!=="HR Staff"||e.id===n.creatorId;return a==="edit"?i&&s&&["01","03"].includes(n.apiStatus):a==="delete"?i&&s&&n.apiStatus!=="99":a==="submit"?i&&s&&["01","03"].includes(n.apiStatus):a==="issue"?i&&n.apiStatus==="04":a==="approve"?["Admin","Owner","HR Manager"].includes(e.role)&&n.apiStatus==="02":a==="return"?["Admin","Owner","HR Manager"].includes(e.role)&&["02","04"].includes(n.apiStatus):a==="reject"?i&&s&&n.apiStatus!=="99":!1}if(a==="delete"&&n.status!=="Draft")return!1;if(["edit","delete","submit"].includes(a))return i&&["Draft","Returned"].includes(n.status)&&(e.role!=="HR Staff"||n.creatorId===e.id);if(a==="issue")return i&&n.status==="PendingIssue";const t=n.approvals.find(s=>s.state==="Waiting");return!t||!["PendingHOD","PendingHR","PendingBOD"].includes(n.status)?!1:e.role==="Admin"||e.role===t.role&&(t.role!=="HOD"||!!e.department&&e.department===t.department)}const sn=h`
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
`,on=h`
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
`,un=h`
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
`;async function N(n,a,e={}){var s;const t=(s=(await A.query({query:n,variables:e,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:s[a];if(!(t!=null&&t.isResults)||!Array.isArray(t.data))throw new Error((t==null?void 0:t.message)||"Không tải được danh mục nhân sự.");return t.data}const F={async decisionTypes(){const a=(await N(an,"danhSachMasterCode",{phanLoai:"09"})).filter(e=>e!==null).map(e=>({code:e.maKey.trim(),name:e.tenGiaTri.trim()})).filter(e=>e.code.startsWith("09")&&e.name);return[...new Map(a.map(e=>[e.code,e])).values()].sort((e,i)=>e.code.localeCompare(i.code))},async departments(){return(await N(sn,"danhSachBoPhan")).map(a=>({code:a.maBoPhan.trim(),name:a.tenBoPhan.trim()}))},async positions(n){return(await N(on,"danhSachChucVu",{maBoPhan:(n==null?void 0:n.trim())||null})).map(e=>({code:e.maChucVu.trim(),name:e.tenChucVu.trim()}))},async employees(n){return(await N(un,"danhSachNhanVien",{maBoPhan:(n==null?void 0:n.trim())||null})).map(e=>{var i,t,s,o,u;return{id:e.maNhanVien.trim(),name:e.hoTen.trim(),contract:"",salaryLoaded:!1,state:((i=e.trangThaiNhanVien)==null?void 0:i.trim())||"",snapshot:{department:((t=e.tenBoPhan)==null?void 0:t.trim())||"",departmentCode:((s=e.maBoPhan)==null?void 0:s.trim())||"",positionCode:((o=e.maChucVu)==null?void 0:o.trim())||"",position:((u=e.tenChucVu)==null?void 0:u.trim())||"",components:{BASE:0,POSITION:0}}}})}},Y=h`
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
`,hn=h`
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
`,rn=h`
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
`,cn=h`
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
`,ln=h`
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
`,dn=h`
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
`,K=h`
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
`,pn=h`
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
`,gn=h`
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
`,l=_([]),M=_(!1),R=_("");let D=0;const T=new Map,X={"01":"Draft","02":"PendingHR","03":"Returned","04":"PendingIssue","05":"Issued",99:"Cancelled"},d=n=>(n==null?void 0:n.slice(0,10))||"";function O(n){var e;if(!X[n.trangThai])throw new Error("Trạng thái quyết định chưa được hỗ trợ: "+n.trangThai);const a=(n.nhanViens||[]).map(i=>{const t=i.boNhiems[0],s={department:i.tenBoPhan||i.maBoPhan||"",position:i.tenChucVu||i.maChucVu||"",departmentCode:i.maBoPhan,positionCode:i.maChucVu,hasPercentage:i.luongs.some(u=>u.cachTinhCu==="TY_LE"),insuranceCodes:i.luongs.filter(u=>u.tinhDongBHXH).map(u=>u.maThanhPhanLuong||u.thanhPhanLuongId),components:Object.fromEntries(i.luongs.filter(u=>u.cachTinhCu==="CO_DINH").map(u=>[u.maThanhPhanLuong||u.thanhPhanLuongId,u.giaTriCu]))},o={department:(t==null?void 0:t.tenBoPhanMoi)||(t==null?void 0:t.maBoPhanMoi)||s.department,position:t?t.tenChucVuMoi||t.maChucVuMoi||"":s.position,departmentCode:(t==null?void 0:t.maBoPhanMoi)||s.departmentCode,positionCode:t?t.maChucVuMoi||"":s.positionCode,hasPercentage:i.luongs.some(u=>u.cachTinhMoi==="TY_LE"),insuranceCodes:i.luongs.filter(u=>u.tinhDongBHXH).map(u=>u.maThanhPhanLuong||u.thanhPhanLuongId),components:Object.fromEntries(i.luongs.filter(u=>u.cachTinhMoi==="CO_DINH").map(u=>[u.maThanhPhanLuong||u.thanhPhanLuongId,u.giaTriMoi]))};return{employeeId:i.maNhanVien,sourceType:i.nguonDoiTuong,exceptionReason:i.lyDoNgoaiLe,jobChangeType:t==null?void 0:t.loaiBienDong,before:s,after:o,effectiveDate:d(t==null?void 0:t.ngayHieuLuc)||d(n.ngayHieuLuc),employee:{id:i.maNhanVien,name:i.hoTen,contract:"",state:"",salaryLoaded:i.luongs.length>0,snapshot:g(s)},appointmentDetails:g(i.boNhiems),salaryDetails:g(i.luongs)}});return{id:n.id,code:n.soQuyetDinh||"",typeCode:n.loaiQuyetDinh.trim(),types:[n.tenLoaiQuyetDinh||n.loaiQuyetDinh],title:n.tieuDe,date:d(n.ngayQuyetDinh),effectiveDate:d(n.ngayHieuLuc),reason:n.lyDo||"",content:n.ghiChu||"",creatorId:n.createdBy,creator:n.nguoiDeXuat||n.createdBy,status:X[n.trangThai],apiStatus:n.trangThai,rowVersion:n.rowVersion,employeeCount:n.soNhanVien,detailLoaded:Array.isArray(n.nhanViens),revision:0,scope:n.phamViApDung==="ALL"?"hotel":n.phamViApDung==="EMPLOYEE"?"employees":"departments",selectionMethod:n.cachXacDinhDoiTuong,departments:[...new Set(((e=n.boPhans)==null?void 0:e.map(i=>i.tenBoPhan||i.maBoPhan||""))||a.map(i=>i.before.department))],positions:[],contractType:"",employeeState:"",changes:a,approvals:[],attachments:[],events:[{at:n.createdAt,actor:n.createdBy,action:"create",comment:"Tạo quyết định"},...n.updatedAt?[{at:n.updatedAt,actor:n.updatedBy||"",action:"update",comment:"Cập nhật gần nhất"}]:[]],...n.ngayBanHanh?{issueDate:d(n.ngayBanHanh),signer:n.nguoiBanHanh,officialCode:n.soQuyetDinh}:{}}}function z(n){const a=l.value.findIndex(e=>e.id===n.id);return a<0?l.value.unshift(n):l.value[a]=n,g(n)}async function B(n,a,e={}){var s;const t=(s=(await A.query({query:n,variables:e,fetchPolicy:"no-cache",errorPolicy:"none"})).data)==null?void 0:s[a];if(!(t!=null&&t.isResults)||t.data==null)throw new Error((t==null?void 0:t.message)||"Không tải được quyết định nhân sự.");return t.data}async function f(n,a,e){var s;const t=(s=(await A.mutate({mutation:n,variables:{input:e},errorPolicy:"none"})).data)==null?void 0:s[a];if(!(t!=null&&t.isResults)||t.data==null)throw new Error((t==null?void 0:t.message)||"Không lưu được quyết định nhân sự.");return++D,T.set(t.data.id,(T.get(t.data.id)||0)+1),M.value=!1,z(O(t.data))}function mn(n){return{thanhPhanLuongId:n.thanhPhanLuongId,giaTriCu:n.giaTriCu,cachTinhCu:n.cachTinhCu,donViGiaTriCu:n.donViGiaTriCu,mucTinhHangMucCuId:n.mucTinhHangMucCuId||null,giaTriMoi:n.giaTriMoi,cachTinhMoi:n.cachTinhMoi,donViGiaTriMoi:n.donViGiaTriMoi,mucTinhHangMucMoiId:n.mucTinhHangMucMoiId||null,phuongThuc:n.phuongThuc||null,tyLeDieuChinh:n.tyLeDieuChinh??null,nguonGiaTri:n.nguonGiaTri||null,lyDoDieuChinh:n.lyDoDieuChinh||null,ngayBatDau:d(n.ngayBatDau),ngayKetThuc:d(n.ngayKetThuc)||null}}async function yn(n){var t,s;const a=await F.departments(),e=new Map,i=[];for(const o of n.changes){const u=o.after.department===o.before.department,m=a.filter(r=>r.name===o.after.department),y=u&&o.before.departmentCode?o.before.departmentCode:m.length===1?m[0].code:"",U=o.before.department!==o.after.department||o.before.position!==o.after.position,p=g(o.appointmentDetails||[]);if(U||p.length||o.jobChangeType){if(!y)throw new Error(o.employeeId+": chọn bộ phận đích hợp lệ.");e.has(y)||e.set(y,await F.positions(y));const r=e.get(y).filter(J=>J.name===o.after.position),w=r.length===1?r[0].code:"",v=o.jobChangeType==="M"||((t=p[0])==null?void 0:t.loaiBienDong)==="M"&&!o.after.position;if(!w&&!v)throw new Error(o.employeeId+": chức danh không thuộc bộ phận đích.");const Q={maBoPhanMoi:y,maChucVuMoi:v?null:w||null,loaiBienDong:o.jobChangeType||(v?"M":u?"B":"D"),ngayHieuLuc:o.effectiveDate,lyDo:((s=p[0])==null?void 0:s.lyDo)||null};p.length?Object.assign(p[0],Q):p.push({id:"",...Q})}i.push({maNhanVien:o.employeeId,nguonDoiTuong:o.sourceType||n.selectionMethod||(n.scope==="departments"?"B":"N"),lyDoNgoaiLe:o.exceptionReason||null,boNhiems:p.map(r=>({maBoPhanMoi:r.maBoPhanMoi||null,maChucVuMoi:r.maChucVuMoi||null,loaiBienDong:r.loaiBienDong,ngayHieuLuc:d(r.ngayHieuLuc),lyDo:r.lyDo||null})),luongs:(o.salaryDetails||[]).map(mn)})}return{soQuyetDinh:n.code.trim()||null,loaiQuyetDinh:n.typeCode,phamViApDung:n.scope==="hotel"?"ALL":n.scope==="employees"?"EMPLOYEE":"DEPARTMENT",cachXacDinhDoiTuong:n.selectionMethod||(n.scope==="departments"?"B":"N"),ngayQuyetDinh:n.date,ngayHieuLuc:n.effectiveDate,tieuDe:n.title.trim(),lyDo:n.reason.trim()||null,ghiChu:n.content.trim()||null,nhanViens:i}}const V={records:W(()=>l.value),loading:M,error:R,get employees(){return[...new Map(l.value.flatMap(n=>n.changes).flatMap(n=>n.employee?[n.employee]:[]).map(n=>[n.id,n])).values()]},async loadList(){const n=++D;M.value=!0,R.value="";try{const a=[],e=new Set;let i=1,t;do{const s=await B(hn,"danhSachQuyetDinhNhanSu",{pageIndex:i++,pageSize:100});if(n!==D)return;if(!s.items.length&&a.length<s.totalRecords)throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.");if(!Number.isInteger(s.totalRecords)||s.totalRecords<0||s.pageIndex!==i-1||t!==void 0&&t!==s.totalRecords)throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.");for(const o of s.items){if(e.has(o.id))throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.");e.add(o.id)}if(a.push(...s.items.map(o=>l.value.find(m=>m.id===o.id&&m.rowVersion===o.rowVersion&&m.detailLoaded)||O(o))),t=s.totalRecords,a.length>s.totalRecords)throw new Error("Danh sách quyết định đã thay đổi. Vui lòng tải lại.")}while(a.length<t);n===D&&(l.value=a)}catch(a){throw n===D&&(R.value=a instanceof Error?a.message:"Không tải được quyết định."),a}finally{n===D&&(M.value=!1)}},async get(n){const a=(T.get(n)||0)+1;T.set(n,a);const e=await B(rn,"thongTinQuyetDinhNhanSu",{id:n});if(T.get(n)!==a){const i=l.value.find(t=>t.id===n);if(i)return g(i)}return z(O(e))},newDraft(n){return{id:"",code:"",title:"",types:[],date:G(),effectiveDate:G(),reason:"",content:"",creatorId:n.id,creator:n.name,status:"Draft",apiStatus:"01",scope:"departments",departments:[],positions:[],contractType:"",employeeState:"",changes:[],approvals:[],attachments:[],events:[],revision:0,detailLoaded:!0}},async saveDraft(n,a){const e=await yn(n);if(n.id&&!n.rowVersion)throw new Error("Thiếu RowVersion. Vui lòng tải lại quyết định.");return n.id?f(ln,"capNhatQuyetDinhNhanSu",{...e,id:n.id,rowVersion:n.rowVersion}):f(cn,"taoQuyetDinhNhanSu",e)},async remove(n,a,e){return f(dn,"huyQuyetDinhNhanSu",{id:n,rowVersion:a,trangThai:"99"})},async copy(n,a){const e=await this.get(n),i=this.newDraft(a);return this.saveDraft({...e,id:"",code:"",rowVersion:void 0,apiStatus:"01",status:"Draft",date:i.date,effectiveDate:i.effectiveDate,changes:e.changes.map(t=>{var s,o;return{...t,effectiveDate:i.effectiveDate,appointmentDetails:(s=t.appointmentDetails)==null?void 0:s.map(u=>({...u,ngayHieuLuc:i.effectiveDate})),salaryDetails:(o=t.salaryDetails)==null?void 0:o.map(u=>({...u,ngayBatDau:i.effectiveDate,ngayKetThuc:null}))}})},a)},async transition(n,a,e,i,t){return f(K,"capNhatTrangThaiQuyetDinhNhanSu",{id:n,rowVersion:a,trangThai:{submit:"02",approve:"04",return:"03",reject:"99"}[e]})},async issue(n,a,e,i){return f(K,"capNhatTrangThaiQuyetDinhNhanSu",{id:n,rowVersion:a,trangThai:"05"})},employeeSnapshot(n){const a=this.employees.find(e=>e.id===n);if(!a)throw new Error("Không có dữ liệu nhân viên.");return g(a.snapshot)},salaryComponents:()=>B(pn,"danhMucThanhPhanLuongQuyetDinh"),salarySnapshot:(n,a)=>B(gn,"luongNhanVienQuyetDinh",{maNhanVien:n,ngayHieuLuc:a})},Dn={class:"employee-decisions"},fn={class:"ed-breadcrumb","aria-label":"Đường dẫn"},Tn={key:0,class:"ed-note",role:"status"},Cn={key:1,class:"ed-error",role:"alert"},Sn={class:"ed-heading"},In={class:"font-headline text-headline-lg"},Pn={key:0,class:"font-body text-body-md text-light-on-surface-variant mt-1"},Nn={class:"ed-actions"},An=Z({__name:"DecisionPage",props:{title:{},subtitle:{},screen:{}},setup(n){async function a(){try{await V.loadList()}catch{}}return nn(a),(e,i)=>{const t=en("RouterLink");return P(),S("section",Dn,[c("nav",fn,[$(t,{to:"/people"},{default:q(()=>[...i[0]||(i[0]=[H("Nhân sự",-1)])]),_:1}),i[2]||(i[2]=c("span",null,"›",-1)),$(t,{to:{name:"decision-dashboard"}},{default:q(()=>[...i[1]||(i[1]=[H("Điều chuyển & quyết định",-1)])]),_:1}),i[3]||(i[3]=c("span",null,"›",-1)),c("span",null,I(n.screen),1)]),L(V).loading.value?(P(),S("p",Tn,"Đang tải quyết định...")):E("",!0),L(V).error.value?(P(),S("div",Cn,[H(I(L(V).error.value),1),c("button",{class:"ed-secondary",onClick:a},"Tải lại")])):E("",!0),c("header",Sn,[c("div",null,[c("h1",In,I(n.title),1),n.subtitle?(P(),S("p",Pn,I(n.subtitle),1)):E("",!0)]),c("div",Nn,[x(e.$slots,"actions")])]),x(e.$slots,"default")])}}});export{An as _,vn as a,Mn as b,On as c,Ln as d,V as e,F as f,En as g,g as h,bn as i,G as j,Hn as s,Rn as v};
