import{ap as Xn,an as Kn,d as On,a as Ge,p as re,c as ge,r as y,E as me,K as ve,o as l,e as a,f as n,x as Nn,_ as J,j as V,F,g as S,t as e,k as _,B as sn,H as Tn,v as M,C as zn,w as Gn,n as gn,h as C,s as on,M as Mn,l as E,P as jn,O as hn,A as wn,J as le,ar as je,R as Xe,L as We,as as Je,at as ce,au as ae,q as Qe}from"./index-DrPKPR-N.js";import{a as Ze}from"./attendance-BLj2zPj1.js";import{s as Ye}from"./index-CBKqs5OA.js";import{s as we}from"./index-rAHSkqgF.js";import{e as In,p as Ne,l as ye,g as nt,u as et,P as tt,c as lt}from"./PeriodStatusTag-DImzZOxU.js";import{g as Te,s as at}from"./schedule-shift.service-BCBwU7CM.js";import{_ as be}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as ot,a as it,b as st,c as he,d as rt}from"./index-nbxOPwsH.js";import{s as ut}from"./index-CPvugaBJ.js";import{e as dt}from"./employee.service-DZF58J-J.js";import{u as ct}from"./useToast-CqqDY03I.js";import{p as ht}from"./privateApi-B4X3UyXQ.js";import{_ as $e,n as Hn,r as qn,a as pt,b as gt,m as mt}from"./reports-spop291L.js";import{d as vt,s as yt}from"./report-download-YR-dJls_.js";import"./index-D6uC4YjY.js";import"./index-COS3-li4.js";import"./index-jp0wUDub.js";import"./index-C98oLWnY.js";import"./employee.documents-oNCUHEp1.js";async function oe(t,c){var T;const s={batch:"tinhChamCongHangLoat",month:"chamCongThang",day:"tinhChamCongNgayTheoNhanVien"}[c.kind],i=c.kind==="day"?", ngayChamCong: "+JSON.stringify(c.date):"",m=c.kind==="month"?`, nam: ${JSON.stringify(c.year??null)}, thang: ${JSON.stringify(c.month??null)}, giaTriDaDuyet: null, maNhanVien: ${JSON.stringify(c.employeeCode??null)}`:"",{data:b}=await Xn.mutate({mutation:Kn(`mutation RunAttendanceCalculation {
      ${s}(input: { kyChamCongId: ${In(t)}${i}${m} }) {
        isResults message data { result msg }
      }
    }`),errorPolicy:"none"}),x=b==null?void 0:b[s];if(!x)throw new Error("Không nhận được kết quả chấm công.");return{...x,message:((T=x.data)==null?void 0:T.msg)||x.message||"Máy chủ đã trả kết quả chấm công."}}const Pe=Kn`
  fragment DailyAttendanceFields on BangChamCongNgayDto {
    id kyChamCongId bangPhanCaId ngayChamCong maNhanVien maBoPhan maChucVu maCa loaiCa
    gioBatDauCa gioKetThucCa ngayGioVaoThucTe ngayGioRaThucTe quaDem soLanQuet
    soPhutTieuChuan soPhutLamViec soPhutVaoTre soPhutVeSom soPhutTangCa soPhutQuaDem
    nghiPhepHuongLuong nghiPhepKhongLuong nghiPhepBu ngayLe ngayCuoiTuan locked trangThaiCong
    chinhSuaCongLan ngayCapNhatLaiCong createdAt createdBy updatedAt updatedBy
  }
`;function Se(t,c){if(!(t!=null&&t.isResults)||t.data==null)throw new Error((t==null?void 0:t.message)||c);return t.data}async function bt(t,c,s,i){const m=t.periodId?In(t.periodId):"null",b=Kn`
    query DailyAttendancePage(
      $ngayChamCong: LocalDate, $maNhanVien: String, $maBoPhan: String,
      $pageIndex: Int!, $pageSize: Int!
    ) {
      danhSachBangChamCongNgay(input: {
        kyChamCongId: ${m}
        ngayChamCong: $ngayChamCong
        maNhanVien: $maNhanVien
        maBoPhan: $maBoPhan
        pageIndex: $pageIndex
        pageSize: $pageSize
      }) {
        isResults message
        data { pageIndex pageSize totalPages totalRecords items { ...DailyAttendanceFields } }
      }
    }
    ${Pe}
  `,{data:x}=await Xn.query({query:b,variables:{ngayChamCong:t.date||null,maNhanVien:t.employee.trim()||null,maBoPhan:t.department.trim()||null,pageIndex:c,pageSize:s},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:i},queryDeduplication:!1}});return Se(x==null?void 0:x.danhSachBangChamCongNgay,"Không thể tải bảng chấm công ngày.")}async function ft(t,c){const s=Kn`
    query DailyAttendanceDetail {
      chiTietBangChamCongNgay(id: ${In(t)}) {
        isResults message data { ...DailyAttendanceFields }
      }
    }
    ${Pe}
  `,{data:i}=await Xn.query({query:s,fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:c},queryDeduplication:!1}});return Se(i==null?void 0:i.chiTietBangChamCongNgay,"Không thể tải chi tiết bảng chấm công ngày.")}const xt={class:"daily-attendance","aria-labelledby":"daily-attendance-heading"},kt={class:"daily-heading"},Ct={key:0,class:"daily-notice",role:"status"},wt={key:0,class:"daily-notice daily-error",role:"alert"},Nt=["disabled"],Tt=["value"],$t=["value"],Pt={key:1,class:"daily-notice daily-error",role:"alert"},St=["role"],Vt={key:0},Bt=["aria-busy"],_t={class:"daily-heading daily-results-header"},Et={key:0},Dt={key:0,class:"daily-state",role:"status"},Lt={key:1,class:"daily-notice daily-error",role:"alert"},At={key:2,class:"daily-state"},Rt={key:3,class:"daily-table-scroll",role:"region","aria-label":"Bảng công ngày, cuộn ngang để xem thêm",tabindex:"0"},It={class:"daily-table"},Ft=["datetime"],Ot={scope:"row"},zt={key:0},Kt=["checked","disabled"],Ut=["checked","disabled"],qt=["disabled"],Mt=["value"],Ht={key:0,role:"status"},Gt={class:"daily-dialog-actions"},jt={key:0,role:"status"},Xt={key:1,class:"daily-notice daily-error",role:"alert"},Wt={key:2,class:"daily-dialog"},Jt={class:"daily-detail-fields"},Qt={key:0},ee=20,Zt=On({__name:"AttendanceListView",setup(t){const c=Ge(),s=re(),i=ge(),m=E(()=>(c.role==="Admin"||c.role==="HR Staff")&&s.can("attendance")),b=E(()=>m.value&&s.can("attendance","edit")),x=jn({periodId:"",date:"",department:"",employee:""}),T=y(),z=y([]),k=y([]),N=y(!1),B=y(""),D=y([]),H=y(1),I=y(0),j=y(!1),K=y(""),ln=y("");let rn,Z,U=!1;const nn=y(!1),X=y("day"),$=y(""),mn=y(O()),Y=y(!1),en=y(),an=y(!1),pn=y(!1),yn=y(""),xn=y(),G=y(),$n=E(()=>new Map(k.value.map(({code:P,name:u})=>[P,u]))),fn=E(()=>z.value.find(P=>String(P.id)===x.periodId)),p=E(()=>z.value.filter(P=>(P.trangThai==="O"||P.trangThai==="R")&&(X.value==="batch"||h(P,mn.value)))),r=E(()=>p.value.find(P=>String(P.id)===$.value)),f=E(()=>{var u;if((u=T.value)!=null&&u.date)return R(T.value.date);const P=z.value.find(v=>{var tn;return String(v.id)===((tn=T.value)==null?void 0:tn.periodId)});return P?L(P):""});function O(){const P=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date);return["year","month","day"].map(u=>{var v;return(v=P.find(tn=>tn.type===u))==null?void 0:v.value}).join("-")}function R(P){return P.slice(0,10).split("-").reverse().join("/")}function w(P,u){if(!P)return"—";const v=P.slice(11,16);return P.slice(0,10)===u.slice(0,10)?v:R(P)+" "+v}function h(P,u){return P.tuNgay.slice(0,10)<=u&&u<=P.denNgay.slice(0,10)}function L(P){return P.maKy||String(P.thang).padStart(2,"0")+"/"+P.nam}function _n(P){return L(P)+" · "+R(P.tuNgay)+" – "+R(P.denNgay)}function A(P){return $n.value.get(P)||P||"—"}async function W(P=1){if(!T.value||U)return;const u=T.value;rn==null||rn.abort();const v=new AbortController;rn=v,j.value=!0,K.value="";try{const tn=await bt(u,P,ee,v.signal);if(v.signal.aborted)return;D.value=tn.items,H.value=tn.pageIndex,I.value=Number(tn.totalRecords)}catch(tn){v.signal.aborted||(K.value=hn(tn))}finally{v.signal.aborted||(j.value=!1)}}function Pn(){if(ln.value="",!x.periodId&&!x.date){ln.value="Chọn kỳ công hoặc ngày chấm công để xem dữ liệu.";return}if(fn.value&&x.date&&!h(fn.value,x.date)){ln.value="Ngày chấm công nằm ngoài kỳ đã chọn.";return}T.value={...x},D.value=[],I.value=0,H.value=1,W()}async function Vn(){N.value=!0,B.value="";try{const P=await ye({nam:null,thang:null,trangThai:null});U||(z.value=P)}catch(P){U||(B.value=hn(P))}finally{U||(N.value=!1)}}me(async()=>{if(!m.value||(Te().then(dn=>{U||(k.value=dn)}).catch(()=>{}),await Vn(),U||T.value))return;const P=i.query.date,v=(typeof P=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(P)?P:"")||mn.value,tn=z.value.filter(dn=>h(dn,v)),bn=tn.length===1?tn[0]:void 0;x.periodId=bn?String(bn.id):"",x.date=v,Pn()});function En(){fn.value&&x.date&&!h(fn.value,x.date)&&(x.date="")}function Bn(P){X.value=P;const v=p.value.find(tn=>{var bn;return String(tn.id)===((bn=T.value)==null?void 0:bn.periodId)})??(p.value.length===1?p.value[0]:void 0);$.value=v?String(v.id):""}function Dn(){mn.value=O(),Bn("day"),nn.value=!0}async function Sn(){var bn;const P=r.value;if(!b.value||!P||Y.value)return;const u=String(P.id),v=X.value==="day"?{kind:"day",date:mn.value}:{kind:"batch"},tn=v.kind==="day"?R(v.date):L(P);Y.value=!0,en.value=void 0;try{const dn=await oe(u,v);if(U)return;en.value={success:dn.isResults,scope:tn,message:dn.isResults?dn.message:hn(dn.message),code:(bn=dn.data)==null?void 0:bn.result}}catch(dn){if(U)return;en.value={success:!1,scope:tn,message:hn(dn)}}finally{U||(Y.value=!1,nn.value=!1,Object.assign(x,{periodId:u,date:v.kind==="day"?v.date:"",employee:"",department:""}),Pn())}}async function Ln(P){Z==null||Z.abort();const u=new AbortController;Z=u,xn.value=P,an.value=!0,pn.value=!0,yn.value="",G.value=void 0;try{const v=await ft(P,u.signal);u.signal.aborted||(G.value=v)}catch(v){u.signal.aborted||(yn.value=hn(v))}finally{u.signal.aborted||(pn.value=!1)}}function An(){an.value=!1,Z==null||Z.abort()}return ve(()=>{U=!0,rn==null||rn.abort(),Z==null||Z.abort()}),(P,u)=>(l(),a("section",xt,[n("header",kt,[u[12]||(u[12]=n("h1",{id:"daily-attendance-heading"}," Bảng chấm công ngày ",-1)),b.value?(l(),Nn(J,{key:0,label:"Chấm công ngày",icon:"pi pi-calculator",loading:Y.value,disabled:N.value||Y.value,onClick:Dn},null,8,["loading","disabled"])):V("",!0)]),m.value?(l(),a(F,{key:1},[B.value?(l(),a("p",wt,[S(" Không thể tải danh sách kỳ. "+e(B.value)+" ",1),_(J,{label:"Tải lại kỳ",text:"",disabled:N.value,onClick:Vn},null,8,["disabled"])])):V("",!0),n("form",{class:"daily-filters",onSubmit:Gn(Pn,["prevent"])},[n("label",null,[u[14]||(u[14]=n("span",null,"Kỳ công",-1)),sn(n("select",{"onUpdate:modelValue":u[0]||(u[0]=v=>x.periodId=v),disabled:N.value,onChange:En},[u[13]||(u[13]=n("option",{value:""},"Tất cả kỳ",-1)),(l(!0),a(F,null,M(z.value,v=>(l(),a("option",{key:v.id,value:String(v.id)},e(_n(v)),9,Tt))),128))],40,Nt),[[Tn,x.periodId]])]),n("label",null,[u[15]||(u[15]=n("span",null,"Ngày công",-1)),sn(n("input",{"onUpdate:modelValue":u[1]||(u[1]=v=>x.date=v),type:"date"},null,512),[[zn,x.date]])]),n("label",null,[u[17]||(u[17]=n("span",null,"Bộ phận",-1)),sn(n("select",{"onUpdate:modelValue":u[2]||(u[2]=v=>x.department=v)},[u[16]||(u[16]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),a(F,null,M(k.value,v=>(l(),a("option",{key:v.code,value:v.code},e(v.name),9,$t))),128))],512),[[Tn,x.department]])]),n("label",null,[u[18]||(u[18]=n("span",null,"Mã nhân viên",-1)),sn(n("input",{"onUpdate:modelValue":u[3]||(u[3]=v=>x.employee=v),maxlength:"6"},null,512),[[zn,x.employee,void 0,{trim:!0}]])]),_(J,{type:"submit",label:"Xem dữ liệu",icon:"pi pi-filter",outlined:""})],32),ln.value?(l(),a("p",Pt,e(ln.value),1)):V("",!0),en.value?(l(),a("div",{key:2,class:gn(["daily-notice",en.value.success?"daily-success":"daily-error"]),role:en.value.success?"status":"alert"},[n("strong",null,e(en.value.scope),1),n("span",null,e(en.value.message),1),en.value.code!==void 0?(l(),a("small",Vt,"Mã kết quả "+e(en.value.code),1)):V("",!0)],10,St)):V("",!0),n("section",{class:"daily-results","aria-label":"Kết quả chấm công ngày","aria-busy":j.value||Y.value},[n("header",_t,[n("div",null,[u[19]||(u[19]=n("h2",null,"Kết quả chấm công",-1)),f.value?(l(),a("p",Et,e(f.value)+" · "+e(I.value.toLocaleString("vi-VN"))+" bản ghi ",1)):V("",!0)]),T.value?(l(),Nn(J,{key:0,label:"Tải lại",icon:"pi pi-refresh",text:"",disabled:j.value||Y.value,onClick:u[4]||(u[4]=v=>W(H.value))},null,8,["disabled"])):V("",!0)]),j.value||N.value&&!T.value?(l(),a("p",Dt," Đang tải bảng chấm công… ")):K.value?(l(),a("p",Lt,e(K.value),1)):D.value.length?(l(),a("div",Rt,[n("table",It,[u[20]||(u[20]=n("thead",null,[n("tr",null,[n("th",{scope:"col"}," Ngày công "),n("th",{scope:"col"}," Mã nhân viên "),n("th",{scope:"col"}," Bộ phận "),n("th",{scope:"col"}," Ca "),n("th",{scope:"col"}," Giờ vào "),n("th",{scope:"col"}," Giờ ra "),n("th",{scope:"col"}," Phút làm việc "),n("th",{scope:"col"}," Phút đi trễ "),n("th",{scope:"col"}," Phút về sớm "),n("th",{scope:"col"}," Phút tăng ca "),n("th",{scope:"col"}," Trạng thái "),n("th",{scope:"col"}," Chi tiết ")])],-1)),n("tbody",null,[(l(!0),a(F,null,M(D.value,v=>(l(),a("tr",{key:v.id},[n("td",null,[n("time",{datetime:v.ngayChamCong},e(R(v.ngayChamCong)),9,Ft)]),n("th",Ot,e(v.maNhanVien),1),n("td",null,e(A(v.maBoPhan)),1),n("td",null,e(v.maCa||"—"),1),n("td",null,e(w(v.ngayGioVaoThucTe,v.ngayChamCong)),1),n("td",null,e(w(v.ngayGioRaThucTe,v.ngayChamCong)),1),n("td",null,e(v.soPhutLamViec??"—"),1),n("td",null,e(v.soPhutVaoTre??"—"),1),n("td",null,e(v.soPhutVeSom??"—"),1),n("td",null,e(v.soPhutTangCa??"—"),1),n("td",null,[S(e(v.trangThaiCong||"—"),1),v.locked?(l(),a("small",zt,"Đã khóa")):V("",!0)]),n("td",null,[_(J,{label:"Xem",text:"","aria-label":"Xem công của "+v.maNhanVien+" ngày "+R(v.ngayChamCong),onClick:tn=>Ln(v.id)},null,8,["aria-label","onClick"])])]))),128))])])])):(l(),a("p",At," Chưa có bản ghi cho phạm vi đã chọn. ")),I.value>ee?(l(),Nn(C(we),{key:4,first:(H.value-1)*ee,rows:ee,"total-records":I.value,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}",onPage:u[5]||(u[5]=v=>W(v.page+1))},null,8,["first","total-records"])):V("",!0)],8,Bt)],64)):(l(),a("p",Ct," Quyền xem bảng chấm công ngày dành cho Admin và HR Staff. ")),_(C(Mn),{visible:nn.value,"onUpdate:visible":u[10]||(u[10]=v=>nn.value=v),header:"Xác nhận chấm công",modal:"",draggable:!1,closable:!Y.value,"close-on-escape":!Y.value,style:{width:"min(580px, calc(100vw - 28px))"}},{default:on(()=>[n("form",{class:"daily-dialog",onSubmit:Gn(Sn,["prevent"])},[n("fieldset",null,[u[23]||(u[23]=n("legend",null,"Phạm vi chấm công",-1)),n("label",{class:gn(["daily-choice",{selected:X.value==="day"}])},[n("input",{type:"radio",name:"calculation-kind",checked:X.value==="day",disabled:Y.value,onChange:u[6]||(u[6]=v=>Bn("day"))},null,40,Kt),n("span",null,[u[21]||(u[21]=n("strong",null,"Ngày hiện tại",-1)),n("small",null,e(R(mn.value))+" · Toàn bộ nhân viên",1)])],2),n("label",{class:gn(["daily-choice",{selected:X.value==="batch"}])},[n("input",{type:"radio",name:"calculation-kind",checked:X.value==="batch",disabled:Y.value,onChange:u[7]||(u[7]=v=>Bn("batch"))},null,40,Ut),u[22]||(u[22]=n("span",null,[n("strong",null,"Theo kỳ (tháng)"),n("small",null,"Tất cả ngày và bộ phận trong kỳ được chọn")],-1))],2)]),n("label",null,[u[25]||(u[25]=n("span",null,"Kỳ chấm công",-1)),sn(n("select",{"onUpdate:modelValue":u[8]||(u[8]=v=>$.value=v),disabled:Y.value||!p.value.length},[u[24]||(u[24]=n("option",{value:""},"Chọn kỳ chấm công",-1)),(l(!0),a(F,null,M(p.value,v=>(l(),a("option",{key:v.id,value:String(v.id)},e(_n(v))+" · "+e(C(Ne)[v.trangThai]),9,Mt))),128))],8,qt),[[Tn,$.value]])]),p.value.length?V("",!0):(l(),a("p",Ht,e(X.value==="day"?"Không có kỳ khả dụng cho ngày hiện tại.":"Không có kỳ khả dụng để chấm công."),1)),n("div",Gt,[_(J,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:Y.value,onClick:u[9]||(u[9]=v=>nn.value=!1)},null,8,["disabled"]),_(J,{type:"submit",label:"Xác nhận chấm công",icon:"pi pi-check",loading:Y.value,disabled:!r.value||Y.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),_(C(Ye),{visible:an.value,position:"right",header:"Chi tiết chấm công ngày",style:{width:"min(660px, 100vw)"},"onUpdate:visible":An},{default:on(()=>[pn.value?(l(),a("p",jt," Đang tải chi tiết chấm công… ")):yn.value?(l(),a("div",Xt,[S(e(yn.value)+" ",1),xn.value!==void 0?(l(),Nn(J,{key:0,label:"Thử lại",text:"",onClick:u[11]||(u[11]=v=>Ln(xn.value))})):V("",!0)])):G.value?(l(),a("section",Wt,[n("h2",null,e(G.value.maNhanVien)+" · "+e(R(G.value.ngayChamCong)),1),n("dl",Jt,[n("div",null,[u[26]||(u[26]=n("dt",null,"Bộ phận",-1)),n("dd",null,e(A(G.value.maBoPhan)),1)]),n("div",null,[u[27]||(u[27]=n("dt",null,"Mã chức vụ",-1)),n("dd",null,e(G.value.maChucVu||"—"),1)]),n("div",null,[u[28]||(u[28]=n("dt",null,"Ca làm việc",-1)),n("dd",null,e(G.value.maCa||"—"),1)]),n("div",null,[u[29]||(u[29]=n("dt",null,"Giờ theo ca",-1)),n("dd",null,e(G.value.gioBatDauCa??"—")+" – "+e(G.value.gioKetThucCa??"—"),1)]),n("div",null,[u[30]||(u[30]=n("dt",null,"Giờ vào thực tế",-1)),n("dd",null,e(w(G.value.ngayGioVaoThucTe,G.value.ngayChamCong)),1)]),n("div",null,[u[31]||(u[31]=n("dt",null,"Giờ ra thực tế",-1)),n("dd",null,e(w(G.value.ngayGioRaThucTe,G.value.ngayChamCong)),1)]),n("div",null,[u[32]||(u[32]=n("dt",null,"Số lượt quét",-1)),n("dd",null,e(G.value.soLanQuet??"—"),1)]),n("div",null,[u[33]||(u[33]=n("dt",null,"Phút tiêu chuẩn",-1)),n("dd",null,e(G.value.soPhutTieuChuan??"—"),1)]),n("div",null,[u[34]||(u[34]=n("dt",null,"Phút làm việc",-1)),n("dd",null,e(G.value.soPhutLamViec??"—"),1)]),n("div",null,[u[35]||(u[35]=n("dt",null,"Phút đi trễ / về sớm",-1)),n("dd",null,e(G.value.soPhutVaoTre??"—")+" / "+e(G.value.soPhutVeSom??"—"),1)]),n("div",null,[u[36]||(u[36]=n("dt",null,"Phút tăng ca",-1)),n("dd",null,e(G.value.soPhutTangCa??"—"),1)]),n("div",null,[u[37]||(u[37]=n("dt",null,"Trạng thái",-1)),n("dd",null,[S(e(G.value.trangThaiCong||"—"),1),G.value.locked?(l(),a("small",Qt,"Đã khóa")):V("",!0)])])])])):V("",!0)]),_:1},8,["visible"])]))}}),Yt=be(Zt,[["__scopeId","data-v-b3c4169a"]]),Yn={NORMAL:{label:"Đủ ca",bg:"#ECFDF5",text:"#065F46",border:"#A7F3D0",abnormal:!1},LEAVE_VACATION:{label:"Nghỉ lễ",bg:"#EFF6FF",text:"#1E40AF",border:"#BFDBFE",abnormal:!1},LEAVE_NORMAL:{label:"Nghỉ phép",bg:"#F5F3FF",text:"#5B21B6",border:"#DDD6FE",abnormal:!1},WORK_IN_VACATION:{label:"Làm việc trong lễ",bg:"#ECFEFF",text:"#155E75",border:"#A5F3FC",abnormal:!1},HALF_WORK:{label:"Nửa công",bg:"#FFFBEB",text:"#92400E",border:"#FDE68A",abnormal:!1},LEAVE_ABNORMAL:{label:"Nghỉ bất thường",bg:"#FFF1F2",text:"#9F1239",border:"#FECDD3",abnormal:!0},ATTENDANCE_ABNORMAL:{label:"Công bất thường",bg:"#FEF2F2",text:"#991B1B",border:"#FECACA",abnormal:!0},CHECK_YOUR_LOG_WORK:{label:"Cần kiểm tra log công",bg:"#FFF7ED",text:"#9A3412",border:"#FED7AA",abnormal:!0}},nl={label:"Chưa có dữ liệu",bg:"#F8FAFC",text:"#475569",border:"#E2E8F0",abnormal:!1},vn=t=>t?Yn[t.trangThaiCong||""]||Yn.ATTENDANCE_ABNORMAL:nl,ie=t=>t?[t.ho,t.tenDem,t.ten].filter(Boolean).join(" ").trim()||t.hoTen||t.maNhanVien:"";function Fn(t){const c=t.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(c)||!Number.isFinite(Date.parse(c+"T12:00:00Z"))||new Date(c+"T12:00:00Z").toISOString().slice(0,10)!==c)throw new Error("Ngày chấm công không hợp lệ: "+t);return c}const un=t=>t?Fn(t).split("-").reverse().join("/"):"—";function el(t,c){const s=new Date(Date.UTC(t,c-1,1));s.setUTCFullYear(t);const i=(s.getUTCDay()+6)%7,m=new Date(s);return m.setUTCMonth(m.getUTCMonth()+1),m.setUTCDate(0),Array.from({length:Math.ceil((i+m.getUTCDate())/7)*7},(b,x)=>{const T=x-i+1;return T<1||T>m.getUTCDate()?null:String(t).padStart(4,"0")+"-"+String(c).padStart(2,"0")+"-"+String(T).padStart(2,"0")})}function tl(t,c){const s=new Map;for(const i of t){const m=Fn(i.ngayChamCong);if(s.has(m))throw new Error("Có nhiều bản ghi công cùng ngày "+un(m)+".");s.set(m,i)}return s}const se=(t,c=!1)=>typeof t=="number"&&Number.isFinite(t)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2}).format(c?t/60:t):"—",ll=[{key:"soNgayCongChuan",label:"Công chuẩn",visible:!0},{key:"soNgayCongThucTe",label:"Công thực tế",visible:!0},{key:"soNgayNghiHuongLuong",label:"Nghỉ có lương",visible:!0},{key:"soNgayNghiKhongHuongLuong",label:"Nghỉ không lương",visible:!0},{key:"tongSoNgayHuongLuong",label:"Công hưởng lương",visible:!0},{key:"soNgayDiMuon",label:"Ngày đi muộn",visible:!1},{key:"soPhutDiMuon",label:"Phút đi muộn",visible:!1},{key:"soNgayVeSom",label:"Ngày về sớm",visible:!1},{key:"soPhutVeSom",label:"Phút về sớm",visible:!1},{key:"soPhutTangCa",label:"Giờ tăng ca",visible:!1,hours:!0},{key:"soNgayTangCa",label:"Ngày tăng ca",visible:!1},{key:"soPhutQuaDem",label:"Phút qua đêm",visible:!1},{key:"soNgayNghi",label:"Tổng ngày nghỉ",visible:!1},{key:"soNgayNghiChinhSach",label:"Ngày nghỉ chính sách",visible:!1},{key:"soNgayNghiBu",label:"Ngày nghỉ bù",visible:!1}],Ve=(t,c)=>JSON.stringify([t,Fn(c)]);function al(t,c){const s=new Map;for(const i of t){if(c&&i.maNhanVien!==c)throw new Error("API trả dữ liệu của nhân viên khác.");const m=Ve(i.maNhanVien,i.ngayChamCong);if(s.has(m))throw new Error("Có nhiều bản ghi công của nhân viên "+i.maNhanVien+" trong ngày "+un(i.ngayChamCong)+".");s.set(m,i)}return s}const ol={class:"monthly-toolbar"},il={class:"monthly-subtitle"},sl={class:"monthly-workflow"},rl={class:"monthly-metrics"},ul={key:0,class:"monthly-check-filter"},dl=["value"],cl={key:1,class:"monthly-empty",role:"status"},hl={key:2,class:"monthly-empty",role:"status"},pl={key:3,class:"monthly-empty",role:"status"},gl={key:4,class:"monthly-table-scroll",role:"region","aria-label":"Danh sách bản ghi công cần kiểm tra",tabindex:"0"},ml={class:"monthly-check-table"},vl={scope:"row"},pe=20,yl=On({__name:"AttendanceCheckTab",props:{rows:{},month:{},scope:{},busy:{type:Boolean}},emits:["refresh"],setup(t){const c=t,s=y(""),i=y(0),m=E(()=>c.rows.filter(k=>vn(k).abnormal)),b=E(()=>new Set(m.value.map(k=>k.maNhanVien)).size),x=Object.entries(Yn).filter(([,k])=>k.abnormal),T=E(()=>m.value.filter(k=>!s.value||vn(k)===Yn[s.value]).sort((k,N)=>k.ngayChamCong.localeCompare(N.ngayChamCong)||k.maNhanVien.localeCompare(N.maNhanVien,"vi"))),z=E(()=>T.value.slice(i.value,i.value+pe));return wn([()=>c.rows,s],()=>{i.value=0}),(k,N)=>(l(),a(F,null,[n("div",ol,[n("div",null,[n("h2",null,"Kiểm tra công tháng "+e(t.month),1),n("p",il,e(t.scope)+" · Dựa trên trạng thái công ngày đã tính",1)]),_(J,{label:"Tải lại",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:t.busy,onClick:N[0]||(N[0]=B=>k.$emit("refresh"))},null,8,["disabled"])]),n("div",sl,[n("dl",rl,[n("div",null,[N[3]||(N[3]=n("dt",null,"Bản ghi đã kiểm tra",-1)),n("dd",null,e(C(se)(t.rows.length)),1)]),n("div",null,[N[4]||(N[4]=n("dt",null,"Bản ghi cần kiểm tra",-1)),n("dd",null,e(C(se)(m.value.length)),1)]),n("div",null,[N[5]||(N[5]=n("dt",null,"Nhân viên liên quan",-1)),n("dd",null,e(C(se)(b.value)),1)])]),m.value.length?(l(),a("label",ul,[N[7]||(N[7]=S(" Trạng thái công ",-1)),sn(n("select",{"onUpdate:modelValue":N[1]||(N[1]=B=>s.value=B)},[N[6]||(N[6]=n("option",{value:""},"Tất cả bất thường",-1)),(l(!0),a(F,null,M(C(x),([B,D])=>(l(),a("option",{key:B,value:B},e(D.label),9,dl))),128))],512),[[Tn,s.value]])])):V("",!0),t.rows.length?m.value.length?T.value.length?(l(),a("div",gl,[n("table",ml,[N[8]||(N[8]=n("thead",null,[n("tr",null,[n("th",{scope:"col"},"Ngày công"),n("th",{scope:"col"},"Nhân viên"),n("th",{scope:"col"},"Bộ phận"),n("th",{scope:"col"},"Ca"),n("th",{scope:"col"},"Giờ vào"),n("th",{scope:"col"},"Giờ ra"),n("th",{scope:"col"},"Trạng thái")])],-1)),n("tbody",null,[(l(!0),a(F,null,M(z.value,B=>(l(),a("tr",{key:C(Ve)(B.maNhanVien,B.ngayChamCong)},[n("td",null,e(C(un)(B.ngayChamCong)),1),n("th",vl,[S(e(C(ie)(B))+" ",1),n("small",null,e(B.maNhanVien),1)]),n("td",null,e(B.tenBoPhan||B.maBoPhan||"—"),1),n("td",null,e(B.hienThiCa||B.kyHieuCa||B.maCa||"—"),1),n("td",null,e(B.gioVao||"—"),1),n("td",null,e(B.gioRa||"—"),1),n("td",null,[n("span",{class:"monthly-check-status",style:le({background:C(vn)(B).bg,color:C(vn)(B).text})},e(C(vn)(B).label),5)])]))),128))])])])):(l(),a("p",pl," Không có bản ghi theo trạng thái đã chọn. ")):(l(),a("p",hl," Không có bản ghi công đã tính nào cần kiểm tra trong phạm vi đang xem. ")):(l(),a("p",cl," Chưa có dữ liệu công ngày theo bộ lọc để kiểm tra. ")),T.value.length>pe?(l(),Nn(C(we),{key:5,first:i.value,"onUpdate:first":N[2]||(N[2]=B=>i.value=B),rows:pe,"total-records":T.value.length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","total-records"])):V("",!0)])],64))}}),bl={class:"attendance-calendar"},fl={class:"monthly-table-scroll"},xl={class:"month-grid","aria-label":"Lịch chấm công tháng"},kl=["onContextmenu"],Cl={class:"day-top"},wl=["datetime"],Nl=["aria-label","onClick"],Tl=["aria-label","onClick"],$l={key:1,class:"day-body"},Pl={key:0,class:"outside-days"},Sl={class:"outside-grid"},Vl=["onContextmenu"],Bl={class:"day-top"},_l=["datetime"],El=["aria-label","onClick"],Dl=["onClick"],Ll={key:1,class:"day-body"},Al={class:"monthly-legend","aria-label":"Chú giải trạng thái"},Rl=On({__name:"AttendanceCalendar",props:{rows:{},year:{},month:{},readonly:{type:Boolean,default:!1}},emits:["menu","detail"],setup(t,{emit:c}){const s=t,i=c,m=E(()=>tl(s.rows)),b=E(()=>el(s.year,s.month)),x=E(()=>Array.from({length:b.value.length/7},(D,H)=>b.value.slice(H*7,H*7+7))),T=E(()=>String(s.year).padStart(4,"0")+"-"+String(s.month).padStart(2,"0")),z=E(()=>s.rows.filter(D=>!Fn(D.ngayChamCong).startsWith(T.value)).sort((D,H)=>D.ngayChamCong.localeCompare(H.ngayChamCong)));function k(D,H){s.readonly||!D||!vn(D).abnormal||(H.preventDefault(),i("menu",D,H))}function N(D){!s.readonly&&D&&!vn(D).abnormal&&i("detail",D)}function B(D){const H=vn(D);return{background:H.bg,color:H.text,borderColor:H.border}}return(D,H)=>(l(),a("div",bl,[n("div",fl,[n("table",xl,[n("thead",null,[n("tr",null,[(l(),a(F,null,M(["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"],I=>n("th",{key:I,scope:"col"},e(I),1)),64))])]),n("tbody",null,[(l(!0),a(F,null,M(x.value,(I,j)=>(l(),a("tr",{key:j},[(l(!0),a(F,null,M(I,(K,ln)=>{var rn,Z;return l(),a("td",{key:K||ln,class:gn({"empty-calendar-cell":!K})},[K?(l(),a("div",{key:0,class:"calendar-day",style:le(B(m.value.get(K))),onContextmenu:U=>k(m.value.get(K),U)},[n("div",Cl,[n("time",{datetime:K,class:gn({weekend:ln>4})},e(Number(K.slice(-2))),11,wl),!t.readonly&&m.value.has(K)&&C(vn)(m.value.get(K)).abnormal?(l(),a("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+C(un)(K),onClick:Gn(U=>i("menu",m.value.get(K),U),["stop"])}," ••• ",8,Nl)):V("",!0)]),!t.readonly&&m.value.has(K)&&!C(vn)(m.value.get(K)).abnormal?(l(),a("button",{key:0,type:"button",class:"day-body","aria-label":"Xem công ngày "+C(un)(K),onClick:U=>N(m.value.get(K))},[n("strong",null,e(((rn=m.value.get(K))==null?void 0:rn.hienThiCa)||"—"),1),n("span",null,e(C(vn)(m.value.get(K)).label),1)],8,Tl)):(l(),a("div",$l,[n("strong",null,e(((Z=m.value.get(K))==null?void 0:Z.hienThiCa)||"—"),1),n("span",null,e(C(vn)(m.value.get(K)).label),1)]))],44,kl)):V("",!0)],2)}),128))]))),128))])])]),z.value.length?(l(),a("section",Pl,[H[0]||(H[0]=n("h3",null,"Ngày ngoài tháng thuộc kỳ công",-1)),n("div",Sl,[(l(!0),a(F,null,M(z.value,I=>(l(),a("div",{key:I.ngayChamCong,class:"calendar-day",style:le(B(I)),onContextmenu:j=>k(I,j)},[n("div",Bl,[n("time",{datetime:C(Fn)(I.ngayChamCong)},e(C(un)(I.ngayChamCong)),9,_l),!t.readonly&&C(vn)(I).abnormal?(l(),a("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+C(un)(I.ngayChamCong),onClick:j=>i("menu",I,j)}," ••• ",8,El)):V("",!0)]),!t.readonly&&!C(vn)(I).abnormal?(l(),a("button",{key:0,class:"day-body",type:"button",onClick:j=>N(I)},[n("strong",null,e(I.hienThiCa||"—"),1),n("span",null,e(C(vn)(I).label),1)],8,Dl)):(l(),a("div",Ll,[n("strong",null,e(I.hienThiCa||"—"),1),n("span",null,e(C(vn)(I).label),1)]))],44,Vl))),128))])])):V("",!0),n("div",Al,[(l(!0),a(F,null,M(C(Yn),(I,j)=>(l(),a("span",{key:j},[n("i",{style:le({background:I.bg,borderColor:I.border}),"aria-hidden":"true"},null,4),S(e(I.label),1)]))),128)),H[1]||(H[1]=n("span",null,[n("i",{"aria-hidden":"true"}),S("Chưa có dữ liệu")],-1))])]))}});function Be(t){if((t==null?void 0:t.isResults)!==!0||t.data==null)throw new Error((t==null?void 0:t.message)||"Không nhận được dữ liệu chấm công hợp lệ.");return t.data}const _e="maNhanVien ho tenDem ten maBoPhan tenBoPhan",Ee="thang nam tuNgay denNgay trangThai ngayChot",Il=_e+" "+Ee+" id kyChamCongId email soDienThoai ngaySinh gioiTinh maChucVu tenChucVu ngayKhoa nguoiKhoa nguoiChot soNgayCongChuan soNgayCongThucTe soNgayDiMuon soNgayVeSom soPhutDiMuon soPhutVeSom soPhutQuaDem soNgayNghi soPhutTangCa soNgayTangCa soNgayNghiHuongLuong soNgayNghiKhongHuongLuong soNgayNghiChinhSach soNgayNghiBu tongSoNgayHuongLuong",Fl=_e+" "+Ee+" maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong";function ue(t){if(!Number.isInteger(t.thang)||t.thang<1||t.thang>12||!Number.isInteger(t.nam)||t.nam<100||t.nam>9998)throw new Error("Tháng hoặc năm không hợp lệ.")}async function Ol(t){ue(t);const c=new URL("/api/bang-cham-cong/export-excel",new URL("https://hrmsapi-crc3crfdegesbper.westus3-01.azurewebsites.net/graphql",window.location.origin));c.searchParams.set("thang",String(t.thang)),c.searchParams.set("nam",String(t.nam)),t.maNhanVien&&c.searchParams.set("manhanvien",t.maNhanVien),t.maBoPhan&&c.searchParams.set("mabophan",t.maBoPhan);const s=`BangChamCong_${t.nam}_${String(t.thang).padStart(2,"0")}.xlsx`;return ht(async()=>{var N,B;const i=await fetch(c,{method:"GET",credentials:"include",headers:{Authorization:`Bearer ${je.get()}`,Accept:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});if(i.status===401)throw new Xe(401);const m=i.headers.get("content-type")||"";if(!i.ok||m.toLowerCase().includes("json")){const D=await i.json().catch(()=>null);throw new Error((D==null?void 0:D.message)||(D==null?void 0:D.detail)||(D==null?void 0:D.title)||`Không thể xuất Excel (HTTP ${i.status}).`)}const b=await i.blob();if(!b.size)throw new Error("Máy chủ trả về tệp Excel trống.");const x=i.headers.get("content-disposition")||"",T=(N=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec(x))==null?void 0:N[1],z=/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(x);let k=(z==null?void 0:z[1])||((B=z==null?void 0:z[2])==null?void 0:B.trim())||s;if(T)try{k=decodeURIComponent(T.trim())}catch{}return k=k.replace(/[/\\]/g,"_"),{blob:b,filename:k}})}function De(t){return ue(t),"thang:"+t.thang+",nam:"+t.nam+",maBoPhan:"+JSON.stringify(t.maBoPhan||null)}async function zl(t,c){const{data:s}=await Xn.query({query:Kn("query BangCongThang { bangCongThang("+De(t)+",kyChamCongId:"+(c===void 0?"null":In(c))+",maNhanVien:"+JSON.stringify(t.maNhanVien)+"){isResults message data{"+Il+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),i=Be(s==null?void 0:s.bangCongThang);if(!Array.isArray(i))throw new Error("Báo cáo tháng không đúng định dạng.");return i.filter(Boolean)}async function ke(t){const{data:c}=await Xn.query({query:Kn("query BangTongHopNgay { bangTongHopNgay("+De(t)+",maNhanVien:"+JSON.stringify(t.maNhanVien)+"){isResults message data{"+Fl+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),s=Be(c==null?void 0:c.bangTongHopNgay);if(!Array.isArray(s))throw new Error("Công ngày không đúng định dạng.");const i=s.filter(Boolean);return al(i,t.maNhanVien),i}async function Le(t,c){let s;if(c===void 0){const i=await ye({nam:t.nam,thang:t.thang,trangThai:null});if(i.length!==1)throw new Error("Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.");[s]=i}else if(s=await nt(c),In(s.id)!==In(c)||s.nam!==t.nam||s.thang!==t.thang)throw new Error("Kỳ chấm công không khớp với tháng đã chọn.");if(s.ngayChot!=null)throw new Error("Kỳ đã chốt công, không thể tính lại.");if(s.trangThai!=="O")throw new Error("Chỉ tính công khi kỳ đang mở.");return s}async function Kl(t,c){if(!re().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const s={...c.filter};if(ue(s),s.maBoPhan&&!s.maNhanVien)throw new Error("Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.");const i=await Le(s,c.periodId),m=t==="day"&&c.day?Fn(c.day.ngayChamCong):void 0;return{kind:t,context:{filter:s,periodId:c.periodId},periodId:In(i.id),date:m,scope:["Kỳ: "+(i.maKy||s.thang+"/"+s.nam),m?"Ngày: "+un(m):"Phạm vi: toàn kỳ đã chọn","Nhân viên: "+(s.maNhanVien?s.maNhanVien:"tất cả"),...s.maNhanVien?[]:["Bộ phận: tất cả"]]}}async function Ul(t){if(!re().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const c=await Le(t.context.filter,t.context.periodId);if(In(c.id)!==t.periodId)throw new Error("Kỳ công đã thay đổi.");if(t.kind==="day"){const s=t.date;if(!s||s<Fn(c.tuNgay)||s>Fn(c.denNgay))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return oe(t.periodId,{kind:"day",date:s})}return t.kind==="month"?oe(t.periodId,{kind:"month",year:t.context.filter.nam,month:t.context.filter.thang,employeeCode:t.context.filter.maNhanVien}):oe(t.periodId,{kind:"batch"})}const ql=`.monthly-page {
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
`,Ml=["aria-busy"],Hl={class:"monthly-heading"},Gl={key:0,class:"monthly-actions"},jl=["disabled"],Xl=["value"],Wl=["disabled"],Jl={key:0},Ql=["disabled"],Zl=["value"],Yl={key:1,class:"employee-filter"},na={key:0,class:"monthly-error",role:"alert"},ea={key:1,class:"monthly-error",role:"alert"},ta={key:2,class:"monthly-error",role:"alert"},la={key:3,class:"monthly-period-choice"},aa=["value","disabled"],oa=["value"],ia={key:4,class:"monthly-notice",role:"status"},sa=["disabled"],ra={key:5,class:"monthly-notice",role:"status"},ua={key:0,class:"monthly-loading",role:"status"},da={key:1,class:"monthly-empty"},ca={class:"monthly-error",role:"alert"},ha={key:2},pa={class:"monthly-toolbar"},ga={class:"monthly-subtitle"},ma={class:"monthly-columns"},va={class:"monthly-column-options"},ya=["onUpdate:modelValue"],ba={class:"monthly-table-scroll monthly-summary-scroll",role:"region","aria-label":"Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},fa={class:"monthly-summary"},xa=["onClick"],ka={key:0,class:"monthly-excel-empty"},Ca=["colspan"],wa={key:3,class:"monthly-empty"},Na={key:0,class:"monthly-empty",role:"status"},Ta={key:1,class:"monthly-empty"},$a={class:"monthly-error",role:"alert"},Pa={class:"monthly-toolbar"},Sa={class:"monthly-workflow"},Va={key:0,class:"monthly-error",role:"alert"},Ba={key:1,class:"monthly-empty",role:"status"},_a={key:2,class:"monthly-error",role:"alert"},Ea={class:"monthly-metrics"},Da={key:0},La={key:1},Aa={class:"monthly-close-actions"},Ra={key:0,role:"status"},Ia={key:1,role:"status"},Fa={key:2,role:"status"},Oa={key:3,role:"status"},za={key:4,class:"monthly-empty"},Ka={key:0},Ua=["disabled"],qa={key:0,class:"monthly-empty",role:"status"},Ma={key:1,class:"monthly-error",role:"alert"},Ha={key:0},Ga={key:0,role:"status"},ja={key:1,class:"monthly-error",role:"alert"},Xa=["disabled"],Wa=On({__name:"MonthlyAttendancePage",setup(t){const c=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=jn({thang:Number(c.find(g=>g.type==="month").value),nam:Number(c.find(g=>g.type==="year").value),maBoPhan:null,maNhanVien:null}),i=y({...s}),m=y(!1),b=y(""),x=ge(),T=[{value:"attendance",label:"Bảng chấm công tháng",icon:"pi pi-table"},{value:"check",label:"Kiểm tra công",icon:"pi pi-search"},{value:"close",label:"Chốt công",icon:"pi pi-lock"}],z=()=>x.query.tab==="check"||x.query.tab==="close"?x.query.tab:"attendance",k=y(z()),N=E(()=>k.value==="close"?null:k.value==="check"?"daily":"summary");wn(()=>x.query.tab,()=>{k.value=z()});const B=re(),D=ct(),H=E(()=>B.can("attendance","update")),I=y([]),j=y(""),K=y(!1),ln=E(()=>[...new Map(I.value.filter(g=>g.maBoPhan).map(g=>[g.maBoPhan,{code:g.maBoPhan,label:g.tenBoPhan||g.maBoPhan}])).values()].sort((g,o)=>g.label.localeCompare(o.label,"vi"))),rn=E(()=>I.value.filter(g=>!s.maBoPhan||g.maBoPhan===s.maBoPhan).map(g=>({...g,label:g.maNhanVien+" · "+ie(g)}))),Z=y([]),U=y([]),nn=y(!1),X=y(""),$=y(null),mn=y([]),Y=y(""),en=y(!1),an=y(""),pn=y(""),yn=E(()=>Z.value.filter(g=>!i.value.maNhanVien||g.maNhanVien===i.value.maNhanVien)),xn=jn(ll.map(g=>({...g}))),G=E(()=>xn.filter(g=>g.visible)),$n=E(()=>String(i.value.thang).padStart(2,"0")+"/"+i.value.nam),fn=et(),p=y(!1),r=y(!1),f=y(!1),O=y(""),R=y(""),w=E(()=>s.nam!==i.value.nam||s.thang!==i.value.thang),h=E(()=>{var g;return fn.canClose.value&&!w.value&&!en.value&&((g=$.value)==null?void 0:g.trangThai)==="O"}),L=E(()=>{var g;return[i.value.maBoPhan?((g=ln.value.find(({code:o})=>o===i.value.maBoPhan))==null?void 0:g.label)||i.value.maBoPhan:"Tất cả bộ phận",i.value.maNhanVien?"Nhân viên "+i.value.maNhanVien:"Tất cả nhân viên"].join(" · ")}),_n=g=>g?new Date(g).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"}):"—",A=y(!1),W=y(!1),Pn=y(""),Vn=E(()=>H.value?w.value||s.maNhanVien!==i.value.maNhanVien||s.maBoPhan!==i.value.maBoPhan?"Áp dụng bộ lọc trước khi chấm công.":en.value?"Đang tải kỳ chấm công…":$.value?$.value.ngayChot!=null||["C","L"].includes($.value.trangThai)?"Kỳ đã chốt hoặc khóa, không thể tính lại.":$.value.trangThai!=="O"?"Chỉ tính công khi kỳ đang mở.":i.value.maBoPhan&&!i.value.maNhanVien?"Chọn một nhân viên hoặc bỏ bộ lọc bộ phận để chấm công toàn kỳ.":"":"Cần có kỳ chấm công cho tháng đã chọn.":"Bạn không có quyền chấm công tháng."),En=y(!1),Bn=y(!1),Dn=y(""),Sn=y([]),Ln=y(),An=y({...i.value}),P=y(),u=y(!1),v=y(),tn=y(""),bn=y(!1);let dn=0,Wn=0,Un=0,Q=!1;const ne=new Set,Re=g=>JSON.stringify(g);async function xe(){K.value=!0,j.value="";try{const g=await dt.list(null);Q||(I.value=g.map(o=>({maNhanVien:o.maNhanVien,ho:o.ho,tenDem:o.tenDem,ten:o.ten,hoTen:o.hoTen,maBoPhan:o.maBoPhan,tenBoPhan:o.tenBoPhan})))}catch(g){Q||(j.value=hn(g))}finally{Q||(K.value=!1)}}async function de(){const g=++Wn,o=$.value&&$.value.nam===i.value.nam&&$.value.thang===i.value.thang?String($.value.id):null;$.value=null,mn.value=[],Y.value="",en.value=!0;try{const d=await ye({nam:i.value.nam,thang:i.value.thang,trangThai:null});if(g!==Wn||Q)return;mn.value=d,$.value=d.find(q=>String(q.id)===o)??(d.length===1?d[0]:null),d.length||(Y.value="Chưa có kỳ chấm công cho tháng này.")}catch(d){g===Wn&&!Q&&(Y.value=hn(d))}finally{g===Wn&&!Q&&(en.value=!1)}}function Ie(){!h.value||A.value||W.value||p.value||(O.value="",f.value=!1,r.value=!0)}async function Fe(){const g=$.value;if(!(!g||!h.value||!r.value||!f.value||A.value||W.value||p.value)){p.value=!0,O.value="";try{const o=await lt(g.id,"close","O");if(Q)return;$.value=o,r.value=!1,Pn.value="Đã chốt kỳ chấm công "+g.maKy+".",an.value="",pn.value=""}catch(o){if(Q)return;r.value=!1,O.value=hn(o),f.value=!1,an.value="",pn.value="",await de()}finally{Q||(p.value=!1)}}}We(()=>!p.value&&!A.value),Je(()=>!p.value&&!A.value);async function Jn(){const g=de();N.value==="summary"&&await kn(),await g,!Q&&!en.value&&N.value==="summary"&&await kn()}function Oe(g){if(A.value||W.value||p.value||w.value)return;const o=g.target.value;$.value=mn.value.find(d=>String(d.id)===o)??null,Pn.value="",O.value="",N.value==="summary"&&kn()}async function kn(g=!1){var Qn;const o=++dn,d={...i.value},q=N.value;if(X.value="",!q){nn.value=!1;return}const Cn=(Qn=$.value)==null?void 0:Qn.id;if(q==="summary"&&Cn===void 0){Z.value=[],an.value="",nn.value=!1;return}const Rn=q==="summary"?JSON.stringify([d,Cn]):Re(d);if(!g&&(q==="summary"?an.value:pn.value)===Rn){nn.value=!1;return}nn.value=!0;try{if(q==="summary"){const Zn=await zl(d,Cn);o===dn&&!Q&&(Z.value=Zn,an.value=Rn)}else{const Zn=await ke(d);o===dn&&!Q&&(U.value=Zn,pn.value=Rn)}}catch(Zn){o===dn&&!Q&&(X.value=hn(Zn),q==="summary"?(Z.value=[],an.value=""):(U.value=[],pn.value=""))}finally{o===dn&&!Q&&(nn.value=!1)}}function ze(){if(!(A.value||W.value||p.value)){R.value="";try{const g=k.value==="close",o=g?{...i.value,nam:s.nam,thang:s.thang}:{...s};if(ue(o),!g&&o.maNhanVien&&!rn.value.some(d=>d.maNhanVien===o.maNhanVien))throw new Error("Nhân viên không thuộc bộ phận đã chọn.");i.value=o,O.value="",b.value="",an.value="",pn.value="",En.value=!1,Pn.value="",Jn(),N.value==="daily"&&kn(!0)}catch(g){R.value=hn(g)}}}async function Ke(){if(!(m.value||A.value||W.value)){m.value=!0,b.value="";try{const{blob:g,filename:o}=await Ol({...i.value});if(Q)return;const d=URL.createObjectURL(g),q=document.createElement("a");q.href=d,q.download=o,document.body.append(q);try{q.click()}finally{q.remove(),setTimeout(()=>URL.revokeObjectURL(d),1e3)}}catch(g){Q||(b.value=hn(g))}finally{Q||(m.value=!1)}}}wn(()=>s.maBoPhan,()=>{s.maNhanVien&&!rn.value.some(g=>g.maNhanVien===s.maNhanVien)&&(s.maNhanVien=null)}),wn(N,()=>{kn()}),wn(k,()=>{R.value=""});async function Ue(g){const o=++Un;Ln.value=g,An.value={...i.value,maNhanVien:g.maNhanVien},En.value=!0,Bn.value=!0,Dn.value="",Sn.value=[];try{const d=await ke({...An.value});o===Un&&!Q&&(Sn.value=d)}catch(d){o===Un&&!Q&&(Dn.value=hn(d))}finally{o===Un&&!Q&&(Bn.value=!1)}}wn(En,g=>{g||++Un});async function qe(){if(!P.value||Bn.value||Dn.value||!Sn.value.length)return;const g=document.createElement("iframe");g.title="Bản in phiếu chấm công",g.style.cssText="position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;",document.body.append(g),ne.add(g);const o=g.contentDocument,d=g.contentWindow;if(!o||!d){g.remove(),ne.delete(g);return}o.open(),o.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>'),o.close();const q=o.createElement("style");q.textContent=ql,o.head.append(q),o.body.append(o.importNode(P.value,!0));const Cn=()=>{g.remove(),ne.delete(g)};d.addEventListener("afterprint",Cn,{once:!0});try{if(await o.fonts.ready,Q){Cn();return}d.focus(),d.print()}catch(Rn){Pn.value="Không mở được hộp thoại in: "+hn(Rn),Cn()}setTimeout(Cn,6e4)}async function Me(){const g=$.value;if(!(!g||Vn.value||A.value||W.value||p.value)){v.value=void 0,bn.value=!1,tn.value="",u.value=!0,W.value=!0;try{const o=await Kl("month",{filter:{...i.value},periodId:g.id});Q||(v.value=o)}catch(o){Q||(tn.value=hn(o),Jn())}finally{Q||(W.value=!1)}}}async function He(){var d;const g=$.value,o=v.value;if(!(!u.value||!o||!g||String(g.id)!==o.periodId||Vn.value||p.value||A.value||W.value||!bn.value)){A.value=!0;try{const q=await Ul(o);if(Q)return;q.isResults?D.success(q.message):D.error(q.message)}catch(q){Q||D.error(q)}finally{Q||(u.value=!1,an.value="",pn.value="",await kn(!0),await de(),!Q&&String((d=$.value)==null?void 0:d.id)!==o.periodId&&await kn(),A.value=!1)}}}return me(()=>{xe(),Jn(),N.value==="daily"&&kn()}),ve(()=>{Q=!0,++dn,++Un,++Wn,ne.forEach(g=>g.remove())}),(g,o)=>(l(),a("section",{class:"monthly-page","aria-busy":A.value||p.value},[n("header",Hl,[n("div",null,[o[16]||(o[16]=n("h1",null,"Bảng chấm công tháng",-1)),n("p",null,[S(" Tháng "+e($n.value),1),$.value?(l(),a(F,{key:0},[S(" · "+e(C(Ne)[$.value.trangThai]||$.value.trangThai)+" · "+e(C(un)($.value.tuNgay))+" – "+e(C(un)($.value.denNgay)),1),$.value.ngayChot?(l(),a(F,{key:0},[S(" · Chốt: "+e(C(un)($.value.ngayChot)),1)],64)):V("",!0)],64)):V("",!0)])]),k.value==="attendance"?(l(),a("div",Gl,[_(J,{label:"Xuất Excel",icon:"pi pi-file-excel",severity:"success",outlined:"",loading:m.value,disabled:m.value||A.value||W.value,onClick:Ke},null,8,["loading","disabled"]),_(J,{label:"Tổng hợp công tháng",icon:"pi pi-calculator",disabled:!!Vn.value||A.value||W.value,loading:A.value,onClick:Me},null,8,["disabled","loading"])])):V("",!0)]),n("form",{class:gn(["monthly-filters",{"monthly-period-filters":k.value==="close"}]),onSubmit:Gn(ze,["prevent"])},[n("label",null,[o[17]||(o[17]=S("Tháng",-1)),sn(n("select",{"onUpdate:modelValue":o[0]||(o[0]=d=>s.thang=d),disabled:A.value||W.value||p.value},[(l(),a(F,null,M(12,d=>n("option",{key:d,value:d},"Tháng "+e(d),9,Xl)),64))],8,jl),[[Tn,s.thang,void 0,{number:!0}]])]),n("label",null,[o[18]||(o[18]=S("Năm",-1)),sn(n("input",{"onUpdate:modelValue":o[1]||(o[1]=d=>s.nam=d),type:"number",min:"100",max:"9998",required:"",disabled:A.value||W.value||p.value},null,8,Wl),[[zn,s.nam,void 0,{number:!0}]])]),k.value!=="close"?(l(),a("label",Jl,[o[20]||(o[20]=S("Bộ phận",-1)),sn(n("select",{"onUpdate:modelValue":o[2]||(o[2]=d=>s.maBoPhan=d),disabled:A.value||W.value||K.value},[o[19]||(o[19]=n("option",{value:null},"Tất cả bộ phận",-1)),(l(!0),a(F,null,M(ln.value,d=>(l(),a("option",{key:d.code,value:d.code},e(d.label),9,Zl))),128))],8,Ql),[[Tn,s.maBoPhan]])])):V("",!0),k.value!=="close"?(l(),a("label",Yl,[o[21]||(o[21]=S("Nhân viên",-1)),_(C(ut),{modelValue:s.maNhanVien,"onUpdate:modelValue":o[3]||(o[3]=d=>s.maNhanVien=d),options:rn.value,"option-label":"label","option-value":"maNhanVien",filter:"","show-clear":"",placeholder:"Tất cả / tìm mã hoặc họ tên",disabled:A.value||W.value||K.value,loading:K.value,"aria-label":"Chọn nhân viên"},null,8,["modelValue","options","disabled","loading"])])):V("",!0),_(J,{type:"submit",label:"Áp dụng",icon:"pi pi-filter",disabled:A.value||W.value||p.value},null,8,["disabled"])],34),R.value?(l(),a("p",na,e(R.value),1)):V("",!0),k.value==="attendance"&&b.value?(l(),a("p",ea,e(b.value),1)):V("",!0),k.value!=="close"&&j.value?(l(),a("p",ta,[S(" Không tải được danh mục: "+e(j.value)+" ",1),n("button",{type:"button",onClick:xe},"Thử lại")])):V("",!0),mn.value.length>1&&k.value!=="check"?(l(),a("div",la,[o[23]||(o[23]=n("label",{for:"monthly-period-selection"},"Kỳ chấm công",-1)),n("select",{id:"monthly-period-selection",value:$.value?String($.value.id):"",disabled:A.value||W.value||p.value||w.value,onChange:Oe},[o[22]||(o[22]=n("option",{value:""},"Chọn kỳ",-1)),(l(!0),a(F,null,M(mn.value,d=>(l(),a("option",{key:d.id,value:String(d.id)},e(d.maKy)+" · "+e(C(un)(d.tuNgay))+" – "+e(C(un)(d.denNgay)),9,oa))),128))],40,aa)])):V("",!0),k.value==="attendance"&&Vn.value?(l(),a("p",ia,[S(e(Y.value||Vn.value)+" ",1),Y.value?(l(),a("button",{key:0,type:"button",disabled:A.value||W.value,onClick:Jn}," Tải lại kỳ ",8,sa)):V("",!0)])):V("",!0),Pn.value?(l(),a("p",ra,e(Pn.value),1)):V("",!0),_(C(rt),{value:k.value,"onUpdate:value":o[7]||(o[7]=d=>k.value=d),class:"monthly-sheet monthly-workflow-tabs",scrollable:""},{default:on(()=>[_(C(ot),{"aria-label":"Nghiệp vụ chấm công tháng"},{default:on(()=>[(l(),a(F,null,M(T,d=>_(C(it),{key:d.value,value:d.value,disabled:(A.value||W.value)&&d.value!=="attendance"||p.value&&d.value!=="close"},{default:on(()=>[n("i",{class:gn(d.icon),"aria-hidden":"true"},null,2),S(" "+e(d.label),1)]),_:2},1032,["value","disabled"])),64))]),_:1}),_(C(st),null,{default:on(()=>[_(C(he),{value:"attendance"},{default:on(()=>[en.value||nn.value?(l(),a("div",ua,[(l(),a(F,null,M(4,d=>n("span",{key:d})),64)),o[24]||(o[24]=n("p",null,"Đang tải dữ liệu công tháng…",-1))])):X.value?(l(),a("div",da,[n("p",ca,e(X.value),1),_(J,{label:"Thử lại",onClick:o[4]||(o[4]=d=>kn(!0))})])):$.value?(l(),a("section",ha,[n("div",pa,[n("div",null,[n("h2",null,"Bảng tổng hợp tháng "+e($n.value),1),n("p",ga," Kỳ "+e($.value.maKy)+" · "+e(yn.value.length)+" nhân viên · Nhấn họ tên để xem và in phiếu ",1)]),n("details",ma,[o[25]||(o[25]=n("summary",null,"Chọn cột hiển thị",-1)),n("div",va,[(l(!0),a(F,null,M(xn,d=>(l(),a("label",{key:d.key},[sn(n("input",{"onUpdate:modelValue":q=>d.visible=q,type:"checkbox"},null,8,ya),[[ce,d.visible]]),S(e(d.label),1)]))),128))])])]),n("div",ba,[n("table",fa,[n("colgroup",null,[o[26]||(o[26]=n("col",{class:"summary-code-col"},null,-1)),o[27]||(o[27]=n("col",{class:"summary-name-col"},null,-1)),o[28]||(o[28]=n("col",{class:"summary-dept-col"},null,-1)),(l(!0),a(F,null,M(G.value,d=>(l(),a("col",{key:d.key,class:"summary-data-col"}))),128))]),n("thead",null,[n("tr",null,[o[29]||(o[29]=n("th",{scope:"col"},"Mã nhân viên",-1)),o[30]||(o[30]=n("th",{scope:"col"},"Họ và tên",-1)),o[31]||(o[31]=n("th",{scope:"col"},"Bộ phận",-1)),(l(!0),a(F,null,M(G.value,d=>(l(),a("th",{key:d.key,scope:"col",class:gn({"monthly-excel-total":d.key==="tongSoNgayHuongLuong"})},e(d.label),3))),128))])]),n("tbody",null,[(l(!0),a(F,null,M(yn.value,d=>(l(),a("tr",{key:String(d.id??d.maNhanVien)},[n("td",null,e(d.maNhanVien),1),n("td",null,[n("button",{type:"button",class:"monthly-name",onClick:q=>Ue(d)},e(C(ie)(d)),9,xa)]),n("td",null,e(d.tenBoPhan||d.maBoPhan||"—"),1),(l(!0),a(F,null,M(G.value,q=>(l(),a("td",{key:q.key,class:gn({"monthly-excel-total":q.key==="tongSoNgayHuongLuong"})},e(C(se)(d[q.key],q.hours)),3))),128))]))),128)),yn.value.length?V("",!0):(l(),a("tr",ka,[n("td",{colspan:G.value.length+3},[...o[32]||(o[32]=[n("div",{class:"monthly-empty"}," Chưa có kết quả chấm công tháng cho kỳ và bộ lọc đã chọn. ",-1)])],8,Ca)]))])])])])):(l(),a("p",wa,"Chọn kỳ chấm công để xem kết quả."))]),_:1}),_(C(he),{value:"check"},{default:on(()=>[k.value==="check"&&nn.value?(l(),a("p",Na," Đang tải dữ liệu công ngày… ")):k.value==="check"&&X.value?(l(),a("div",Ta,[n("p",$a,e(X.value),1),_(J,{label:"Thử lại",onClick:o[5]||(o[5]=d=>kn(!0))})])):k.value==="check"?(l(),Nn(yl,{key:2,rows:U.value,month:$n.value,scope:L.value,busy:A.value||W.value,onRefresh:o[6]||(o[6]=d=>kn(!0))},null,8,["rows","month","scope","busy"])):V("",!0)]),_:1}),_(C(he),{value:"close"},{default:on(()=>[n("div",Pa,[n("div",null,[n("h2",null,"Chốt công tháng "+e($n.value),1),o[33]||(o[33]=n("p",{class:"monthly-subtitle"},"Phạm vi: tất cả bộ phận và nhân viên trong kỳ.",-1))]),_(J,{label:"Tải lại kỳ",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:en.value||p.value,onClick:Jn},null,8,["disabled"])]),n("div",Sa,[O.value?(l(),a("p",Va,e(O.value),1)):V("",!0),en.value?(l(),a("p",Ba,"Đang tải kỳ chấm công…")):Y.value?(l(),a("p",_a,e(Y.value),1)):$.value?(l(),a(F,{key:3},[n("dl",Ea,[n("div",null,[o[34]||(o[34]=n("dt",null,"Mã kỳ",-1)),n("dd",null,e($.value.maKy),1)]),n("div",null,[o[35]||(o[35]=n("dt",null,"Khoảng ngày",-1)),n("dd",null,e(C(un)($.value.tuNgay))+" – "+e(C(un)($.value.denNgay)),1)]),n("div",null,[o[36]||(o[36]=n("dt",null,"Trạng thái",-1)),n("dd",null,[_(tt,{status:$.value.trangThai},null,8,["status"])])]),$.value.ngayChot?(l(),a("div",Da,[o[37]||(o[37]=n("dt",null,"Đã chốt lúc",-1)),n("dd",null,e(_n($.value.ngayChot)),1)])):V("",!0),$.value.nguoiChot?(l(),a("div",La,[o[38]||(o[38]=n("dt",null,"Người chốt",-1)),n("dd",null,e($.value.nguoiChot),1)])):V("",!0)]),n("div",Aa,[$.value.trangThai==="C"||$.value.trangThai==="L"?(l(),a("p",Ra," Kỳ này đã hoàn tất chốt công. ")):$.value.trangThai!=="O"?(l(),a("p",Ia," Chỉ có thể chốt khi kỳ đang mở. ")):C(fn).canClose.value?w.value?(l(),a("p",Oa," Áp dụng tháng và năm đã chọn trước khi chốt công. ")):(l(),a(F,{key:4},[o[39]||(o[39]=n("p",null," Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính lại công. ",-1)),_(J,{label:"Chốt kỳ chấm công",icon:"pi pi-lock",disabled:A.value||W.value||p.value,onClick:Ie},null,8,["disabled"])],64)):(l(),a("p",Fa," Bạn không có quyền chốt kỳ chấm công. "))])],64)):(l(),a("p",za,"Chọn kỳ chấm công để xem trạng thái."))])]),_:1})]),_:1})]),_:1},8,["value"]),_(C(Mn),{visible:r.value,"onUpdate:visible":o[10]||(o[10]=d=>r.value=d),header:"Xác nhận chốt kỳ chấm công",modal:"",draggable:!1,closable:!p.value,"close-on-escape":!p.value,style:{width:"min(510px, calc(100vw - 28px))"}},{footer:on(()=>[_(J,{label:"Hủy",severity:"secondary",outlined:"",disabled:p.value,onClick:o[9]||(o[9]=d=>r.value=!1)},null,8,["disabled"]),_(J,{label:"Xác nhận chốt công",icon:"pi pi-lock",loading:p.value,disabled:!h.value||!f.value||p.value,onClick:Fe},null,8,["loading","disabled"])]),default:on(()=>[$.value?(l(),a("p",Ka,[o[40]||(o[40]=S(" Bạn sắp chốt kỳ ",-1)),n("strong",null,e($.value.maKy),1),S(" ("+e(C(un)($.value.tuNgay))+" – "+e(C(un)($.value.denNgay))+") cho tất cả bộ phận và nhân viên. ",1)])):V("",!0),n("label",null,[sn(n("input",{"onUpdate:modelValue":o[8]||(o[8]=d=>f.value=d),type:"checkbox",disabled:p.value},null,8,Ua),[[ce,f.value]]),o[41]||(o[41]=S(" Tôi xác nhận chốt công cho toàn kỳ.",-1))])]),_:1},8,["visible","closable","close-on-escape"]),_(C(Mn),{visible:En.value,"onUpdate:visible":o[12]||(o[12]=d=>En.value=d),modal:"",header:"Phiếu chấm công tháng",style:{width:"1080px",maxWidth:"96vw"}},{footer:on(()=>[_(J,{label:"Đóng",severity:"secondary",outlined:"",onClick:o[11]||(o[11]=d=>En.value=!1)}),_(J,{label:"In phiếu",icon:"pi pi-print",disabled:Bn.value||!!Dn.value||!Sn.value.length,onClick:qe},null,8,["disabled"])]),default:on(()=>{var d,q,Cn,Rn,Qn;return[Bn.value?(l(),a("div",qa,"Đang tải phiếu chấm công…")):Dn.value?(l(),a("p",Ma,e(Dn.value),1)):(l(),a("div",{key:2,ref_key:"reportElement",ref:P,class:"monthly-report"},[n("h2",null," PHIẾU CHẤM CÔNG THÁNG "+e(String(An.value.thang).padStart(2,"0"))+"/"+e(An.value.nam),1),n("p",null,[n("strong",null,e(C(ie)(Ln.value)),1),S(" · "+e((d=Ln.value)==null?void 0:d.maNhanVien)+" · "+e(((q=Ln.value)==null?void 0:q.tenBoPhan)||((Cn=Ln.value)==null?void 0:Cn.maBoPhan)||"—"),1)]),n("p",null," Kỳ công: "+e(C(un)((Rn=Sn.value[0])==null?void 0:Rn.tuNgay))+" – "+e(C(un)((Qn=Sn.value[0])==null?void 0:Qn.denNgay)),1),Sn.value.length?V("",!0):(l(),a("p",Ha,"Chưa có dữ liệu chấm công.")),_(Rl,{rows:Sn.value,year:An.value.nam,month:An.value.thang,readonly:""},null,8,["rows","year","month"])],512))]}),_:1},8,["visible"]),_(C(Mn),{visible:u.value,"onUpdate:visible":o[15]||(o[15]=d=>u.value=d),modal:"",header:"Xác nhận chấm công tháng",draggable:!1,closable:!A.value&&!W.value,"close-on-escape":!A.value&&!W.value,style:{width:"min(520px, 96vw)"}},{footer:on(()=>[_(J,{label:"Hủy",severity:"secondary",outlined:"",disabled:A.value||W.value,onClick:o[14]||(o[14]=d=>u.value=!1)},null,8,["disabled"]),_(J,{label:"Xác nhận chấm công",icon:"pi pi-calculator",loading:A.value,disabled:!v.value||!bn.value||W.value||A.value||!!Vn.value,onClick:He},null,8,["loading","disabled"])]),default:on(()=>[W.value?(l(),a("p",Ga,"Đang kiểm tra kỳ chấm công…")):V("",!0),tn.value?(l(),a("p",ja,e(tn.value),1)):V("",!0),v.value?(l(),a(F,{key:2},[n("ul",null,[(l(!0),a(F,null,M(v.value.scope,d=>(l(),a("li",{key:d},e(d),1))),128))]),o[43]||(o[43]=n("p",{class:"monthly-subtitle"},"Tổng hợp số liệu tháng từ công ngày của kỳ đã chọn.",-1)),n("label",null,[sn(n("input",{"onUpdate:modelValue":o[13]||(o[13]=d=>bn.value=d),type:"checkbox",disabled:A.value},null,8,Xa),[[ce,bn.value]]),o[42]||(o[42]=S(" Tôi xác nhận phạm vi tính công. ",-1))])],64)):V("",!0)]),_:1},8,["visible","closable","close-on-escape"])],8,Ml))}}),Ja={class:"report-export-buttons",role:"group","aria-label":"Xuất báo cáo đang chọn"},Qa=On({__name:"ReportExportButtons",props:{formats:{default:()=>[]},busy:{default:null},disabled:{type:Boolean,default:!1}},emits:["export"],setup(t,{emit:c}){const s=c;return(i,m)=>(l(),a("div",Ja,[(l(),a(F,null,M(["excel","pdf"],b=>_(J,{key:b,type:"button",label:b==="excel"?"Xuất Excel":"Xuất PDF",icon:b==="excel"?"pi pi-file-excel":"pi pi-file-pdf",severity:"secondary",outlined:"",loading:t.busy===b,disabled:t.disabled||!!t.busy||!t.formats.includes(b),title:t.formats.includes(b)?"Xuất toàn bộ kết quả theo bộ lọc đã áp dụng":"Chức năng xuất chưa khả dụng cho báo cáo này",onClick:x=>s("export",b)},null,8,["label","icon","loading","disabled","title","onClick"])),64))]))}}),Ae=be(Qa,[["__scopeId","data-v-c24745f8"]]),Za=Kn`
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
`;function fe(t){var i,m;if(!Number.isInteger(t.thang)||t.thang<1||t.thang>12||!Number.isInteger(t.nam)||t.nam<1753||t.nam>9998)throw new Error("Tháng hoặc năm báo cáo không hợp lệ.");const c=((i=t.ten)==null?void 0:i.trim())||null,s=((m=t.maBoPhan)==null?void 0:m.trim())||null;if(c&&(c.length>100||[...c].some(b=>b.charCodeAt(0)<32||b.charCodeAt(0)===127)))throw new Error("Tên tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.");return{thang:t.thang,nam:t.nam,ten:c,maBoPhan:s}}async function Ya(t,c=1,s=20){const i={...fe(t),pageIndex:c,pageSize:s};if(!Number.isInteger(c)||c<1||!Number.isInteger(s)||s<1||s>200)throw new Error("Thông tin phân trang báo cáo không hợp lệ.");const{data:m}=await Xn.query({query:Za,variables:{input:i},fetchPolicy:"no-cache",errorPolicy:"none"}),b=m==null?void 0:m.diMuonVeSom;if((b==null?void 0:b.isResults)!==!0||!b.data)throw new Error((b==null?void 0:b.message)||"Không thể tải báo cáo đi muộn / về sớm.");const x=b.data;if(!Array.isArray(x.items)||!Number.isInteger(x.pageIndex)||x.pageIndex<1||!Number.isInteger(x.pageSize)||x.pageSize<1||!Number.isSafeInteger(x.totalRecords)||x.totalRecords<0||!Number.isSafeInteger(x.totalPages)||x.totalPages<0)throw new Error("Dữ liệu phân trang báo cáo không hợp lệ.");return{...x,items:x.items.filter(T=>T!==null)}}function no(t,c){const s=fe(t);if(c!=="excel"&&c!=="pdf")throw new Error("Định dạng xuất báo cáo không hợp lệ.");return vt("/api/di-muon-ve-som/export-"+c,{...s},c,`DiMuonVeSom_${s.nam}_${String(s.thang).padStart(2,"0")}.${c==="pdf"?"pdf":"xlsx"}`)}function eo(t){const c=t==null?void 0:t.trim().toUpperCase();if(!c)return ae.global.t("common.attendanceStatus.EMPTY");const s=`common.attendanceStatus.${c}`;return ae.global.t(ae.global.te(s)?s:"common.attendanceStatus.UNKNOWN")}function to(){return ae.global.t("common.attendanceStatus.label")}const cn=(t,c,s,i=120,m=!1)=>({key:t,label:c,group:s,width:i,numeric:m,total:m}),lo=[cn("code","Mã nhân viên","Nhân sự",108),cn("name","Họ và tên","Nhân sự",190),cn("departmentCode","Mã bộ phận","Đơn vị"),cn("department","Bộ phận","Đơn vị",175),cn("birthDate","Ngày sinh","Thông tin cá nhân"),cn("gender","Giới tính","Thông tin cá nhân",90),cn("period","Tháng / Năm","Chấm công"),cn("date","Ngày chấm công","Chấm công",140),cn("shiftCode","Mã ca","Ca làm việc",90),cn("shift","Tên ca","Ca làm việc",150),cn("scheduledIn","Giờ bắt đầu","Ca làm việc"),cn("scheduledOut","Giờ kết thúc","Ca làm việc"),cn("night","Ca đêm","Ca làm việc",90),cn("checkIn","Giờ vào","Thực tế"),cn("checkOut","Giờ ra","Thực tế"),cn("late","Đi trễ (phút)","Chênh lệch",120,!0),cn("early","Về sớm (phút)","Chênh lệch",120,!0),cn("status","Tình trạng","Đánh giá",150)];function ao(){return lo.map(t=>t.key==="status"?{...t,label:to()}:t)}function Ce(t){return t?/^\d{4}-\d{2}-\d{2}/.test(t)?t.slice(0,10).split("-").reverse().join("/"):t:"—"}const te=t=>at(t)||t||"—";function oo(t,c,s){return t.map((i,m)=>({id:`${c}:${s}:${m}:${i.maNhanVien}:${i.ngayChamCong}:${i.maCa}`,code:i.maNhanVien,name:i.hoVaTen||i.maNhanVien,departmentCode:i.maBoPhan||"—",department:i.tenBoPhan||"—",birthDate:Ce(i.ngaySinh),gender:i.gioiTinh||"—",period:i.thang!==null&&i.nam!==null?`${i.thang}/${i.nam}`:"—",date:Ce(i.ngayChamCong),shiftCode:i.maCa||"—",shift:i.tenCa||"—",scheduledIn:te(i.gioBatDau),scheduledOut:te(i.gioKetThuc),night:i.tinhCaDem===null?"—":i.tinhCaDem?"Có":"Không",checkIn:te(i.gioVao),checkOut:te(i.gioRa),late:i.diTre,early:i.veSom,status:eo(i.tinhTrang),statusCode:i.tinhTrang||""}))}const io={class:"late-early-report"},so=["disabled"],ro=["value"],uo={class:"report-filter-actions"},co={key:0,class:"report-error",role:"alert"},ho={key:1,class:"report-error",role:"alert"},po={class:"report-metrics"},go=["aria-busy"],mo={class:"report-panel-heading"},vo={key:0,class:"report-feedback",role:"status"},yo={key:1,class:"report-error",role:"alert"},bo={key:2,class:"report-loading",role:"status"},fo={key:3,class:"report-error",role:"alert"},xo={class:"report-pagination"},ko=["disabled"],Co=["value"],wo=["disabled"],No={class:"report-page-current"},To=["disabled"],$o={key:0,class:"report-detail"},Po={class:"report-detail-values"},So=On({__name:"LateEarlyReport",setup(t){function c(){const w=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date);return w.find(h=>h.type==="year").value+"-"+w.find(h=>h.type==="month").value}const s=c(),i=jn({period:s,department:"",name:""}),m=y({...i}),b=y(1),x=y(20),T=jn({pageIndex:1,pageSize:20,totalRecords:0,totalPages:0}),z=y([]),k=y(!1),N=y(""),B=y(""),D=y([]),H=y(!1),I=y(""),j=y(null),K=y(""),ln=y(""),rn=y(null),Z=y(!1);let U=0,nn=0,X=!1;function $(w){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(w.period))throw new Error("Vui lòng chọn tháng báo cáo hợp lệ.");const[h,L]=w.period.split("-").map(Number);return fe({thang:L,nam:h,ten:w.name,maBoPhan:w.department})}const mn=E(()=>$(m.value)),Y=E(()=>m.value.period.split("-").reverse().join("/")),en=E(()=>{var w;return((w=D.value.find(h=>h.code===m.value.department))==null?void 0:w.name)||m.value.department||"Tất cả bộ phận"}),an=E(()=>oo(z.value,T.pageIndex,T.pageSize)),pn=E(()=>ao()),yn=E(()=>an.value.find(w=>w.id===rn.value)||null),xn=E(()=>Math.max(1,T.totalPages)),G=E(()=>(T.pageIndex-1)*T.pageSize),$n=E(()=>[["Tổng bản ghi",k.value?"—":Hn(T.totalRecords),"pi-list","Toàn bộ kết quả theo bộ lọc"],["Nhân viên / trang",k.value?"—":String(new Set(z.value.map(w=>w.maNhanVien)).size),"pi-users","Trong trang đang xem"],["Đi trễ (phút)",k.value?"—":Hn(z.value.reduce((w,h)=>w+h.diTre,0)),"pi-sign-in","Tổng trên trang đang xem"],["Về sớm (phút)",k.value?"—":Hn(z.value.reduce((w,h)=>w+h.veSom,0)),"pi-sign-out","Tổng trên trang đang xem"]]);async function fn(){const w=++U,h=b.value,L=x.value,_n={...mn.value};k.value=!0,N.value="",z.value=[],Object.assign(T,{pageIndex:h,pageSize:L,totalRecords:0,totalPages:0}),Z.value=!1;try{const A=await Ya(_n,h,L);if(w!==U||X)return;if(A.totalRecords>0&&A.totalPages>0&&h>A.totalPages){b.value=A.totalPages;return}z.value=A.items,Object.assign(T,{pageIndex:A.pageIndex,pageSize:A.pageSize,totalRecords:A.totalRecords,totalPages:A.totalPages})}catch(A){w===U&&!X&&(N.value=hn(A))}finally{w===U&&!X&&(k.value=!1)}}async function p(){const w=++nn;H.value=!0,I.value="";try{const h=await Te();w===nn&&!X&&(D.value=h)}catch(h){w===nn&&!X&&(I.value=hn(h))}finally{w===nn&&!X&&(H.value=!1)}}function r(){try{const w=$(i);m.value={period:i.period,department:w.maBoPhan||"",name:w.ten||""},b.value=1,B.value="",K.value="",ln.value=""}catch(w){B.value=hn(w)}}function f(){Object.assign(i,{period:s,department:"",name:""}),r()}async function O(w){if(j.value||k.value||N.value||!T.totalRecords)return;const h={...mn.value};j.value=w,K.value="",ln.value="";try{const L=await no(h,w);if(X)return;yt(L),ln.value=`Đã xuất ${w==="pdf"?"PDF":"Excel"} theo bộ lọc tháng ${String(h.thang).padStart(2,"0")}/${h.nam}.`}catch(L){X||(K.value=hn(L))}finally{X||(j.value=null)}}function R(w){rn.value=w.id,Z.value=!0}return wn(x,()=>{b.value=1},{flush:"sync"}),wn([m,b,x],fn,{immediate:!0}),me(p),ve(()=>{X=!0,++U,++nn}),(w,h)=>(l(),a("div",io,[n("form",{class:"report-filters report-live-filters",onSubmit:Gn(r,["prevent"])},[n("label",null,[h[8]||(h[8]=n("span",null,[S("Kỳ báo cáo "),n("b",null,"*")],-1)),sn(n("input",{"onUpdate:modelValue":h[0]||(h[0]=L=>i.period=L),type:"month",min:"1753-01",max:"9998-12",required:""},null,512),[[zn,i.period]])]),n("label",null,[h[10]||(h[10]=n("span",null,"Bộ phận",-1)),sn(n("select",{"onUpdate:modelValue":h[1]||(h[1]=L=>i.department=L),disabled:H.value},[h[9]||(h[9]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),a(F,null,M(D.value,L=>(l(),a("option",{key:L.code,value:L.code},e(L.name)+" · "+e(L.code),9,ro))),128))],8,so),[[Tn,i.department]])]),n("label",null,[h[11]||(h[11]=n("span",null,"Tên nhân viên",-1)),sn(n("input",{"onUpdate:modelValue":h[2]||(h[2]=L=>i.name=L),type:"search",maxlength:"100",placeholder:"Nhập tên nhân viên…","aria-label":"Tên nhân viên báo cáo đi muộn về sớm"},null,512),[[zn,i.name]])]),n("div",uo,[_(J,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",onClick:f},[...h[12]||(h[12]=[n("i",{class:"pi pi-refresh"},null,-1),S("Đặt lại ",-1)])])])],32),B.value?(l(),a("p",co,e(B.value),1)):V("",!0),I.value?(l(),a("p",ho,[S(" Không tải được danh mục bộ phận: "+e(I.value),1),_(J,{type:"button",label:"Tải lại danh mục",text:"",loading:H.value,onClick:p},null,8,["loading"])])):V("",!0),n("div",po,[(l(!0),a(F,null,M($n.value,(L,_n)=>(l(),a("article",{key:L[0],class:gn("report-metric-"+_n)},[n("div",null,[n("span",null,e(L[0]),1),n("strong",null,e(L[1]),1),n("small",null,e(L[3]),1)]),n("i",{class:gn(["pi",L[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":"report-tab-late","aria-busy":k.value},[n("div",mo,[n("div",null,[h[16]||(h[16]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),S(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[h[13]||(h[13]=S(" Đi muộn / Về sớm ",-1)),n("span",null,"/ "+e(Y.value),1)]),n("p",null,[S(e(en.value),1),h[14]||(h[14]=n("span",null,"·",-1)),S(e(m.value.name||"Tất cả tên nhân viên"),1),h[15]||(h[15]=n("span",null,"·",-1)),S(e(T.totalRecords)+" bản ghi ",1)])]),_(Ae,{formats:["excel","pdf"],busy:j.value,disabled:k.value||!!N.value||!T.totalRecords,onExport:O},null,8,["busy","disabled"])]),ln.value?(l(),a("p",vo,[h[17]||(h[17]=n("i",{class:"pi pi-check-circle"},null,-1)),S(" "+e(ln.value),1)])):V("",!0),K.value?(l(),a("p",yo,e(K.value),1)):V("",!0),k.value?(l(),a("p",bo,[...h[18]||(h[18]=[n("i",{class:"pi pi-spin pi-spinner"},null,-1),S(" Đang tải báo cáo đi muộn / về sớm... ",-1)])])):N.value?(l(),a("p",fo,[S(e(N.value),1),_(J,{type:"button",label:"Tải lại báo cáo",text:"",onClick:fn})])):(l(),Nn($e,{key:4,columns:pn.value,rows:an.value,"all-rows":an.value,offset:G.value,"sort-key":"","sort-direction":1,sortable:!1,"total-label":"TỔNG TRANG","record-count":T.totalRecords,onOpen:R},null,8,["columns","rows","all-rows","offset","record-count"])),n("div",xo,[n("span",null,[h[19]||(h[19]=S("Hiển thị ",-1)),n("strong",null,e(an.value.length?G.value+1:0)+"–"+e(an.value.length?G.value+an.value.length:0),1),S(" / "+e(T.totalRecords)+" bản ghi",1)]),n("div",null,[n("label",null,[h[20]||(h[20]=S("Số dòng",-1)),sn(n("select",{"onUpdate:modelValue":h[3]||(h[3]=L=>x.value=L),disabled:k.value},[(l(),a(F,null,M([10,20,50,100],L=>n("option",{key:L,value:L},e(L),9,Co)),64))],8,ko),[[Tn,x.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:k.value||b.value<=1,onClick:h[4]||(h[4]=L=>b.value--)},[...h[21]||(h[21]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,wo),n("span",No,e(T.pageIndex),1),n("span",null,"/ "+e(xn.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:k.value||b.value>=xn.value,onClick:h[5]||(h[5]=L=>b.value++)},[...h[22]||(h[22]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,To)])]),h[23]||(h[23]=n("div",{class:"report-sheet-footer"},[n("span",null,"Tổng phút tính trên trang đang xem."),n("span",null,"Excel/PDF xuất toàn bộ kết quả theo bộ lọc đã áp dụng.")],-1))],8,go),_(C(Mn),{visible:Z.value,"onUpdate:visible":h[7]||(h[7]=L=>Z.value=L),modal:"",header:"Chi tiết đi muộn / về sớm",style:{width:"780px",maxWidth:"95vw"}},{footer:on(()=>[_(J,{label:"Đóng",severity:"secondary",outlined:"",onClick:h[6]||(h[6]=L=>Z.value=!1)})]),default:on(()=>[yn.value?(l(),a("div",$o,[n("h3",null,e(yn.value.code)+" · "+e(yn.value.name),1),n("dl",Po,[(l(!0),a(F,null,M(pn.value,L=>(l(),a("div",{key:L.key},[n("dt",null,e(L.label),1),n("dd",null,e(yn.value[L.key]),1)]))),128))])])):V("",!0)]),_:1},8,["visible"])]))}}),Vo={class:"attendance-reports"},Bo={class:"reports-heading"},_o={key:0,class:"reports-prototype"},Eo={class:"report-tabs",role:"tablist","aria-label":"Loại báo cáo chấm công"},Do=["id","tabindex","aria-selected","onClick","onKeydown"],Lo={class:"report-tab-icon"},Ao={class:"report-tab-number"},Ro={class:"report-filter-actions"},Io={class:"report-period-note"},Fo={key:0,class:"report-error",role:"alert"},Oo={class:"report-metrics"},zo=["aria-labelledby"],Ko={class:"report-panel-heading"},Uo={class:"report-heading-exports"},qo={class:"report-table-tools"},Mo={class:"report-search"},Ho=["value"],Go={key:0,class:"report-feedback",role:"status"},jo={class:"report-pagination"},Xo=["disabled"],Wo={class:"report-page-current"},Jo=["disabled"],Qo={class:"report-sheet-footer"},Zo={key:1,class:"report-legend"},Yo={key:2,class:"report-explanation"},ni={key:3,class:"report-explanation"},ei={key:0,class:"report-detail"},ti={class:"report-detail-person"},li={class:"report-detail-values"},ai={class:"report-detail-caption"},oi={class:"report-detail-scroll"},ii={class:"report-detail-table"},si=On({__name:"AttendanceReportsPage",setup(t){const c=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=c.find(p=>p.type==="year").value+"-"+c.find(p=>p.type==="month").value,i=jn({period:s,department:""}),m=y({...i}),b=y("monthly"),x=y(""),T=y(""),z=y(1),k=y(20),N=y({key:"",direction:1}),B=y(null),D=y(!1),H=y(""),I=y(""),j=E(()=>gt(b.value,m.value.period)),K=E(()=>qn.find(p=>p.key===b.value)),ln=E(()=>m.value.period.split("-").reverse().join("/")),rn=E(()=>({monthly:[{value:"issues",label:"Có bất thường"}],late:[{value:"late",label:"Đi muộn"},{value:"early",label:"Về sớm"}],overtime:[{value:"pendingOt",label:"Có giờ chờ duyệt"},{value:"approved",label:"Đã duyệt toàn bộ"}],anomaly:[{value:"Chờ xử lý",label:"Chờ xử lý"},{value:"Đã giải trình",label:"Đã giải trình"}],payroll:[{value:"Cần đối soát",label:"Cần đối soát"},{value:"Đã đối soát",label:"Đã đối soát"}]})[b.value]),Z=p=>p.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLocaleLowerCase("vi"),U=E(()=>j.value.rows.filter(p=>m.value.department&&p.department!==m.value.department||x.value&&!Z(p.name+" "+p.code).includes(Z(x.value.trim()))?!1:T.value?["issues","late","early","pendingOt"].includes(T.value)?Number(p[T.value])>0:T.value==="approved"?p.pendingOt===0:p.status===T.value:!0)),nn=E(()=>[...U.value].sort((p,r)=>{if(!N.value.key)return 0;const f=p[N.value.key],O=r[N.value.key];return(typeof f=="number"&&typeof O=="number"?f-O:String(f).localeCompare(String(O),"vi"))*N.value.direction})),X=E(()=>Math.max(1,Math.ceil(nn.value.length/k.value))),$=E(()=>(z.value-1)*k.value),mn=E(()=>nn.value.slice($.value,$.value+k.value)),Y=E(()=>{const p=U.value,r=R=>Hn(p.reduce((w,h)=>w+Number(h[R]||0),0)),f=new Set(p.map(R=>R.code)).size;return{monthly:[["Nhân viên",String(f),"pi-users","Theo phạm vi báo cáo"],["Công thực tế",r("work"),"pi-calendar-plus","Ngày công đã xác minh"],["Giờ tăng ca",r("ot"),"pi-moon","Tổng OT trong tháng"],["Bất thường",r("issues"),"pi-exclamation-triangle","Dòng cần kiểm tra"]],late:[["Lượt vi phạm",String(p.length),"pi-clock",`${f} nhân viên có phát sinh`],["Đi muộn",r("late"),"pi-sign-in","Tổng số phút"],["Về sớm",r("early"),"pi-sign-out","Tổng số phút"],["Bình quân / lượt",p.length?Hn(p.reduce((R,w)=>R+Number(w.late)+Number(w.early),0)/p.length):"0","pi-chart-bar","Phút chênh lệch"]],overtime:[["Nhân viên có OT",String(f),"pi-users","Có phát sinh trong tháng"],["Tổng giờ tăng ca",r("ot"),"pi-moon","Ngày thường + ngày nghỉ"],["Đã phê duyệt",r("approvedOt"),"pi-check-circle","Giờ OT đã duyệt"],["Chờ phê duyệt",r("pendingOt"),"pi-hourglass","Giờ OT cần xác nhận"]],anomaly:[["Bản ghi bất thường",String(p.length),"pi-exclamation-triangle",`${f} nhân viên liên quan`],["Thiếu giờ vào",String(p.filter(R=>R.anomaly==="Thiếu giờ vào").length),"pi-sign-in","Chưa có log vào"],["Thiếu giờ ra",String(p.filter(R=>R.anomaly==="Thiếu giờ ra").length),"pi-sign-out","Chưa có log ra"],["Chờ xử lý",String(p.filter(R=>R.status==="Chờ xử lý").length),"pi-hourglass","Cần bổ sung / giải trình"]],payroll:[["Công hưởng lương",r("paid"),"pi-wallet","Công thực tế + phép có lương"],["Phép đã sử dụng",r("usedLeave"),"pi-calendar-minus","Ngày phép trong kỳ"],["Quỹ phép còn lại",r("closingLeave"),"pi-calendar","Tổng ngày phép cuối kỳ"],["Cần đối soát",String(p.filter(R=>R.status==="Cần đối soát").length),"pi-exclamation-circle","Nhân viên còn log bất thường"]]}[b.value]}),en=E(()=>j.value.records.filter(p=>{var r,f;return p.code===((r=B.value)==null?void 0:r.code)&&(!((f=B.value)!=null&&f.date)||p.date.split("-").reverse().join("/")===B.value.date)})),an=E(()=>j.value.columns.filter(p=>!["code","name","department"].includes(p.key)&&!/^d\d+$/.test(p.key)));function pn(){if(!mt(i.period).length){H.value="Vui lòng chọn tháng từ năm 2000 đến 2100.";return}m.value={...i},H.value="",I.value=""}function yn(){Object.assign(i,{period:s,department:""}),x.value="",T.value="",N.value={key:"",direction:1},pn()}function xn(p){N.value={key:p,direction:N.value.key===p?-N.value.direction:1}}function G(p){B.value=p,D.value=!0}function $n(p,r){var R;const f=p.key==="ArrowRight"?1:p.key==="ArrowLeft"?-1:0;if(!f&&p.key!=="Home"&&p.key!=="End")return;p.preventDefault();const O=p.key==="Home"?0:p.key==="End"?qn.length-1:(r+f+qn.length)%qn.length;b.value=qn[O].key,(R=document.getElementById(`report-tab-${b.value}`))==null||R.focus()}function fn(){const p=w=>{let h=String(w??"");return/^[=+@\-\t\r]/.test(h)&&(h="'"+h),'"'+h.replaceAll('"','""')+'"'},r=j.value.columns,f="\uFEFF"+[r.map(w=>w.label),...nn.value.map(w=>r.map(h=>w[h.key]))].map(w=>w.map(p).join(",")).join(`\r
`),O=URL.createObjectURL(new Blob([f],{type:"text/csv;charset=utf-8;"})),R=document.createElement("a");R.href=O,R.download=`BaoCao_${b.value}_${m.value.period}_mau.csv`,document.body.append(R),R.click(),R.remove(),setTimeout(()=>URL.revokeObjectURL(O),1e3),I.value=`Đã xuất ${nn.value.length} bản ghi minh họa ra CSV.`}return wn([b,m,x,T,k],()=>{z.value=1,D.value=!1}),wn(b,()=>{T.value="",N.value={key:"",direction:1},I.value=""}),wn(X,p=>{z.value>p&&(z.value=p)}),(p,r)=>(l(),a("section",Vo,[n("header",Bo,[r[10]||(r[10]=n("div",null,[n("div",{class:"reports-eyebrow"},[n("span"),S(" ATTENDANCE REPORTS")]),n("h1",null,"Báo cáo chấm công"),n("p",null,"Theo dõi ngày công, kiểm soát biến động và đối soát dữ liệu tính lương.")],-1)),b.value!=="late"?(l(),a("span",_o,[...r[9]||(r[9]=[n("i",{class:"pi pi-sparkles"},null,-1),S(" Prototype · Dữ liệu minh họa",-1)])])):V("",!0)]),n("div",Eo,[(l(!0),a(F,null,M(C(qn),(f,O)=>(l(),a("button",{id:`report-tab-${f.key}`,key:f.key,type:"button",role:"tab",tabindex:b.value===f.key?0:-1,"aria-selected":b.value===f.key,"aria-controls":"report-panel",class:gn({active:b.value===f.key}),onClick:R=>b.value=f.key,onKeydown:R=>$n(R,O)},[n("span",Lo,[n("i",{class:gn(["pi",f.icon])},null,2)]),n("span",null,[n("strong",null,e(f.title),1),n("small",null,e(f.subtitle),1)]),n("span",Ao,"0"+e(O+1),1)],42,Do))),128))]),b.value==="late"?(l(),Nn(So,{key:0})):(l(),a(F,{key:1},[n("form",{class:"report-filters",onSubmit:Gn(pn,["prevent"])},[n("label",null,[r[11]||(r[11]=n("span",null,[S("Kỳ báo cáo "),n("b",null,"*")],-1)),sn(n("input",{"onUpdate:modelValue":r[0]||(r[0]=f=>i.period=f),type:"month",min:"2000-01",max:"2100-12",required:""},null,512),[[zn,i.period]])]),n("label",null,[r[13]||(r[13]=n("span",null,"Bộ phận",-1)),sn(n("select",{"onUpdate:modelValue":r[1]||(r[1]=f=>i.department=f)},[r[12]||(r[12]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),a(F,null,M(C(pt),f=>(l(),a("option",{key:f},e(f),1))),128))],512),[[Tn,i.department]])]),n("div",Ro,[_(J,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",title:"Đặt lại bộ lọc",onClick:yn},[...r[14]||(r[14]=[n("i",{class:"pi pi-refresh"},null,-1),n("span",null,"Đặt lại",-1)])])]),n("div",Io,[r[16]||(r[16]=n("i",{class:"pi pi-calendar"},null,-1)),n("span",null,[r[15]||(r[15]=S("Kỳ đang xem",-1)),n("strong",null,"Tháng "+e(ln.value),1)])])],32),H.value?(l(),a("p",Fo,e(H.value),1)):V("",!0),n("div",Oo,[(l(!0),a(F,null,M(Y.value,(f,O)=>(l(),a("article",{key:f[0],class:gn("report-metric-"+O)},[n("div",null,[n("span",null,e(f[0]),1),n("strong",null,e(f[1]),1),n("small",null,e(f[3]),1)]),n("i",{class:gn(["pi",f[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":`report-tab-${b.value}`},[n("div",Ko,[n("div",null,[r[19]||(r[19]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),S(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[S(e(K.value.title)+" ",1),n("span",null,"/ "+e(ln.value),1)]),n("p",null,[S(e(m.value.department||"Tất cả bộ phận"),1),r[17]||(r[17]=n("span",null,"·",-1)),S(e(new Set(U.value.map(f=>f.code)).size)+" nhân viên",1),r[18]||(r[18]=n("span",null,"·",-1)),S(e(U.value.length)+" bản ghi ",1)])]),n("div",Uo,[_(Ae),_(J,{label:"Xuất CSV mẫu",icon:"pi pi-download",severity:"secondary",outlined:"",disabled:!U.value.length,onClick:fn},null,8,["disabled"])])]),n("div",qo,[n("label",Mo,[r[20]||(r[20]=n("i",{class:"pi pi-search"},null,-1)),sn(n("input",{"onUpdate:modelValue":r[2]||(r[2]=f=>x.value=f),type:"search",placeholder:"Tìm mã hoặc tên nhân viên…","aria-label":"Tìm nhân viên"},null,512),[[zn,x.value]])]),sn(n("select",{"onUpdate:modelValue":r[3]||(r[3]=f=>T.value=f),"aria-label":"Lọc trạng thái báo cáo"},[r[21]||(r[21]=n("option",{value:""},"Tất cả trạng thái",-1)),(l(!0),a(F,null,M(rn.value,f=>(l(),a("option",{key:f.value,value:f.value},e(f.label),9,Ho))),128))],512),[[Tn,T.value]]),r[22]||(r[22]=n("span",{class:"report-freeze-note"},[n("i",{class:"pi pi-lock"}),S(" Cố định 2 cột nhân viên")],-1))]),I.value?(l(),a("p",Go,[r[23]||(r[23]=n("i",{class:"pi pi-check-circle"},null,-1)),S(" "+e(I.value),1)])):V("",!0),_($e,{columns:j.value.columns,rows:mn.value,"all-rows":U.value,offset:$.value,"sort-key":N.value.key,"sort-direction":N.value.direction,onSort:xn,onOpen:G},null,8,["columns","rows","all-rows","offset","sort-key","sort-direction"]),n("div",jo,[n("span",null,[r[24]||(r[24]=S("Hiển thị ",-1)),n("strong",null,e(U.value.length?$.value+1:0)+"–"+e(Math.min($.value+k.value,U.value.length)),1),S(" / "+e(U.value.length)+" bản ghi",1)]),n("div",null,[n("label",null,[r[26]||(r[26]=S("Số dòng ",-1)),sn(n("select",{"onUpdate:modelValue":r[4]||(r[4]=f=>k.value=f)},[...r[25]||(r[25]=[n("option",{value:10},"10",-1),n("option",{value:20},"20",-1),n("option",{value:50},"50",-1),n("option",{value:100},"100",-1)])],512),[[Tn,k.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:z.value===1,onClick:r[5]||(r[5]=f=>z.value--)},[...r[27]||(r[27]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,Xo),n("span",Wo,e(z.value),1),n("span",null,"/ "+e(X.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:z.value>=X.value,onClick:r[6]||(r[6]=f=>z.value++)},[...r[28]||(r[28]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,Jo)])]),n("div",Qo,[n("span",null,[r[29]||(r[29]=n("i",{class:"pi pi-check-circle"},null,-1)),S(" "+e(K.value.subtitle),1)]),r[30]||(r[30]=n("span",null,"Σ Tổng cộng tính trên toàn bộ kết quả đã lọc",-1))])],8,zo),b.value==="monthly"?(l(),a("div",Zo,[r[31]||(r[31]=n("strong",null,"Ký hiệu công",-1)),(l(),a(F,null,M([["X","Đủ công","work"],["M","Đi muộn","warn"],["S","Về sớm","warn"],["P","Phép năm","leave"],["OFF","Ngày nghỉ","off"],["V","Vắng không lương","danger"],["?","Thiếu / lỗi log","danger"]],([f,O,R])=>n("span",{key:f},[n("b",{class:gn("cell-"+R)},e(f),3),S(e(O),1)])),64))])):V("",!0),b.value==="overtime"?(l(),a("p",Yo,[...r[32]||(r[32]=[n("i",{class:"pi pi-info-circle"},null,-1),S(" OT đêm là phần nằm trong tổng OT; không cộng thêm lần nữa. ",-1)])])):V("",!0),b.value==="payroll"?(l(),a("p",ni,[...r[33]||(r[33]=[n("i",{class:"pi pi-info-circle"},null,-1),S(" Mô phỏng: công hưởng lương = công thực tế + phép có lương. Phép còn lại = đầu kỳ + phát sinh − đã dùng. Công chưa xác minh được tách riêng để đối soát. ",-1)])])):V("",!0),r[35]||(r[35]=n("p",{class:"report-demo-note"}," Dữ liệu mẫu phục vụ duyệt giao diện · Chưa kết nối API báo cáo. ",-1)),_(C(Mn),{visible:D.value,"onUpdate:visible":r[8]||(r[8]=f=>D.value=f),modal:"",header:"Chi tiết chấm công",style:{width:"780px",maxWidth:"95vw"}},{footer:on(()=>[_(J,{label:"Đóng",severity:"secondary",outlined:"",onClick:r[7]||(r[7]=f=>D.value=!1)})]),default:on(()=>{var f;return[B.value?(l(),a("div",ei,[n("div",ti,[n("span",null,e((f=B.value.name.split(" ").at(-1))==null?void 0:f.slice(0,1)),1),n("div",null,[n("h3",null,e(B.value.name),1),n("p",null,e(B.value.code)+" · "+e(B.value.department),1)]),n("b",null,e(ln.value),1)]),n("dl",li,[(l(!0),a(F,null,M(an.value,O=>(l(),a("div",{key:O.key},[n("dt",null,e(O.label),1),n("dd",null,e(B.value[O.key]),1)]))),128))]),n("p",ai," Dữ liệu quẹt thẻ minh họa · "+e(en.value.length)+" ngày ",1),n("div",oi,[n("table",ii,[r[34]||(r[34]=n("thead",null,[n("tr",null,[n("th",null,"Ngày"),n("th",null,"Ca"),n("th",null,"Giờ vào"),n("th",null,"Giờ ra"),n("th",null,"Ký hiệu"),n("th",null,"OT (giờ)"),n("th",null,"Ghi chú")])],-1)),n("tbody",null,[(l(!0),a(F,null,M(en.value,O=>(l(),a("tr",{key:O.date},[n("td",null,e(O.date.split("-").reverse().join("/")),1),n("td",null,e(O.shift),1),n("td",null,e(O.checkIn),1),n("td",null,e(O.checkOut),1),n("td",null,e(O.symbol),1),n("td",null,e(C(Hn)(O.ot)),1),n("td",null,e(O.anomaly||"—"),1)]))),128))])])])])):V("",!0)]}),_:1},8,["visible"])],64))]))}}),ri={class:"attendance-workspace"},ui={"aria-label":"Đường dẫn"},di={class:"workspace-empty"},ci=On({__name:"AttendanceWorkspaceView",setup(t){const c=ge(),s=E(()=>Ze.find(i=>i.path===c.path));return(i,m)=>{var x,T,z,k;const b=Qe("RouterLink");return l(),a("section",ri,[n("nav",ui,[_(b,{to:"/attendance/overview"},{default:on(()=>[...m[0]||(m[0]=[S("Chấm công",-1)])]),_:1}),n("span",null," / "+e((x=s.value)==null?void 0:x.label),1)]),C(c).meta.attendancePage==="daily"?(l(),Nn(Yt,{key:0})):C(c).meta.attendancePage==="monthly"?(l(),Nn(Wa,{key:1})):C(c).meta.attendancePage==="reports"?(l(),Nn(si,{key:2})):(l(),a(F,{key:3},[n("h1",null,e((T=s.value)==null?void 0:T.label),1),n("div",di,[n("i",{class:gn(["pi",(z=s.value)==null?void 0:z.icon])},null,2),n("h2",null,"Chưa có dữ liệu "+e((k=s.value)==null?void 0:k.label.toLocaleLowerCase()),1),m[2]||(m[2]=n("p",null," Chức năng đã được tách riêng trong module Chấm công. Chưa kết nối nguồn dữ liệu cho màn hình này. ",-1)),_(b,{to:"/attendance/overview"},{default:on(()=>[...m[1]||(m[1]=[S("← Về tổng quan chấm công",-1)])]),_:1})])],64))])}}}),_i=be(ci,[["__scopeId","data-v-75378769"]]);export{_i as default};
