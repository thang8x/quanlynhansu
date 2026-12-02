import{ap as Jn,an as qn,d as zn,a as Me,p as se,c as pe,r as y,E as ge,K as me,o as l,e as a,f as n,x as Tn,_ as Z,j as _,F as I,g as P,t as e,k as L,B as an,H as xn,v as q,C as Un,h as C,w as jn,n as hn,s as on,M as Hn,l as A,P as Xn,O as cn,A as Nn,J as te,ar as He,R as Ge,L as je,as as Xe,at as de,au as le,q as Je}from"./index-pGmJEpoo.js";import{a as We}from"./attendance-BLj2zPj1.js";import{s as Qe}from"./index-oP5U-j0Q.js";import{s as Ce}from"./index-D-rJ6jqo.js";import{e as On,p as we,l as ve,g as Ze,u as Ye,P as nt,c as et}from"./PeriodStatusTag-Deo6E4Vz.js";import{g as Ne,s as tt}from"./schedule-shift.service-CcIs6PuH.js";import{_ as ye}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as lt,a as at,b as ot,c as ce,d as it}from"./index-Ch76yii1.js";import{s as st}from"./index-xOQ32TOl.js";import{e as rt}from"./employee.service-BcmLK43k.js";import{u as ut}from"./useToast-C6xm33ja.js";import{p as dt}from"./privateApi-CaQ96nbB.js";import{_ as Te,n as Gn,r as Mn,a as ct,b as ht,m as pt}from"./reports-BqZAOBn7.js";import{d as gt,s as mt}from"./report-download-0_6DZBTM.js";import"./index-wzxzcwH0.js";import"./index-BaM8kmYL.js";import"./index-Gku68yJ3.js";import"./index-Bw4otrcB.js";import"./employee.documents-DwyNyc1p.js";async function ae(t,h){var D;const s={batch:"tinhChamCongHangLoat",month:"chamCongThang",day:"tinhChamCongNgayTheoNhanVien"}[h.kind],i=h.kind==="day"?", ngayChamCong: "+JSON.stringify(h.date):"",p=h.kind==="month"?`, nam: ${JSON.stringify(h.year??null)}, thang: ${JSON.stringify(h.month??null)}, giaTriDaDuyet: null, maNhanVien: ${JSON.stringify(h.employeeCode??null)}`:"",{data:x}=await Jn.mutate({mutation:qn(`mutation RunAttendanceCalculation {
      ${s}(input: { kyChamCongId: ${On(t)}${i}${p} }) {
        isResults message data { result msg }
      }
    }`),errorPolicy:"none"}),S=x==null?void 0:x[s];if(!S)throw new Error("Không nhận được kết quả chấm công.");return{...S,message:((D=S.data)==null?void 0:D.msg)||S.message||"Máy chủ đã trả kết quả chấm công."}}const vt=qn`
  fragment DailyAttendanceFields on BangChamCongNgayDto {
    id
    kyChamCongId
    bangPhanCaId
    ngayChamCong
    maNhanVien
    maBoPhan
    maChucVu
    maCa
    loaiCa
    gioBatDauCa
    gioKetThucCa
    ngayGioVaoThucTe
    ngayGioRaThucTe
    quaDem
    soLanQuet
    soPhutTieuChuan
    soPhutLamViec
    soPhutVaoTre
    soPhutVeSom
    soPhutTangCa
    soPhutQuaDem
    nghiPhepHuongLuong
    nghiPhepKhongLuong
    nghiPhepBu
    ngayLe
    ngayCuoiTuan
    locked
    trangThaiCong
    chinhSuaCongLan
    ngayCapNhatLaiCong
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;function $e(t,h){if(!(t!=null&&t.isResults)||t.data==null)throw new Error((t==null?void 0:t.message)||h);return t.data}async function yt(t,h,s,i){const p=t.periodId?On(t.periodId):null,x={kyChamCongId:p===null?null:Number(p),maBoPhan:t.department.trim()||null,tuNgay:t.fromDate||null,denNgay:t.toDate||null,trangThaiCong:t.status.trim()||null,pageIndex:h,pageSize:s};if(!Number.isSafeInteger(h)||h<1||!Number.isSafeInteger(s)||s<1)throw new Error("Thông tin phân trang không hợp lệ.");const S=p!==null&&!Number.isSafeInteger(x.kyChamCongId),D=S?"{"+Object.entries(x).map(([N,B])=>N+":"+(N==="kyChamCongId"?p:JSON.stringify(B))).join(",")+"}":"$input",w=qn`
    query DanhSachChamCongNgay ${S?"":"($input: ChamCongNgayFilterInput!)"} {
      danhSachChamCongNgay(input: ${D}) {
        isResults message
        data {
          pageIndex pageSize totalRecords totalPages
          items {
            id kyChamCongId ngayChamCong maNhanVien ho tenDem ten maBoPhan tenBoPhan
            maChucVu tenChucVu maCa tenCa kyHieuCa gioBatDau gioKetThuc
            ngayGioVaoThucTe ngayGioRaThucTe soLanQuet soPhutLamViec soPhutVaoTre
            soPhutVeSom trangThaiCong locked
          }
        }
      }
    }
  `,{data:k}=await Jn.query({query:w,variables:S?void 0:{input:x},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:i},queryDeduplication:!1}});return $e(k==null?void 0:k.danhSachChamCongNgay,"Không thể tải bảng chấm công ngày.")}async function bt(t,h){const s=qn`
    query DailyAttendanceDetail {
      chiTietBangChamCongNgay(id: ${On(t)}) {
        isResults message data { ...DailyAttendanceFields }
      }
    }
    ${vt}
  `,{data:i}=await Jn.query({query:s,fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:h},queryDeduplication:!1}});return $e(i==null?void 0:i.chiTietBangChamCongNgay,"Không thể tải chi tiết bảng chấm công ngày.")}const Fn={NORMAL:{label:"Đủ ca",bg:"#ECFDF5",text:"#065F46",border:"#A7F3D0",abnormal:!1},LEAVE_VACATION:{label:"Nghỉ lễ",bg:"#EFF6FF",text:"#1E40AF",border:"#BFDBFE",abnormal:!1},LEAVE_NORMAL:{label:"Nghỉ phép",bg:"#F5F3FF",text:"#5B21B6",border:"#DDD6FE",abnormal:!1},WORK_IN_VACATION:{label:"Làm việc trong lễ",bg:"#ECFEFF",text:"#155E75",border:"#A5F3FC",abnormal:!1},HALF_WORK:{label:"Nửa công",bg:"#FFFBEB",text:"#92400E",border:"#FDE68A",abnormal:!1},LEAVE_ABNORMAL:{label:"Nghỉ bất thường",bg:"#FFF1F2",text:"#9F1239",border:"#FECDD3",abnormal:!0},ATTENDANCE_ABNORMAL:{label:"Công bất thường",bg:"#FEF2F2",text:"#991B1B",border:"#FECACA",abnormal:!0},CHECK_YOUR_LOG_WORK:{label:"Cần kiểm tra log công",bg:"#FFF7ED",text:"#9A3412",border:"#FED7AA",abnormal:!0}},ft={label:"Chưa có dữ liệu",bg:"#F8FAFC",text:"#475569",border:"#E2E8F0",abnormal:!1},vn=t=>t?Fn[t.trangThaiCong||""]||Fn.ATTENDANCE_ABNORMAL:ft,oe=t=>t?[t.ho,t.tenDem,t.ten].filter(Boolean).join(" ").trim()||t.hoTen||t.maNhanVien:"";function Kn(t){const h=t.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(h)||!Number.isFinite(Date.parse(h+"T12:00:00Z"))||new Date(h+"T12:00:00Z").toISOString().slice(0,10)!==h)throw new Error("Ngày chấm công không hợp lệ: "+t);return h}const rn=t=>t?Kn(t).split("-").reverse().join("/"):"—";function xt(t,h){const s=new Date(Date.UTC(t,h-1,1));s.setUTCFullYear(t);const i=(s.getUTCDay()+6)%7,p=new Date(s);return p.setUTCMonth(p.getUTCMonth()+1),p.setUTCDate(0),Array.from({length:Math.ceil((i+p.getUTCDate())/7)*7},(x,S)=>{const D=S-i+1;return D<1||D>p.getUTCDate()?null:String(t).padStart(4,"0")+"-"+String(h).padStart(2,"0")+"-"+String(D).padStart(2,"0")})}function kt(t,h){const s=new Map;for(const i of t){const p=Kn(i.ngayChamCong);if(s.has(p))throw new Error("Có nhiều bản ghi công cùng ngày "+rn(p)+".");s.set(p,i)}return s}const ie=(t,h=!1)=>typeof t=="number"&&Number.isFinite(t)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2}).format(h?t/60:t):"—",Ct=[{key:"soNgayCongChuan",label:"Công chuẩn",visible:!0},{key:"soNgayCongThucTe",label:"Công thực tế",visible:!0},{key:"soNgayNghiHuongLuong",label:"Nghỉ có lương",visible:!0},{key:"soNgayNghiKhongHuongLuong",label:"Nghỉ không lương",visible:!0},{key:"tongSoNgayHuongLuong",label:"Công hưởng lương",visible:!0},{key:"soNgayDiMuon",label:"Ngày đi muộn",visible:!1},{key:"soPhutDiMuon",label:"Phút đi muộn",visible:!1},{key:"soNgayVeSom",label:"Ngày về sớm",visible:!1},{key:"soPhutVeSom",label:"Phút về sớm",visible:!1},{key:"soPhutTangCa",label:"Giờ tăng ca",visible:!1,hours:!0},{key:"soNgayTangCa",label:"Ngày tăng ca",visible:!1},{key:"soPhutQuaDem",label:"Phút qua đêm",visible:!1},{key:"soNgayNghi",label:"Tổng ngày nghỉ",visible:!1},{key:"soNgayNghiChinhSach",label:"Ngày nghỉ chính sách",visible:!1},{key:"soNgayNghiBu",label:"Ngày nghỉ bù",visible:!1}],Pe=(t,h)=>JSON.stringify([t,Kn(h)]);function wt(t,h){const s=new Map;for(const i of t){if(h&&i.maNhanVien!==h)throw new Error("API trả dữ liệu của nhân viên khác.");const p=Pe(i.maNhanVien,i.ngayChamCong);if(s.has(p))throw new Error("Có nhiều bản ghi công của nhân viên "+i.maNhanVien+" trong ngày "+rn(i.ngayChamCong)+".");s.set(p,i)}return s}const Nt={class:"daily-attendance","aria-labelledby":"daily-attendance-heading"},Tt={class:"daily-heading"},$t={key:0,class:"daily-notice",role:"status"},Pt={key:0,class:"daily-notice daily-error",role:"alert"},St=["disabled"],Vt=["value"],Dt=["value"],Bt=["value"],_t={key:1,class:"daily-notice daily-error",role:"alert"},Et=["role"],Lt={key:0},At=["aria-busy"],Rt={class:"daily-heading daily-results-header"},It={key:0},Ft={key:0,class:"daily-state",role:"status"},Ot={key:1,class:"daily-notice daily-error",role:"alert"},Kt={key:2,class:"daily-state"},zt={key:3,class:"daily-table-scroll",role:"region","aria-label":"Bảng công ngày, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},Ut={class:"daily-table"},qt={class:"daily-date"},Mt={scope:"row",class:"daily-code"},Ht={class:"daily-number"},Gt={class:"daily-number"},jt={class:"daily-number"},Xt={class:"daily-number"},Jt=["checked","disabled"],Wt=["checked","disabled"],Qt=["disabled"],Zt=["value"],Yt={key:0,role:"status"},nl={class:"daily-dialog-actions"},el={key:0,role:"status"},tl={key:1,class:"daily-notice daily-error",role:"alert"},ll={key:2,class:"daily-dialog"},al={class:"daily-detail-fields"},ol={key:0},il=zn({__name:"AttendanceListView",setup(t){const h=Me(),s=se(),i=pe(),p=A(()=>(h.role==="Admin"||h.role==="HR Staff")&&s.can("attendance")),x=A(()=>p.value&&s.can("attendance","edit")),S=y(20),D=y(S.value),w=Xn({periodId:"",fromDate:"",toDate:"",department:"",status:""}),k=y(),N=y([]),B=y([]),R=y(!1),H=y(""),F=y([]),Y=y(1),K=y(0),tn=y(!1),pn=y(""),ln=y("");let j,nn,X=!1;const T=y(!1),sn=y("day"),mn=y(""),un=y(v()),G=y(!1),en=y(),bn=y(!1),kn=y(!1),yn=y(""),fn=y(),W=y(),b=A(()=>new Map(B.value.map(({code:g,name:r})=>[g,r]))),u=A(()=>N.value.find(g=>String(g.id)===w.periodId)),f=A(()=>N.value.filter(g=>(g.trangThai==="O"||g.trangThai==="R")&&(sn.value==="batch"||E(g,un.value)))),O=A(()=>f.value.find(g=>String(g.id)===mn.value));function U(g){var r;return g?((r=Fn[g])==null?void 0:r.label)||g:"—"}const $=A(()=>{const g=k.value;if(!g)return"";const r=N.value.find(J=>String(J.id)===g.periodId),d=g.fromDate&&g.toDate?g.fromDate===g.toDate?V(g.fromDate):V(g.fromDate)+" – "+V(g.toDate):g.fromDate?"Từ "+V(g.fromDate):g.toDate?"Đến "+V(g.toDate):"";return[r?Q(r):g.periodId||"Tất cả kỳ",d,g.department?Pn(g.department):"",g.status?U(g.status):""].filter(Boolean).join(" · ")});function v(){const g=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date);return["year","month","day"].map(r=>{var d;return(d=g.find(J=>J.type===r))==null?void 0:d.value}).join("-")}function V(g){return g?g.slice(0,10).split("-").reverse().join("/"):"—"}function $n(g,r){if(!g)return"—";const d=g.slice(11,16);return g.slice(0,10)===(r==null?void 0:r.slice(0,10))?d:V(g)+" "+d}function E(g,r){return g.tuNgay.slice(0,10)<=r&&r<=g.denNgay.slice(0,10)}function Q(g){return g.maKy||String(g.thang).padStart(2,"0")+"/"+g.nam}function Dn(g){return Q(g)+" · "+V(g.tuNgay)+" – "+V(g.denNgay)}function Pn(g){return g?b.value.get(g)||g:"—"}async function Sn(g=1){if(!k.value||X)return;const r=k.value;j==null||j.abort();const d=new AbortController;j=d,tn.value=!0,pn.value="";try{const J=await yt(r,g,S.value,d.signal);if(d.signal.aborted)return;F.value=J.items,Y.value=J.pageIndex,D.value=J.pageSize>0?J.pageSize:S.value,K.value=Number(J.totalRecords)}catch(J){d.signal.aborted||(pn.value=cn(J))}finally{d.signal.aborted||(tn.value=!1)}}function Bn(){if(ln.value="",w.fromDate&&w.toDate&&w.toDate<w.fromDate){ln.value="Đến ngày phải từ ngày bắt đầu trở đi.";return}const g=u.value;if(g&&[w.fromDate,w.toDate].some(r=>r&&!E(g,r))){ln.value="Khoảng ngày chấm công nằm ngoài kỳ đã chọn.";return}k.value={...w},F.value=[],K.value=0,Y.value=1,Sn()}async function _n(){R.value=!0,H.value="";try{const g=await ve({nam:null,thang:null,trangThai:null});X||(N.value=g)}catch(g){X||(H.value=cn(g))}finally{X||(R.value=!1)}}ge(async()=>{if(!p.value||(Ne().then(gn=>{X||(B.value=gn)}).catch(()=>{}),await _n(),X||k.value))return;const g=i.query.date,r=typeof g=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(g)?g:"",d=r?N.value.filter(gn=>E(gn,r)):[],J=d.length===1?d[0]:void 0;w.periodId=J?String(J.id):"",w.fromDate=r,w.toDate=r,Bn()});function Vn(){const g=u.value;g&&(w.fromDate&&!E(g,w.fromDate)&&(w.fromDate=""),w.toDate&&!E(g,w.toDate)&&(w.toDate=""))}function En(g){sn.value=g;const d=f.value.find(J=>{var gn;return String(J.id)===((gn=k.value)==null?void 0:gn.periodId)})??(f.value.length===1?f.value[0]:void 0);mn.value=d?String(d.id):""}function An(){un.value=v(),En("day"),T.value=!0}async function Wn(){var gn;const g=O.value;if(!x.value||!g||G.value)return;const r=String(g.id),d=sn.value==="day"?{kind:"day",date:un.value}:{kind:"batch"},J=d.kind==="day"?V(d.date):Q(g);G.value=!0,en.value=void 0;try{const z=await ae(r,d);if(X)return;en.value={success:z.isResults,scope:J,message:z.isResults?z.message:cn(z.message),code:(gn=z.data)==null?void 0:gn.result}}catch(z){if(X)return;en.value={success:!1,scope:J,message:cn(z)}}finally{if(!X){G.value=!1,T.value=!1;const z=d.kind==="day"?d.date:"";Object.assign(w,{periodId:r,fromDate:z,toDate:z,department:"",status:""}),Bn()}}}async function Ln(g){nn==null||nn.abort();const r=new AbortController;nn=r,fn.value=g,bn.value=!0,kn.value=!0,yn.value="",W.value=void 0;try{const d=await bt(g,r.signal);r.signal.aborted||(W.value=d)}catch(d){r.signal.aborted||(yn.value=cn(d))}finally{r.signal.aborted||(kn.value=!1)}}function Rn(){bn.value=!1,nn==null||nn.abort()}return me(()=>{X=!0,j==null||j.abort(),nn==null||nn.abort()}),(g,r)=>(l(),a("section",Nt,[n("header",Tt,[r[13]||(r[13]=n("h1",{id:"daily-attendance-heading"},"Bảng chấm công ngày",-1)),x.value?(l(),Tn(Z,{key:0,label:"Chấm công ngày",icon:"pi pi-calculator",loading:G.value,disabled:R.value||G.value,onClick:An},null,8,["loading","disabled"])):_("",!0)]),p.value?(l(),a(I,{key:1},[H.value?(l(),a("p",Pt,[P(" Không thể tải danh sách kỳ. "+e(H.value)+" ",1),L(Z,{label:"Tải lại kỳ",text:"",disabled:R.value,onClick:_n},null,8,["disabled"])])):_("",!0),n("form",{class:"daily-filters",onSubmit:jn(Bn,["prevent"])},[n("label",null,[r[15]||(r[15]=n("span",null,"Kỳ công",-1)),an(n("select",{"onUpdate:modelValue":r[0]||(r[0]=d=>w.periodId=d),disabled:R.value,onChange:Vn},[r[14]||(r[14]=n("option",{value:""},"Tất cả kỳ",-1)),(l(!0),a(I,null,q(N.value,d=>(l(),a("option",{key:d.id,value:String(d.id)},e(Dn(d)),9,Vt))),128))],40,St),[[xn,w.periodId]])]),n("label",null,[r[16]||(r[16]=n("span",null,"Từ ngày",-1)),an(n("input",{"onUpdate:modelValue":r[1]||(r[1]=d=>w.fromDate=d),type:"date"},null,512),[[Un,w.fromDate]])]),n("label",null,[r[17]||(r[17]=n("span",null,"Đến ngày",-1)),an(n("input",{"onUpdate:modelValue":r[2]||(r[2]=d=>w.toDate=d),type:"date"},null,512),[[Un,w.toDate]])]),n("label",null,[r[19]||(r[19]=n("span",null,"Bộ phận",-1)),an(n("select",{"onUpdate:modelValue":r[3]||(r[3]=d=>w.department=d)},[r[18]||(r[18]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),a(I,null,q(B.value,d=>(l(),a("option",{key:d.code,value:d.code},e(d.name),9,Dt))),128))],512),[[xn,w.department]])]),n("label",null,[r[21]||(r[21]=n("span",null,"Trạng thái công",-1)),an(n("select",{"onUpdate:modelValue":r[4]||(r[4]=d=>w.status=d)},[r[20]||(r[20]=n("option",{value:""},"Tất cả trạng thái",-1)),(l(!0),a(I,null,q(C(Fn),(d,J)=>(l(),a("option",{key:J,value:J},e(d.label),9,Bt))),128))],512),[[xn,w.status]])]),L(Z,{type:"submit",label:"Xem dữ liệu",icon:"pi pi-filter",outlined:""})],32),ln.value?(l(),a("p",_t,e(ln.value),1)):_("",!0),en.value?(l(),a("div",{key:2,class:hn(["daily-notice",en.value.success?"daily-success":"daily-error"]),role:en.value.success?"status":"alert"},[n("strong",null,e(en.value.scope),1),n("span",null,e(en.value.message),1),en.value.code!==void 0?(l(),a("small",Lt,"Mã kết quả "+e(en.value.code),1)):_("",!0)],10,Et)):_("",!0),n("section",{class:"daily-results","aria-label":"Kết quả chấm công ngày","aria-busy":tn.value||G.value},[n("header",Rt,[n("div",null,[r[22]||(r[22]=n("h2",null,"Kết quả chấm công",-1)),$.value?(l(),a("p",It,[P(e($.value)+" ",1),!tn.value&&!pn.value?(l(),a(I,{key:0},[P(" · "+e(K.value.toLocaleString("vi-VN"))+" bản ghi",1)],64)):_("",!0)])):_("",!0)]),k.value?(l(),Tn(Z,{key:0,label:"Tải lại",icon:"pi pi-refresh",text:"",disabled:tn.value||G.value,onClick:r[5]||(r[5]=d=>Sn(Y.value))},null,8,["disabled"])):_("",!0)]),tn.value||R.value&&!k.value?(l(),a("p",Ft," Đang tải bảng chấm công… ")):pn.value?(l(),a("p",Ot,e(pn.value),1)):F.value.length?(l(),a("div",zt,[n("table",Ut,[r[23]||(r[23]=n("thead",null,[n("tr",null,[n("th",{scope:"col",class:"daily-date"},"Ngày công"),n("th",{scope:"col",class:"daily-code"},"Mã nhân viên"),n("th",{scope:"col"},"Họ"),n("th",{scope:"col"},"Tên đệm"),n("th",{scope:"col"},"Tên"),n("th",{scope:"col"},"Mã bộ phận"),n("th",{scope:"col"},"Bộ phận"),n("th",{scope:"col"},"Mã chức vụ"),n("th",{scope:"col"},"Chức vụ"),n("th",{scope:"col"},"Mã ca"),n("th",{scope:"col"},"Tên ca"),n("th",{scope:"col"},"Ký hiệu ca"),n("th",{scope:"col"},"Bắt đầu ca"),n("th",{scope:"col"},"Kết thúc ca"),n("th",{scope:"col"},"Giờ vào thực tế"),n("th",{scope:"col"},"Giờ ra thực tế"),n("th",{scope:"col",class:"daily-number"},"Lượt quét"),n("th",{scope:"col",class:"daily-number"},"Phút làm việc"),n("th",{scope:"col",class:"daily-number"},"Phút đi trễ"),n("th",{scope:"col",class:"daily-number"},"Phút về sớm"),n("th",{scope:"col"},"Trạng thái công"),n("th",{scope:"col"},"Khóa"),n("th",{scope:"col"},"ID kỳ"),n("th",{scope:"col"},"ID bản ghi"),n("th",{scope:"col"},"Chi tiết")])],-1)),n("tbody",null,[(l(!0),a(I,null,q(F.value,d=>{var J;return l(),a("tr",{key:d.id},[n("td",qt,e(V(d.ngayChamCong)),1),n("th",Mt,e(d.maNhanVien??"—"),1),n("td",null,e(d.ho??"—"),1),n("td",null,e(d.tenDem??"—"),1),n("td",null,e(d.ten??"—"),1),n("td",null,e(d.maBoPhan??"—"),1),n("td",null,e(d.tenBoPhan||Pn(d.maBoPhan)),1),n("td",null,e(d.maChucVu??"—"),1),n("td",null,e(d.tenChucVu??"—"),1),n("td",null,e(d.maCa??"—"),1),n("td",null,e(d.tenCa??"—"),1),n("td",null,e(d.kyHieuCa??"—"),1),n("td",null,e(d.gioBatDau??"—"),1),n("td",null,e(d.gioKetThuc??"—"),1),n("td",null,e($n(d.ngayGioVaoThucTe,d.ngayChamCong)),1),n("td",null,e($n(d.ngayGioRaThucTe,d.ngayChamCong)),1),n("td",Ht,e(d.soLanQuet??"—"),1),n("td",Gt,e(d.soPhutLamViec??"—"),1),n("td",jt,e(d.soPhutVaoTre??"—"),1),n("td",Xt,e(d.soPhutVeSom??"—"),1),n("td",null,[n("span",{class:hn(["daily-status",{"daily-status-review":(J=C(Fn)[d.trangThaiCong||""])==null?void 0:J.abnormal}])},e(U(d.trangThaiCong)),3)]),n("td",null,e(d.locked==null?"—":d.locked?"Đã khóa":"Chưa khóa"),1),n("td",null,e(d.kyChamCongId??"—"),1),n("td",null,e(d.id),1),n("td",null,[L(Z,{label:"Xem",text:"","aria-label":"Xem công của "+(d.maNhanVien||"nhân viên")+" ngày "+V(d.ngayChamCong),onClick:gn=>Ln(d.id)},null,8,["aria-label","onClick"])])])}),128))])])])):(l(),a("p",Kt,"Chưa có bản ghi cho phạm vi đã chọn.")),K.value>0?(l(),Tn(C(Ce),{key:4,first:(Y.value-1)*D.value,rows:D.value,"rows-per-page-options":[20,50,100],"total-records":K.value,template:"FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink RowsPerPageDropdown","current-page-report-template":"{first}–{last} / {totalRecords}",onPage:r[6]||(r[6]=d=>{S.value=d.rows,Sn(d.page+1)})},null,8,["first","rows","total-records"])):_("",!0)],8,At)],64)):(l(),a("p",$t," Quyền xem bảng chấm công ngày dành cho Admin và HR Staff. ")),L(C(Hn),{visible:T.value,"onUpdate:visible":r[11]||(r[11]=d=>T.value=d),header:"Xác nhận chấm công",modal:"",draggable:!1,closable:!G.value,"close-on-escape":!G.value,style:{width:"min(580px, calc(100vw - 28px))"}},{default:on(()=>[n("form",{class:"daily-dialog",onSubmit:jn(Wn,["prevent"])},[n("fieldset",null,[r[26]||(r[26]=n("legend",null,"Phạm vi chấm công",-1)),n("label",{class:hn(["daily-choice",{selected:sn.value==="day"}])},[n("input",{type:"radio",name:"calculation-kind",checked:sn.value==="day",disabled:G.value,onChange:r[7]||(r[7]=d=>En("day"))},null,40,Jt),n("span",null,[r[24]||(r[24]=n("strong",null,"Ngày hiện tại",-1)),n("small",null,e(V(un.value))+" · Toàn bộ nhân viên",1)])],2),n("label",{class:hn(["daily-choice",{selected:sn.value==="batch"}])},[n("input",{type:"radio",name:"calculation-kind",checked:sn.value==="batch",disabled:G.value,onChange:r[8]||(r[8]=d=>En("batch"))},null,40,Wt),r[25]||(r[25]=n("span",null,[n("strong",null,"Theo kỳ (tháng)"),n("small",null,"Tất cả ngày và bộ phận trong kỳ được chọn")],-1))],2)]),n("label",null,[r[28]||(r[28]=n("span",null,"Kỳ chấm công",-1)),an(n("select",{"onUpdate:modelValue":r[9]||(r[9]=d=>mn.value=d),disabled:G.value||!f.value.length},[r[27]||(r[27]=n("option",{value:""},"Chọn kỳ chấm công",-1)),(l(!0),a(I,null,q(f.value,d=>(l(),a("option",{key:d.id,value:String(d.id)},e(Dn(d))+" · "+e(C(we)[d.trangThai]),9,Zt))),128))],8,Qt),[[xn,mn.value]])]),f.value.length?_("",!0):(l(),a("p",Yt,e(sn.value==="day"?"Không có kỳ khả dụng cho ngày hiện tại.":"Không có kỳ khả dụng để chấm công."),1)),n("div",nl,[L(Z,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:G.value,onClick:r[10]||(r[10]=d=>T.value=!1)},null,8,["disabled"]),L(Z,{type:"submit",label:"Xác nhận chấm công",icon:"pi pi-check",loading:G.value,disabled:!O.value||G.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),L(C(Qe),{visible:bn.value,position:"right",header:"Chi tiết chấm công ngày",style:{width:"min(660px, 100vw)"},"onUpdate:visible":Rn},{default:on(()=>[kn.value?(l(),a("p",el,"Đang tải chi tiết chấm công…")):yn.value?(l(),a("div",tl,[P(e(yn.value)+" ",1),fn.value!==void 0?(l(),Tn(Z,{key:0,label:"Thử lại",text:"",onClick:r[12]||(r[12]=d=>Ln(fn.value))})):_("",!0)])):W.value?(l(),a("section",ll,[n("h2",null,e(W.value.maNhanVien??"Chưa có mã nhân viên")+" · "+e(V(W.value.ngayChamCong)),1),n("dl",al,[n("div",null,[r[29]||(r[29]=n("dt",null,"Bộ phận",-1)),n("dd",null,e(Pn(W.value.maBoPhan)),1)]),n("div",null,[r[30]||(r[30]=n("dt",null,"Mã chức vụ",-1)),n("dd",null,e(W.value.maChucVu||"—"),1)]),n("div",null,[r[31]||(r[31]=n("dt",null,"Ca làm việc",-1)),n("dd",null,e(W.value.maCa||"—"),1)]),n("div",null,[r[32]||(r[32]=n("dt",null,"Giờ theo ca",-1)),n("dd",null,e(W.value.gioBatDauCa??"—")+" – "+e(W.value.gioKetThucCa??"—"),1)]),n("div",null,[r[33]||(r[33]=n("dt",null,"Giờ vào thực tế",-1)),n("dd",null,e($n(W.value.ngayGioVaoThucTe,W.value.ngayChamCong)),1)]),n("div",null,[r[34]||(r[34]=n("dt",null,"Giờ ra thực tế",-1)),n("dd",null,e($n(W.value.ngayGioRaThucTe,W.value.ngayChamCong)),1)]),n("div",null,[r[35]||(r[35]=n("dt",null,"Số lượt quét",-1)),n("dd",null,e(W.value.soLanQuet??"—"),1)]),n("div",null,[r[36]||(r[36]=n("dt",null,"Phút tiêu chuẩn",-1)),n("dd",null,e(W.value.soPhutTieuChuan??"—"),1)]),n("div",null,[r[37]||(r[37]=n("dt",null,"Phút làm việc",-1)),n("dd",null,e(W.value.soPhutLamViec??"—"),1)]),n("div",null,[r[38]||(r[38]=n("dt",null,"Phút đi trễ / về sớm",-1)),n("dd",null,e(W.value.soPhutVaoTre??"—")+" / "+e(W.value.soPhutVeSom??"—"),1)]),n("div",null,[r[39]||(r[39]=n("dt",null,"Phút tăng ca",-1)),n("dd",null,e(W.value.soPhutTangCa??"—"),1)]),n("div",null,[r[40]||(r[40]=n("dt",null,"Trạng thái",-1)),n("dd",null,[P(e(W.value.trangThaiCong||"—"),1),W.value.locked?(l(),a("small",ol,"Đã khóa")):_("",!0)])])])])):_("",!0)]),_:1},8,["visible"])]))}}),sl=ye(il,[["__scopeId","data-v-15267eb5"]]),rl={class:"monthly-toolbar"},ul={class:"monthly-subtitle"},dl={class:"monthly-workflow"},cl={class:"monthly-metrics"},hl={key:0,class:"monthly-check-filter"},pl=["value"],gl={key:1,class:"monthly-empty",role:"status"},ml={key:2,class:"monthly-empty",role:"status"},vl={key:3,class:"monthly-empty",role:"status"},yl={key:4,class:"monthly-table-scroll",role:"region","aria-label":"Danh sách bản ghi công cần kiểm tra",tabindex:"0"},bl={class:"monthly-check-table"},fl={scope:"row"},he=20,xl=zn({__name:"AttendanceCheckTab",props:{rows:{},month:{},scope:{},busy:{type:Boolean}},emits:["refresh"],setup(t){const h=t,s=y(""),i=y(0),p=A(()=>h.rows.filter(k=>vn(k).abnormal)),x=A(()=>new Set(p.value.map(k=>k.maNhanVien)).size),S=Object.entries(Fn).filter(([,k])=>k.abnormal),D=A(()=>p.value.filter(k=>!s.value||vn(k)===Fn[s.value]).sort((k,N)=>k.ngayChamCong.localeCompare(N.ngayChamCong)||k.maNhanVien.localeCompare(N.maNhanVien,"vi"))),w=A(()=>D.value.slice(i.value,i.value+he));return Nn([()=>h.rows,s],()=>{i.value=0}),(k,N)=>(l(),a(I,null,[n("div",rl,[n("div",null,[n("h2",null,"Kiểm tra công tháng "+e(t.month),1),n("p",ul,e(t.scope)+" · Dựa trên trạng thái công ngày đã tính",1)]),L(Z,{label:"Tải lại",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:t.busy,onClick:N[0]||(N[0]=B=>k.$emit("refresh"))},null,8,["disabled"])]),n("div",dl,[n("dl",cl,[n("div",null,[N[3]||(N[3]=n("dt",null,"Bản ghi đã kiểm tra",-1)),n("dd",null,e(C(ie)(t.rows.length)),1)]),n("div",null,[N[4]||(N[4]=n("dt",null,"Bản ghi cần kiểm tra",-1)),n("dd",null,e(C(ie)(p.value.length)),1)]),n("div",null,[N[5]||(N[5]=n("dt",null,"Nhân viên liên quan",-1)),n("dd",null,e(C(ie)(x.value)),1)])]),p.value.length?(l(),a("label",hl,[N[7]||(N[7]=P(" Trạng thái công ",-1)),an(n("select",{"onUpdate:modelValue":N[1]||(N[1]=B=>s.value=B)},[N[6]||(N[6]=n("option",{value:""},"Tất cả bất thường",-1)),(l(!0),a(I,null,q(C(S),([B,R])=>(l(),a("option",{key:B,value:B},e(R.label),9,pl))),128))],512),[[xn,s.value]])])):_("",!0),t.rows.length?p.value.length?D.value.length?(l(),a("div",yl,[n("table",bl,[N[8]||(N[8]=n("thead",null,[n("tr",null,[n("th",{scope:"col"},"Ngày công"),n("th",{scope:"col"},"Nhân viên"),n("th",{scope:"col"},"Bộ phận"),n("th",{scope:"col"},"Ca"),n("th",{scope:"col"},"Giờ vào"),n("th",{scope:"col"},"Giờ ra"),n("th",{scope:"col"},"Trạng thái")])],-1)),n("tbody",null,[(l(!0),a(I,null,q(w.value,B=>(l(),a("tr",{key:C(Pe)(B.maNhanVien,B.ngayChamCong)},[n("td",null,e(C(rn)(B.ngayChamCong)),1),n("th",fl,[P(e(C(oe)(B))+" ",1),n("small",null,e(B.maNhanVien),1)]),n("td",null,e(B.tenBoPhan||B.maBoPhan||"—"),1),n("td",null,e(B.hienThiCa||B.kyHieuCa||B.maCa||"—"),1),n("td",null,e(B.gioVao||"—"),1),n("td",null,e(B.gioRa||"—"),1),n("td",null,[n("span",{class:"monthly-check-status",style:te({background:C(vn)(B).bg,color:C(vn)(B).text})},e(C(vn)(B).label),5)])]))),128))])])])):(l(),a("p",vl," Không có bản ghi theo trạng thái đã chọn. ")):(l(),a("p",ml," Không có bản ghi công đã tính nào cần kiểm tra trong phạm vi đang xem. ")):(l(),a("p",gl," Chưa có dữ liệu công ngày theo bộ lọc để kiểm tra. ")),D.value.length>he?(l(),Tn(C(Ce),{key:5,first:i.value,"onUpdate:first":N[2]||(N[2]=B=>i.value=B),rows:he,"total-records":D.value.length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","total-records"])):_("",!0)])],64))}}),kl={class:"attendance-calendar"},Cl={class:"monthly-table-scroll"},wl={class:"month-grid","aria-label":"Lịch chấm công tháng"},Nl=["onContextmenu"],Tl={class:"day-top"},$l=["datetime"],Pl=["aria-label","onClick"],Sl=["aria-label","onClick"],Vl={key:1,class:"day-body"},Dl={key:0,class:"outside-days"},Bl={class:"outside-grid"},_l=["onContextmenu"],El={class:"day-top"},Ll=["datetime"],Al=["aria-label","onClick"],Rl=["onClick"],Il={key:1,class:"day-body"},Fl={class:"monthly-legend","aria-label":"Chú giải trạng thái"},Ol=zn({__name:"AttendanceCalendar",props:{rows:{},year:{},month:{},readonly:{type:Boolean,default:!1}},emits:["menu","detail"],setup(t,{emit:h}){const s=t,i=h,p=A(()=>kt(s.rows)),x=A(()=>xt(s.year,s.month)),S=A(()=>Array.from({length:x.value.length/7},(R,H)=>x.value.slice(H*7,H*7+7))),D=A(()=>String(s.year).padStart(4,"0")+"-"+String(s.month).padStart(2,"0")),w=A(()=>s.rows.filter(R=>!Kn(R.ngayChamCong).startsWith(D.value)).sort((R,H)=>R.ngayChamCong.localeCompare(H.ngayChamCong)));function k(R,H){s.readonly||!R||!vn(R).abnormal||(H.preventDefault(),i("menu",R,H))}function N(R){!s.readonly&&R&&!vn(R).abnormal&&i("detail",R)}function B(R){const H=vn(R);return{background:H.bg,color:H.text,borderColor:H.border}}return(R,H)=>(l(),a("div",kl,[n("div",Cl,[n("table",wl,[n("thead",null,[n("tr",null,[(l(),a(I,null,q(["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"],F=>n("th",{key:F,scope:"col"},e(F),1)),64))])]),n("tbody",null,[(l(!0),a(I,null,q(S.value,(F,Y)=>(l(),a("tr",{key:Y},[(l(!0),a(I,null,q(F,(K,tn)=>{var pn,ln;return l(),a("td",{key:K||tn,class:hn({"empty-calendar-cell":!K})},[K?(l(),a("div",{key:0,class:"calendar-day",style:te(B(p.value.get(K))),onContextmenu:j=>k(p.value.get(K),j)},[n("div",Tl,[n("time",{datetime:K,class:hn({weekend:tn>4})},e(Number(K.slice(-2))),11,$l),!t.readonly&&p.value.has(K)&&C(vn)(p.value.get(K)).abnormal?(l(),a("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+C(rn)(K),onClick:jn(j=>i("menu",p.value.get(K),j),["stop"])}," ••• ",8,Pl)):_("",!0)]),!t.readonly&&p.value.has(K)&&!C(vn)(p.value.get(K)).abnormal?(l(),a("button",{key:0,type:"button",class:"day-body","aria-label":"Xem công ngày "+C(rn)(K),onClick:j=>N(p.value.get(K))},[n("strong",null,e(((pn=p.value.get(K))==null?void 0:pn.hienThiCa)||"—"),1),n("span",null,e(C(vn)(p.value.get(K)).label),1)],8,Sl)):(l(),a("div",Vl,[n("strong",null,e(((ln=p.value.get(K))==null?void 0:ln.hienThiCa)||"—"),1),n("span",null,e(C(vn)(p.value.get(K)).label),1)]))],44,Nl)):_("",!0)],2)}),128))]))),128))])])]),w.value.length?(l(),a("section",Dl,[H[0]||(H[0]=n("h3",null,"Ngày ngoài tháng thuộc kỳ công",-1)),n("div",Bl,[(l(!0),a(I,null,q(w.value,F=>(l(),a("div",{key:F.ngayChamCong,class:"calendar-day",style:te(B(F)),onContextmenu:Y=>k(F,Y)},[n("div",El,[n("time",{datetime:C(Kn)(F.ngayChamCong)},e(C(rn)(F.ngayChamCong)),9,Ll),!t.readonly&&C(vn)(F).abnormal?(l(),a("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+C(rn)(F.ngayChamCong),onClick:Y=>i("menu",F,Y)}," ••• ",8,Al)):_("",!0)]),!t.readonly&&!C(vn)(F).abnormal?(l(),a("button",{key:0,class:"day-body",type:"button",onClick:Y=>N(F)},[n("strong",null,e(F.hienThiCa||"—"),1),n("span",null,e(C(vn)(F).label),1)],8,Rl)):(l(),a("div",Il,[n("strong",null,e(F.hienThiCa||"—"),1),n("span",null,e(C(vn)(F).label),1)]))],44,_l))),128))])])):_("",!0),n("div",Fl,[(l(!0),a(I,null,q(C(Fn),(F,Y)=>(l(),a("span",{key:Y},[n("i",{style:te({background:F.bg,borderColor:F.border}),"aria-hidden":"true"},null,4),P(e(F.label),1)]))),128)),H[1]||(H[1]=n("span",null,[n("i",{"aria-hidden":"true"}),P("Chưa có dữ liệu")],-1))])]))}});function Se(t){if((t==null?void 0:t.isResults)!==!0||t.data==null)throw new Error((t==null?void 0:t.message)||"Không nhận được dữ liệu chấm công hợp lệ.");return t.data}const Ve="maNhanVien ho tenDem ten maBoPhan tenBoPhan",De="thang nam tuNgay denNgay trangThai ngayChot",Kl=Ve+" "+De+" id kyChamCongId email soDienThoai ngaySinh gioiTinh maChucVu tenChucVu ngayKhoa nguoiKhoa nguoiChot soNgayCongChuan soNgayCongThucTe soNgayDiMuon soNgayVeSom soPhutDiMuon soPhutVeSom soPhutQuaDem soNgayNghi soPhutTangCa soNgayTangCa soNgayNghiHuongLuong soNgayNghiKhongHuongLuong soNgayNghiChinhSach soNgayNghiBu tongSoNgayHuongLuong",zl=Ve+" "+De+" maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong";function re(t){if(!Number.isInteger(t.thang)||t.thang<1||t.thang>12||!Number.isInteger(t.nam)||t.nam<100||t.nam>9998)throw new Error("Tháng hoặc năm không hợp lệ.")}async function Ul(t){re(t);const h=new URL("/api/bang-cham-cong/export-excel",new URL("https://hrmsapi-crc3crfdegesbper.westus3-01.azurewebsites.net/graphql",window.location.origin));h.searchParams.set("thang",String(t.thang)),h.searchParams.set("nam",String(t.nam)),t.maNhanVien&&h.searchParams.set("manhanvien",t.maNhanVien),t.maBoPhan&&h.searchParams.set("mabophan",t.maBoPhan);const s=`BangChamCong_${t.nam}_${String(t.thang).padStart(2,"0")}.xlsx`;return dt(async()=>{var N,B;const i=await fetch(h,{method:"GET",credentials:"include",headers:{Authorization:`Bearer ${He.get()}`,Accept:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});if(i.status===401)throw new Ge(401);const p=i.headers.get("content-type")||"";if(!i.ok||p.toLowerCase().includes("json")){const R=await i.json().catch(()=>null);throw new Error((R==null?void 0:R.message)||(R==null?void 0:R.detail)||(R==null?void 0:R.title)||`Không thể xuất Excel (HTTP ${i.status}).`)}const x=await i.blob();if(!x.size)throw new Error("Máy chủ trả về tệp Excel trống.");const S=i.headers.get("content-disposition")||"",D=(N=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec(S))==null?void 0:N[1],w=/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(S);let k=(w==null?void 0:w[1])||((B=w==null?void 0:w[2])==null?void 0:B.trim())||s;if(D)try{k=decodeURIComponent(D.trim())}catch{}return k=k.replace(/[/\\]/g,"_"),{blob:x,filename:k}})}function Be(t){return re(t),"thang:"+t.thang+",nam:"+t.nam+",maBoPhan:"+JSON.stringify(t.maBoPhan||null)}async function ql(t,h){const{data:s}=await Jn.query({query:qn("query BangCongThang { bangCongThang("+Be(t)+",kyChamCongId:"+(h===void 0?"null":On(h))+",maNhanVien:"+JSON.stringify(t.maNhanVien)+"){isResults message data{"+Kl+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),i=Se(s==null?void 0:s.bangCongThang);if(!Array.isArray(i))throw new Error("Báo cáo tháng không đúng định dạng.");return i.filter(Boolean)}async function xe(t){const{data:h}=await Jn.query({query:qn("query BangTongHopNgay { bangTongHopNgay("+Be(t)+",maNhanVien:"+JSON.stringify(t.maNhanVien)+"){isResults message data{"+zl+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),s=Se(h==null?void 0:h.bangTongHopNgay);if(!Array.isArray(s))throw new Error("Công ngày không đúng định dạng.");const i=s.filter(Boolean);return wt(i,t.maNhanVien),i}async function _e(t,h){let s;if(h===void 0){const i=await ve({nam:t.nam,thang:t.thang,trangThai:null});if(i.length!==1)throw new Error("Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.");[s]=i}else if(s=await Ze(h),On(s.id)!==On(h)||s.nam!==t.nam||s.thang!==t.thang)throw new Error("Kỳ chấm công không khớp với tháng đã chọn.");if(s.ngayChot!=null)throw new Error("Kỳ đã chốt công, không thể tính lại.");if(s.trangThai!=="O")throw new Error("Chỉ tính công khi kỳ đang mở.");return s}async function Ml(t,h){if(!se().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const s={...h.filter};if(re(s),s.maBoPhan&&!s.maNhanVien)throw new Error("Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.");const i=await _e(s,h.periodId),p=t==="day"&&h.day?Kn(h.day.ngayChamCong):void 0;return{kind:t,context:{filter:s,periodId:h.periodId},periodId:On(i.id),date:p,scope:["Kỳ: "+(i.maKy||s.thang+"/"+s.nam),p?"Ngày: "+rn(p):"Phạm vi: toàn kỳ đã chọn","Nhân viên: "+(s.maNhanVien?s.maNhanVien:"tất cả"),...s.maNhanVien?[]:["Bộ phận: tất cả"]]}}async function Hl(t){if(!se().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const h=await _e(t.context.filter,t.context.periodId);if(On(h.id)!==t.periodId)throw new Error("Kỳ công đã thay đổi.");if(t.kind==="day"){const s=t.date;if(!s||s<Kn(h.tuNgay)||s>Kn(h.denNgay))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return ae(t.periodId,{kind:"day",date:s})}return t.kind==="month"?ae(t.periodId,{kind:"month",year:t.context.filter.nam,month:t.context.filter.thang,employeeCode:t.context.filter.maNhanVien}):ae(t.periodId,{kind:"batch"})}const Gl=`.monthly-page {
  color: #1e293b;
}
.monthly-page *,
.monthly-report * {
  box-sizing: border-box;
}
.monthly-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}
.monthly-heading h1 {
  font-size: 24px;
  letter-spacing: -0.4px;
  margin: 0 0 6px;
  font-weight: 650;
}
.monthly-heading p,
.monthly-subtitle {
  color: #64748b;
  font-size: 13px;
  margin: 5px 0;
}
.monthly-actions {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
  align-items: center;
}
.monthly-filters {
  display: grid;
  grid-template-columns:
    110px 130px minmax(150px, 1fr) minmax(230px, 1.6fr)
    auto;
  gap: 14px;
  align-items: end;
  padding: 18px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  margin-bottom: 20px;
}
.monthly-filters label {
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}
.monthly-filters input,
.monthly-filters select {
  width: 100%;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #fff;
  color: #1e293b;
  font: inherit;
  font-size: 14px;
}
.monthly-sheet {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}
.monthly-filters.monthly-period-filters {
  grid-template-columns: repeat(2, minmax(90px, 145px)) auto;
  justify-content: start;
}
.monthly-workflow-tabs .p-tabpanels {
  padding: 0;
}
.monthly-workflow-tabs .p-tablist-tab-list {
  padding-inline: 12px;
}
.monthly-workflow-tabs .p-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 650;
}
.monthly-workflow-tabs .p-tabpanel .p-tab {
  font-size: 13px;
  font-weight: 550;
}
.monthly-workflow {
  display: grid;
  gap: 16px;
  padding: 0 20px 20px;
}
.monthly-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 165px), 1fr));
  gap: 12px;
  margin: 0;
}
.monthly-metrics > div {
  padding: 12px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
}
.monthly-metrics dt {
  color: #475569;
  font-size: 13px;
}
.monthly-metrics dd {
  margin: 5px 0 0;
  font-weight: 650;
}
.monthly-check-filter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}
.monthly-check-filter select {
  max-width: 100%;
  padding: 7px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #fff;
  color: inherit;
  font: inherit;
}
.monthly-check-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 13px;
}
.monthly-check-table :is(th, td) {
  padding: 10px;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}
.monthly-check-table thead {
  background: #f8fafc;
}
.monthly-check-table small {
  display: block;
  margin-top: 3px;
  font-weight: 400;
  color: #475569;
}
.monthly-check-status {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 5px;
  font-weight: 600;
}
.monthly-close-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}
.monthly-close-actions p {
  margin: 0;
}
.monthly-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 18px 20px;
}
.monthly-toolbar h2 {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}
.monthly-table-scroll {
  overflow-x: auto;
}
.monthly-summary {
  width: 100%;
  border-spacing: 0;
  white-space: nowrap;
  font-size: 13px;
}
.monthly-summary th {
  background: #f8fafc;
  color: #64748b;
  text-align: right;
  font-size: 12px;
  font-weight: 600;
  padding: 13px 16px;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
}
.monthly-summary td {
  padding: 16px;
  border-bottom: 1px solid #edf2f7;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.monthly-summary th:first-child,
.monthly-summary td:first-child {
  text-align: left;
  position: sticky;
  left: 0;
  background: #fff;
  min-width: 220px;
  z-index: 1;
}
.monthly-summary th:first-child {
  background: #f8fafc;
}
.monthly-summary td:nth-child(2),
.monthly-summary th:nth-child(2) {
  text-align: left;
}
.monthly-summary small {
  display: block;
  color: #64748b;
  margin-top: 4px;
}
.monthly-name {
  border: 0;
  background: none;
  color: #0f766e;
  padding: 0;
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.monthly-empty {
  text-align: center;
  padding: 56px 20px;
  color: #64748b;
}
.monthly-error {
  background: #fff1f2;
  color: #9f1239;
  padding: 13px 16px;
  border-radius: 7px;
}
.monthly-notice {
  background: #fffbeb;
  color: #92400e;
  padding: 12px 16px;
  border-radius: 7px;
  font-size: 13px;
}
.monthly-columns summary {
  cursor: pointer;
  color: #475569;
  font-size: 13px;
}
.monthly-column-options {
  display: flex;
  gap: 10px 18px;
  flex-wrap: wrap;
  padding: 14px 0;
  max-width: 780px;
}
.monthly-column-options label {
  display: flex;
  gap: 6px;
  font-size: 12px;
  align-items: center;
}
.monthly-calendar-content {
  padding: 0 18px 18px;
}
.month-grid {
  table-layout: fixed;
  width: 100%;
  min-width: 620px;
  border-collapse: separate;
  border-spacing: 6px;
}
.month-grid th {
  text-align: left;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  padding: 7px;
}
.month-grid td {
  padding: 0;
  vertical-align: top;
  width: 14.285%;
}
.calendar-day {
  border: 1px solid;
  border-radius: 8px;
  min-height: 112px;
  padding: 9px;
  break-inside: avoid;
}
.empty-calendar-cell {
  background: #f8fafc;
  border-radius: 8px;
}
.day-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  font-size: 12px;
  min-height: 24px;
}
.day-top .weekend {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.day-more {
  border: 0;
  color: inherit;
  background: transparent;
  cursor: pointer;
  padding: 5px;
  font-size: 12px;
  border-radius: 4px;
}
.day-body {
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 7px;
  width: 100%;
  padding: 7px 0 0;
  font: inherit;
}
button.day-body {
  cursor: pointer;
}
.day-body strong {
  font-size: 18px;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.day-body span {
  font-size: 11px;
  line-height: 1.4;
}
.monthly-legend {
  display: flex;
  gap: 10px 18px;
  flex-wrap: wrap;
  padding: 17px 6px 7px;
  color: #475569;
  font-size: 12px;
}
.monthly-legend span {
  display: flex;
  align-items: center;
  gap: 7px;
}
.monthly-legend i {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 3px;
  background: #f8fafc;
}
.outside-days h3 {
  font-size: 14px;
  margin: 18px 6px 10px;
}
.outside-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(125px, 1fr));
  gap: 6px;
}
.monthly-context-menu {
  position: fixed;
  z-index: 2000;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  box-shadow: 0 12px 40px #0f172a26;
  padding: 7px;
  max-width: calc(100vw - 20px);
  width: 255px;
  color: #1e293b;
}
.monthly-context-menu p {
  font-size: 12px;
  color: #64748b;
  padding: 7px;
  margin: 0;
}
.monthly-context-menu button {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 9px;
  background: none;
  border: 0;
  border-radius: 5px;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.monthly-context-menu button:hover:not(:disabled) {
  background: #f0fdfa;
}
.monthly-context-menu button:disabled {
  color: #94a3b8;
  cursor: not-allowed;
}
.monthly-report {
  color: #1e293b;
  background: #fff;
}
.monthly-report h2 {
  font-size: 21px;
  margin: 0 0 9px;
}
.monthly-report p {
  font-size: 13px;
  margin: 5px 0;
  color: #475569;
}
.monthly-report .attendance-calendar {
  margin-top: 16px;
}
.monthly-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin: 16px 0;
}
.monthly-stats div {
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
}
.monthly-stats dt {
  color: #64748b;
  font-size: 12px;
}
.monthly-stats dd {
  margin: 5px 0 0;
  font-weight: 600;
}
.monthly-loading {
  display: grid;
  gap: 12px;
  padding: 28px 20px;
}
.monthly-loading span {
  display: block;
  min-height: 40px;
  border-radius: 6px;
  background: linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9);
  background-size: 200%;
  animation: monthly-pulse 1.4s infinite;
}
@keyframes monthly-pulse {
  to {
    background-position: 200% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .monthly-loading span {
    animation: none;
  }
}
@media (max-width: 900px) {
  .monthly-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .monthly-filters .employee-filter {
    grid-column: 1/-1;
  }
}
@media (max-width: 480px) {
  .monthly-heading h1 {
    font-size: 21px;
  }
  .monthly-filters.monthly-period-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .monthly-workflow-tabs .p-tab {
    padding-inline: 12px;
    font-size: 13px;
  }
  .monthly-workflow {
    padding-inline: 14px;
  }
  .monthly-calendar-content {
    padding: 0 5px 12px;
  }
  .monthly-toolbar {
    padding: 14px;
  }
  .monthly-actions {
    width: 100%;
  }
}
@media (pointer: coarse) {
  .day-more {
    min-height: 44px;
    min-width: 44px;
  }
  .day-body {
    min-height: 44px;
  }
}
@media print {
  @page {
    size: A4 landscape;
    margin: 10mm;
  }
  body {
    margin: 0;
    font-family: Arial, sans-serif;
  }
  .monthly-report {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
  .monthly-table-scroll {
    overflow: visible;
  }
  .month-grid {
    min-width: 0;
    border-spacing: 4px;
  }
  .calendar-day {
    min-height: 90px;
    padding: 7px;
  }
  .day-body strong {
    font-size: 16px;
  }
  .day-body span {
    font-size: 10px;
  }
  .monthly-legend {
    font-size: 10px;
  }
  .month-grid tr {
    break-inside: avoid;
  }
  .day-more {
    display: none;
  }
}

/* Spreadsheet view: one employee per row, one date per column. */
.excel-scroll {
  overflow: auto;
  max-height: 640px;
  max-height: min(68vh, 640px);
  border-top: 1px solid #b8c4ce;
  border-bottom: 1px solid #b8c4ce;
}
.excel-attendance {
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  width: max-content;
  min-width: 100%;
  border-left: 1px solid #b8c4ce;
  font-size: 12px;
}
.excel-attendance th,
.excel-attendance td {
  border-right: 1px solid #b8c4ce;
  border-bottom: 1px solid #b8c4ce;
  padding: 0 9px;
  height: 38px;
  background-clip: padding-box;
  vertical-align: middle;
}
.excel-attendance thead th {
  position: sticky;
  background: #e9eff3;
  color: #334155;
  text-align: center;
  font-weight: 600;
  z-index: 3;
}
.excel-attendance thead tr:first-child th {
  top: 0;
  height: 40px;
}
.excel-attendance thead tr:nth-child(2) th {
  top: 40px;
  height: 44px;
}
.excel-attendance th small {
  display: block;
  font-size: 10px;
  font-weight: 400;
  color: #64748b;
  margin-top: 2px;
}
.excel-number-col {
  width: 42px;
}
.excel-code-col {
  width: 100px;
}
.excel-name-col {
  width: 190px;
}
.excel-dept-col {
  width: 140px;
}
.excel-day-col {
  width: 46px;
}
.excel-total-col {
  width: 120px;
}
.excel-attendance .excel-total {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  background: #f0fdfa;
}
.excel-attendance .excel-sticky {
  position: sticky;
  z-index: 2;
  background: #fff;
}
.excel-attendance .excel-stt {
  left: 0;
  width: 42px;
  text-align: center;
}
.excel-attendance .excel-code {
  left: 42px;
  width: 100px;
  white-space: nowrap;
}
.excel-attendance .excel-name {
  left: 142px;
  width: 190px;
  text-align: left;
  font-weight: 500;
}
.excel-attendance .excel-dept {
  width: 140px;
  text-align: left;
}
.excel-attendance thead .excel-sticky {
  z-index: 5;
  background: #e9eff3;
}
.excel-attendance th.excel-weekend {
  background: #e5e7eb;
  color: #475569;
}

.excel-attendance-cell {
  text-align: center;
  padding: 0 !important;
  min-width: 46px;
}
.excel-cell-symbol {
  display: block;
  width: 100%;
  min-height: 37px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 600;
  padding: 6px 3px;
  cursor: default;
  overflow-wrap: anywhere;
}
.excel-selected {
  box-shadow: inset 0 0 0 2px #15803d;
}
.excel-cell-symbol:focus-visible {
  outline: 2px solid #15803d;
  outline-offset: -3px;
}
.excel-help {
  padding: 12px 18px 0;
}
.attendance-month-grid > .monthly-legend {
  padding: 14px 18px 18px;
}
.excel-attendance .excel-empty {
  padding: 32px;
  text-align: center;
  color: #64748b;
}
@media (max-width: 700px) {
  .excel-attendance .excel-stt,
  .excel-attendance .excel-code {
    position: static;
  }
  .excel-attendance .excel-name {
    left: 0;
  }
  .excel-attendance thead .excel-name {
    z-index: 5;
  }
}

/* Both reports share spreadsheet scrollbars and gridlines. */
.monthly-summary-scroll,
.excel-scroll {
  overflow: scroll;
  max-height: 640px;
  max-height: min(68vh, 640px);
  scrollbar-gutter: stable;
  scrollbar-width: auto;
  scrollbar-color: #a5b2bd #edf1f4;
  overscroll-behavior: contain;
}
.monthly-summary-scroll::-webkit-scrollbar,
.excel-scroll::-webkit-scrollbar {
  width: 14px;
  height: 14px;
}
.monthly-summary-scroll::-webkit-scrollbar-track,
.excel-scroll::-webkit-scrollbar-track {
  background: #edf1f4;
  border: 1px solid #d1d9df;
}
.monthly-summary-scroll::-webkit-scrollbar-thumb,
.excel-scroll::-webkit-scrollbar-thumb {
  background: #a5b2bd;
  border: 3px solid #edf1f4;
  border-radius: 0;
}
.monthly-summary-scroll::-webkit-scrollbar-thumb:hover,
.excel-scroll::-webkit-scrollbar-thumb:hover {
  background: #7c8f9f;
}
.monthly-summary-scroll::-webkit-scrollbar-corner,
.excel-scroll::-webkit-scrollbar-corner {
  background: #dfe6eb;
}
.monthly-summary-scroll {
  border-top: 1px solid #b8c4ce;
  border-bottom: 1px solid #b8c4ce;
}
.monthly-summary {
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  width: max-content;
  min-width: 100%;
  border-left: 1px solid #b8c4ce;
  font-size: 12px;
}
.monthly-summary th,
.monthly-summary td {
  border-top: 0;
  border-right: 1px solid #b8c4ce;
  border-bottom: 1px solid #b8c4ce;
  height: 40px;
  padding: 9px 12px;
  background-clip: padding-box;
  vertical-align: middle;
}
.monthly-summary thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: #e9eff3;
  color: #334155;
  text-align: center;
  font-weight: 600;
  height: 44px;
}
.summary-code-col {
  width: 110px;
}
.summary-name-col {
  width: 220px;
}
.summary-dept-col {
  width: 150px;
}
.summary-data-col {
  width: 145px;
}
.monthly-summary th:first-child,
.monthly-summary td:first-child {
  position: sticky;
  left: 0;
  min-width: 110px;
  width: 110px;
  max-width: 110px;
  background: #fff;
  text-align: left;
  z-index: 2;
}
.monthly-summary th:nth-child(2),
.monthly-summary td:nth-child(2) {
  position: sticky;
  left: 110px;
  min-width: 220px;
  width: 220px;
  max-width: 220px;
  background: #fff;
  text-align: left;
  z-index: 2;
}
.monthly-summary td:nth-child(3),
.monthly-summary th:nth-child(3) {
  text-align: left;
}
.monthly-summary thead th:first-child,
.monthly-summary thead th:nth-child(2) {
  top: 0;
  background: #e9eff3;
  z-index: 5;
}
.monthly-summary thead th,
.monthly-summary thead th:first-child,
.monthly-summary thead th:nth-child(2) {
  background: #e3efe7;
  color: #204c39;
}
.monthly-summary tbody tr:nth-child(even) td {
  background: #f7faf8;
}
.monthly-summary .monthly-excel-total,
.monthly-summary tbody tr:nth-child(even) .monthly-excel-total {
  background: #e4f3e9;
  color: #17543a;
  font-weight: 700;
}
.monthly-summary thead .monthly-excel-total {
  background: #cfebda;
}
.monthly-summary tbody tr:hover td {
  background: #edf6ef;
}
.monthly-summary .monthly-excel-empty td:first-child {
  position: static;
  text-align: center;
}
.monthly-period-choice {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin-bottom: 14px;
  color: #334155;
}
.monthly-period-choice label {
  font-weight: 600;
}
.monthly-period-choice select {
  max-width: 100%;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #fff;
  font: inherit;
}
.monthly-summary .monthly-empty {
  white-space: normal;
}
@media (max-width: 700px) {
  .monthly-summary thead th:first-child {
    position: sticky;
    left: auto;
  }
  .monthly-summary tbody td:first-child {
    position: static;
  }
  .monthly-summary th:nth-child(2),
  .monthly-summary td:nth-child(2) {
    left: 0;
    min-width: 190px;
    width: 190px;
    max-width: 190px;
  }
  .summary-name-col {
    width: 190px;
  }
}
`,jl=["aria-busy"],Xl={class:"monthly-heading"},Jl={key:0,class:"monthly-actions"},Wl=["disabled"],Ql=["value"],Zl=["disabled"],Yl={key:0},na=["disabled"],ea=["value"],ta={key:1,class:"employee-filter"},la={key:0,class:"monthly-error",role:"alert"},aa={key:1,class:"monthly-error",role:"alert"},oa={key:2,class:"monthly-error",role:"alert"},ia={key:3,class:"monthly-period-choice"},sa=["value","disabled"],ra=["value"],ua={key:4,class:"monthly-notice",role:"status"},da=["disabled"],ca={key:5,class:"monthly-notice",role:"status"},ha={key:0,class:"monthly-loading",role:"status"},pa={key:1,class:"monthly-empty"},ga={class:"monthly-error",role:"alert"},ma={key:2},va={class:"monthly-toolbar"},ya={class:"monthly-subtitle"},ba={class:"monthly-columns"},fa={class:"monthly-column-options"},xa=["onUpdate:modelValue"],ka={class:"monthly-table-scroll monthly-summary-scroll",role:"region","aria-label":"Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},Ca={class:"monthly-summary"},wa=["onClick"],Na={key:0,class:"monthly-excel-empty"},Ta=["colspan"],$a={key:3,class:"monthly-empty"},Pa={key:0,class:"monthly-empty",role:"status"},Sa={key:1,class:"monthly-empty"},Va={class:"monthly-error",role:"alert"},Da={class:"monthly-toolbar"},Ba={class:"monthly-workflow"},_a={key:0,class:"monthly-error",role:"alert"},Ea={key:1,class:"monthly-empty",role:"status"},La={key:2,class:"monthly-error",role:"alert"},Aa={class:"monthly-metrics"},Ra={key:0},Ia={key:1},Fa={class:"monthly-close-actions"},Oa={key:0,role:"status"},Ka={key:1,role:"status"},za={key:2,role:"status"},Ua={key:3,role:"status"},qa={key:4,class:"monthly-empty"},Ma={key:0},Ha=["disabled"],Ga={key:0,class:"monthly-empty",role:"status"},ja={key:1,class:"monthly-error",role:"alert"},Xa={key:0},Ja={key:0,role:"status"},Wa={key:1,class:"monthly-error",role:"alert"},Qa=["disabled"],Za=zn({__name:"MonthlyAttendancePage",setup(t){const h=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=Xn({thang:Number(h.find(m=>m.type==="month").value),nam:Number(h.find(m=>m.type==="year").value),maBoPhan:null,maNhanVien:null}),i=y({...s}),p=y(!1),x=y(""),S=pe(),D=[{value:"attendance",label:"Bảng chấm công tháng",icon:"pi pi-table"},{value:"check",label:"Kiểm tra công",icon:"pi pi-search"},{value:"close",label:"Chốt công",icon:"pi pi-lock"}],w=()=>S.query.tab==="check"||S.query.tab==="close"?S.query.tab:"attendance",k=y(w()),N=A(()=>k.value==="close"?null:k.value==="check"?"daily":"summary");Nn(()=>S.query.tab,()=>{k.value=w()});const B=se(),R=ut(),H=A(()=>B.can("attendance","update")),F=y([]),Y=y(""),K=y(!1),tn=A(()=>[...new Map(F.value.filter(m=>m.maBoPhan).map(m=>[m.maBoPhan,{code:m.maBoPhan,label:m.tenBoPhan||m.maBoPhan}])).values()].sort((m,o)=>m.label.localeCompare(o.label,"vi"))),pn=A(()=>F.value.filter(m=>!s.maBoPhan||m.maBoPhan===s.maBoPhan).map(m=>({...m,label:m.maNhanVien+" · "+oe(m)}))),ln=y([]),j=y([]),nn=y(!1),X=y(""),T=y(null),sn=y([]),mn=y(""),un=y(!1),G=y(""),en=y(""),bn=A(()=>ln.value.filter(m=>!i.value.maNhanVien||m.maNhanVien===i.value.maNhanVien)),kn=Xn(Ct.map(m=>({...m}))),yn=A(()=>kn.filter(m=>m.visible)),fn=A(()=>String(i.value.thang).padStart(2,"0")+"/"+i.value.nam),W=Ye(),b=y(!1),u=y(!1),f=y(!1),O=y(""),U=y(""),$=A(()=>s.nam!==i.value.nam||s.thang!==i.value.thang),v=A(()=>{var m;return W.canClose.value&&!$.value&&!un.value&&((m=T.value)==null?void 0:m.trangThai)==="O"}),V=A(()=>{var m;return[i.value.maBoPhan?((m=tn.value.find(({code:o})=>o===i.value.maBoPhan))==null?void 0:m.label)||i.value.maBoPhan:"Tất cả bộ phận",i.value.maNhanVien?"Nhân viên "+i.value.maNhanVien:"Tất cả nhân viên"].join(" · ")}),$n=m=>m?new Date(m).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"}):"—",E=y(!1),Q=y(!1),Dn=y(""),Pn=A(()=>H.value?$.value||s.maNhanVien!==i.value.maNhanVien||s.maBoPhan!==i.value.maBoPhan?"Áp dụng bộ lọc trước khi chấm công.":un.value?"Đang tải kỳ chấm công…":T.value?T.value.ngayChot!=null||["C","L"].includes(T.value.trangThai)?"Kỳ đã chốt hoặc khóa, không thể tính lại.":T.value.trangThai!=="O"?"Chỉ tính công khi kỳ đang mở.":i.value.maBoPhan&&!i.value.maNhanVien?"Chọn một nhân viên hoặc bỏ bộ lọc bộ phận để chấm công toàn kỳ.":"":"Cần có kỳ chấm công cho tháng đã chọn.":"Bạn không có quyền chấm công tháng."),Sn=y(!1),Bn=y(!1),_n=y(""),Vn=y([]),En=y(),An=y({...i.value}),Wn=y(),Ln=y(!1),Rn=y(),g=y(""),r=y(!1);let d=0,J=0,gn=0,z=!1;const ne=new Set,Le=m=>JSON.stringify(m);async function fe(){K.value=!0,Y.value="";try{const m=await rt.list(null);z||(F.value=m.map(o=>({maNhanVien:o.maNhanVien,ho:o.ho,tenDem:o.tenDem,ten:o.ten,hoTen:o.hoTen,maBoPhan:o.maBoPhan,tenBoPhan:o.tenBoPhan})))}catch(m){z||(Y.value=cn(m))}finally{z||(K.value=!1)}}async function ue(){const m=++J,o=T.value&&T.value.nam===i.value.nam&&T.value.thang===i.value.thang?String(T.value.id):null;T.value=null,sn.value=[],mn.value="",un.value=!0;try{const c=await ve({nam:i.value.nam,thang:i.value.thang,trangThai:null});if(m!==J||z)return;sn.value=c,T.value=c.find(M=>String(M.id)===o)??(c.length===1?c[0]:null),c.length||(mn.value="Chưa có kỳ chấm công cho tháng này.")}catch(c){m===J&&!z&&(mn.value=cn(c))}finally{m===J&&!z&&(un.value=!1)}}function Ae(){!v.value||E.value||Q.value||b.value||(O.value="",f.value=!1,u.value=!0)}async function Re(){const m=T.value;if(!(!m||!v.value||!u.value||!f.value||E.value||Q.value||b.value)){b.value=!0,O.value="";try{const o=await et(m.id,"close","O");if(z)return;T.value=o,u.value=!1,Dn.value="Đã chốt kỳ chấm công "+m.maKy+".",G.value="",en.value=""}catch(o){if(z)return;u.value=!1,O.value=cn(o),f.value=!1,G.value="",en.value="",await ue()}finally{z||(b.value=!1)}}}je(()=>!b.value&&!E.value),Xe(()=>!b.value&&!E.value);async function Qn(){const m=ue();N.value==="summary"&&await Cn(),await m,!z&&!un.value&&N.value==="summary"&&await Cn()}function Ie(m){if(E.value||Q.value||b.value||$.value)return;const o=m.target.value;T.value=sn.value.find(c=>String(c.id)===o)??null,Dn.value="",O.value="",N.value==="summary"&&Cn()}async function Cn(m=!1){var Zn;const o=++d,c={...i.value},M=N.value;if(X.value="",!M){nn.value=!1;return}const wn=(Zn=T.value)==null?void 0:Zn.id;if(M==="summary"&&wn===void 0){ln.value=[],G.value="",nn.value=!1;return}const In=M==="summary"?JSON.stringify([c,wn]):Le(c);if(!m&&(M==="summary"?G.value:en.value)===In){nn.value=!1;return}nn.value=!0;try{if(M==="summary"){const Yn=await ql(c,wn);o===d&&!z&&(ln.value=Yn,G.value=In)}else{const Yn=await xe(c);o===d&&!z&&(j.value=Yn,en.value=In)}}catch(Yn){o===d&&!z&&(X.value=cn(Yn),M==="summary"?(ln.value=[],G.value=""):(j.value=[],en.value=""))}finally{o===d&&!z&&(nn.value=!1)}}function Fe(){if(!(E.value||Q.value||b.value)){U.value="";try{const m=k.value==="close",o=m?{...i.value,nam:s.nam,thang:s.thang}:{...s};if(re(o),!m&&o.maNhanVien&&!pn.value.some(c=>c.maNhanVien===o.maNhanVien))throw new Error("Nhân viên không thuộc bộ phận đã chọn.");i.value=o,O.value="",x.value="",G.value="",en.value="",Sn.value=!1,Dn.value="",Qn(),N.value==="daily"&&Cn(!0)}catch(m){U.value=cn(m)}}}async function Oe(){if(!(p.value||E.value||Q.value)){p.value=!0,x.value="";try{const{blob:m,filename:o}=await Ul({...i.value});if(z)return;const c=URL.createObjectURL(m),M=document.createElement("a");M.href=c,M.download=o,document.body.append(M);try{M.click()}finally{M.remove(),setTimeout(()=>URL.revokeObjectURL(c),1e3)}}catch(m){z||(x.value=cn(m))}finally{z||(p.value=!1)}}}Nn(()=>s.maBoPhan,()=>{s.maNhanVien&&!pn.value.some(m=>m.maNhanVien===s.maNhanVien)&&(s.maNhanVien=null)}),Nn(N,()=>{Cn()}),Nn(k,()=>{U.value=""});async function Ke(m){const o=++gn;En.value=m,An.value={...i.value,maNhanVien:m.maNhanVien},Sn.value=!0,Bn.value=!0,_n.value="",Vn.value=[];try{const c=await xe({...An.value});o===gn&&!z&&(Vn.value=c)}catch(c){o===gn&&!z&&(_n.value=cn(c))}finally{o===gn&&!z&&(Bn.value=!1)}}Nn(Sn,m=>{m||++gn});async function ze(){if(!Wn.value||Bn.value||_n.value||!Vn.value.length)return;const m=document.createElement("iframe");m.title="Bản in phiếu chấm công",m.style.cssText="position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;",document.body.append(m),ne.add(m);const o=m.contentDocument,c=m.contentWindow;if(!o||!c){m.remove(),ne.delete(m);return}o.open(),o.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>'),o.close();const M=o.createElement("style");M.textContent=Gl,o.head.append(M),o.body.append(o.importNode(Wn.value,!0));const wn=()=>{m.remove(),ne.delete(m)};c.addEventListener("afterprint",wn,{once:!0});try{if(await o.fonts.ready,z){wn();return}c.focus(),c.print()}catch(In){Dn.value="Không mở được hộp thoại in: "+cn(In),wn()}setTimeout(wn,6e4)}async function Ue(){const m=T.value;if(!(!m||Pn.value||E.value||Q.value||b.value)){Rn.value=void 0,r.value=!1,g.value="",Ln.value=!0,Q.value=!0;try{const o=await Ml("month",{filter:{...i.value},periodId:m.id});z||(Rn.value=o)}catch(o){z||(g.value=cn(o),Qn())}finally{z||(Q.value=!1)}}}async function qe(){var c;const m=T.value,o=Rn.value;if(!(!Ln.value||!o||!m||String(m.id)!==o.periodId||Pn.value||b.value||E.value||Q.value||!r.value)){E.value=!0;try{const M=await Hl(o);if(z)return;M.isResults?R.success(M.message):R.error(M.message)}catch(M){z||R.error(M)}finally{z||(Ln.value=!1,G.value="",en.value="",await Cn(!0),await ue(),!z&&String((c=T.value)==null?void 0:c.id)!==o.periodId&&await Cn(),E.value=!1)}}}return ge(()=>{fe(),Qn(),N.value==="daily"&&Cn()}),me(()=>{z=!0,++d,++gn,++J,ne.forEach(m=>m.remove())}),(m,o)=>(l(),a("section",{class:"monthly-page","aria-busy":E.value||b.value},[n("header",Xl,[n("div",null,[o[16]||(o[16]=n("h1",null,"Bảng chấm công tháng",-1)),n("p",null,[P(" Tháng "+e(fn.value),1),T.value?(l(),a(I,{key:0},[P(" · "+e(C(we)[T.value.trangThai]||T.value.trangThai)+" · "+e(C(rn)(T.value.tuNgay))+" – "+e(C(rn)(T.value.denNgay)),1),T.value.ngayChot?(l(),a(I,{key:0},[P(" · Chốt: "+e(C(rn)(T.value.ngayChot)),1)],64)):_("",!0)],64)):_("",!0)])]),k.value==="attendance"?(l(),a("div",Jl,[L(Z,{label:"Xuất Excel",icon:"pi pi-file-excel",severity:"success",outlined:"",loading:p.value,disabled:p.value||E.value||Q.value,onClick:Oe},null,8,["loading","disabled"]),L(Z,{label:"Tổng hợp công tháng",icon:"pi pi-calculator",disabled:!!Pn.value||E.value||Q.value,loading:E.value,onClick:Ue},null,8,["disabled","loading"])])):_("",!0)]),n("form",{class:hn(["monthly-filters",{"monthly-period-filters":k.value==="close"}]),onSubmit:jn(Fe,["prevent"])},[n("label",null,[o[17]||(o[17]=P("Tháng",-1)),an(n("select",{"onUpdate:modelValue":o[0]||(o[0]=c=>s.thang=c),disabled:E.value||Q.value||b.value},[(l(),a(I,null,q(12,c=>n("option",{key:c,value:c},"Tháng "+e(c),9,Ql)),64))],8,Wl),[[xn,s.thang,void 0,{number:!0}]])]),n("label",null,[o[18]||(o[18]=P("Năm",-1)),an(n("input",{"onUpdate:modelValue":o[1]||(o[1]=c=>s.nam=c),type:"number",min:"100",max:"9998",required:"",disabled:E.value||Q.value||b.value},null,8,Zl),[[Un,s.nam,void 0,{number:!0}]])]),k.value!=="close"?(l(),a("label",Yl,[o[20]||(o[20]=P("Bộ phận",-1)),an(n("select",{"onUpdate:modelValue":o[2]||(o[2]=c=>s.maBoPhan=c),disabled:E.value||Q.value||K.value},[o[19]||(o[19]=n("option",{value:null},"Tất cả bộ phận",-1)),(l(!0),a(I,null,q(tn.value,c=>(l(),a("option",{key:c.code,value:c.code},e(c.label),9,ea))),128))],8,na),[[xn,s.maBoPhan]])])):_("",!0),k.value!=="close"?(l(),a("label",ta,[o[21]||(o[21]=P("Nhân viên",-1)),L(C(st),{modelValue:s.maNhanVien,"onUpdate:modelValue":o[3]||(o[3]=c=>s.maNhanVien=c),options:pn.value,"option-label":"label","option-value":"maNhanVien",filter:"","show-clear":"",placeholder:"Tất cả / tìm mã hoặc họ tên",disabled:E.value||Q.value||K.value,loading:K.value,"aria-label":"Chọn nhân viên"},null,8,["modelValue","options","disabled","loading"])])):_("",!0),L(Z,{type:"submit",label:"Áp dụng",icon:"pi pi-filter",disabled:E.value||Q.value||b.value},null,8,["disabled"])],34),U.value?(l(),a("p",la,e(U.value),1)):_("",!0),k.value==="attendance"&&x.value?(l(),a("p",aa,e(x.value),1)):_("",!0),k.value!=="close"&&Y.value?(l(),a("p",oa,[P(" Không tải được danh mục: "+e(Y.value)+" ",1),n("button",{type:"button",onClick:fe},"Thử lại")])):_("",!0),sn.value.length>1&&k.value!=="check"?(l(),a("div",ia,[o[23]||(o[23]=n("label",{for:"monthly-period-selection"},"Kỳ chấm công",-1)),n("select",{id:"monthly-period-selection",value:T.value?String(T.value.id):"",disabled:E.value||Q.value||b.value||$.value,onChange:Ie},[o[22]||(o[22]=n("option",{value:""},"Chọn kỳ",-1)),(l(!0),a(I,null,q(sn.value,c=>(l(),a("option",{key:c.id,value:String(c.id)},e(c.maKy)+" · "+e(C(rn)(c.tuNgay))+" – "+e(C(rn)(c.denNgay)),9,ra))),128))],40,sa)])):_("",!0),k.value==="attendance"&&Pn.value?(l(),a("p",ua,[P(e(mn.value||Pn.value)+" ",1),mn.value?(l(),a("button",{key:0,type:"button",disabled:E.value||Q.value,onClick:Qn}," Tải lại kỳ ",8,da)):_("",!0)])):_("",!0),Dn.value?(l(),a("p",ca,e(Dn.value),1)):_("",!0),L(C(it),{value:k.value,"onUpdate:value":o[7]||(o[7]=c=>k.value=c),class:"monthly-sheet monthly-workflow-tabs",scrollable:""},{default:on(()=>[L(C(lt),{"aria-label":"Nghiệp vụ chấm công tháng"},{default:on(()=>[(l(),a(I,null,q(D,c=>L(C(at),{key:c.value,value:c.value,disabled:(E.value||Q.value)&&c.value!=="attendance"||b.value&&c.value!=="close"},{default:on(()=>[n("i",{class:hn(c.icon),"aria-hidden":"true"},null,2),P(" "+e(c.label),1)]),_:2},1032,["value","disabled"])),64))]),_:1}),L(C(ot),null,{default:on(()=>[L(C(ce),{value:"attendance"},{default:on(()=>[un.value||nn.value?(l(),a("div",ha,[(l(),a(I,null,q(4,c=>n("span",{key:c})),64)),o[24]||(o[24]=n("p",null,"Đang tải dữ liệu công tháng…",-1))])):X.value?(l(),a("div",pa,[n("p",ga,e(X.value),1),L(Z,{label:"Thử lại",onClick:o[4]||(o[4]=c=>Cn(!0))})])):T.value?(l(),a("section",ma,[n("div",va,[n("div",null,[n("h2",null,"Bảng tổng hợp tháng "+e(fn.value),1),n("p",ya," Kỳ "+e(T.value.maKy)+" · "+e(bn.value.length)+" nhân viên · Nhấn họ tên để xem và in phiếu ",1)]),n("details",ba,[o[25]||(o[25]=n("summary",null,"Chọn cột hiển thị",-1)),n("div",fa,[(l(!0),a(I,null,q(kn,c=>(l(),a("label",{key:c.key},[an(n("input",{"onUpdate:modelValue":M=>c.visible=M,type:"checkbox"},null,8,xa),[[de,c.visible]]),P(e(c.label),1)]))),128))])])]),n("div",ka,[n("table",Ca,[n("colgroup",null,[o[26]||(o[26]=n("col",{class:"summary-code-col"},null,-1)),o[27]||(o[27]=n("col",{class:"summary-name-col"},null,-1)),o[28]||(o[28]=n("col",{class:"summary-dept-col"},null,-1)),(l(!0),a(I,null,q(yn.value,c=>(l(),a("col",{key:c.key,class:"summary-data-col"}))),128))]),n("thead",null,[n("tr",null,[o[29]||(o[29]=n("th",{scope:"col"},"Mã nhân viên",-1)),o[30]||(o[30]=n("th",{scope:"col"},"Họ và tên",-1)),o[31]||(o[31]=n("th",{scope:"col"},"Bộ phận",-1)),(l(!0),a(I,null,q(yn.value,c=>(l(),a("th",{key:c.key,scope:"col",class:hn({"monthly-excel-total":c.key==="tongSoNgayHuongLuong"})},e(c.label),3))),128))])]),n("tbody",null,[(l(!0),a(I,null,q(bn.value,c=>(l(),a("tr",{key:String(c.id??c.maNhanVien)},[n("td",null,e(c.maNhanVien),1),n("td",null,[n("button",{type:"button",class:"monthly-name",onClick:M=>Ke(c)},e(C(oe)(c)),9,wa)]),n("td",null,e(c.tenBoPhan||c.maBoPhan||"—"),1),(l(!0),a(I,null,q(yn.value,M=>(l(),a("td",{key:M.key,class:hn({"monthly-excel-total":M.key==="tongSoNgayHuongLuong"})},e(C(ie)(c[M.key],M.hours)),3))),128))]))),128)),bn.value.length?_("",!0):(l(),a("tr",Na,[n("td",{colspan:yn.value.length+3},[...o[32]||(o[32]=[n("div",{class:"monthly-empty"}," Chưa có kết quả chấm công tháng cho kỳ và bộ lọc đã chọn. ",-1)])],8,Ta)]))])])])])):(l(),a("p",$a,"Chọn kỳ chấm công để xem kết quả."))]),_:1}),L(C(ce),{value:"check"},{default:on(()=>[k.value==="check"&&nn.value?(l(),a("p",Pa," Đang tải dữ liệu công ngày… ")):k.value==="check"&&X.value?(l(),a("div",Sa,[n("p",Va,e(X.value),1),L(Z,{label:"Thử lại",onClick:o[5]||(o[5]=c=>Cn(!0))})])):k.value==="check"?(l(),Tn(xl,{key:2,rows:j.value,month:fn.value,scope:V.value,busy:E.value||Q.value,onRefresh:o[6]||(o[6]=c=>Cn(!0))},null,8,["rows","month","scope","busy"])):_("",!0)]),_:1}),L(C(ce),{value:"close"},{default:on(()=>[n("div",Da,[n("div",null,[n("h2",null,"Chốt công tháng "+e(fn.value),1),o[33]||(o[33]=n("p",{class:"monthly-subtitle"},"Phạm vi: tất cả bộ phận và nhân viên trong kỳ.",-1))]),L(Z,{label:"Tải lại kỳ",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:un.value||b.value,onClick:Qn},null,8,["disabled"])]),n("div",Ba,[O.value?(l(),a("p",_a,e(O.value),1)):_("",!0),un.value?(l(),a("p",Ea,"Đang tải kỳ chấm công…")):mn.value?(l(),a("p",La,e(mn.value),1)):T.value?(l(),a(I,{key:3},[n("dl",Aa,[n("div",null,[o[34]||(o[34]=n("dt",null,"Mã kỳ",-1)),n("dd",null,e(T.value.maKy),1)]),n("div",null,[o[35]||(o[35]=n("dt",null,"Khoảng ngày",-1)),n("dd",null,e(C(rn)(T.value.tuNgay))+" – "+e(C(rn)(T.value.denNgay)),1)]),n("div",null,[o[36]||(o[36]=n("dt",null,"Trạng thái",-1)),n("dd",null,[L(nt,{status:T.value.trangThai},null,8,["status"])])]),T.value.ngayChot?(l(),a("div",Ra,[o[37]||(o[37]=n("dt",null,"Đã chốt lúc",-1)),n("dd",null,e($n(T.value.ngayChot)),1)])):_("",!0),T.value.nguoiChot?(l(),a("div",Ia,[o[38]||(o[38]=n("dt",null,"Người chốt",-1)),n("dd",null,e(T.value.nguoiChot),1)])):_("",!0)]),n("div",Fa,[T.value.trangThai==="C"||T.value.trangThai==="L"?(l(),a("p",Oa," Kỳ này đã hoàn tất chốt công. ")):T.value.trangThai!=="O"?(l(),a("p",Ka," Chỉ có thể chốt khi kỳ đang mở. ")):C(W).canClose.value?$.value?(l(),a("p",Ua," Áp dụng tháng và năm đã chọn trước khi chốt công. ")):(l(),a(I,{key:4},[o[39]||(o[39]=n("p",null," Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính lại công. ",-1)),L(Z,{label:"Chốt kỳ chấm công",icon:"pi pi-lock",disabled:E.value||Q.value||b.value,onClick:Ae},null,8,["disabled"])],64)):(l(),a("p",za," Bạn không có quyền chốt kỳ chấm công. "))])],64)):(l(),a("p",qa,"Chọn kỳ chấm công để xem trạng thái."))])]),_:1})]),_:1})]),_:1},8,["value"]),L(C(Hn),{visible:u.value,"onUpdate:visible":o[10]||(o[10]=c=>u.value=c),header:"Xác nhận chốt kỳ chấm công",modal:"",draggable:!1,closable:!b.value,"close-on-escape":!b.value,style:{width:"min(510px, calc(100vw - 28px))"}},{footer:on(()=>[L(Z,{label:"Hủy",severity:"secondary",outlined:"",disabled:b.value,onClick:o[9]||(o[9]=c=>u.value=!1)},null,8,["disabled"]),L(Z,{label:"Xác nhận chốt công",icon:"pi pi-lock",loading:b.value,disabled:!v.value||!f.value||b.value,onClick:Re},null,8,["loading","disabled"])]),default:on(()=>[T.value?(l(),a("p",Ma,[o[40]||(o[40]=P(" Bạn sắp chốt kỳ ",-1)),n("strong",null,e(T.value.maKy),1),P(" ("+e(C(rn)(T.value.tuNgay))+" – "+e(C(rn)(T.value.denNgay))+") cho tất cả bộ phận và nhân viên. ",1)])):_("",!0),n("label",null,[an(n("input",{"onUpdate:modelValue":o[8]||(o[8]=c=>f.value=c),type:"checkbox",disabled:b.value},null,8,Ha),[[de,f.value]]),o[41]||(o[41]=P(" Tôi xác nhận chốt công cho toàn kỳ.",-1))])]),_:1},8,["visible","closable","close-on-escape"]),L(C(Hn),{visible:Sn.value,"onUpdate:visible":o[12]||(o[12]=c=>Sn.value=c),modal:"",header:"Phiếu chấm công tháng",style:{width:"1080px",maxWidth:"96vw"}},{footer:on(()=>[L(Z,{label:"Đóng",severity:"secondary",outlined:"",onClick:o[11]||(o[11]=c=>Sn.value=!1)}),L(Z,{label:"In phiếu",icon:"pi pi-print",disabled:Bn.value||!!_n.value||!Vn.value.length,onClick:ze},null,8,["disabled"])]),default:on(()=>{var c,M,wn,In,Zn;return[Bn.value?(l(),a("div",Ga,"Đang tải phiếu chấm công…")):_n.value?(l(),a("p",ja,e(_n.value),1)):(l(),a("div",{key:2,ref_key:"reportElement",ref:Wn,class:"monthly-report"},[n("h2",null," PHIẾU CHẤM CÔNG THÁNG "+e(String(An.value.thang).padStart(2,"0"))+"/"+e(An.value.nam),1),n("p",null,[n("strong",null,e(C(oe)(En.value)),1),P(" · "+e((c=En.value)==null?void 0:c.maNhanVien)+" · "+e(((M=En.value)==null?void 0:M.tenBoPhan)||((wn=En.value)==null?void 0:wn.maBoPhan)||"—"),1)]),n("p",null," Kỳ công: "+e(C(rn)((In=Vn.value[0])==null?void 0:In.tuNgay))+" – "+e(C(rn)((Zn=Vn.value[0])==null?void 0:Zn.denNgay)),1),Vn.value.length?_("",!0):(l(),a("p",Xa,"Chưa có dữ liệu chấm công.")),L(Ol,{rows:Vn.value,year:An.value.nam,month:An.value.thang,readonly:""},null,8,["rows","year","month"])],512))]}),_:1},8,["visible"]),L(C(Hn),{visible:Ln.value,"onUpdate:visible":o[15]||(o[15]=c=>Ln.value=c),modal:"",header:"Xác nhận chấm công tháng",draggable:!1,closable:!E.value&&!Q.value,"close-on-escape":!E.value&&!Q.value,style:{width:"min(520px, 96vw)"}},{footer:on(()=>[L(Z,{label:"Hủy",severity:"secondary",outlined:"",disabled:E.value||Q.value,onClick:o[14]||(o[14]=c=>Ln.value=!1)},null,8,["disabled"]),L(Z,{label:"Xác nhận chấm công",icon:"pi pi-calculator",loading:E.value,disabled:!Rn.value||!r.value||Q.value||E.value||!!Pn.value,onClick:qe},null,8,["loading","disabled"])]),default:on(()=>[Q.value?(l(),a("p",Ja,"Đang kiểm tra kỳ chấm công…")):_("",!0),g.value?(l(),a("p",Wa,e(g.value),1)):_("",!0),Rn.value?(l(),a(I,{key:2},[n("ul",null,[(l(!0),a(I,null,q(Rn.value.scope,c=>(l(),a("li",{key:c},e(c),1))),128))]),o[43]||(o[43]=n("p",{class:"monthly-subtitle"},"Tổng hợp số liệu tháng từ công ngày của kỳ đã chọn.",-1)),n("label",null,[an(n("input",{"onUpdate:modelValue":o[13]||(o[13]=c=>r.value=c),type:"checkbox",disabled:E.value},null,8,Qa),[[de,r.value]]),o[42]||(o[42]=P(" Tôi xác nhận phạm vi tính công. ",-1))])],64)):_("",!0)]),_:1},8,["visible","closable","close-on-escape"])],8,jl))}}),Ya={class:"report-export-buttons",role:"group","aria-label":"Xuất báo cáo đang chọn"},no=zn({__name:"ReportExportButtons",props:{formats:{default:()=>[]},busy:{default:null},disabled:{type:Boolean,default:!1}},emits:["export"],setup(t,{emit:h}){const s=h;return(i,p)=>(l(),a("div",Ya,[(l(),a(I,null,q(["excel","pdf"],x=>L(Z,{key:x,type:"button",label:x==="excel"?"Xuất Excel":"Xuất PDF",icon:x==="excel"?"pi pi-file-excel":"pi pi-file-pdf",severity:"secondary",outlined:"",loading:t.busy===x,disabled:t.disabled||!!t.busy||!t.formats.includes(x),title:t.formats.includes(x)?"Xuất toàn bộ kết quả theo bộ lọc đã áp dụng":"Chức năng xuất chưa khả dụng cho báo cáo này",onClick:S=>s("export",x)},null,8,["label","icon","loading","disabled","title","onClick"])),64))]))}}),Ee=ye(no,[["__scopeId","data-v-c24745f8"]]),eo=qn`
  query DiMuonVeSom($input: DiMuonVeSomInput!) {
    diMuonVeSom(input: $input) {
      isResults
      message
      data {
        pageIndex
        pageSize
        totalRecords
        totalPages
        items {
          thang
          nam
          maNhanVien
          hoVaTen
          ngaySinh
          gioiTinh
          maBoPhan
          tenBoPhan
          maCa
          tenCa
          gioBatDau
          gioKetThuc
          tinhCaDem
          ngayChamCong
          gioVao
          gioRa
          diTre
          veSom
          tinhTrang
        }
      }
    }
  }
`;function be(t){var i,p;if(!Number.isInteger(t.thang)||t.thang<1||t.thang>12||!Number.isInteger(t.nam)||t.nam<1753||t.nam>9998)throw new Error("Tháng hoặc năm báo cáo không hợp lệ.");const h=((i=t.ten)==null?void 0:i.trim())||null,s=((p=t.maBoPhan)==null?void 0:p.trim())||null;if(h&&(h.length>100||[...h].some(x=>x.charCodeAt(0)<32||x.charCodeAt(0)===127)))throw new Error("Tên tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.");return{thang:t.thang,nam:t.nam,ten:h,maBoPhan:s}}async function to(t,h=1,s=20){const i={...be(t),pageIndex:h,pageSize:s};if(!Number.isInteger(h)||h<1||!Number.isInteger(s)||s<1||s>200)throw new Error("Thông tin phân trang báo cáo không hợp lệ.");const{data:p}=await Jn.query({query:eo,variables:{input:i},fetchPolicy:"no-cache",errorPolicy:"none"}),x=p==null?void 0:p.diMuonVeSom;if((x==null?void 0:x.isResults)!==!0||!x.data)throw new Error((x==null?void 0:x.message)||"Không thể tải báo cáo đi muộn / về sớm.");const S=x.data;if(!Array.isArray(S.items)||!Number.isInteger(S.pageIndex)||S.pageIndex<1||!Number.isInteger(S.pageSize)||S.pageSize<1||!Number.isSafeInteger(S.totalRecords)||S.totalRecords<0||!Number.isSafeInteger(S.totalPages)||S.totalPages<0)throw new Error("Dữ liệu phân trang báo cáo không hợp lệ.");return{...S,items:S.items.filter(D=>D!==null)}}function lo(t,h){const s=be(t);if(h!=="excel"&&h!=="pdf")throw new Error("Định dạng xuất báo cáo không hợp lệ.");return gt("/api/di-muon-ve-som/export-"+h,{...s},h,`DiMuonVeSom_${s.nam}_${String(s.thang).padStart(2,"0")}.${h==="pdf"?"pdf":"xlsx"}`)}function ao(t){const h=t==null?void 0:t.trim().toUpperCase();if(!h)return le.global.t("common.attendanceStatus.EMPTY");const s=`common.attendanceStatus.${h}`;return le.global.t(le.global.te(s)?s:"common.attendanceStatus.UNKNOWN")}function oo(){return le.global.t("common.attendanceStatus.label")}const dn=(t,h,s,i=120,p=!1)=>({key:t,label:h,group:s,width:i,numeric:p,total:p}),io=[dn("code","Mã nhân viên","Nhân sự",108),dn("name","Họ và tên","Nhân sự",190),dn("departmentCode","Mã bộ phận","Đơn vị"),dn("department","Bộ phận","Đơn vị",175),dn("birthDate","Ngày sinh","Thông tin cá nhân"),dn("gender","Giới tính","Thông tin cá nhân",90),dn("period","Tháng / Năm","Chấm công"),dn("date","Ngày chấm công","Chấm công",140),dn("shiftCode","Mã ca","Ca làm việc",90),dn("shift","Tên ca","Ca làm việc",150),dn("scheduledIn","Giờ bắt đầu","Ca làm việc"),dn("scheduledOut","Giờ kết thúc","Ca làm việc"),dn("night","Ca đêm","Ca làm việc",90),dn("checkIn","Giờ vào","Thực tế"),dn("checkOut","Giờ ra","Thực tế"),dn("late","Đi trễ (phút)","Chênh lệch",120,!0),dn("early","Về sớm (phút)","Chênh lệch",120,!0),dn("status","Tình trạng","Đánh giá",150)];function so(){return io.map(t=>t.key==="status"?{...t,label:oo()}:t)}function ke(t){return t?/^\d{4}-\d{2}-\d{2}/.test(t)?t.slice(0,10).split("-").reverse().join("/"):t:"—"}const ee=t=>tt(t)||t||"—";function ro(t,h,s){return t.map((i,p)=>({id:`${h}:${s}:${p}:${i.maNhanVien}:${i.ngayChamCong}:${i.maCa}`,code:i.maNhanVien,name:i.hoVaTen||i.maNhanVien,departmentCode:i.maBoPhan||"—",department:i.tenBoPhan||"—",birthDate:ke(i.ngaySinh),gender:i.gioiTinh||"—",period:i.thang!==null&&i.nam!==null?`${i.thang}/${i.nam}`:"—",date:ke(i.ngayChamCong),shiftCode:i.maCa||"—",shift:i.tenCa||"—",scheduledIn:ee(i.gioBatDau),scheduledOut:ee(i.gioKetThuc),night:i.tinhCaDem===null?"—":i.tinhCaDem?"Có":"Không",checkIn:ee(i.gioVao),checkOut:ee(i.gioRa),late:i.diTre,early:i.veSom,status:ao(i.tinhTrang),statusCode:i.tinhTrang||""}))}const uo={class:"late-early-report"},co=["disabled"],ho=["value"],po={class:"report-filter-actions"},go={key:0,class:"report-error",role:"alert"},mo={key:1,class:"report-error",role:"alert"},vo={class:"report-metrics"},yo=["aria-busy"],bo={class:"report-panel-heading"},fo={key:0,class:"report-feedback",role:"status"},xo={key:1,class:"report-error",role:"alert"},ko={key:2,class:"report-loading",role:"status"},Co={key:3,class:"report-error",role:"alert"},wo={class:"report-pagination"},No=["disabled"],To=["value"],$o=["disabled"],Po={class:"report-page-current"},So=["disabled"],Vo={key:0,class:"report-detail"},Do={class:"report-detail-values"},Bo=zn({__name:"LateEarlyReport",setup(t){function h(){const $=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date);return $.find(v=>v.type==="year").value+"-"+$.find(v=>v.type==="month").value}const s=h(),i=Xn({period:s,department:"",name:""}),p=y({...i}),x=y(1),S=y(20),D=Xn({pageIndex:1,pageSize:20,totalRecords:0,totalPages:0}),w=y([]),k=y(!1),N=y(""),B=y(""),R=y([]),H=y(!1),F=y(""),Y=y(null),K=y(""),tn=y(""),pn=y(null),ln=y(!1);let j=0,nn=0,X=!1;function T($){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test($.period))throw new Error("Vui lòng chọn tháng báo cáo hợp lệ.");const[v,V]=$.period.split("-").map(Number);return be({thang:V,nam:v,ten:$.name,maBoPhan:$.department})}const sn=A(()=>T(p.value)),mn=A(()=>p.value.period.split("-").reverse().join("/")),un=A(()=>{var $;return(($=R.value.find(v=>v.code===p.value.department))==null?void 0:$.name)||p.value.department||"Tất cả bộ phận"}),G=A(()=>ro(w.value,D.pageIndex,D.pageSize)),en=A(()=>so()),bn=A(()=>G.value.find($=>$.id===pn.value)||null),kn=A(()=>Math.max(1,D.totalPages)),yn=A(()=>(D.pageIndex-1)*D.pageSize),fn=A(()=>[["Tổng bản ghi",k.value?"—":Gn(D.totalRecords),"pi-list","Toàn bộ kết quả theo bộ lọc"],["Nhân viên / trang",k.value?"—":String(new Set(w.value.map($=>$.maNhanVien)).size),"pi-users","Trong trang đang xem"],["Đi trễ (phút)",k.value?"—":Gn(w.value.reduce(($,v)=>$+v.diTre,0)),"pi-sign-in","Tổng trên trang đang xem"],["Về sớm (phút)",k.value?"—":Gn(w.value.reduce(($,v)=>$+v.veSom,0)),"pi-sign-out","Tổng trên trang đang xem"]]);async function W(){const $=++j,v=x.value,V=S.value,$n={...sn.value};k.value=!0,N.value="",w.value=[],Object.assign(D,{pageIndex:v,pageSize:V,totalRecords:0,totalPages:0}),ln.value=!1;try{const E=await to($n,v,V);if($!==j||X)return;if(E.totalRecords>0&&E.totalPages>0&&v>E.totalPages){x.value=E.totalPages;return}w.value=E.items,Object.assign(D,{pageIndex:E.pageIndex,pageSize:E.pageSize,totalRecords:E.totalRecords,totalPages:E.totalPages})}catch(E){$===j&&!X&&(N.value=cn(E))}finally{$===j&&!X&&(k.value=!1)}}async function b(){const $=++nn;H.value=!0,F.value="";try{const v=await Ne();$===nn&&!X&&(R.value=v)}catch(v){$===nn&&!X&&(F.value=cn(v))}finally{$===nn&&!X&&(H.value=!1)}}function u(){try{const $=T(i);p.value={period:i.period,department:$.maBoPhan||"",name:$.ten||""},x.value=1,B.value="",K.value="",tn.value=""}catch($){B.value=cn($)}}function f(){Object.assign(i,{period:s,department:"",name:""}),u()}async function O($){if(Y.value||k.value||N.value||!D.totalRecords)return;const v={...sn.value};Y.value=$,K.value="",tn.value="";try{const V=await lo(v,$);if(X)return;mt(V),tn.value=`Đã xuất ${$==="pdf"?"PDF":"Excel"} theo bộ lọc tháng ${String(v.thang).padStart(2,"0")}/${v.nam}.`}catch(V){X||(K.value=cn(V))}finally{X||(Y.value=null)}}function U($){pn.value=$.id,ln.value=!0}return Nn(S,()=>{x.value=1},{flush:"sync"}),Nn([p,x,S],W,{immediate:!0}),ge(b),me(()=>{X=!0,++j,++nn}),($,v)=>(l(),a("div",uo,[n("form",{class:"report-filters report-live-filters",onSubmit:jn(u,["prevent"])},[n("label",null,[v[8]||(v[8]=n("span",null,[P("Kỳ báo cáo "),n("b",null,"*")],-1)),an(n("input",{"onUpdate:modelValue":v[0]||(v[0]=V=>i.period=V),type:"month",min:"1753-01",max:"9998-12",required:""},null,512),[[Un,i.period]])]),n("label",null,[v[10]||(v[10]=n("span",null,"Bộ phận",-1)),an(n("select",{"onUpdate:modelValue":v[1]||(v[1]=V=>i.department=V),disabled:H.value},[v[9]||(v[9]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),a(I,null,q(R.value,V=>(l(),a("option",{key:V.code,value:V.code},e(V.name)+" · "+e(V.code),9,ho))),128))],8,co),[[xn,i.department]])]),n("label",null,[v[11]||(v[11]=n("span",null,"Tên nhân viên",-1)),an(n("input",{"onUpdate:modelValue":v[2]||(v[2]=V=>i.name=V),type:"search",maxlength:"100",placeholder:"Nhập tên nhân viên…","aria-label":"Tên nhân viên báo cáo đi muộn về sớm"},null,512),[[Un,i.name]])]),n("div",po,[L(Z,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",onClick:f},[...v[12]||(v[12]=[n("i",{class:"pi pi-refresh"},null,-1),P("Đặt lại ",-1)])])])],32),B.value?(l(),a("p",go,e(B.value),1)):_("",!0),F.value?(l(),a("p",mo,[P(" Không tải được danh mục bộ phận: "+e(F.value),1),L(Z,{type:"button",label:"Tải lại danh mục",text:"",loading:H.value,onClick:b},null,8,["loading"])])):_("",!0),n("div",vo,[(l(!0),a(I,null,q(fn.value,(V,$n)=>(l(),a("article",{key:V[0],class:hn("report-metric-"+$n)},[n("div",null,[n("span",null,e(V[0]),1),n("strong",null,e(V[1]),1),n("small",null,e(V[3]),1)]),n("i",{class:hn(["pi",V[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":"report-tab-late","aria-busy":k.value},[n("div",bo,[n("div",null,[v[16]||(v[16]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),P(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[v[13]||(v[13]=P(" Đi muộn / Về sớm ",-1)),n("span",null,"/ "+e(mn.value),1)]),n("p",null,[P(e(un.value),1),v[14]||(v[14]=n("span",null,"·",-1)),P(e(p.value.name||"Tất cả tên nhân viên"),1),v[15]||(v[15]=n("span",null,"·",-1)),P(e(D.totalRecords)+" bản ghi ",1)])]),L(Ee,{formats:["excel","pdf"],busy:Y.value,disabled:k.value||!!N.value||!D.totalRecords,onExport:O},null,8,["busy","disabled"])]),tn.value?(l(),a("p",fo,[v[17]||(v[17]=n("i",{class:"pi pi-check-circle"},null,-1)),P(" "+e(tn.value),1)])):_("",!0),K.value?(l(),a("p",xo,e(K.value),1)):_("",!0),k.value?(l(),a("p",ko,[...v[18]||(v[18]=[n("i",{class:"pi pi-spin pi-spinner"},null,-1),P(" Đang tải báo cáo đi muộn / về sớm... ",-1)])])):N.value?(l(),a("p",Co,[P(e(N.value),1),L(Z,{type:"button",label:"Tải lại báo cáo",text:"",onClick:W})])):(l(),Tn(Te,{key:4,columns:en.value,rows:G.value,"all-rows":G.value,offset:yn.value,"sort-key":"","sort-direction":1,sortable:!1,"total-label":"TỔNG TRANG","record-count":D.totalRecords,onOpen:U},null,8,["columns","rows","all-rows","offset","record-count"])),n("div",wo,[n("span",null,[v[19]||(v[19]=P("Hiển thị ",-1)),n("strong",null,e(G.value.length?yn.value+1:0)+"–"+e(G.value.length?yn.value+G.value.length:0),1),P(" / "+e(D.totalRecords)+" bản ghi",1)]),n("div",null,[n("label",null,[v[20]||(v[20]=P("Số dòng",-1)),an(n("select",{"onUpdate:modelValue":v[3]||(v[3]=V=>S.value=V),disabled:k.value},[(l(),a(I,null,q([10,20,50,100],V=>n("option",{key:V,value:V},e(V),9,To)),64))],8,No),[[xn,S.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:k.value||x.value<=1,onClick:v[4]||(v[4]=V=>x.value--)},[...v[21]||(v[21]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,$o),n("span",Po,e(D.pageIndex),1),n("span",null,"/ "+e(kn.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:k.value||x.value>=kn.value,onClick:v[5]||(v[5]=V=>x.value++)},[...v[22]||(v[22]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,So)])]),v[23]||(v[23]=n("div",{class:"report-sheet-footer"},[n("span",null,"Tổng phút tính trên trang đang xem."),n("span",null,"Excel/PDF xuất toàn bộ kết quả theo bộ lọc đã áp dụng.")],-1))],8,yo),L(C(Hn),{visible:ln.value,"onUpdate:visible":v[7]||(v[7]=V=>ln.value=V),modal:"",header:"Chi tiết đi muộn / về sớm",style:{width:"780px",maxWidth:"95vw"}},{footer:on(()=>[L(Z,{label:"Đóng",severity:"secondary",outlined:"",onClick:v[6]||(v[6]=V=>ln.value=!1)})]),default:on(()=>[bn.value?(l(),a("div",Vo,[n("h3",null,e(bn.value.code)+" · "+e(bn.value.name),1),n("dl",Do,[(l(!0),a(I,null,q(en.value,V=>(l(),a("div",{key:V.key},[n("dt",null,e(V.label),1),n("dd",null,e(bn.value[V.key]),1)]))),128))])])):_("",!0)]),_:1},8,["visible"])]))}}),_o={class:"attendance-reports"},Eo={class:"reports-heading"},Lo={key:0,class:"reports-prototype"},Ao={class:"report-tabs",role:"tablist","aria-label":"Loại báo cáo chấm công"},Ro=["id","tabindex","aria-selected","onClick","onKeydown"],Io={class:"report-tab-icon"},Fo={class:"report-tab-number"},Oo={class:"report-filter-actions"},Ko={class:"report-period-note"},zo={key:0,class:"report-error",role:"alert"},Uo={class:"report-metrics"},qo=["aria-labelledby"],Mo={class:"report-panel-heading"},Ho={class:"report-heading-exports"},Go={class:"report-table-tools"},jo={class:"report-search"},Xo=["value"],Jo={key:0,class:"report-feedback",role:"status"},Wo={class:"report-pagination"},Qo=["disabled"],Zo={class:"report-page-current"},Yo=["disabled"],ni={class:"report-sheet-footer"},ei={key:1,class:"report-legend"},ti={key:2,class:"report-explanation"},li={key:3,class:"report-explanation"},ai={key:0,class:"report-detail"},oi={class:"report-detail-person"},ii={class:"report-detail-values"},si={class:"report-detail-caption"},ri={class:"report-detail-scroll"},ui={class:"report-detail-table"},di=zn({__name:"AttendanceReportsPage",setup(t){const h=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=h.find(b=>b.type==="year").value+"-"+h.find(b=>b.type==="month").value,i=Xn({period:s,department:""}),p=y({...i}),x=y("monthly"),S=y(""),D=y(""),w=y(1),k=y(20),N=y({key:"",direction:1}),B=y(null),R=y(!1),H=y(""),F=y(""),Y=A(()=>ht(x.value,p.value.period)),K=A(()=>Mn.find(b=>b.key===x.value)),tn=A(()=>p.value.period.split("-").reverse().join("/")),pn=A(()=>({monthly:[{value:"issues",label:"Có bất thường"}],late:[{value:"late",label:"Đi muộn"},{value:"early",label:"Về sớm"}],overtime:[{value:"pendingOt",label:"Có giờ chờ duyệt"},{value:"approved",label:"Đã duyệt toàn bộ"}],anomaly:[{value:"Chờ xử lý",label:"Chờ xử lý"},{value:"Đã giải trình",label:"Đã giải trình"}],payroll:[{value:"Cần đối soát",label:"Cần đối soát"},{value:"Đã đối soát",label:"Đã đối soát"}]})[x.value]),ln=b=>b.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLocaleLowerCase("vi"),j=A(()=>Y.value.rows.filter(b=>p.value.department&&b.department!==p.value.department||S.value&&!ln(b.name+" "+b.code).includes(ln(S.value.trim()))?!1:D.value?["issues","late","early","pendingOt"].includes(D.value)?Number(b[D.value])>0:D.value==="approved"?b.pendingOt===0:b.status===D.value:!0)),nn=A(()=>[...j.value].sort((b,u)=>{if(!N.value.key)return 0;const f=b[N.value.key],O=u[N.value.key];return(typeof f=="number"&&typeof O=="number"?f-O:String(f).localeCompare(String(O),"vi"))*N.value.direction})),X=A(()=>Math.max(1,Math.ceil(nn.value.length/k.value))),T=A(()=>(w.value-1)*k.value),sn=A(()=>nn.value.slice(T.value,T.value+k.value)),mn=A(()=>{const b=j.value,u=U=>Gn(b.reduce(($,v)=>$+Number(v[U]||0),0)),f=new Set(b.map(U=>U.code)).size;return{monthly:[["Nhân viên",String(f),"pi-users","Theo phạm vi báo cáo"],["Công thực tế",u("work"),"pi-calendar-plus","Ngày công đã xác minh"],["Giờ tăng ca",u("ot"),"pi-moon","Tổng OT trong tháng"],["Bất thường",u("issues"),"pi-exclamation-triangle","Dòng cần kiểm tra"]],late:[["Lượt vi phạm",String(b.length),"pi-clock",`${f} nhân viên có phát sinh`],["Đi muộn",u("late"),"pi-sign-in","Tổng số phút"],["Về sớm",u("early"),"pi-sign-out","Tổng số phút"],["Bình quân / lượt",b.length?Gn(b.reduce((U,$)=>U+Number($.late)+Number($.early),0)/b.length):"0","pi-chart-bar","Phút chênh lệch"]],overtime:[["Nhân viên có OT",String(f),"pi-users","Có phát sinh trong tháng"],["Tổng giờ tăng ca",u("ot"),"pi-moon","Ngày thường + ngày nghỉ"],["Đã phê duyệt",u("approvedOt"),"pi-check-circle","Giờ OT đã duyệt"],["Chờ phê duyệt",u("pendingOt"),"pi-hourglass","Giờ OT cần xác nhận"]],anomaly:[["Bản ghi bất thường",String(b.length),"pi-exclamation-triangle",`${f} nhân viên liên quan`],["Thiếu giờ vào",String(b.filter(U=>U.anomaly==="Thiếu giờ vào").length),"pi-sign-in","Chưa có log vào"],["Thiếu giờ ra",String(b.filter(U=>U.anomaly==="Thiếu giờ ra").length),"pi-sign-out","Chưa có log ra"],["Chờ xử lý",String(b.filter(U=>U.status==="Chờ xử lý").length),"pi-hourglass","Cần bổ sung / giải trình"]],payroll:[["Công hưởng lương",u("paid"),"pi-wallet","Công thực tế + phép có lương"],["Phép đã sử dụng",u("usedLeave"),"pi-calendar-minus","Ngày phép trong kỳ"],["Quỹ phép còn lại",u("closingLeave"),"pi-calendar","Tổng ngày phép cuối kỳ"],["Cần đối soát",String(b.filter(U=>U.status==="Cần đối soát").length),"pi-exclamation-circle","Nhân viên còn log bất thường"]]}[x.value]}),un=A(()=>Y.value.records.filter(b=>{var u,f;return b.code===((u=B.value)==null?void 0:u.code)&&(!((f=B.value)!=null&&f.date)||b.date.split("-").reverse().join("/")===B.value.date)})),G=A(()=>Y.value.columns.filter(b=>!["code","name","department"].includes(b.key)&&!/^d\d+$/.test(b.key)));function en(){if(!pt(i.period).length){H.value="Vui lòng chọn tháng từ năm 2000 đến 2100.";return}p.value={...i},H.value="",F.value=""}function bn(){Object.assign(i,{period:s,department:""}),S.value="",D.value="",N.value={key:"",direction:1},en()}function kn(b){N.value={key:b,direction:N.value.key===b?-N.value.direction:1}}function yn(b){B.value=b,R.value=!0}function fn(b,u){var U;const f=b.key==="ArrowRight"?1:b.key==="ArrowLeft"?-1:0;if(!f&&b.key!=="Home"&&b.key!=="End")return;b.preventDefault();const O=b.key==="Home"?0:b.key==="End"?Mn.length-1:(u+f+Mn.length)%Mn.length;x.value=Mn[O].key,(U=document.getElementById(`report-tab-${x.value}`))==null||U.focus()}function W(){const b=$=>{let v=String($??"");return/^[=+@\-\t\r]/.test(v)&&(v="'"+v),'"'+v.replaceAll('"','""')+'"'},u=Y.value.columns,f="\uFEFF"+[u.map($=>$.label),...nn.value.map($=>u.map(v=>$[v.key]))].map($=>$.map(b).join(",")).join(`\r
`),O=URL.createObjectURL(new Blob([f],{type:"text/csv;charset=utf-8;"})),U=document.createElement("a");U.href=O,U.download=`BaoCao_${x.value}_${p.value.period}_mau.csv`,document.body.append(U),U.click(),U.remove(),setTimeout(()=>URL.revokeObjectURL(O),1e3),F.value=`Đã xuất ${nn.value.length} bản ghi minh họa ra CSV.`}return Nn([x,p,S,D,k],()=>{w.value=1,R.value=!1}),Nn(x,()=>{D.value="",N.value={key:"",direction:1},F.value=""}),Nn(X,b=>{w.value>b&&(w.value=b)}),(b,u)=>(l(),a("section",_o,[n("header",Eo,[u[10]||(u[10]=n("div",null,[n("div",{class:"reports-eyebrow"},[n("span"),P(" ATTENDANCE REPORTS")]),n("h1",null,"Báo cáo chấm công"),n("p",null,"Theo dõi ngày công, kiểm soát biến động và đối soát dữ liệu tính lương.")],-1)),x.value!=="late"?(l(),a("span",Lo,[...u[9]||(u[9]=[n("i",{class:"pi pi-sparkles"},null,-1),P(" Prototype · Dữ liệu minh họa",-1)])])):_("",!0)]),n("div",Ao,[(l(!0),a(I,null,q(C(Mn),(f,O)=>(l(),a("button",{id:`report-tab-${f.key}`,key:f.key,type:"button",role:"tab",tabindex:x.value===f.key?0:-1,"aria-selected":x.value===f.key,"aria-controls":"report-panel",class:hn({active:x.value===f.key}),onClick:U=>x.value=f.key,onKeydown:U=>fn(U,O)},[n("span",Io,[n("i",{class:hn(["pi",f.icon])},null,2)]),n("span",null,[n("strong",null,e(f.title),1),n("small",null,e(f.subtitle),1)]),n("span",Fo,"0"+e(O+1),1)],42,Ro))),128))]),x.value==="late"?(l(),Tn(Bo,{key:0})):(l(),a(I,{key:1},[n("form",{class:"report-filters",onSubmit:jn(en,["prevent"])},[n("label",null,[u[11]||(u[11]=n("span",null,[P("Kỳ báo cáo "),n("b",null,"*")],-1)),an(n("input",{"onUpdate:modelValue":u[0]||(u[0]=f=>i.period=f),type:"month",min:"2000-01",max:"2100-12",required:""},null,512),[[Un,i.period]])]),n("label",null,[u[13]||(u[13]=n("span",null,"Bộ phận",-1)),an(n("select",{"onUpdate:modelValue":u[1]||(u[1]=f=>i.department=f)},[u[12]||(u[12]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),a(I,null,q(C(ct),f=>(l(),a("option",{key:f},e(f),1))),128))],512),[[xn,i.department]])]),n("div",Oo,[L(Z,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",title:"Đặt lại bộ lọc",onClick:bn},[...u[14]||(u[14]=[n("i",{class:"pi pi-refresh"},null,-1),n("span",null,"Đặt lại",-1)])])]),n("div",Ko,[u[16]||(u[16]=n("i",{class:"pi pi-calendar"},null,-1)),n("span",null,[u[15]||(u[15]=P("Kỳ đang xem",-1)),n("strong",null,"Tháng "+e(tn.value),1)])])],32),H.value?(l(),a("p",zo,e(H.value),1)):_("",!0),n("div",Uo,[(l(!0),a(I,null,q(mn.value,(f,O)=>(l(),a("article",{key:f[0],class:hn("report-metric-"+O)},[n("div",null,[n("span",null,e(f[0]),1),n("strong",null,e(f[1]),1),n("small",null,e(f[3]),1)]),n("i",{class:hn(["pi",f[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":`report-tab-${x.value}`},[n("div",Mo,[n("div",null,[u[19]||(u[19]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),P(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[P(e(K.value.title)+" ",1),n("span",null,"/ "+e(tn.value),1)]),n("p",null,[P(e(p.value.department||"Tất cả bộ phận"),1),u[17]||(u[17]=n("span",null,"·",-1)),P(e(new Set(j.value.map(f=>f.code)).size)+" nhân viên",1),u[18]||(u[18]=n("span",null,"·",-1)),P(e(j.value.length)+" bản ghi ",1)])]),n("div",Ho,[L(Ee),L(Z,{label:"Xuất CSV mẫu",icon:"pi pi-download",severity:"secondary",outlined:"",disabled:!j.value.length,onClick:W},null,8,["disabled"])])]),n("div",Go,[n("label",jo,[u[20]||(u[20]=n("i",{class:"pi pi-search"},null,-1)),an(n("input",{"onUpdate:modelValue":u[2]||(u[2]=f=>S.value=f),type:"search",placeholder:"Tìm mã hoặc tên nhân viên…","aria-label":"Tìm nhân viên"},null,512),[[Un,S.value]])]),an(n("select",{"onUpdate:modelValue":u[3]||(u[3]=f=>D.value=f),"aria-label":"Lọc trạng thái báo cáo"},[u[21]||(u[21]=n("option",{value:""},"Tất cả trạng thái",-1)),(l(!0),a(I,null,q(pn.value,f=>(l(),a("option",{key:f.value,value:f.value},e(f.label),9,Xo))),128))],512),[[xn,D.value]]),u[22]||(u[22]=n("span",{class:"report-freeze-note"},[n("i",{class:"pi pi-lock"}),P(" Cố định 2 cột nhân viên")],-1))]),F.value?(l(),a("p",Jo,[u[23]||(u[23]=n("i",{class:"pi pi-check-circle"},null,-1)),P(" "+e(F.value),1)])):_("",!0),L(Te,{columns:Y.value.columns,rows:sn.value,"all-rows":j.value,offset:T.value,"sort-key":N.value.key,"sort-direction":N.value.direction,onSort:kn,onOpen:yn},null,8,["columns","rows","all-rows","offset","sort-key","sort-direction"]),n("div",Wo,[n("span",null,[u[24]||(u[24]=P("Hiển thị ",-1)),n("strong",null,e(j.value.length?T.value+1:0)+"–"+e(Math.min(T.value+k.value,j.value.length)),1),P(" / "+e(j.value.length)+" bản ghi",1)]),n("div",null,[n("label",null,[u[26]||(u[26]=P("Số dòng ",-1)),an(n("select",{"onUpdate:modelValue":u[4]||(u[4]=f=>k.value=f)},[...u[25]||(u[25]=[n("option",{value:10},"10",-1),n("option",{value:20},"20",-1),n("option",{value:50},"50",-1),n("option",{value:100},"100",-1)])],512),[[xn,k.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:w.value===1,onClick:u[5]||(u[5]=f=>w.value--)},[...u[27]||(u[27]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,Qo),n("span",Zo,e(w.value),1),n("span",null,"/ "+e(X.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:w.value>=X.value,onClick:u[6]||(u[6]=f=>w.value++)},[...u[28]||(u[28]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,Yo)])]),n("div",ni,[n("span",null,[u[29]||(u[29]=n("i",{class:"pi pi-check-circle"},null,-1)),P(" "+e(K.value.subtitle),1)]),u[30]||(u[30]=n("span",null,"Σ Tổng cộng tính trên toàn bộ kết quả đã lọc",-1))])],8,qo),x.value==="monthly"?(l(),a("div",ei,[u[31]||(u[31]=n("strong",null,"Ký hiệu công",-1)),(l(),a(I,null,q([["X","Đủ công","work"],["M","Đi muộn","warn"],["S","Về sớm","warn"],["P","Phép năm","leave"],["OFF","Ngày nghỉ","off"],["V","Vắng không lương","danger"],["?","Thiếu / lỗi log","danger"]],([f,O,U])=>n("span",{key:f},[n("b",{class:hn("cell-"+U)},e(f),3),P(e(O),1)])),64))])):_("",!0),x.value==="overtime"?(l(),a("p",ti,[...u[32]||(u[32]=[n("i",{class:"pi pi-info-circle"},null,-1),P(" OT đêm là phần nằm trong tổng OT; không cộng thêm lần nữa. ",-1)])])):_("",!0),x.value==="payroll"?(l(),a("p",li,[...u[33]||(u[33]=[n("i",{class:"pi pi-info-circle"},null,-1),P(" Mô phỏng: công hưởng lương = công thực tế + phép có lương. Phép còn lại = đầu kỳ + phát sinh − đã dùng. Công chưa xác minh được tách riêng để đối soát. ",-1)])])):_("",!0),u[35]||(u[35]=n("p",{class:"report-demo-note"}," Dữ liệu mẫu phục vụ duyệt giao diện · Chưa kết nối API báo cáo. ",-1)),L(C(Hn),{visible:R.value,"onUpdate:visible":u[8]||(u[8]=f=>R.value=f),modal:"",header:"Chi tiết chấm công",style:{width:"780px",maxWidth:"95vw"}},{footer:on(()=>[L(Z,{label:"Đóng",severity:"secondary",outlined:"",onClick:u[7]||(u[7]=f=>R.value=!1)})]),default:on(()=>{var f;return[B.value?(l(),a("div",ai,[n("div",oi,[n("span",null,e((f=B.value.name.split(" ").at(-1))==null?void 0:f.slice(0,1)),1),n("div",null,[n("h3",null,e(B.value.name),1),n("p",null,e(B.value.code)+" · "+e(B.value.department),1)]),n("b",null,e(tn.value),1)]),n("dl",ii,[(l(!0),a(I,null,q(G.value,O=>(l(),a("div",{key:O.key},[n("dt",null,e(O.label),1),n("dd",null,e(B.value[O.key]),1)]))),128))]),n("p",si," Dữ liệu quẹt thẻ minh họa · "+e(un.value.length)+" ngày ",1),n("div",ri,[n("table",ui,[u[34]||(u[34]=n("thead",null,[n("tr",null,[n("th",null,"Ngày"),n("th",null,"Ca"),n("th",null,"Giờ vào"),n("th",null,"Giờ ra"),n("th",null,"Ký hiệu"),n("th",null,"OT (giờ)"),n("th",null,"Ghi chú")])],-1)),n("tbody",null,[(l(!0),a(I,null,q(un.value,O=>(l(),a("tr",{key:O.date},[n("td",null,e(O.date.split("-").reverse().join("/")),1),n("td",null,e(O.shift),1),n("td",null,e(O.checkIn),1),n("td",null,e(O.checkOut),1),n("td",null,e(O.symbol),1),n("td",null,e(C(Gn)(O.ot)),1),n("td",null,e(O.anomaly||"—"),1)]))),128))])])])])):_("",!0)]}),_:1},8,["visible"])],64))]))}}),ci={class:"attendance-workspace"},hi={"aria-label":"Đường dẫn"},pi={class:"workspace-empty"},gi=zn({__name:"AttendanceWorkspaceView",setup(t){const h=pe(),s=A(()=>We.find(i=>i.path===h.path));return(i,p)=>{var S,D,w,k;const x=Je("RouterLink");return l(),a("section",ci,[n("nav",hi,[L(x,{to:"/attendance/overview"},{default:on(()=>[...p[0]||(p[0]=[P("Chấm công",-1)])]),_:1}),n("span",null," / "+e((S=s.value)==null?void 0:S.label),1)]),C(h).meta.attendancePage==="daily"?(l(),Tn(sl,{key:0})):C(h).meta.attendancePage==="monthly"?(l(),Tn(Za,{key:1})):C(h).meta.attendancePage==="reports"?(l(),Tn(di,{key:2})):(l(),a(I,{key:3},[n("h1",null,e((D=s.value)==null?void 0:D.label),1),n("div",pi,[n("i",{class:hn(["pi",(w=s.value)==null?void 0:w.icon])},null,2),n("h2",null,"Chưa có dữ liệu "+e((k=s.value)==null?void 0:k.label.toLocaleLowerCase()),1),p[2]||(p[2]=n("p",null," Chức năng đã được tách riêng trong module Chấm công. Chưa kết nối nguồn dữ liệu cho màn hình này. ",-1)),L(x,{to:"/attendance/overview"},{default:on(()=>[...p[1]||(p[1]=[P("← Về tổng quan chấm công",-1)])]),_:1})])],64))])}}}),Li=ye(gi,[["__scopeId","data-v-75378769"]]);export{Li as default};
