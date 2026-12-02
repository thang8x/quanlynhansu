import{ap as le,an as Hn,d as An,a as dt,p as me,c as ke,r as m,E as Ce,K as we,o as t,e as a,f as n,x as fn,_ as nn,j as P,F as L,g as T,t as e,k as B,B as rn,H as $n,v as q,C as qn,w as Mn,n as mn,h as b,s as tn,M as Yn,l as D,P as ee,O as cn,A as Tn,J as Un,ar as ct,R as ht,L as pt,as as gt,at as ye,T as _e,au as mt,Q as vt,av as ge,q as yt}from"./index-i0D_GVhw.js";import{a as bt}from"./attendance-BLj2zPj1.js";import{s as Re}from"./index-C96sfOQo.js";import{s as Fe}from"./index-BYsH23vX.js";import{e as de,p as ze,l as Ne,u as ft,P as xt,c as kt}from"./PeriodStatusTag-DT7MWOsL.js";import{g as Ie,s as Ct}from"./schedule-shift.service-CDSMkUe9.js";import{_ as Te}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as Be,a as be,b as Ee,c as re,d as De}from"./index-CIPvDDZn.js";import{s as wt}from"./index-B3-2NpaF.js";import{e as Nt}from"./employee.service-DZWiQaSz.js";import{p as Tt}from"./privateApi-kULsu7M5.js";import{_ as Oe,n as ne,r as Qn,a as $t,b as Pt,m as Vt}from"./reports-BKjuJ-90.js";import{d as St,s as _t}from"./report-download-DgLxNkRj.js";import"./index-JIybS4uV.js";import"./index-BHS9ItUn.js";import"./index-WwIN7owC.js";import"./index-DHnkxagn.js";import"./employee.documents-CW2x7Eb3.js";async function xe(l,d){var f;const s={batch:"tinhChamCongHangLoat",month:"chamCongThang",day:"tinhChamCongNgayTheoNhanVien"}[d.kind],i=d.kind==="day"?", ngayChamCong: "+JSON.stringify(d.date):"",{data:r}=await le.mutate({mutation:Hn(`mutation RunAttendanceCalculation {
      ${s}(input: { kyChamCongId: ${de(l)}${i} }) {
        isResults message data { result msg }
      }
    }`),errorPolicy:"none"}),h=r==null?void 0:r[s];if(!h)throw new Error("Không nhận được kết quả chấm công.");return{...h,message:((f=h.data)==null?void 0:f.msg)||h.message||"Máy chủ đã trả kết quả chấm công."}}const Ke=Hn`
  fragment DailyAttendanceFields on BangChamCongNgayDto {
    id kyChamCongId bangPhanCaId ngayChamCong maNhanVien maBoPhan maChucVu maCa loaiCa
    gioBatDauCa gioKetThucCa ngayGioVaoThucTe ngayGioRaThucTe quaDem soLanQuet
    soPhutTieuChuan soPhutLamViec soPhutVaoTre soPhutVeSom soPhutTangCa soPhutQuaDem
    nghiPhepHuongLuong nghiPhepKhongLuong nghiPhepBu ngayLe ngayCuoiTuan locked trangThaiCong
    chinhSuaCongLan ngayCapNhatLaiCong createdAt createdBy updatedAt updatedBy
  }
`;function Ue(l,d){if(!(l!=null&&l.isResults)||l.data==null)throw new Error((l==null?void 0:l.message)||d);return l.data}async function Bt(l,d,s,i){const r=l.periodId?de(l.periodId):"null",h=Hn`
    query DailyAttendancePage(
      $ngayChamCong: LocalDate, $maNhanVien: String, $maBoPhan: String,
      $pageIndex: Int!, $pageSize: Int!
    ) {
      danhSachBangChamCongNgay(input: {
        kyChamCongId: ${r}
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
    ${Ke}
  `,{data:f}=await le.query({query:h,variables:{ngayChamCong:l.date||null,maNhanVien:l.employee.trim()||null,maBoPhan:l.department.trim()||null,pageIndex:d,pageSize:s},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:i},queryDeduplication:!1}});return Ue(f==null?void 0:f.danhSachBangChamCongNgay,"Không thể tải bảng chấm công ngày.")}async function Et(l,d){const s=Hn`
    query DailyAttendanceDetail {
      chiTietBangChamCongNgay(id: ${de(l)}) {
        isResults message data { ...DailyAttendanceFields }
      }
    }
    ${Ke}
  `,{data:i}=await le.query({query:s,fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:d},queryDeduplication:!1}});return Ue(i==null?void 0:i.chiTietBangChamCongNgay,"Không thể tải chi tiết bảng chấm công ngày.")}const Dt={class:"daily-attendance","aria-labelledby":"daily-attendance-heading"},Lt={class:"daily-heading"},At={key:0,class:"daily-notice",role:"status"},Rt={key:0,class:"daily-notice daily-error",role:"alert"},Ft=["disabled"],zt=["value"],It=["value"],Ot={key:1,class:"daily-notice daily-error",role:"alert"},Kt=["role"],Ut={key:0},qt=["aria-busy"],Mt={class:"daily-heading daily-results-header"},Ht={key:0},Gt={key:0,class:"daily-state",role:"status"},jt={key:1,class:"daily-notice daily-error",role:"alert"},Xt={key:2,class:"daily-state"},Wt={key:3,class:"daily-table-scroll",role:"region","aria-label":"Bảng công ngày, cuộn ngang để xem thêm",tabindex:"0"},Qt={class:"daily-table"},Zt=["datetime"],Jt={scope:"row"},Yt={key:0},nl=["checked","disabled"],el=["checked","disabled"],tl=["disabled"],ll=["value"],al={key:0,role:"status"},ol={class:"daily-dialog-actions"},il={key:0,role:"status"},sl={key:1,class:"daily-notice daily-error",role:"alert"},rl={key:2,class:"daily-dialog"},ul={class:"daily-detail-fields"},dl={key:0},he=20,cl=An({__name:"AttendanceListView",setup(l){const d=dt(),s=me(),i=ke(),r=D(()=>(d.role==="Admin"||d.role==="HR Staff")&&s.can("attendance")),h=D(()=>r.value&&s.can("attendance","edit")),f=ee({periodId:"",date:"",department:"",employee:""}),w=m(),O=m([]),C=m([]),N=m(!1),S=m(""),F=m([]),H=m(1),z=m(0),J=m(!1),E=m(""),A=m("");let $,Q,R=!1;const Y=m(!1),G=m("day"),K=m(""),pn=m(M()),an=m(!1),sn=m(),dn=m(!1),xn=m(!1),bn=m(""),kn=m(),Z=m(),Rn=D(()=>new Map(C.value.map(({code:_,name:u})=>[_,u]))),en=D(()=>O.value.find(_=>String(_.id)===f.periodId)),k=D(()=>O.value.filter(_=>(_.trangThai==="O"||_.trangThai==="R")&&(G.value==="batch"||v(_,pn.value)))),c=D(()=>k.value.find(_=>String(_.id)===K.value)),x=D(()=>{var u;if((u=w.value)!=null&&u.date)return U(w.value.date);const _=O.value.find(y=>{var on;return String(y.id)===((on=w.value)==null?void 0:on.periodId)});return _?I(_):""});function M(){const _=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date);return["year","month","day"].map(u=>{var y;return(y=_.find(on=>on.type===u))==null?void 0:y.value}).join("-")}function U(_){return _.slice(0,10).split("-").reverse().join("/")}function V(_,u){if(!_)return"—";const y=_.slice(11,16);return _.slice(0,10)===u.slice(0,10)?y:U(_)+" "+y}function v(_,u){return _.tuNgay.slice(0,10)<=u&&u<=_.denNgay.slice(0,10)}function I(_){return _.maKy||String(_.thang).padStart(2,"0")+"/"+_.nam}function X(_){return I(_)+" · "+U(_.tuNgay)+" – "+U(_.denNgay)}function j(_){return Rn.value.get(_)||_||"—"}async function Vn(_=1){if(!w.value||R)return;const u=w.value;$==null||$.abort();const y=new AbortController;$=y,J.value=!0,E.value="";try{const on=await Bt(u,_,he,y.signal);if(y.signal.aborted)return;F.value=on.items,H.value=on.pageIndex,z.value=Number(on.totalRecords)}catch(on){y.signal.aborted||(E.value=cn(on))}finally{y.signal.aborted||(J.value=!1)}}function Sn(){if(A.value="",!f.periodId&&!f.date){A.value="Chọn kỳ công hoặc ngày chấm công để xem dữ liệu.";return}if(en.value&&f.date&&!v(en.value,f.date)){A.value="Ngày chấm công nằm ngoài kỳ đã chọn.";return}w.value={...f},F.value=[],z.value=0,H.value=1,Vn()}async function Gn(){N.value=!0,S.value="";try{const _=await Ne({nam:null,thang:null,trangThai:null});R||(O.value=_)}catch(_){R||(S.value=cn(_))}finally{R||(N.value=!1)}}Ce(async()=>{if(!r.value||(Ie().then(vn=>{R||(C.value=vn)}).catch(()=>{}),await Gn(),R||w.value))return;const _=i.query.date,y=(typeof _=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(_)?_:"")||pn.value,on=O.value.filter(vn=>v(vn,y)),Cn=on.length===1?on[0]:void 0;f.periodId=Cn?String(Cn.id):"",f.date=y,Sn()});function Fn(){en.value&&f.date&&!v(en.value,f.date)&&(f.date="")}function En(_){G.value=_;const y=k.value.find(on=>{var Cn;return String(on.id)===((Cn=w.value)==null?void 0:Cn.periodId)})??(k.value.length===1?k.value[0]:void 0);K.value=y?String(y.id):""}function zn(){pn.value=M(),En("day"),Y.value=!0}async function _n(){var Cn;const _=c.value;if(!h.value||!_||an.value)return;const u=String(_.id),y=G.value==="day"?{kind:"day",date:pn.value}:{kind:"batch"},on=y.kind==="day"?U(y.date):I(_);an.value=!0,sn.value=void 0;try{const vn=await xe(u,y);if(R)return;sn.value={success:vn.isResults,scope:on,message:vn.isResults?vn.message:cn(vn.message),code:(Cn=vn.data)==null?void 0:Cn.result}}catch(vn){if(R)return;sn.value={success:!1,scope:on,message:cn(vn)}}finally{R||(an.value=!1,Y.value=!1,Object.assign(f,{periodId:u,date:y.kind==="day"?y.date:"",employee:"",department:""}),Sn())}}async function In(_){Q==null||Q.abort();const u=new AbortController;Q=u,kn.value=_,dn.value=!0,xn.value=!0,bn.value="",Z.value=void 0;try{const y=await Et(_,u.signal);u.signal.aborted||(Z.value=y)}catch(y){u.signal.aborted||(bn.value=cn(y))}finally{u.signal.aborted||(xn.value=!1)}}function On(){dn.value=!1,Q==null||Q.abort()}return we(()=>{R=!0,$==null||$.abort(),Q==null||Q.abort()}),(_,u)=>(t(),a("section",Dt,[n("header",Lt,[u[12]||(u[12]=n("h1",{id:"daily-attendance-heading"}," Bảng chấm công ngày ",-1)),h.value?(t(),fn(nn,{key:0,label:"Chấm công ngày",icon:"pi pi-calculator",loading:an.value,disabled:N.value||an.value,onClick:zn},null,8,["loading","disabled"])):P("",!0)]),r.value?(t(),a(L,{key:1},[S.value?(t(),a("p",Rt,[T(" Không thể tải danh sách kỳ. "+e(S.value)+" ",1),B(nn,{label:"Tải lại kỳ",text:"",disabled:N.value,onClick:Gn},null,8,["disabled"])])):P("",!0),n("form",{class:"daily-filters",onSubmit:Mn(Sn,["prevent"])},[n("label",null,[u[14]||(u[14]=n("span",null,"Kỳ công",-1)),rn(n("select",{"onUpdate:modelValue":u[0]||(u[0]=y=>f.periodId=y),disabled:N.value,onChange:Fn},[u[13]||(u[13]=n("option",{value:""},"Tất cả kỳ",-1)),(t(!0),a(L,null,q(O.value,y=>(t(),a("option",{key:y.id,value:String(y.id)},e(X(y)),9,zt))),128))],40,Ft),[[$n,f.periodId]])]),n("label",null,[u[15]||(u[15]=n("span",null,"Ngày công",-1)),rn(n("input",{"onUpdate:modelValue":u[1]||(u[1]=y=>f.date=y),type:"date"},null,512),[[qn,f.date]])]),n("label",null,[u[17]||(u[17]=n("span",null,"Bộ phận",-1)),rn(n("select",{"onUpdate:modelValue":u[2]||(u[2]=y=>f.department=y)},[u[16]||(u[16]=n("option",{value:""},"Tất cả bộ phận",-1)),(t(!0),a(L,null,q(C.value,y=>(t(),a("option",{key:y.code,value:y.code},e(y.name),9,It))),128))],512),[[$n,f.department]])]),n("label",null,[u[18]||(u[18]=n("span",null,"Mã nhân viên",-1)),rn(n("input",{"onUpdate:modelValue":u[3]||(u[3]=y=>f.employee=y),maxlength:"6"},null,512),[[qn,f.employee,void 0,{trim:!0}]])]),B(nn,{type:"submit",label:"Xem dữ liệu",icon:"pi pi-filter",outlined:""})],32),A.value?(t(),a("p",Ot,e(A.value),1)):P("",!0),sn.value?(t(),a("div",{key:2,class:mn(["daily-notice",sn.value.success?"daily-success":"daily-error"]),role:sn.value.success?"status":"alert"},[n("strong",null,e(sn.value.scope),1),n("span",null,e(sn.value.message),1),sn.value.code!==void 0?(t(),a("small",Ut,"Mã kết quả "+e(sn.value.code),1)):P("",!0)],10,Kt)):P("",!0),n("section",{class:"daily-results","aria-label":"Kết quả chấm công ngày","aria-busy":J.value||an.value},[n("header",Mt,[n("div",null,[u[19]||(u[19]=n("h2",null,"Kết quả chấm công",-1)),x.value?(t(),a("p",Ht,e(x.value)+" · "+e(z.value.toLocaleString("vi-VN"))+" bản ghi ",1)):P("",!0)]),w.value?(t(),fn(nn,{key:0,label:"Tải lại",icon:"pi pi-refresh",text:"",disabled:J.value||an.value,onClick:u[4]||(u[4]=y=>Vn(H.value))},null,8,["disabled"])):P("",!0)]),J.value||N.value&&!w.value?(t(),a("p",Gt," Đang tải bảng chấm công… ")):E.value?(t(),a("p",jt,e(E.value),1)):F.value.length?(t(),a("div",Wt,[n("table",Qt,[u[20]||(u[20]=n("thead",null,[n("tr",null,[n("th",{scope:"col"}," Ngày công "),n("th",{scope:"col"}," Mã nhân viên "),n("th",{scope:"col"}," Bộ phận "),n("th",{scope:"col"}," Ca "),n("th",{scope:"col"}," Giờ vào "),n("th",{scope:"col"}," Giờ ra "),n("th",{scope:"col"}," Phút làm việc "),n("th",{scope:"col"}," Phút đi trễ "),n("th",{scope:"col"}," Phút về sớm "),n("th",{scope:"col"}," Phút tăng ca "),n("th",{scope:"col"}," Trạng thái "),n("th",{scope:"col"}," Chi tiết ")])],-1)),n("tbody",null,[(t(!0),a(L,null,q(F.value,y=>(t(),a("tr",{key:y.id},[n("td",null,[n("time",{datetime:y.ngayChamCong},e(U(y.ngayChamCong)),9,Zt)]),n("th",Jt,e(y.maNhanVien),1),n("td",null,e(j(y.maBoPhan)),1),n("td",null,e(y.maCa||"—"),1),n("td",null,e(V(y.ngayGioVaoThucTe,y.ngayChamCong)),1),n("td",null,e(V(y.ngayGioRaThucTe,y.ngayChamCong)),1),n("td",null,e(y.soPhutLamViec??"—"),1),n("td",null,e(y.soPhutVaoTre??"—"),1),n("td",null,e(y.soPhutVeSom??"—"),1),n("td",null,e(y.soPhutTangCa??"—"),1),n("td",null,[T(e(y.trangThaiCong||"—"),1),y.locked?(t(),a("small",Yt,"Đã khóa")):P("",!0)]),n("td",null,[B(nn,{label:"Xem",text:"","aria-label":"Xem công của "+y.maNhanVien+" ngày "+U(y.ngayChamCong),onClick:on=>In(y.id)},null,8,["aria-label","onClick"])])]))),128))])])])):(t(),a("p",Xt," Chưa có bản ghi cho phạm vi đã chọn. ")),z.value>he?(t(),fn(b(Fe),{key:4,first:(H.value-1)*he,rows:he,"total-records":z.value,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}",onPage:u[5]||(u[5]=y=>Vn(y.page+1))},null,8,["first","total-records"])):P("",!0)],8,qt)],64)):(t(),a("p",At," Quyền xem bảng chấm công ngày dành cho Admin và HR Staff. ")),B(b(Yn),{visible:Y.value,"onUpdate:visible":u[10]||(u[10]=y=>Y.value=y),header:"Xác nhận chấm công",modal:"",draggable:!1,closable:!an.value,"close-on-escape":!an.value,style:{width:"min(580px, calc(100vw - 28px))"}},{default:tn(()=>[n("form",{class:"daily-dialog",onSubmit:Mn(_n,["prevent"])},[n("fieldset",null,[u[23]||(u[23]=n("legend",null,"Phạm vi chấm công",-1)),n("label",{class:mn(["daily-choice",{selected:G.value==="day"}])},[n("input",{type:"radio",name:"calculation-kind",checked:G.value==="day",disabled:an.value,onChange:u[6]||(u[6]=y=>En("day"))},null,40,nl),n("span",null,[u[21]||(u[21]=n("strong",null,"Ngày hiện tại",-1)),n("small",null,e(U(pn.value))+" · Toàn bộ nhân viên",1)])],2),n("label",{class:mn(["daily-choice",{selected:G.value==="batch"}])},[n("input",{type:"radio",name:"calculation-kind",checked:G.value==="batch",disabled:an.value,onChange:u[7]||(u[7]=y=>En("batch"))},null,40,el),u[22]||(u[22]=n("span",null,[n("strong",null,"Theo kỳ (tháng)"),n("small",null,"Tất cả ngày và bộ phận trong kỳ được chọn")],-1))],2)]),n("label",null,[u[25]||(u[25]=n("span",null,"Kỳ chấm công",-1)),rn(n("select",{"onUpdate:modelValue":u[8]||(u[8]=y=>K.value=y),disabled:an.value||!k.value.length},[u[24]||(u[24]=n("option",{value:""},"Chọn kỳ chấm công",-1)),(t(!0),a(L,null,q(k.value,y=>(t(),a("option",{key:y.id,value:String(y.id)},e(X(y))+" · "+e(b(ze)[y.trangThai]),9,ll))),128))],8,tl),[[$n,K.value]])]),k.value.length?P("",!0):(t(),a("p",al,e(G.value==="day"?"Không có kỳ khả dụng cho ngày hiện tại.":"Không có kỳ khả dụng để chấm công."),1)),n("div",ol,[B(nn,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:an.value,onClick:u[9]||(u[9]=y=>Y.value=!1)},null,8,["disabled"]),B(nn,{type:"submit",label:"Xác nhận chấm công",icon:"pi pi-check",loading:an.value,disabled:!c.value||an.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),B(b(Re),{visible:dn.value,position:"right",header:"Chi tiết chấm công ngày",style:{width:"min(660px, 100vw)"},"onUpdate:visible":On},{default:tn(()=>[xn.value?(t(),a("p",il," Đang tải chi tiết chấm công… ")):bn.value?(t(),a("div",sl,[T(e(bn.value)+" ",1),kn.value!==void 0?(t(),fn(nn,{key:0,label:"Thử lại",text:"",onClick:u[11]||(u[11]=y=>In(kn.value))})):P("",!0)])):Z.value?(t(),a("section",rl,[n("h2",null,e(Z.value.maNhanVien)+" · "+e(U(Z.value.ngayChamCong)),1),n("dl",ul,[n("div",null,[u[26]||(u[26]=n("dt",null,"Bộ phận",-1)),n("dd",null,e(j(Z.value.maBoPhan)),1)]),n("div",null,[u[27]||(u[27]=n("dt",null,"Mã chức vụ",-1)),n("dd",null,e(Z.value.maChucVu||"—"),1)]),n("div",null,[u[28]||(u[28]=n("dt",null,"Ca làm việc",-1)),n("dd",null,e(Z.value.maCa||"—"),1)]),n("div",null,[u[29]||(u[29]=n("dt",null,"Giờ theo ca",-1)),n("dd",null,e(Z.value.gioBatDauCa??"—")+" – "+e(Z.value.gioKetThucCa??"—"),1)]),n("div",null,[u[30]||(u[30]=n("dt",null,"Giờ vào thực tế",-1)),n("dd",null,e(V(Z.value.ngayGioVaoThucTe,Z.value.ngayChamCong)),1)]),n("div",null,[u[31]||(u[31]=n("dt",null,"Giờ ra thực tế",-1)),n("dd",null,e(V(Z.value.ngayGioRaThucTe,Z.value.ngayChamCong)),1)]),n("div",null,[u[32]||(u[32]=n("dt",null,"Số lượt quét",-1)),n("dd",null,e(Z.value.soLanQuet??"—"),1)]),n("div",null,[u[33]||(u[33]=n("dt",null,"Phút tiêu chuẩn",-1)),n("dd",null,e(Z.value.soPhutTieuChuan??"—"),1)]),n("div",null,[u[34]||(u[34]=n("dt",null,"Phút làm việc",-1)),n("dd",null,e(Z.value.soPhutLamViec??"—"),1)]),n("div",null,[u[35]||(u[35]=n("dt",null,"Phút đi trễ / về sớm",-1)),n("dd",null,e(Z.value.soPhutVaoTre??"—")+" / "+e(Z.value.soPhutVeSom??"—"),1)]),n("div",null,[u[36]||(u[36]=n("dt",null,"Phút tăng ca",-1)),n("dd",null,e(Z.value.soPhutTangCa??"—"),1)]),n("div",null,[u[37]||(u[37]=n("dt",null,"Trạng thái",-1)),n("dd",null,[T(e(Z.value.trangThaiCong||"—"),1),Z.value.locked?(t(),a("small",dl,"Đã khóa")):P("",!0)])])])])):P("",!0)]),_:1},8,["visible"])]))}}),hl=Te(cl,[["__scopeId","data-v-b3c4169a"]]),te={NORMAL:{label:"Đủ ca",bg:"#ECFDF5",text:"#065F46",border:"#A7F3D0",abnormal:!1},LEAVE_VACATION:{label:"Nghỉ lễ",bg:"#EFF6FF",text:"#1E40AF",border:"#BFDBFE",abnormal:!1},LEAVE_NORMAL:{label:"Nghỉ phép",bg:"#F5F3FF",text:"#5B21B6",border:"#DDD6FE",abnormal:!1},WORK_IN_VACATION:{label:"Làm việc trong lễ",bg:"#ECFEFF",text:"#155E75",border:"#A5F3FC",abnormal:!1},HALF_WORK:{label:"Nửa công",bg:"#FFFBEB",text:"#92400E",border:"#FDE68A",abnormal:!1},LEAVE_ABNORMAL:{label:"Nghỉ bất thường",bg:"#FFF1F2",text:"#9F1239",border:"#FECDD3",abnormal:!0},ATTENDANCE_ABNORMAL:{label:"Công bất thường",bg:"#FEF2F2",text:"#991B1B",border:"#FECACA",abnormal:!0},CHECK_YOUR_LOG_WORK:{label:"Cần kiểm tra log công",bg:"#FFF7ED",text:"#9A3412",border:"#FED7AA",abnormal:!0}},pl={label:"Chưa có dữ liệu",bg:"#F8FAFC",text:"#475569",border:"#E2E8F0",abnormal:!1},un=l=>l?te[l.trangThaiCong||""]||te.ATTENDANCE_ABNORMAL:pl,Bn=l=>l?[l.ho,l.tenDem,l.ten].filter(Boolean).join(" ").trim()||l.hoTen||l.maNhanVien:"";function Pn(l){const d=l.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d+"T12:00:00Z"))||new Date(d+"T12:00:00Z").toISOString().slice(0,10)!==d)throw new Error("Ngày chấm công không hợp lệ: "+l);return d}const hn=l=>l?Pn(l).split("-").reverse().join("/"):"—";function qe(l,d){const s=new Date(Date.UTC(l,d-1,1));s.setUTCFullYear(l);const i=(s.getUTCDay()+6)%7,r=new Date(s);return r.setUTCMonth(r.getUTCMonth()+1),r.setUTCDate(0),Array.from({length:Math.ceil((i+r.getUTCDate())/7)*7},(h,f)=>{const w=f-i+1;return w<1||w>r.getUTCDate()?null:String(l).padStart(4,"0")+"-"+String(d).padStart(2,"0")+"-"+String(w).padStart(2,"0")})}function gl(l,d){const s=new Map;for(const i of l){const r=Pn(i.ngayChamCong);if(s.has(r))throw new Error("Có nhiều bản ghi công cùng ngày "+hn(r)+".");s.set(r,i)}return s}const ue=(l,d=!1)=>typeof l=="number"&&Number.isFinite(l)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2}).format(d?l/60:l):"—",ml=[{key:"soNgayCoCong",label:"Ngày có công",visible:!0},{key:"tongSoPhutLamViecThucTe",label:"Giờ làm thực tế",visible:!0,hours:!0},{key:"tongCongHopLe",label:"Công hợp lệ",visible:!0},{key:"tongNgayNghiCoLuong",label:"Nghỉ có lương",visible:!0},{key:"tongNgayNghiKhongLuong",label:"Nghỉ không lương",visible:!0},{key:"tongCongHuongLuong",label:"Công hưởng lương",visible:!0},{key:"soNgayCoDuLieuCong",label:"Ngày có dữ liệu",visible:!1},{key:"soNgayDuLog",label:"Ngày đủ log",visible:!1},{key:"soNgayKhongLog",label:"Ngày không log",visible:!1},{key:"soNgayDiTre",label:"Ngày đi trễ",visible:!1},{key:"tongSoPhutDiTre",label:"Phút đi trễ",visible:!1},{key:"soNgayVeSom",label:"Ngày về sớm",visible:!1},{key:"tongSoPhutVeSom",label:"Phút về sớm",visible:!1},{key:"tongSoPhutTangCa",label:"Giờ tăng ca",visible:!1,hours:!0},{key:"soNgayQuaDem",label:"Ngày qua đêm",visible:!1},{key:"tongNgayNghi",label:"Tổng ngày nghỉ",visible:!1}],Jn=(l,d)=>JSON.stringify([l,Pn(d)]);function Me(l,d){const s=new Map;for(const i of l){if(d&&i.maNhanVien!==d)throw new Error("API trả dữ liệu của nhân viên khác.");const r=Jn(i.maNhanVien,i.ngayChamCong);if(s.has(r))throw new Error("Có nhiều bản ghi công của nhân viên "+i.maNhanVien+" trong ngày "+hn(i.ngayChamCong)+".");s.set(r,i)}return s}function vl(l,d,s){const i=new Map;for(const r of[...l,...d]){if(s.maBoPhan&&r.maBoPhan!==s.maBoPhan||s.maNhanVien&&r.maNhanVien!==s.maNhanVien)continue;const h=i.get(r.maNhanVien);i.set(r.maNhanVien,{...h,...r,ho:r.ho??(h==null?void 0:h.ho),tenDem:r.tenDem??(h==null?void 0:h.tenDem),ten:r.ten??(h==null?void 0:h.ten),hoTen:r.hoTen??(h==null?void 0:h.hoTen),tenBoPhan:r.tenBoPhan??(h==null?void 0:h.tenBoPhan)})}return[...i.values()].sort((r,h)=>Bn(r).localeCompare(Bn(h),"vi")||r.maNhanVien.localeCompare(h.maNhanVien))}function He(l,d){return l&&un(l).abnormal&&d?["recalculate"]:[]}const Ge=(l,d)=>qe(l,d).filter(s=>!!s),Zn=[{key:"ngayNghiPhep",label:"Nghỉ phép"},{key:"ngayNghiHuongLuong",label:"Nghỉ hưởng lương"},{key:"nghiLe",label:"Nghỉ lễ"},{key:"ngayNghiKhongHuongLuong",label:"Nghỉ không hưởng lương"},{key:"otNgayLe",label:"OT ngày lễ"},{key:"otNgayThuong",label:"OT ngày thường"}];function yl(l,d){const s=new Set(Ge(d.nam,d.thang)),i=new Map;for(const r of l){if(!s.has(Pn(r.ngayChamCong)))continue;let h=i.get(r.maNhanVien);h||(h={ngayNghiPhep:0,ngayNghiHuongLuong:0,nghiLe:0,ngayNghiKhongHuongLuong:0,otNgayLe:0,otNgayThuong:0},i.set(r.maNhanVien,h));for(const{key:f}of Zn){const w=r[f];typeof w=="number"&&Number.isFinite(w)&&(h[f]+=w)}}return i}const bl={class:"monthly-toolbar"},fl={class:"monthly-subtitle"},xl={class:"monthly-workflow"},kl={class:"monthly-metrics"},Cl={key:0,class:"monthly-check-filter"},wl=["value"],Nl={key:1,class:"monthly-empty",role:"status"},Tl={key:2,class:"monthly-empty",role:"status"},$l={key:3,class:"monthly-empty",role:"status"},Pl={key:4,class:"monthly-table-scroll",role:"region","aria-label":"Danh sách bản ghi công cần kiểm tra",tabindex:"0"},Vl={class:"monthly-check-table"},Sl={scope:"row"},fe=20,_l=An({__name:"AttendanceCheckTab",props:{rows:{},month:{},scope:{},busy:{type:Boolean}},emits:["refresh"],setup(l){const d=l,s=m(""),i=m(0),r=D(()=>d.rows.filter(C=>un(C).abnormal)),h=D(()=>new Set(r.value.map(C=>C.maNhanVien)).size),f=Object.entries(te).filter(([,C])=>C.abnormal),w=D(()=>r.value.filter(C=>!s.value||un(C)===te[s.value]).sort((C,N)=>C.ngayChamCong.localeCompare(N.ngayChamCong)||C.maNhanVien.localeCompare(N.maNhanVien,"vi"))),O=D(()=>w.value.slice(i.value,i.value+fe));return Tn([()=>d.rows,s],()=>{i.value=0}),(C,N)=>(t(),a(L,null,[n("div",bl,[n("div",null,[n("h2",null,"Kiểm tra công tháng "+e(l.month),1),n("p",fl,e(l.scope)+" · Dựa trên trạng thái công ngày đã tính",1)]),B(nn,{label:"Tải lại",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:l.busy,onClick:N[0]||(N[0]=S=>C.$emit("refresh"))},null,8,["disabled"])]),n("div",xl,[n("dl",kl,[n("div",null,[N[3]||(N[3]=n("dt",null,"Bản ghi đã kiểm tra",-1)),n("dd",null,e(b(ue)(l.rows.length)),1)]),n("div",null,[N[4]||(N[4]=n("dt",null,"Bản ghi cần kiểm tra",-1)),n("dd",null,e(b(ue)(r.value.length)),1)]),n("div",null,[N[5]||(N[5]=n("dt",null,"Nhân viên liên quan",-1)),n("dd",null,e(b(ue)(h.value)),1)])]),r.value.length?(t(),a("label",Cl,[N[7]||(N[7]=T(" Trạng thái công ",-1)),rn(n("select",{"onUpdate:modelValue":N[1]||(N[1]=S=>s.value=S)},[N[6]||(N[6]=n("option",{value:""},"Tất cả bất thường",-1)),(t(!0),a(L,null,q(b(f),([S,F])=>(t(),a("option",{key:S,value:S},e(F.label),9,wl))),128))],512),[[$n,s.value]])])):P("",!0),l.rows.length?r.value.length?w.value.length?(t(),a("div",Pl,[n("table",Vl,[N[8]||(N[8]=n("thead",null,[n("tr",null,[n("th",{scope:"col"},"Ngày công"),n("th",{scope:"col"},"Nhân viên"),n("th",{scope:"col"},"Bộ phận"),n("th",{scope:"col"},"Ca"),n("th",{scope:"col"},"Giờ vào"),n("th",{scope:"col"},"Giờ ra"),n("th",{scope:"col"},"Trạng thái")])],-1)),n("tbody",null,[(t(!0),a(L,null,q(O.value,S=>(t(),a("tr",{key:b(Jn)(S.maNhanVien,S.ngayChamCong)},[n("td",null,e(b(hn)(S.ngayChamCong)),1),n("th",Sl,[T(e(b(Bn)(S))+" ",1),n("small",null,e(S.maNhanVien),1)]),n("td",null,e(S.tenBoPhan||S.maBoPhan||"—"),1),n("td",null,e(S.hienThiCa||S.kyHieuCa||S.maCa||"—"),1),n("td",null,e(S.gioVao||"—"),1),n("td",null,e(S.gioRa||"—"),1),n("td",null,[n("span",{class:"monthly-check-status",style:Un({background:b(un)(S).bg,color:b(un)(S).text})},e(b(un)(S).label),5)])]))),128))])])])):(t(),a("p",$l," Không có bản ghi theo trạng thái đã chọn. ")):(t(),a("p",Tl," Không có bản ghi công đã tính nào cần kiểm tra trong phạm vi đang xem. ")):(t(),a("p",Nl," Chưa có dữ liệu công ngày theo bộ lọc để kiểm tra. ")),w.value.length>fe?(t(),fn(b(Fe),{key:5,first:i.value,"onUpdate:first":N[2]||(N[2]=S=>i.value=S),rows:fe,"total-records":w.value.length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","total-records"])):P("",!0)])],64))}}),Bl={class:"attendance-calendar"},El={class:"monthly-table-scroll"},Dl={class:"month-grid","aria-label":"Lịch chấm công tháng"},Ll=["onContextmenu"],Al={class:"day-top"},Rl=["datetime"],Fl=["aria-label","onClick"],zl=["aria-label","onClick"],Il={key:1,class:"day-body"},Ol={key:0,class:"outside-days"},Kl={class:"outside-grid"},Ul=["onContextmenu"],ql={class:"day-top"},Ml=["datetime"],Hl=["aria-label","onClick"],Gl=["onClick"],jl={key:1,class:"day-body"},Xl={class:"monthly-legend","aria-label":"Chú giải trạng thái"},Wl=An({__name:"AttendanceCalendar",props:{rows:{},year:{},month:{},readonly:{type:Boolean,default:!1}},emits:["menu","detail"],setup(l,{emit:d}){const s=l,i=d,r=D(()=>gl(s.rows)),h=D(()=>qe(s.year,s.month)),f=D(()=>Array.from({length:h.value.length/7},(F,H)=>h.value.slice(H*7,H*7+7))),w=D(()=>String(s.year).padStart(4,"0")+"-"+String(s.month).padStart(2,"0")),O=D(()=>s.rows.filter(F=>!Pn(F.ngayChamCong).startsWith(w.value)).sort((F,H)=>F.ngayChamCong.localeCompare(H.ngayChamCong)));function C(F,H){s.readonly||!F||!un(F).abnormal||(H.preventDefault(),i("menu",F,H))}function N(F){!s.readonly&&F&&!un(F).abnormal&&i("detail",F)}function S(F){const H=un(F);return{background:H.bg,color:H.text,borderColor:H.border}}return(F,H)=>(t(),a("div",Bl,[n("div",El,[n("table",Dl,[n("thead",null,[n("tr",null,[(t(),a(L,null,q(["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"],z=>n("th",{key:z,scope:"col"},e(z),1)),64))])]),n("tbody",null,[(t(!0),a(L,null,q(f.value,(z,J)=>(t(),a("tr",{key:J},[(t(!0),a(L,null,q(z,(E,A)=>{var $,Q;return t(),a("td",{key:E||A,class:mn({"empty-calendar-cell":!E})},[E?(t(),a("div",{key:0,class:"calendar-day",style:Un(S(r.value.get(E))),onContextmenu:R=>C(r.value.get(E),R)},[n("div",Al,[n("time",{datetime:E,class:mn({weekend:A>4})},e(Number(E.slice(-2))),11,Rl),!l.readonly&&r.value.has(E)&&b(un)(r.value.get(E)).abnormal?(t(),a("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+b(hn)(E),onClick:Mn(R=>i("menu",r.value.get(E),R),["stop"])}," ••• ",8,Fl)):P("",!0)]),!l.readonly&&r.value.has(E)&&!b(un)(r.value.get(E)).abnormal?(t(),a("button",{key:0,type:"button",class:"day-body","aria-label":"Xem công ngày "+b(hn)(E),onClick:R=>N(r.value.get(E))},[n("strong",null,e((($=r.value.get(E))==null?void 0:$.hienThiCa)||"—"),1),n("span",null,e(b(un)(r.value.get(E)).label),1)],8,zl)):(t(),a("div",Il,[n("strong",null,e(((Q=r.value.get(E))==null?void 0:Q.hienThiCa)||"—"),1),n("span",null,e(b(un)(r.value.get(E)).label),1)]))],44,Ll)):P("",!0)],2)}),128))]))),128))])])]),O.value.length?(t(),a("section",Ol,[H[0]||(H[0]=n("h3",null,"Ngày ngoài tháng thuộc kỳ công",-1)),n("div",Kl,[(t(!0),a(L,null,q(O.value,z=>(t(),a("div",{key:z.ngayChamCong,class:"calendar-day",style:Un(S(z)),onContextmenu:J=>C(z,J)},[n("div",ql,[n("time",{datetime:b(Pn)(z.ngayChamCong)},e(b(hn)(z.ngayChamCong)),9,Ml),!l.readonly&&b(un)(z).abnormal?(t(),a("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+b(hn)(z.ngayChamCong),onClick:J=>i("menu",z,J)}," ••• ",8,Hl)):P("",!0)]),!l.readonly&&!b(un)(z).abnormal?(t(),a("button",{key:0,class:"day-body",type:"button",onClick:J=>N(z)},[n("strong",null,e(z.hienThiCa||"—"),1),n("span",null,e(b(un)(z).label),1)],8,Gl)):(t(),a("div",jl,[n("strong",null,e(z.hienThiCa||"—"),1),n("span",null,e(b(un)(z).label),1)]))],44,Ul))),128))])])):P("",!0),n("div",Xl,[(t(!0),a(L,null,q(b(te),(z,J)=>(t(),a("span",{key:J},[n("i",{style:Un({background:z.bg,borderColor:z.border}),"aria-hidden":"true"},null,4),T(e(z.label),1)]))),128)),H[1]||(H[1]=n("span",null,[n("i",{"aria-hidden":"true"}),T("Chưa có dữ liệu")],-1))])]))}}),Ql={class:"attendance-month-grid"},Zl={class:"excel-scroll",role:"region","aria-label":"Bảng chi tiết chấm công tháng, cuộn ngang để xem các ngày",tabindex:"0"},Jl={class:"excel-attendance","aria-label":"Nhân viên và ký hiệu công từng ngày"},Yl=["colspan"],na=["colspan"],ea=["datetime"],ta={class:"excel-sticky excel-stt"},la={class:"excel-sticky excel-code"},aa={class:"excel-sticky excel-name",scope:"row"},oa={class:"excel-dept"},ia=["title","onContextmenu"],sa=["aria-label","onClick"],ra={key:0},ua=["colspan"],da={class:"monthly-subtitle excel-help"},ca={class:"monthly-legend","aria-label":"Chú giải trạng thái"},ha=An({__name:"AttendanceMonthGrid",props:{rows:{},employees:{},filter:{},allowActions:{type:Boolean,default:!1}},emits:["menu","detail"],setup(l,{emit:d}){const s=l,i=d,r=m(""),h=D(()=>Me(s.rows)),f=D(()=>vl(s.employees,s.rows,s.filter)),w=D(()=>Ge(s.filter.nam,s.filter.thang)),O=D(()=>yl(s.rows,s.filter)),C=["CN","T2","T3","T4","T5","T6","T7"],N=E=>C[new Date(E+"T12:00:00Z").getUTCDay()],S=(E,A)=>h.value.get(Jn(E,A)),F=(E,A)=>{const $=S(E.maNhanVien,A);return Bn(E)+" · "+hn(A)+" · "+(($==null?void 0:$.hienThiCa)||"—")+" · "+un($).label},H=E=>({background:un(E).bg,color:un(E).text});function z(E,A){r.value=Jn(E.maNhanVien,A);const $=S(E.maNhanVien,A);$&&!un($).abnormal&&i("detail",$)}function J(E,A,$){const Q=S(E.maNhanVien,A);!He(Q,s.allowActions).length||!Q||($.preventDefault(),r.value=Jn(E.maNhanVien,A),i("menu",Q,$))}return(E,A)=>(t(),a("div",Ql,[n("div",Zl,[n("table",Jl,[n("colgroup",null,[A[0]||(A[0]=n("col",{class:"excel-number-col"},null,-1)),A[1]||(A[1]=n("col",{class:"excel-code-col"},null,-1)),A[2]||(A[2]=n("col",{class:"excel-name-col"},null,-1)),A[3]||(A[3]=n("col",{class:"excel-dept-col"},null,-1)),(t(!0),a(L,null,q(w.value,$=>(t(),a("col",{key:$,class:"excel-day-col"}))),128)),(t(!0),a(L,null,q(b(Zn),$=>(t(),a("col",{key:$.key,class:"excel-total-col"}))),128))]),n("thead",null,[n("tr",null,[A[4]||(A[4]=n("th",{rowspan:"2",class:"excel-sticky excel-stt",scope:"col"},"STT",-1)),A[5]||(A[5]=n("th",{rowspan:"2",class:"excel-sticky excel-code",scope:"col"},"Mã nhân viên",-1)),A[6]||(A[6]=n("th",{rowspan:"2",class:"excel-sticky excel-name",scope:"col"},"Họ và tên",-1)),A[7]||(A[7]=n("th",{rowspan:"2",class:"excel-dept",scope:"col"},"Bộ phận",-1)),n("th",{colspan:w.value.length,scope:"colgroup"}," Ngày công tháng "+e(String(l.filter.thang).padStart(2,"0"))+"/"+e(l.filter.nam),9,Yl),n("th",{colspan:b(Zn).length,scope:"colgroup"},"Tổng trong tháng",8,na)]),n("tr",null,[(t(!0),a(L,null,q(w.value,$=>(t(),a("th",{key:$,scope:"col",class:mn({"excel-weekend":N($)==="CN"||N($)==="T7"})},[n("time",{datetime:$},e(Number($.slice(-2))),9,ea),n("small",null,e(N($)),1)],2))),128)),(t(!0),a(L,null,q(b(Zn),$=>(t(),a("th",{key:$.key,scope:"col"},e($.label),1))),128))])]),n("tbody",null,[(t(!0),a(L,null,q(f.value,($,Q)=>(t(),a("tr",{key:$.maNhanVien},[n("td",ta,e(Q+1),1),n("td",la,e($.maNhanVien),1),n("th",aa,e(b(Bn)($)),1),n("td",oa,e($.tenBoPhan||$.maBoPhan||"—"),1),(t(!0),a(L,null,q(w.value,R=>{var Y;return t(),a("td",{key:R,class:mn(["excel-attendance-cell",{"excel-selected":r.value===b(Jn)($.maNhanVien,R)}]),style:Un(H(S($.maNhanVien,R))),title:F($,R),onContextmenu:G=>J($,R,G)},[n("button",{type:"button",class:"excel-cell-symbol","aria-label":F($,R),onClick:G=>z($,R)},e(((Y=S($.maNhanVien,R))==null?void 0:Y.hienThiCa)||"—"),9,sa)],46,ia)}),128)),(t(!0),a(L,null,q(b(Zn),R=>{var Y;return t(),a("td",{key:R.key,class:"excel-total"},e(b(ue)(((Y=O.value.get($.maNhanVien))==null?void 0:Y[R.key])??0)),1)}),128))]))),128)),f.value.length?P("",!0):(t(),a("tr",ra,[n("td",{colspan:w.value.length+4+b(Zn).length,class:"excel-empty"}," Không có nhân viên theo bộ lọc. ",8,ua)]))])])]),n("p",da,e(f.value.length)+" nhân viên · Ô hiển thị ký hiệu công/nghỉ phép. Nhấn chuột phải vào ô công bất thường để xem chức năng có thể sử dụng. ",1),n("div",ca,[(t(!0),a(L,null,q(b(te),($,Q)=>(t(),a("span",{key:Q},[n("i",{style:Un({background:$.bg,borderColor:$.border}),"aria-hidden":"true"},null,4),T(e($.label),1)]))),128)),A[8]||(A[8]=n("span",null,[n("i",{"aria-hidden":"true"}),T("Chưa có dữ liệu")],-1))])]))}});function je(l){if((l==null?void 0:l.isResults)!==!0||l.data==null)throw new Error((l==null?void 0:l.message)||"Không nhận được dữ liệu chấm công hợp lệ.");return l.data}const Xe="maNhanVien ho tenDem ten maBoPhan tenBoPhan",We="thang nam tuNgay denNgay trangThai ngayChot",pa=Xe+" "+We+" ngaySinh gioiTinh soNgayCoDuLieuCong soNgayDuLog soNgayKhongLog soNgayCoCong tongSoPhutLamViecThucTe tongSoPhutDiTre tongSoPhutVeSom soNgayDiTre soNgayVeSom tongSoPhutTangCa soNgayQuaDem tongCongHopLe tongNgayNghi tongNgayNghiCoLuong tongNgayNghiKhongLuong tongCongHuongLuong",ga=Xe+" "+We+" maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong";function ve(l){if(!Number.isInteger(l.thang)||l.thang<1||l.thang>12||!Number.isInteger(l.nam)||l.nam<100||l.nam>9998)throw new Error("Tháng hoặc năm không hợp lệ.")}async function ma(l){ve(l);const d=new URL("/api/bang-cham-cong/export-excel",new URL("https://hrmsapi-crc3crfdegesbper.westus3-01.azurewebsites.net/graphql",window.location.origin));d.searchParams.set("thang",String(l.thang)),d.searchParams.set("nam",String(l.nam)),l.maNhanVien&&d.searchParams.set("manhanvien",l.maNhanVien),l.maBoPhan&&d.searchParams.set("mabophan",l.maBoPhan);const s=`BangChamCong_${l.nam}_${String(l.thang).padStart(2,"0")}.xlsx`;return Tt(async()=>{var N,S;const i=await fetch(d,{method:"GET",credentials:"include",headers:{Authorization:`Bearer ${ct.get()}`,Accept:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});if(i.status===401)throw new ht(401);const r=i.headers.get("content-type")||"";if(!i.ok||r.toLowerCase().includes("json")){const F=await i.json().catch(()=>null);throw new Error((F==null?void 0:F.message)||(F==null?void 0:F.detail)||(F==null?void 0:F.title)||`Không thể xuất Excel (HTTP ${i.status}).`)}const h=await i.blob();if(!h.size)throw new Error("Máy chủ trả về tệp Excel trống.");const f=i.headers.get("content-disposition")||"",w=(N=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec(f))==null?void 0:N[1],O=/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(f);let C=(O==null?void 0:O[1])||((S=O==null?void 0:O[2])==null?void 0:S.trim())||s;if(w)try{C=decodeURIComponent(w.trim())}catch{}return C=C.replace(/[/\\]/g,"_"),{blob:h,filename:C}})}function Qe(l){return ve(l),"thang:"+l.thang+",nam:"+l.nam+",maBoPhan:"+JSON.stringify(l.maBoPhan||null)}async function va(l){const{data:d}=await le.query({query:Hn("query BangCongThang { bangCongThang("+Qe(l)+"){isResults message data{"+pa+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),s=je(d==null?void 0:d.bangCongThang);if(!Array.isArray(s))throw new Error("Báo cáo tháng không đúng định dạng.");return s.filter(Boolean)}async function Le(l){const{data:d}=await le.query({query:Hn("query BangTongHopNgay { bangTongHopNgay("+Qe(l)+",maNhanVien:"+JSON.stringify(l.maNhanVien)+"){isResults message data{"+ga+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),s=je(d==null?void 0:d.bangTongHopNgay);if(!Array.isArray(s))throw new Error("Công ngày không đúng định dạng.");const i=s.filter(Boolean);return Me(i,l.maNhanVien),i}async function Ze(l){const d=await Ne({nam:l.nam,thang:l.thang,trangThai:null});if(d.length!==1)throw new Error("Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.");if(d[0].trangThai!=="O")throw new Error("Chỉ tính công khi kỳ đang mở.");return d[0]}async function ya(l,d){if(!me().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const s={...d.filter};if(ve(s),l!=="day"&&(s.maNhanVien||s.maBoPhan))throw new Error("Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.");const i=await Ze(s),r=l==="day"&&d.day?Pn(d.day.ngayChamCong):void 0;if(l==="day"&&(!r||r<Pn(i.tuNgay)||r>Pn(i.denNgay)))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return{kind:l,context:{filter:s},periodId:de(i.id),date:r,scope:["Kỳ: "+s.thang+"/"+s.nam,r?"Ngày: "+hn(r):"Phạm vi: toàn kỳ đã chọn","Nhân viên: tất cả","Bộ phận: tất cả"]}}async function ba(l){if(!me().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const d=await Ze(l.context.filter);if(de(d.id)!==l.periodId)throw new Error("Kỳ công đã thay đổi.");if(l.kind==="day"){const s=l.date;if(!s||s<Pn(d.tuNgay)||s>Pn(d.denNgay))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return xe(l.periodId,{kind:"day",date:s})}return xe(l.periodId,{kind:l.kind})}const fa=`.monthly-page {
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
.monthly-summary tbody tr:hover td {
  background: #f0f7f3;
}
.monthly-summary .monthly-empty {
  white-space: normal;
}
@media (max-width: 700px) {
  .monthly-summary th:first-child,
  .monthly-summary td:first-child {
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
`,xa=["aria-busy"],ka={class:"monthly-heading"},Ca={key:0,class:"monthly-actions"},wa=["disabled"],Na=["value"],Ta=["disabled"],$a={key:0},Pa=["disabled"],Va=["value"],Sa={key:1,class:"employee-filter"},_a={key:0,class:"monthly-error",role:"alert"},Ba={key:1,class:"monthly-error",role:"alert"},Ea={key:2,class:"monthly-error",role:"alert"},Da={key:3,class:"monthly-notice"},La={key:4,class:"monthly-notice",role:"status"},Aa={key:0,class:"monthly-loading",role:"status"},Ra={key:1,class:"monthly-empty"},Fa={class:"monthly-error",role:"alert"},za={class:"monthly-toolbar"},Ia={class:"monthly-subtitle"},Oa={class:"monthly-columns"},Ka={class:"monthly-column-options"},Ua=["onUpdate:modelValue"],qa={class:"monthly-table-scroll monthly-summary-scroll",role:"region","aria-label":"Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},Ma={class:"monthly-summary"},Ha=["onClick"],Ga={key:0},ja=["colspan"],Xa={class:"monthly-toolbar"},Wa={class:"monthly-subtitle"},Qa={key:0,class:"monthly-empty",role:"status"},Za={key:1,class:"monthly-empty"},Ja={class:"monthly-error",role:"alert"},Ya={class:"monthly-toolbar"},no={class:"monthly-workflow"},eo={key:0,class:"monthly-error",role:"alert"},to={key:1,class:"monthly-empty",role:"status"},lo={key:2,class:"monthly-error",role:"alert"},ao={class:"monthly-metrics"},oo={key:0},io={key:1},so={class:"monthly-close-actions"},ro={key:0,role:"status"},uo={key:1,role:"status"},co={key:2,role:"status"},ho={key:3,role:"status"},po={key:0},go=["disabled"],mo={key:0,class:"monthly-empty",role:"status"},vo={key:1,class:"monthly-error",role:"alert"},yo={key:0},bo={key:0,role:"status"},fo={key:1,class:"monthly-error",role:"alert"},xo={key:0,class:"monthly-subtitle"},ko={key:1},Co=["disabled"],wo={key:3,"aria-live":"polite"},No=["role"],To={key:0},$o=An({__name:"MonthlyAttendancePage",setup(l){const d=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=ee({thang:Number(d.find(p=>p.type==="month").value),nam:Number(d.find(p=>p.type==="year").value),maBoPhan:null,maNhanVien:null}),i=m({...s}),r=m(!1),h=m(""),f=ke(),w=[{value:"attendance",label:"Bảng chấm công tháng",icon:"pi pi-table"},{value:"check",label:"Kiểm tra công",icon:"pi pi-search"},{value:"close",label:"Chốt công",icon:"pi pi-lock"}],O=()=>f.query.tab==="check"||f.query.tab==="close"?f.query.tab:"attendance",C=m(O()),N=m("summary"),S=D(()=>C.value==="close"?null:C.value==="check"?"daily":N.value);Tn(()=>f.query.tab,()=>{C.value=O()});const F=me(),H=D(()=>F.can("attendance","update")),z=m([]),J=m(""),E=m(!1),A=D(()=>[...new Map(z.value.filter(p=>p.maBoPhan).map(p=>[p.maBoPhan,{code:p.maBoPhan,label:p.tenBoPhan||p.maBoPhan}])).values()].sort((p,o)=>p.label.localeCompare(o.label,"vi"))),$=D(()=>z.value.filter(p=>!s.maBoPhan||p.maBoPhan===s.maBoPhan).map(p=>({...p,label:p.maNhanVien+" · "+Bn(p)}))),Q=m([]),R=m([]),Y=m(!1),G=m(""),K=m(null),pn=m(""),an=m(!1),sn=m(""),dn=m(""),xn=D(()=>Q.value.filter(p=>!i.value.maNhanVien||p.maNhanVien===i.value.maNhanVien)),bn=ee(ml.map(p=>({...p}))),kn=D(()=>bn.filter(p=>p.visible)),Z=D(()=>String(i.value.thang).padStart(2,"0")+"/"+i.value.nam),Rn=ft(),en=m(!1),k=m(!1),c=m(!1),x=m(""),M=m(""),U=D(()=>s.nam!==i.value.nam||s.thang!==i.value.thang),V=D(()=>{var p;return Rn.canClose.value&&!U.value&&!an.value&&((p=K.value)==null?void 0:p.trangThai)==="O"}),v=D(()=>{var p;return[i.value.maBoPhan?((p=A.value.find(({code:o})=>o===i.value.maBoPhan))==null?void 0:p.label)||i.value.maBoPhan:"Tất cả bộ phận",i.value.maNhanVien?"Nhân viên "+i.value.maNhanVien:"Tất cả nhân viên"].join(" · ")}),I=p=>p?new Date(p).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"}):"—",X=m(!1),j=m(!1),Vn=m(""),Sn=m(!1),Gn=D(()=>{var p;return H.value&&!X.value&&!j.value&&((p=K.value)==null?void 0:p.trangThai)==="O"}),Fn=m(!1),En=m(!1),zn=m(""),_n=m([]),In=m(),On=m({...i.value}),_=m(),u=m(null),y=m(),on=m(!1),Cn=m(),vn=m(!1),Dn=m(),Ln=m(""),Nn=m(),ae=m(!1);let jn=0,oe=0,Xn=0,ln=!1;const ce=new Set,Ye=p=>JSON.stringify(p);async function Pe(){E.value=!0,J.value="";try{const p=await Nt.list(null);ln||(z.value=p.map(o=>({maNhanVien:o.maNhanVien,ho:o.ho,tenDem:o.tenDem,ten:o.ten,hoTen:o.hoTen,maBoPhan:o.maBoPhan,tenBoPhan:o.tenBoPhan})))}catch(p){ln||(J.value=cn(p))}finally{ln||(E.value=!1)}}async function ie(){const p=++oe;K.value=null,pn.value="",an.value=!0;try{const o=await Ne({nam:i.value.nam,thang:i.value.thang,trangThai:null});if(p!==oe||ln)return;o.length===1?K.value=o[0]:pn.value=o.length?"Có nhiều kỳ cho tháng này.":"Chưa có kỳ chấm công cho tháng này."}catch(o){p===oe&&!ln&&(pn.value=cn(o))}finally{p===oe&&!ln&&(an.value=!1)}}function nt(){!V.value||X.value||j.value||en.value||(x.value="",c.value=!1,k.value=!0)}async function et(){const p=K.value;if(!(!p||!V.value||!k.value||!c.value||X.value||j.value||en.value)){en.value=!0,x.value="";try{const o=await kt(p.id,"close","O");if(ln)return;K.value=o,k.value=!1,Vn.value="Đã chốt kỳ chấm công "+p.maKy+".",sn.value="",dn.value=""}catch(o){if(ln)return;k.value=!1,x.value=cn(o),c.value=!1,sn.value="",dn.value="",await ie()}finally{ln||(en.value=!1)}}}pt(()=>!en.value),gt(()=>!en.value);async function Kn(p=!1){const o=++jn,g={...i.value},W=S.value;if(G.value="",!W){Y.value=!1;return}const yn=Ye(g);if(!p&&(W==="summary"?sn.value:dn.value)===yn){Y.value=!1;return}Y.value=!0;try{if(W==="summary"){const wn=await va(g);o===jn&&!ln&&(Q.value=wn,sn.value=yn)}else{const wn=await Le(g);o===jn&&!ln&&(R.value=wn,dn.value=yn)}}catch(wn){o===jn&&!ln&&(G.value=cn(wn),W==="summary"?(Q.value=[],sn.value=""):(R.value=[],dn.value=""))}finally{o===jn&&!ln&&(Y.value=!1)}}function tt(){if(!(X.value||j.value||en.value)){M.value="";try{const p=C.value==="close",o=p?{...i.value,nam:s.nam,thang:s.thang}:{...s};if(ve(o),!p&&o.maNhanVien&&!$.value.some(g=>g.maNhanVien===o.maNhanVien))throw new Error("Nhân viên không thuộc bộ phận đã chọn.");i.value=o,x.value="",h.value="",sn.value="",dn.value="",u.value=null,Fn.value=!1,on.value=!1,Vn.value="",ie(),Kn(!0)}catch(p){M.value=cn(p)}}}async function lt(){if(!(r.value||X.value||j.value)){r.value=!0,h.value="";try{const{blob:p,filename:o}=await ma({...i.value});if(ln)return;const g=URL.createObjectURL(p),W=document.createElement("a");W.href=g,W.download=o,document.body.append(W);try{W.click()}finally{W.remove(),setTimeout(()=>URL.revokeObjectURL(g),1e3)}}catch(p){ln||(h.value=cn(p))}finally{ln||(r.value=!1)}}}Tn(()=>s.maBoPhan,()=>{s.maNhanVien&&!$.value.some(p=>p.maNhanVien===s.maNhanVien)&&(s.maNhanVien=null)}),Tn(S,()=>{Kn()}),Tn([C,N],()=>{u.value=null,on.value=!1,M.value=""});async function at(p){const o=++Xn;In.value=p,On.value={...i.value,maNhanVien:p.maNhanVien},Fn.value=!0,En.value=!0,zn.value="",_n.value=[];try{const g=await Le({...On.value});o===Xn&&!ln&&(_n.value=g)}catch(g){o===Xn&&!ln&&(zn.value=cn(g))}finally{o===Xn&&!ln&&(En.value=!1)}}Tn(Fn,p=>{p||++Xn});async function ot(){if(!_.value||En.value||zn.value||!_n.value.length)return;const p=document.createElement("iframe");p.title="Bản in phiếu chấm công",p.style.cssText="position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;",document.body.append(p),ce.add(p);const o=p.contentDocument,g=p.contentWindow;if(!o||!g){p.remove(),ce.delete(p);return}o.open(),o.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>'),o.close();const W=o.createElement("style");W.textContent=fa,o.head.append(W),o.body.append(o.importNode(_.value,!0));const yn=()=>{p.remove(),ce.delete(p)};g.addEventListener("afterprint",yn,{once:!0});try{if(await o.fonts.ready,ln){yn();return}g.focus(),g.print()}catch(wn){Vn.value="Không mở được hộp thoại in: "+cn(wn),yn()}setTimeout(yn,6e4)}async function it(p,o){var wn,se;if(!He(p,Gn.value).length)return;const g=o.currentTarget instanceof HTMLElement?o.currentTarget.getBoundingClientRect():null,W=o.type==="click"&&o.detail===0&&g?g.left:o.clientX,yn=o.type==="click"&&o.detail===0&&g?g.bottom:o.clientY;u.value={row:p,x:Math.max(10,Math.min(W,window.innerWidth-270)),y:Math.max(10,Math.min(yn,window.innerHeight-270))},await vt(),(se=(wn=y.value)==null?void 0:wn.querySelector("button:not(:disabled)"))==null||se.focus()}function st(p){Cn.value=p,on.value=!0,u.value=null}function Ve(p){var o,g;if(p.key==="Escape"&&(u.value=null),u.value&&["ArrowDown","ArrowUp","Home","End"].includes(p.key)){p.preventDefault();const W=Array.from(((o=y.value)==null?void 0:o.querySelectorAll("button:not(:disabled)"))||[]);if(!W.length)return;const yn=W.indexOf(document.activeElement);(g=W[p.key==="Home"?0:p.key==="End"?W.length-1:(yn+(p.key==="ArrowDown"?1:W.length-1))%W.length])==null||g.focus()}}function Wn(){u.value=null}async function Se(p,o){if(X.value||j.value||!H.value)return;const g={filter:{...i.value},day:o};u.value=null,Dn.value=void 0,Nn.value=void 0,Sn.value=!1,ae.value=!1,Ln.value="",vn.value=!0,j.value=!0;try{const W=await ya(p,g);ln||(Dn.value=W)}catch(W){ln||(Ln.value=cn(W))}finally{ln||(j.value=!1)}}async function rt(){if(!Dn.value||Sn.value||X.value||!ae.value||Nn.value||!H.value)return;const p=Dn.value;X.value=!0,Ln.value="";try{const o=await ba(p);if(ln)return;Nn.value=o,sn.value="",dn.value="",o.isResults&&(Vn.value=o.message),await Promise.allSettled([Kn(!0),ie()])}catch(o){ln||(Sn.value=!0,Ln.value=cn(o)+" Kết quả ghi có thể chưa xác định; hãy kiểm tra lại dữ liệu trước khi tính lại.")}finally{ln||(X.value=!1)}}async function ut(){if(!(!Dn.value||X.value)){X.value=!0;try{if(await Kn(!0),G.value){Ln.value=G.value;return}Sn.value=!1,Ln.value="Đã tải lại dữ liệu. Kiểm tra kết quả trước khi quyết định gửi lại yêu cầu."}catch(p){Ln.value=cn(p)}finally{X.value=!1}}}return Ce(()=>{Promise.allSettled([Pe(),ie(),Kn()]),document.addEventListener("click",Wn),document.addEventListener("keydown",Ve),window.addEventListener("resize",Wn),window.addEventListener("scroll",Wn,!0)}),we(()=>{ln=!0,++jn,++Xn,++oe,document.removeEventListener("click",Wn),document.removeEventListener("keydown",Ve),window.removeEventListener("resize",Wn),window.removeEventListener("scroll",Wn,!0),ce.forEach(p=>p.remove())}),(p,o)=>(t(),a("section",{class:"monthly-page","aria-busy":X.value||en.value},[n("header",ka,[n("div",null,[o[21]||(o[21]=n("h1",null,"Bảng chấm công tháng",-1)),n("p",null,[T(" Tháng "+e(Z.value),1),K.value?(t(),a(L,{key:0},[T(" · "+e(b(ze)[K.value.trangThai]||K.value.trangThai)+" · "+e(b(hn)(K.value.tuNgay))+" – "+e(b(hn)(K.value.denNgay)),1),K.value.ngayChot?(t(),a(L,{key:0},[T(" · Chốt: "+e(b(hn)(K.value.ngayChot)),1)],64)):P("",!0)],64)):P("",!0)])]),C.value==="attendance"?(t(),a("div",Ca,[B(nn,{label:"Xuất Excel",icon:"pi pi-file-excel",severity:"success",outlined:"",loading:r.value,disabled:r.value||X.value||j.value,onClick:lt},null,8,["loading","disabled"]),B(nn,{label:"Chấm công tháng",icon:"pi pi-calculator",disabled:!H.value||X.value||j.value,onClick:o[0]||(o[0]=g=>Se("month"))},null,8,["disabled"])])):P("",!0)]),n("form",{class:mn(["monthly-filters",{"monthly-period-filters":C.value==="close"}]),onSubmit:Mn(tt,["prevent"])},[n("label",null,[o[22]||(o[22]=T("Tháng",-1)),rn(n("select",{"onUpdate:modelValue":o[1]||(o[1]=g=>s.thang=g),disabled:X.value||j.value||en.value},[(t(),a(L,null,q(12,g=>n("option",{key:g,value:g},"Tháng "+e(g),9,Na)),64))],8,wa),[[$n,s.thang,void 0,{number:!0}]])]),n("label",null,[o[23]||(o[23]=T("Năm",-1)),rn(n("input",{"onUpdate:modelValue":o[2]||(o[2]=g=>s.nam=g),type:"number",min:"100",max:"9998",required:"",disabled:X.value||j.value||en.value},null,8,Ta),[[qn,s.nam,void 0,{number:!0}]])]),C.value!=="close"?(t(),a("label",$a,[o[25]||(o[25]=T("Bộ phận",-1)),rn(n("select",{"onUpdate:modelValue":o[3]||(o[3]=g=>s.maBoPhan=g),disabled:X.value||j.value||E.value},[o[24]||(o[24]=n("option",{value:null},"Tất cả bộ phận",-1)),(t(!0),a(L,null,q(A.value,g=>(t(),a("option",{key:g.code,value:g.code},e(g.label),9,Va))),128))],8,Pa),[[$n,s.maBoPhan]])])):P("",!0),C.value!=="close"?(t(),a("label",Sa,[o[26]||(o[26]=T("Nhân viên",-1)),B(b(wt),{modelValue:s.maNhanVien,"onUpdate:modelValue":o[4]||(o[4]=g=>s.maNhanVien=g),options:$.value,"option-label":"label","option-value":"maNhanVien",filter:"","show-clear":"",placeholder:"Tất cả / tìm mã hoặc họ tên",disabled:X.value||j.value||E.value,loading:E.value,"aria-label":"Chọn nhân viên"},null,8,["modelValue","options","disabled","loading"])])):P("",!0),B(nn,{type:"submit",label:"Áp dụng",icon:"pi pi-filter",disabled:X.value||j.value||en.value},null,8,["disabled"])],34),M.value?(t(),a("p",_a,e(M.value),1)):P("",!0),C.value==="attendance"&&h.value?(t(),a("p",Ba,e(h.value),1)):P("",!0),C.value!=="close"&&J.value?(t(),a("p",Ea,[T(" Không tải được danh mục: "+e(J.value)+" ",1),n("button",{type:"button",onClick:Pe},"Thử lại")])):P("",!0),C.value==="attendance"&&pn.value?(t(),a("p",Da,e(pn.value),1)):P("",!0),Vn.value?(t(),a("p",La,e(Vn.value),1)):P("",!0),B(b(De),{value:C.value,"onUpdate:value":o[9]||(o[9]=g=>C.value=g),class:"monthly-sheet monthly-workflow-tabs",scrollable:""},{default:tn(()=>[B(b(Be),{"aria-label":"Nghiệp vụ chấm công tháng"},{default:tn(()=>[(t(),a(L,null,q(w,g=>B(b(be),{key:g.value,value:g.value,disabled:en.value&&g.value!=="close"},{default:tn(()=>[n("i",{class:mn(g.icon),"aria-hidden":"true"},null,2),T(" "+e(g.label),1)]),_:2},1032,["value","disabled"])),64))]),_:1}),B(b(Ee),null,{default:tn(()=>[B(b(re),{value:"attendance"},{default:tn(()=>[B(b(De),{value:N.value,"onUpdate:value":o[6]||(o[6]=g=>N.value=g),scrollable:""},{default:tn(()=>[B(b(Be),{"aria-label":"Dạng hiển thị công tháng"},{default:tn(()=>[B(b(be),{value:"summary"},{default:tn(()=>[...o[27]||(o[27]=[T("Tổng hợp công tháng",-1)])]),_:1}),B(b(be),{value:"daily"},{default:tn(()=>[...o[28]||(o[28]=[T("Chi tiết công tháng",-1)])]),_:1})]),_:1}),B(b(Ee),null,{default:tn(()=>[Y.value?(t(),a("div",Aa,[(t(),a(L,null,q(4,g=>n("span",{key:g})),64)),o[29]||(o[29]=n("p",null,"Đang tải dữ liệu công tháng…",-1))])):G.value?(t(),a("div",Ra,[n("p",Fa,e(G.value),1),B(nn,{label:"Thử lại",onClick:o[5]||(o[5]=g=>Kn(!0))})])):P("",!0),B(b(re),{value:"summary"},{default:tn(()=>[rn(n("section",null,[n("div",za,[n("div",null,[n("h2",null,"Tổng hợp tháng "+e(Z.value),1),n("p",Ia,e(xn.value.length)+" nhân viên · Nhấn họ tên để xem và in phiếu ",1)]),n("details",Oa,[o[30]||(o[30]=n("summary",null,"Chọn cột hiển thị",-1)),n("div",Ka,[(t(!0),a(L,null,q(bn,g=>(t(),a("label",{key:g.key},[rn(n("input",{"onUpdate:modelValue":W=>g.visible=W,type:"checkbox"},null,8,Ua),[[ye,g.visible]]),T(e(g.label),1)]))),128))])])]),n("div",qa,[n("table",Ma,[n("colgroup",null,[o[31]||(o[31]=n("col",{class:"summary-code-col"},null,-1)),o[32]||(o[32]=n("col",{class:"summary-name-col"},null,-1)),o[33]||(o[33]=n("col",{class:"summary-dept-col"},null,-1)),(t(!0),a(L,null,q(kn.value,g=>(t(),a("col",{key:g.key,class:"summary-data-col"}))),128))]),n("thead",null,[n("tr",null,[o[34]||(o[34]=n("th",{scope:"col"},"Mã nhân viên",-1)),o[35]||(o[35]=n("th",{scope:"col"},"Họ và tên",-1)),o[36]||(o[36]=n("th",{scope:"col"},"Bộ phận",-1)),(t(!0),a(L,null,q(kn.value,g=>(t(),a("th",{key:g.key,scope:"col"},e(g.label),1))),128))])]),n("tbody",null,[(t(!0),a(L,null,q(xn.value,g=>(t(),a("tr",{key:g.maNhanVien},[n("td",null,e(g.maNhanVien),1),n("td",null,[n("button",{type:"button",class:"monthly-name",onClick:W=>at(g)},e(b(Bn)(g)),9,Ha)]),n("td",null,e(g.tenBoPhan||g.maBoPhan||"—"),1),(t(!0),a(L,null,q(kn.value,W=>(t(),a("td",{key:W.key},e(b(ue)(g[W.key],W.hours)),1))),128))]))),128)),xn.value.length?P("",!0):(t(),a("tr",Ga,[n("td",{colspan:kn.value.length+3},[...o[37]||(o[37]=[n("div",{class:"monthly-empty"}," Không có dữ liệu công tháng theo bộ lọc. ",-1)])],8,ja)]))])])])],512),[[_e,C.value==="attendance"&&N.value==="summary"&&!Y.value&&!G.value]])]),_:1}),B(b(re),{value:"daily"},{default:tn(()=>[rn(n("section",null,[n("div",Xa,[n("div",null,[n("h2",null,"Chi tiết công tháng "+e(Z.value),1),n("p",Wa," Danh sách nhân viên · Các cột ngày 1–"+e(new Date(i.value.nam,i.value.thang,0).getDate())+" · Ký hiệu công và nghỉ phép ",1)])]),B(ha,{rows:R.value,employees:z.value,filter:i.value,"allow-actions":Gn.value,onMenu:it,onDetail:st},null,8,["rows","employees","filter","allow-actions"])],512),[[_e,C.value==="attendance"&&N.value==="daily"&&!Y.value&&!G.value]])]),_:1})]),_:1})]),_:1},8,["value"])]),_:1}),B(b(re),{value:"check"},{default:tn(()=>[C.value==="check"&&Y.value?(t(),a("p",Qa," Đang tải dữ liệu công ngày… ")):C.value==="check"&&G.value?(t(),a("div",Za,[n("p",Ja,e(G.value),1),B(nn,{label:"Thử lại",onClick:o[7]||(o[7]=g=>Kn(!0))})])):C.value==="check"?(t(),fn(_l,{key:2,rows:R.value,month:Z.value,scope:v.value,busy:X.value||j.value,onRefresh:o[8]||(o[8]=g=>Kn(!0))},null,8,["rows","month","scope","busy"])):P("",!0)]),_:1}),B(b(re),{value:"close"},{default:tn(()=>[n("div",Ya,[n("div",null,[n("h2",null,"Chốt công tháng "+e(Z.value),1),o[38]||(o[38]=n("p",{class:"monthly-subtitle"},"Phạm vi: tất cả bộ phận và nhân viên trong kỳ.",-1))]),B(nn,{label:"Tải lại kỳ",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:an.value||en.value,onClick:ie},null,8,["disabled"])]),n("div",no,[x.value?(t(),a("p",eo,e(x.value),1)):P("",!0),an.value?(t(),a("p",to,"Đang tải kỳ chấm công…")):pn.value?(t(),a("p",lo,e(pn.value),1)):K.value?(t(),a(L,{key:3},[n("dl",ao,[n("div",null,[o[39]||(o[39]=n("dt",null,"Mã kỳ",-1)),n("dd",null,e(K.value.maKy),1)]),n("div",null,[o[40]||(o[40]=n("dt",null,"Khoảng ngày",-1)),n("dd",null,e(b(hn)(K.value.tuNgay))+" – "+e(b(hn)(K.value.denNgay)),1)]),n("div",null,[o[41]||(o[41]=n("dt",null,"Trạng thái",-1)),n("dd",null,[B(xt,{status:K.value.trangThai},null,8,["status"])])]),K.value.ngayChot?(t(),a("div",oo,[o[42]||(o[42]=n("dt",null,"Đã chốt lúc",-1)),n("dd",null,e(I(K.value.ngayChot)),1)])):P("",!0),K.value.nguoiChot?(t(),a("div",io,[o[43]||(o[43]=n("dt",null,"Người chốt",-1)),n("dd",null,e(K.value.nguoiChot),1)])):P("",!0)]),n("div",so,[K.value.trangThai==="C"||K.value.trangThai==="L"?(t(),a("p",ro," Kỳ này đã hoàn tất chốt công. ")):K.value.trangThai!=="O"?(t(),a("p",uo," Chỉ có thể chốt khi kỳ đang mở. ")):b(Rn).canClose.value?U.value?(t(),a("p",ho," Áp dụng tháng và năm đã chọn trước khi chốt công. ")):(t(),a(L,{key:4},[o[44]||(o[44]=n("p",null," Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính lại công. ",-1)),B(nn,{label:"Chốt kỳ chấm công",icon:"pi pi-lock",disabled:X.value||j.value||en.value,onClick:nt},null,8,["disabled"])],64)):(t(),a("p",co," Bạn không có quyền chốt kỳ chấm công. "))])],64)):P("",!0)])]),_:1})]),_:1})]),_:1},8,["value"]),B(b(Yn),{visible:k.value,"onUpdate:visible":o[12]||(o[12]=g=>k.value=g),header:"Xác nhận chốt kỳ chấm công",modal:"",draggable:!1,closable:!en.value,"close-on-escape":!en.value,style:{width:"min(510px, calc(100vw - 28px))"}},{footer:tn(()=>[B(nn,{label:"Hủy",severity:"secondary",outlined:"",disabled:en.value,onClick:o[11]||(o[11]=g=>k.value=!1)},null,8,["disabled"]),B(nn,{label:"Xác nhận chốt công",icon:"pi pi-lock",loading:en.value,disabled:!V.value||!c.value||en.value,onClick:et},null,8,["loading","disabled"])]),default:tn(()=>[K.value?(t(),a("p",po,[o[45]||(o[45]=T(" Bạn sắp chốt kỳ ",-1)),n("strong",null,e(K.value.maKy),1),T(" ("+e(b(hn)(K.value.tuNgay))+" – "+e(b(hn)(K.value.denNgay))+") cho tất cả bộ phận và nhân viên. ",1)])):P("",!0),n("label",null,[rn(n("input",{"onUpdate:modelValue":o[10]||(o[10]=g=>c.value=g),type:"checkbox",disabled:en.value},null,8,go),[[ye,c.value]]),o[46]||(o[46]=T(" Tôi xác nhận chốt công cho toàn kỳ.",-1))])]),_:1},8,["visible","closable","close-on-escape"]),(t(),fn(mt,{to:"body"},[u.value&&Gn.value?(t(),a("div",{key:0,ref_key:"menuElement",ref:y,class:"monthly-context-menu",role:"menu","aria-label":"Xử lý công ngày",style:Un({left:u.value.x+"px",top:u.value.y+"px"}),onClick:o[14]||(o[14]=Mn(()=>{},["stop"]))},[n("p",null,e(b(hn)(u.value.row.ngayChamCong))+" · "+e(b(Bn)(u.value.row)),1),n("button",{role:"menuitem",type:"button",onClick:o[13]||(o[13]=g=>Se("day",u.value.row))}," Tính lại công ngày cho tất cả nhân viên ")],4)):P("",!0)])),B(b(Yn),{visible:Fn.value,"onUpdate:visible":o[16]||(o[16]=g=>Fn.value=g),modal:"",header:"Phiếu chấm công tháng",style:{width:"1080px",maxWidth:"96vw"}},{footer:tn(()=>[B(nn,{label:"Đóng",severity:"secondary",outlined:"",onClick:o[15]||(o[15]=g=>Fn.value=!1)}),B(nn,{label:"In phiếu",icon:"pi pi-print",disabled:En.value||!!zn.value||!_n.value.length,onClick:ot},null,8,["disabled"])]),default:tn(()=>{var g,W,yn,wn,se;return[En.value?(t(),a("div",mo,"Đang tải phiếu chấm công…")):zn.value?(t(),a("p",vo,e(zn.value),1)):(t(),a("div",{key:2,ref_key:"reportElement",ref:_,class:"monthly-report"},[n("h2",null," PHIẾU CHẤM CÔNG THÁNG "+e(String(On.value.thang).padStart(2,"0"))+"/"+e(On.value.nam),1),n("p",null,[n("strong",null,e(b(Bn)(In.value)),1),T(" · "+e((g=In.value)==null?void 0:g.maNhanVien)+" · "+e(((W=In.value)==null?void 0:W.tenBoPhan)||((yn=In.value)==null?void 0:yn.maBoPhan)||"—"),1)]),n("p",null," Kỳ công: "+e(b(hn)((wn=_n.value[0])==null?void 0:wn.tuNgay))+" – "+e(b(hn)((se=_n.value[0])==null?void 0:se.denNgay)),1),_n.value.length?P("",!0):(t(),a("p",yo,"Chưa có dữ liệu chấm công.")),B(Wl,{rows:_n.value,year:On.value.nam,month:On.value.thang,readonly:""},null,8,["rows","year","month"])],512))]}),_:1},8,["visible"]),B(b(Yn),{visible:vn.value,"onUpdate:visible":o[19]||(o[19]=g=>vn.value=g),modal:"",header:"Xác nhận tính công",closable:!X.value&&!j.value,"close-on-escape":!X.value&&!j.value,style:{width:"640px",maxWidth:"96vw"}},{footer:tn(()=>[B(nn,{label:"Đóng",severity:"secondary",outlined:"",disabled:X.value||j.value,onClick:o[18]||(o[18]=g=>vn.value=!1)},null,8,["disabled"]),Sn.value?(t(),fn(nn,{key:0,label:"Kiểm tra lại dữ liệu",loading:X.value,onClick:ut},null,8,["loading"])):P("",!0),Nn.value?P("",!0):(t(),fn(nn,{key:1,label:"Thực hiện tính công",icon:"pi pi-calculator",loading:X.value,disabled:Sn.value||!Dn.value||!ae.value||j.value||X.value||!H.value,onClick:rt},null,8,["loading","disabled"]))]),default:tn(()=>[j.value?(t(),a("p",bo,"Đang kiểm tra kỳ và phạm vi tính công…")):P("",!0),Ln.value?(t(),a("p",fo,e(Ln.value),1)):P("",!0),Dn.value?(t(),a(L,{key:2},[n("ul",null,[(t(!0),a(L,null,q(Dn.value.scope,g=>(t(),a("li",{key:g},e(g),1))),128))]),Nn.value?P("",!0):(t(),a("p",xo,[Dn.value.kind!=="day"?(t(),a(L,{key:0},[T(" Kết quả được lưu theo từng ngày. Nếu có lỗi, dữ liệu các ngày đã chạy vẫn được giữ. ")],64)):P("",!0)])),Nn.value?P("",!0):(t(),a("label",ko,[rn(n("input",{"onUpdate:modelValue":o[17]||(o[17]=g=>ae.value=g),type:"checkbox",disabled:X.value},null,8,Co),[[ye,ae.value]]),o[47]||(o[47]=T(" Tôi xác nhận phạm vi tính công.",-1))]))],64)):P("",!0),Nn.value?(t(),a("section",wo,[o[48]||(o[48]=n("h3",null,"Kết quả máy chủ",-1)),n("p",{class:mn({"monthly-error":!Nn.value.isResults}),role:Nn.value.isResults?"status":"alert"},[T(e(Nn.value.message)+" ",1),Nn.value.data?(t(),a(L,{key:0},[T(" · Mã kết quả: "+e(Nn.value.data.result),1)],64)):P("",!0)],10,No)])):P("",!0)]),_:1},8,["visible","closable","close-on-escape"]),B(b(Re),{visible:on.value,"onUpdate:visible":o[20]||(o[20]=g=>on.value=g),position:"right",header:"Chi tiết công ngày",style:{width:"400px",maxWidth:"95vw"}},{default:tn(()=>[Cn.value?(t(),a("p",To,e(b(Bn)(Cn.value))+" · "+e(b(hn)(Cn.value.ngayChamCong)),1)):P("",!0),o[49]||(o[49]=n("p",{class:"monthly-notice"},"Nội dung chi tiết công ngày sẽ được phát triển sau.",-1))]),_:1},8,["visible"])],8,xa))}}),Po={class:"report-export-buttons",role:"group","aria-label":"Xuất báo cáo đang chọn"},Vo=An({__name:"ReportExportButtons",props:{formats:{default:()=>[]},busy:{default:null},disabled:{type:Boolean,default:!1}},emits:["export"],setup(l,{emit:d}){const s=d;return(i,r)=>(t(),a("div",Po,[(t(),a(L,null,q(["excel","pdf"],h=>B(nn,{key:h,type:"button",label:h==="excel"?"Xuất Excel":"Xuất PDF",icon:h==="excel"?"pi pi-file-excel":"pi pi-file-pdf",severity:"secondary",outlined:"",loading:l.busy===h,disabled:l.disabled||!!l.busy||!l.formats.includes(h),title:l.formats.includes(h)?"Xuất toàn bộ kết quả theo bộ lọc đã áp dụng":"Chức năng xuất chưa khả dụng cho báo cáo này",onClick:f=>s("export",h)},null,8,["label","icon","loading","disabled","title","onClick"])),64))]))}}),Je=Te(Vo,[["__scopeId","data-v-c24745f8"]]),So=Hn`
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
`;function $e(l){var i,r;if(!Number.isInteger(l.thang)||l.thang<1||l.thang>12||!Number.isInteger(l.nam)||l.nam<1753||l.nam>9998)throw new Error("Tháng hoặc năm báo cáo không hợp lệ.");const d=((i=l.ten)==null?void 0:i.trim())||null,s=((r=l.maBoPhan)==null?void 0:r.trim())||null;if(d&&(d.length>100||[...d].some(h=>h.charCodeAt(0)<32||h.charCodeAt(0)===127)))throw new Error("Tên tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.");return{thang:l.thang,nam:l.nam,ten:d,maBoPhan:s}}async function _o(l,d=1,s=20){const i={...$e(l),pageIndex:d,pageSize:s};if(!Number.isInteger(d)||d<1||!Number.isInteger(s)||s<1||s>200)throw new Error("Thông tin phân trang báo cáo không hợp lệ.");const{data:r}=await le.query({query:So,variables:{input:i},fetchPolicy:"no-cache",errorPolicy:"none"}),h=r==null?void 0:r.diMuonVeSom;if((h==null?void 0:h.isResults)!==!0||!h.data)throw new Error((h==null?void 0:h.message)||"Không thể tải báo cáo đi muộn / về sớm.");const f=h.data;if(!Array.isArray(f.items)||!Number.isInteger(f.pageIndex)||f.pageIndex<1||!Number.isInteger(f.pageSize)||f.pageSize<1||!Number.isSafeInteger(f.totalRecords)||f.totalRecords<0||!Number.isSafeInteger(f.totalPages)||f.totalPages<0)throw new Error("Dữ liệu phân trang báo cáo không hợp lệ.");return{...f,items:f.items.filter(w=>w!==null)}}function Bo(l,d){const s=$e(l);if(d!=="excel"&&d!=="pdf")throw new Error("Định dạng xuất báo cáo không hợp lệ.");return St("/api/di-muon-ve-som/export-"+d,{...s},d,`DiMuonVeSom_${s.nam}_${String(s.thang).padStart(2,"0")}.${d==="pdf"?"pdf":"xlsx"}`)}function Eo(l){const d=l==null?void 0:l.trim().toUpperCase();if(!d)return ge.global.t("common.attendanceStatus.EMPTY");const s=`common.attendanceStatus.${d}`;return ge.global.t(ge.global.te(s)?s:"common.attendanceStatus.UNKNOWN")}function Do(){return ge.global.t("common.attendanceStatus.label")}const gn=(l,d,s,i=120,r=!1)=>({key:l,label:d,group:s,width:i,numeric:r,total:r}),Lo=[gn("code","Mã nhân viên","Nhân sự",108),gn("name","Họ và tên","Nhân sự",190),gn("departmentCode","Mã bộ phận","Đơn vị"),gn("department","Bộ phận","Đơn vị",175),gn("birthDate","Ngày sinh","Thông tin cá nhân"),gn("gender","Giới tính","Thông tin cá nhân",90),gn("period","Tháng / Năm","Chấm công"),gn("date","Ngày chấm công","Chấm công",140),gn("shiftCode","Mã ca","Ca làm việc",90),gn("shift","Tên ca","Ca làm việc",150),gn("scheduledIn","Giờ bắt đầu","Ca làm việc"),gn("scheduledOut","Giờ kết thúc","Ca làm việc"),gn("night","Ca đêm","Ca làm việc",90),gn("checkIn","Giờ vào","Thực tế"),gn("checkOut","Giờ ra","Thực tế"),gn("late","Đi trễ (phút)","Chênh lệch",120,!0),gn("early","Về sớm (phút)","Chênh lệch",120,!0),gn("status","Tình trạng","Đánh giá",150)];function Ao(){return Lo.map(l=>l.key==="status"?{...l,label:Do()}:l)}function Ae(l){return l?/^\d{4}-\d{2}-\d{2}/.test(l)?l.slice(0,10).split("-").reverse().join("/"):l:"—"}const pe=l=>Ct(l)||l||"—";function Ro(l,d,s){return l.map((i,r)=>({id:`${d}:${s}:${r}:${i.maNhanVien}:${i.ngayChamCong}:${i.maCa}`,code:i.maNhanVien,name:i.hoVaTen||i.maNhanVien,departmentCode:i.maBoPhan||"—",department:i.tenBoPhan||"—",birthDate:Ae(i.ngaySinh),gender:i.gioiTinh||"—",period:i.thang!==null&&i.nam!==null?`${i.thang}/${i.nam}`:"—",date:Ae(i.ngayChamCong),shiftCode:i.maCa||"—",shift:i.tenCa||"—",scheduledIn:pe(i.gioBatDau),scheduledOut:pe(i.gioKetThuc),night:i.tinhCaDem===null?"—":i.tinhCaDem?"Có":"Không",checkIn:pe(i.gioVao),checkOut:pe(i.gioRa),late:i.diTre,early:i.veSom,status:Eo(i.tinhTrang),statusCode:i.tinhTrang||""}))}const Fo={class:"late-early-report"},zo=["disabled"],Io=["value"],Oo={class:"report-filter-actions"},Ko={key:0,class:"report-error",role:"alert"},Uo={key:1,class:"report-error",role:"alert"},qo={class:"report-metrics"},Mo=["aria-busy"],Ho={class:"report-panel-heading"},Go={key:0,class:"report-feedback",role:"status"},jo={key:1,class:"report-error",role:"alert"},Xo={key:2,class:"report-loading",role:"status"},Wo={key:3,class:"report-error",role:"alert"},Qo={class:"report-pagination"},Zo=["disabled"],Jo=["value"],Yo=["disabled"],ni={class:"report-page-current"},ei=["disabled"],ti={key:0,class:"report-detail"},li={class:"report-detail-values"},ai=An({__name:"LateEarlyReport",setup(l){function d(){const V=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date);return V.find(v=>v.type==="year").value+"-"+V.find(v=>v.type==="month").value}const s=d(),i=ee({period:s,department:"",name:""}),r=m({...i}),h=m(1),f=m(20),w=ee({pageIndex:1,pageSize:20,totalRecords:0,totalPages:0}),O=m([]),C=m(!1),N=m(""),S=m(""),F=m([]),H=m(!1),z=m(""),J=m(null),E=m(""),A=m(""),$=m(null),Q=m(!1);let R=0,Y=0,G=!1;function K(V){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(V.period))throw new Error("Vui lòng chọn tháng báo cáo hợp lệ.");const[v,I]=V.period.split("-").map(Number);return $e({thang:I,nam:v,ten:V.name,maBoPhan:V.department})}const pn=D(()=>K(r.value)),an=D(()=>r.value.period.split("-").reverse().join("/")),sn=D(()=>{var V;return((V=F.value.find(v=>v.code===r.value.department))==null?void 0:V.name)||r.value.department||"Tất cả bộ phận"}),dn=D(()=>Ro(O.value,w.pageIndex,w.pageSize)),xn=D(()=>Ao()),bn=D(()=>dn.value.find(V=>V.id===$.value)||null),kn=D(()=>Math.max(1,w.totalPages)),Z=D(()=>(w.pageIndex-1)*w.pageSize),Rn=D(()=>[["Tổng bản ghi",C.value?"—":ne(w.totalRecords),"pi-list","Toàn bộ kết quả theo bộ lọc"],["Nhân viên / trang",C.value?"—":String(new Set(O.value.map(V=>V.maNhanVien)).size),"pi-users","Trong trang đang xem"],["Đi trễ (phút)",C.value?"—":ne(O.value.reduce((V,v)=>V+v.diTre,0)),"pi-sign-in","Tổng trên trang đang xem"],["Về sớm (phút)",C.value?"—":ne(O.value.reduce((V,v)=>V+v.veSom,0)),"pi-sign-out","Tổng trên trang đang xem"]]);async function en(){const V=++R,v=h.value,I=f.value,X={...pn.value};C.value=!0,N.value="",O.value=[],Object.assign(w,{pageIndex:v,pageSize:I,totalRecords:0,totalPages:0}),Q.value=!1;try{const j=await _o(X,v,I);if(V!==R||G)return;if(j.totalRecords>0&&j.totalPages>0&&v>j.totalPages){h.value=j.totalPages;return}O.value=j.items,Object.assign(w,{pageIndex:j.pageIndex,pageSize:j.pageSize,totalRecords:j.totalRecords,totalPages:j.totalPages})}catch(j){V===R&&!G&&(N.value=cn(j))}finally{V===R&&!G&&(C.value=!1)}}async function k(){const V=++Y;H.value=!0,z.value="";try{const v=await Ie();V===Y&&!G&&(F.value=v)}catch(v){V===Y&&!G&&(z.value=cn(v))}finally{V===Y&&!G&&(H.value=!1)}}function c(){try{const V=K(i);r.value={period:i.period,department:V.maBoPhan||"",name:V.ten||""},h.value=1,S.value="",E.value="",A.value=""}catch(V){S.value=cn(V)}}function x(){Object.assign(i,{period:s,department:"",name:""}),c()}async function M(V){if(J.value||C.value||N.value||!w.totalRecords)return;const v={...pn.value};J.value=V,E.value="",A.value="";try{const I=await Bo(v,V);if(G)return;_t(I),A.value=`Đã xuất ${V==="pdf"?"PDF":"Excel"} theo bộ lọc tháng ${String(v.thang).padStart(2,"0")}/${v.nam}.`}catch(I){G||(E.value=cn(I))}finally{G||(J.value=null)}}function U(V){$.value=V.id,Q.value=!0}return Tn(f,()=>{h.value=1},{flush:"sync"}),Tn([r,h,f],en,{immediate:!0}),Ce(k),we(()=>{G=!0,++R,++Y}),(V,v)=>(t(),a("div",Fo,[n("form",{class:"report-filters report-live-filters",onSubmit:Mn(c,["prevent"])},[n("label",null,[v[8]||(v[8]=n("span",null,[T("Kỳ báo cáo "),n("b",null,"*")],-1)),rn(n("input",{"onUpdate:modelValue":v[0]||(v[0]=I=>i.period=I),type:"month",min:"1753-01",max:"9998-12",required:""},null,512),[[qn,i.period]])]),n("label",null,[v[10]||(v[10]=n("span",null,"Bộ phận",-1)),rn(n("select",{"onUpdate:modelValue":v[1]||(v[1]=I=>i.department=I),disabled:H.value},[v[9]||(v[9]=n("option",{value:""},"Tất cả bộ phận",-1)),(t(!0),a(L,null,q(F.value,I=>(t(),a("option",{key:I.code,value:I.code},e(I.name)+" · "+e(I.code),9,Io))),128))],8,zo),[[$n,i.department]])]),n("label",null,[v[11]||(v[11]=n("span",null,"Tên nhân viên",-1)),rn(n("input",{"onUpdate:modelValue":v[2]||(v[2]=I=>i.name=I),type:"search",maxlength:"100",placeholder:"Nhập tên nhân viên…","aria-label":"Tên nhân viên báo cáo đi muộn về sớm"},null,512),[[qn,i.name]])]),n("div",Oo,[B(nn,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",onClick:x},[...v[12]||(v[12]=[n("i",{class:"pi pi-refresh"},null,-1),T("Đặt lại ",-1)])])])],32),S.value?(t(),a("p",Ko,e(S.value),1)):P("",!0),z.value?(t(),a("p",Uo,[T(" Không tải được danh mục bộ phận: "+e(z.value),1),B(nn,{type:"button",label:"Tải lại danh mục",text:"",loading:H.value,onClick:k},null,8,["loading"])])):P("",!0),n("div",qo,[(t(!0),a(L,null,q(Rn.value,(I,X)=>(t(),a("article",{key:I[0],class:mn("report-metric-"+X)},[n("div",null,[n("span",null,e(I[0]),1),n("strong",null,e(I[1]),1),n("small",null,e(I[3]),1)]),n("i",{class:mn(["pi",I[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":"report-tab-late","aria-busy":C.value},[n("div",Ho,[n("div",null,[v[16]||(v[16]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),T(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[v[13]||(v[13]=T(" Đi muộn / Về sớm ",-1)),n("span",null,"/ "+e(an.value),1)]),n("p",null,[T(e(sn.value),1),v[14]||(v[14]=n("span",null,"·",-1)),T(e(r.value.name||"Tất cả tên nhân viên"),1),v[15]||(v[15]=n("span",null,"·",-1)),T(e(w.totalRecords)+" bản ghi ",1)])]),B(Je,{formats:["excel","pdf"],busy:J.value,disabled:C.value||!!N.value||!w.totalRecords,onExport:M},null,8,["busy","disabled"])]),A.value?(t(),a("p",Go,[v[17]||(v[17]=n("i",{class:"pi pi-check-circle"},null,-1)),T(" "+e(A.value),1)])):P("",!0),E.value?(t(),a("p",jo,e(E.value),1)):P("",!0),C.value?(t(),a("p",Xo,[...v[18]||(v[18]=[n("i",{class:"pi pi-spin pi-spinner"},null,-1),T(" Đang tải báo cáo đi muộn / về sớm... ",-1)])])):N.value?(t(),a("p",Wo,[T(e(N.value),1),B(nn,{type:"button",label:"Tải lại báo cáo",text:"",onClick:en})])):(t(),fn(Oe,{key:4,columns:xn.value,rows:dn.value,"all-rows":dn.value,offset:Z.value,"sort-key":"","sort-direction":1,sortable:!1,"total-label":"TỔNG TRANG","record-count":w.totalRecords,onOpen:U},null,8,["columns","rows","all-rows","offset","record-count"])),n("div",Qo,[n("span",null,[v[19]||(v[19]=T("Hiển thị ",-1)),n("strong",null,e(dn.value.length?Z.value+1:0)+"–"+e(dn.value.length?Z.value+dn.value.length:0),1),T(" / "+e(w.totalRecords)+" bản ghi",1)]),n("div",null,[n("label",null,[v[20]||(v[20]=T("Số dòng",-1)),rn(n("select",{"onUpdate:modelValue":v[3]||(v[3]=I=>f.value=I),disabled:C.value},[(t(),a(L,null,q([10,20,50,100],I=>n("option",{key:I,value:I},e(I),9,Jo)),64))],8,Zo),[[$n,f.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:C.value||h.value<=1,onClick:v[4]||(v[4]=I=>h.value--)},[...v[21]||(v[21]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,Yo),n("span",ni,e(w.pageIndex),1),n("span",null,"/ "+e(kn.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:C.value||h.value>=kn.value,onClick:v[5]||(v[5]=I=>h.value++)},[...v[22]||(v[22]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,ei)])]),v[23]||(v[23]=n("div",{class:"report-sheet-footer"},[n("span",null,"Tổng phút tính trên trang đang xem."),n("span",null,"Excel/PDF xuất toàn bộ kết quả theo bộ lọc đã áp dụng.")],-1))],8,Mo),B(b(Yn),{visible:Q.value,"onUpdate:visible":v[7]||(v[7]=I=>Q.value=I),modal:"",header:"Chi tiết đi muộn / về sớm",style:{width:"780px",maxWidth:"95vw"}},{footer:tn(()=>[B(nn,{label:"Đóng",severity:"secondary",outlined:"",onClick:v[6]||(v[6]=I=>Q.value=!1)})]),default:tn(()=>[bn.value?(t(),a("div",ti,[n("h3",null,e(bn.value.code)+" · "+e(bn.value.name),1),n("dl",li,[(t(!0),a(L,null,q(xn.value,I=>(t(),a("div",{key:I.key},[n("dt",null,e(I.label),1),n("dd",null,e(bn.value[I.key]),1)]))),128))])])):P("",!0)]),_:1},8,["visible"])]))}}),oi={class:"attendance-reports"},ii={class:"reports-heading"},si={key:0,class:"reports-prototype"},ri={class:"report-tabs",role:"tablist","aria-label":"Loại báo cáo chấm công"},ui=["id","tabindex","aria-selected","onClick","onKeydown"],di={class:"report-tab-icon"},ci={class:"report-tab-number"},hi={class:"report-filter-actions"},pi={class:"report-period-note"},gi={key:0,class:"report-error",role:"alert"},mi={class:"report-metrics"},vi=["aria-labelledby"],yi={class:"report-panel-heading"},bi={class:"report-heading-exports"},fi={class:"report-table-tools"},xi={class:"report-search"},ki=["value"],Ci={key:0,class:"report-feedback",role:"status"},wi={class:"report-pagination"},Ni=["disabled"],Ti={class:"report-page-current"},$i=["disabled"],Pi={class:"report-sheet-footer"},Vi={key:1,class:"report-legend"},Si={key:2,class:"report-explanation"},_i={key:3,class:"report-explanation"},Bi={key:0,class:"report-detail"},Ei={class:"report-detail-person"},Di={class:"report-detail-values"},Li={class:"report-detail-caption"},Ai={class:"report-detail-scroll"},Ri={class:"report-detail-table"},Fi=An({__name:"AttendanceReportsPage",setup(l){const d=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=d.find(k=>k.type==="year").value+"-"+d.find(k=>k.type==="month").value,i=ee({period:s,department:""}),r=m({...i}),h=m("monthly"),f=m(""),w=m(""),O=m(1),C=m(20),N=m({key:"",direction:1}),S=m(null),F=m(!1),H=m(""),z=m(""),J=D(()=>Pt(h.value,r.value.period)),E=D(()=>Qn.find(k=>k.key===h.value)),A=D(()=>r.value.period.split("-").reverse().join("/")),$=D(()=>({monthly:[{value:"issues",label:"Có bất thường"}],late:[{value:"late",label:"Đi muộn"},{value:"early",label:"Về sớm"}],overtime:[{value:"pendingOt",label:"Có giờ chờ duyệt"},{value:"approved",label:"Đã duyệt toàn bộ"}],anomaly:[{value:"Chờ xử lý",label:"Chờ xử lý"},{value:"Đã giải trình",label:"Đã giải trình"}],payroll:[{value:"Cần đối soát",label:"Cần đối soát"},{value:"Đã đối soát",label:"Đã đối soát"}]})[h.value]),Q=k=>k.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLocaleLowerCase("vi"),R=D(()=>J.value.rows.filter(k=>r.value.department&&k.department!==r.value.department||f.value&&!Q(k.name+" "+k.code).includes(Q(f.value.trim()))?!1:w.value?["issues","late","early","pendingOt"].includes(w.value)?Number(k[w.value])>0:w.value==="approved"?k.pendingOt===0:k.status===w.value:!0)),Y=D(()=>[...R.value].sort((k,c)=>{if(!N.value.key)return 0;const x=k[N.value.key],M=c[N.value.key];return(typeof x=="number"&&typeof M=="number"?x-M:String(x).localeCompare(String(M),"vi"))*N.value.direction})),G=D(()=>Math.max(1,Math.ceil(Y.value.length/C.value))),K=D(()=>(O.value-1)*C.value),pn=D(()=>Y.value.slice(K.value,K.value+C.value)),an=D(()=>{const k=R.value,c=U=>ne(k.reduce((V,v)=>V+Number(v[U]||0),0)),x=new Set(k.map(U=>U.code)).size;return{monthly:[["Nhân viên",String(x),"pi-users","Theo phạm vi báo cáo"],["Công thực tế",c("work"),"pi-calendar-plus","Ngày công đã xác minh"],["Giờ tăng ca",c("ot"),"pi-moon","Tổng OT trong tháng"],["Bất thường",c("issues"),"pi-exclamation-triangle","Dòng cần kiểm tra"]],late:[["Lượt vi phạm",String(k.length),"pi-clock",`${x} nhân viên có phát sinh`],["Đi muộn",c("late"),"pi-sign-in","Tổng số phút"],["Về sớm",c("early"),"pi-sign-out","Tổng số phút"],["Bình quân / lượt",k.length?ne(k.reduce((U,V)=>U+Number(V.late)+Number(V.early),0)/k.length):"0","pi-chart-bar","Phút chênh lệch"]],overtime:[["Nhân viên có OT",String(x),"pi-users","Có phát sinh trong tháng"],["Tổng giờ tăng ca",c("ot"),"pi-moon","Ngày thường + ngày nghỉ"],["Đã phê duyệt",c("approvedOt"),"pi-check-circle","Giờ OT đã duyệt"],["Chờ phê duyệt",c("pendingOt"),"pi-hourglass","Giờ OT cần xác nhận"]],anomaly:[["Bản ghi bất thường",String(k.length),"pi-exclamation-triangle",`${x} nhân viên liên quan`],["Thiếu giờ vào",String(k.filter(U=>U.anomaly==="Thiếu giờ vào").length),"pi-sign-in","Chưa có log vào"],["Thiếu giờ ra",String(k.filter(U=>U.anomaly==="Thiếu giờ ra").length),"pi-sign-out","Chưa có log ra"],["Chờ xử lý",String(k.filter(U=>U.status==="Chờ xử lý").length),"pi-hourglass","Cần bổ sung / giải trình"]],payroll:[["Công hưởng lương",c("paid"),"pi-wallet","Công thực tế + phép có lương"],["Phép đã sử dụng",c("usedLeave"),"pi-calendar-minus","Ngày phép trong kỳ"],["Quỹ phép còn lại",c("closingLeave"),"pi-calendar","Tổng ngày phép cuối kỳ"],["Cần đối soát",String(k.filter(U=>U.status==="Cần đối soát").length),"pi-exclamation-circle","Nhân viên còn log bất thường"]]}[h.value]}),sn=D(()=>J.value.records.filter(k=>{var c,x;return k.code===((c=S.value)==null?void 0:c.code)&&(!((x=S.value)!=null&&x.date)||k.date.split("-").reverse().join("/")===S.value.date)})),dn=D(()=>J.value.columns.filter(k=>!["code","name","department"].includes(k.key)&&!/^d\d+$/.test(k.key)));function xn(){if(!Vt(i.period).length){H.value="Vui lòng chọn tháng từ năm 2000 đến 2100.";return}r.value={...i},H.value="",z.value=""}function bn(){Object.assign(i,{period:s,department:""}),f.value="",w.value="",N.value={key:"",direction:1},xn()}function kn(k){N.value={key:k,direction:N.value.key===k?-N.value.direction:1}}function Z(k){S.value=k,F.value=!0}function Rn(k,c){var U;const x=k.key==="ArrowRight"?1:k.key==="ArrowLeft"?-1:0;if(!x&&k.key!=="Home"&&k.key!=="End")return;k.preventDefault();const M=k.key==="Home"?0:k.key==="End"?Qn.length-1:(c+x+Qn.length)%Qn.length;h.value=Qn[M].key,(U=document.getElementById(`report-tab-${h.value}`))==null||U.focus()}function en(){const k=V=>{let v=String(V??"");return/^[=+@\-\t\r]/.test(v)&&(v="'"+v),'"'+v.replaceAll('"','""')+'"'},c=J.value.columns,x="\uFEFF"+[c.map(V=>V.label),...Y.value.map(V=>c.map(v=>V[v.key]))].map(V=>V.map(k).join(",")).join(`\r
`),M=URL.createObjectURL(new Blob([x],{type:"text/csv;charset=utf-8;"})),U=document.createElement("a");U.href=M,U.download=`BaoCao_${h.value}_${r.value.period}_mau.csv`,document.body.append(U),U.click(),U.remove(),setTimeout(()=>URL.revokeObjectURL(M),1e3),z.value=`Đã xuất ${Y.value.length} bản ghi minh họa ra CSV.`}return Tn([h,r,f,w,C],()=>{O.value=1,F.value=!1}),Tn(h,()=>{w.value="",N.value={key:"",direction:1},z.value=""}),Tn(G,k=>{O.value>k&&(O.value=k)}),(k,c)=>(t(),a("section",oi,[n("header",ii,[c[10]||(c[10]=n("div",null,[n("div",{class:"reports-eyebrow"},[n("span"),T(" ATTENDANCE REPORTS")]),n("h1",null,"Báo cáo chấm công"),n("p",null,"Theo dõi ngày công, kiểm soát biến động và đối soát dữ liệu tính lương.")],-1)),h.value!=="late"?(t(),a("span",si,[...c[9]||(c[9]=[n("i",{class:"pi pi-sparkles"},null,-1),T(" Prototype · Dữ liệu minh họa",-1)])])):P("",!0)]),n("div",ri,[(t(!0),a(L,null,q(b(Qn),(x,M)=>(t(),a("button",{id:`report-tab-${x.key}`,key:x.key,type:"button",role:"tab",tabindex:h.value===x.key?0:-1,"aria-selected":h.value===x.key,"aria-controls":"report-panel",class:mn({active:h.value===x.key}),onClick:U=>h.value=x.key,onKeydown:U=>Rn(U,M)},[n("span",di,[n("i",{class:mn(["pi",x.icon])},null,2)]),n("span",null,[n("strong",null,e(x.title),1),n("small",null,e(x.subtitle),1)]),n("span",ci,"0"+e(M+1),1)],42,ui))),128))]),h.value==="late"?(t(),fn(ai,{key:0})):(t(),a(L,{key:1},[n("form",{class:"report-filters",onSubmit:Mn(xn,["prevent"])},[n("label",null,[c[11]||(c[11]=n("span",null,[T("Kỳ báo cáo "),n("b",null,"*")],-1)),rn(n("input",{"onUpdate:modelValue":c[0]||(c[0]=x=>i.period=x),type:"month",min:"2000-01",max:"2100-12",required:""},null,512),[[qn,i.period]])]),n("label",null,[c[13]||(c[13]=n("span",null,"Bộ phận",-1)),rn(n("select",{"onUpdate:modelValue":c[1]||(c[1]=x=>i.department=x)},[c[12]||(c[12]=n("option",{value:""},"Tất cả bộ phận",-1)),(t(!0),a(L,null,q(b($t),x=>(t(),a("option",{key:x},e(x),1))),128))],512),[[$n,i.department]])]),n("div",hi,[B(nn,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",title:"Đặt lại bộ lọc",onClick:bn},[...c[14]||(c[14]=[n("i",{class:"pi pi-refresh"},null,-1),n("span",null,"Đặt lại",-1)])])]),n("div",pi,[c[16]||(c[16]=n("i",{class:"pi pi-calendar"},null,-1)),n("span",null,[c[15]||(c[15]=T("Kỳ đang xem",-1)),n("strong",null,"Tháng "+e(A.value),1)])])],32),H.value?(t(),a("p",gi,e(H.value),1)):P("",!0),n("div",mi,[(t(!0),a(L,null,q(an.value,(x,M)=>(t(),a("article",{key:x[0],class:mn("report-metric-"+M)},[n("div",null,[n("span",null,e(x[0]),1),n("strong",null,e(x[1]),1),n("small",null,e(x[3]),1)]),n("i",{class:mn(["pi",x[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":`report-tab-${h.value}`},[n("div",yi,[n("div",null,[c[19]||(c[19]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),T(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[T(e(E.value.title)+" ",1),n("span",null,"/ "+e(A.value),1)]),n("p",null,[T(e(r.value.department||"Tất cả bộ phận"),1),c[17]||(c[17]=n("span",null,"·",-1)),T(e(new Set(R.value.map(x=>x.code)).size)+" nhân viên",1),c[18]||(c[18]=n("span",null,"·",-1)),T(e(R.value.length)+" bản ghi ",1)])]),n("div",bi,[B(Je),B(nn,{label:"Xuất CSV mẫu",icon:"pi pi-download",severity:"secondary",outlined:"",disabled:!R.value.length,onClick:en},null,8,["disabled"])])]),n("div",fi,[n("label",xi,[c[20]||(c[20]=n("i",{class:"pi pi-search"},null,-1)),rn(n("input",{"onUpdate:modelValue":c[2]||(c[2]=x=>f.value=x),type:"search",placeholder:"Tìm mã hoặc tên nhân viên…","aria-label":"Tìm nhân viên"},null,512),[[qn,f.value]])]),rn(n("select",{"onUpdate:modelValue":c[3]||(c[3]=x=>w.value=x),"aria-label":"Lọc trạng thái báo cáo"},[c[21]||(c[21]=n("option",{value:""},"Tất cả trạng thái",-1)),(t(!0),a(L,null,q($.value,x=>(t(),a("option",{key:x.value,value:x.value},e(x.label),9,ki))),128))],512),[[$n,w.value]]),c[22]||(c[22]=n("span",{class:"report-freeze-note"},[n("i",{class:"pi pi-lock"}),T(" Cố định 2 cột nhân viên")],-1))]),z.value?(t(),a("p",Ci,[c[23]||(c[23]=n("i",{class:"pi pi-check-circle"},null,-1)),T(" "+e(z.value),1)])):P("",!0),B(Oe,{columns:J.value.columns,rows:pn.value,"all-rows":R.value,offset:K.value,"sort-key":N.value.key,"sort-direction":N.value.direction,onSort:kn,onOpen:Z},null,8,["columns","rows","all-rows","offset","sort-key","sort-direction"]),n("div",wi,[n("span",null,[c[24]||(c[24]=T("Hiển thị ",-1)),n("strong",null,e(R.value.length?K.value+1:0)+"–"+e(Math.min(K.value+C.value,R.value.length)),1),T(" / "+e(R.value.length)+" bản ghi",1)]),n("div",null,[n("label",null,[c[26]||(c[26]=T("Số dòng ",-1)),rn(n("select",{"onUpdate:modelValue":c[4]||(c[4]=x=>C.value=x)},[...c[25]||(c[25]=[n("option",{value:10},"10",-1),n("option",{value:20},"20",-1),n("option",{value:50},"50",-1),n("option",{value:100},"100",-1)])],512),[[$n,C.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:O.value===1,onClick:c[5]||(c[5]=x=>O.value--)},[...c[27]||(c[27]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,Ni),n("span",Ti,e(O.value),1),n("span",null,"/ "+e(G.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:O.value>=G.value,onClick:c[6]||(c[6]=x=>O.value++)},[...c[28]||(c[28]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,$i)])]),n("div",Pi,[n("span",null,[c[29]||(c[29]=n("i",{class:"pi pi-check-circle"},null,-1)),T(" "+e(E.value.subtitle),1)]),c[30]||(c[30]=n("span",null,"Σ Tổng cộng tính trên toàn bộ kết quả đã lọc",-1))])],8,vi),h.value==="monthly"?(t(),a("div",Vi,[c[31]||(c[31]=n("strong",null,"Ký hiệu công",-1)),(t(),a(L,null,q([["X","Đủ công","work"],["M","Đi muộn","warn"],["S","Về sớm","warn"],["P","Phép năm","leave"],["OFF","Ngày nghỉ","off"],["V","Vắng không lương","danger"],["?","Thiếu / lỗi log","danger"]],([x,M,U])=>n("span",{key:x},[n("b",{class:mn("cell-"+U)},e(x),3),T(e(M),1)])),64))])):P("",!0),h.value==="overtime"?(t(),a("p",Si,[...c[32]||(c[32]=[n("i",{class:"pi pi-info-circle"},null,-1),T(" OT đêm là phần nằm trong tổng OT; không cộng thêm lần nữa. ",-1)])])):P("",!0),h.value==="payroll"?(t(),a("p",_i,[...c[33]||(c[33]=[n("i",{class:"pi pi-info-circle"},null,-1),T(" Mô phỏng: công hưởng lương = công thực tế + phép có lương. Phép còn lại = đầu kỳ + phát sinh − đã dùng. Công chưa xác minh được tách riêng để đối soát. ",-1)])])):P("",!0),c[35]||(c[35]=n("p",{class:"report-demo-note"}," Dữ liệu mẫu phục vụ duyệt giao diện · Chưa kết nối API báo cáo. ",-1)),B(b(Yn),{visible:F.value,"onUpdate:visible":c[8]||(c[8]=x=>F.value=x),modal:"",header:"Chi tiết chấm công",style:{width:"780px",maxWidth:"95vw"}},{footer:tn(()=>[B(nn,{label:"Đóng",severity:"secondary",outlined:"",onClick:c[7]||(c[7]=x=>F.value=!1)})]),default:tn(()=>{var x;return[S.value?(t(),a("div",Bi,[n("div",Ei,[n("span",null,e((x=S.value.name.split(" ").at(-1))==null?void 0:x.slice(0,1)),1),n("div",null,[n("h3",null,e(S.value.name),1),n("p",null,e(S.value.code)+" · "+e(S.value.department),1)]),n("b",null,e(A.value),1)]),n("dl",Di,[(t(!0),a(L,null,q(dn.value,M=>(t(),a("div",{key:M.key},[n("dt",null,e(M.label),1),n("dd",null,e(S.value[M.key]),1)]))),128))]),n("p",Li," Dữ liệu quẹt thẻ minh họa · "+e(sn.value.length)+" ngày ",1),n("div",Ai,[n("table",Ri,[c[34]||(c[34]=n("thead",null,[n("tr",null,[n("th",null,"Ngày"),n("th",null,"Ca"),n("th",null,"Giờ vào"),n("th",null,"Giờ ra"),n("th",null,"Ký hiệu"),n("th",null,"OT (giờ)"),n("th",null,"Ghi chú")])],-1)),n("tbody",null,[(t(!0),a(L,null,q(sn.value,M=>(t(),a("tr",{key:M.date},[n("td",null,e(M.date.split("-").reverse().join("/")),1),n("td",null,e(M.shift),1),n("td",null,e(M.checkIn),1),n("td",null,e(M.checkOut),1),n("td",null,e(M.symbol),1),n("td",null,e(b(ne)(M.ot)),1),n("td",null,e(M.anomaly||"—"),1)]))),128))])])])])):P("",!0)]}),_:1},8,["visible"])],64))]))}}),zi={class:"attendance-workspace"},Ii={"aria-label":"Đường dẫn"},Oi={class:"workspace-empty"},Ki=An({__name:"AttendanceWorkspaceView",setup(l){const d=ke(),s=D(()=>bt.find(i=>i.path===d.path));return(i,r)=>{var f,w,O,C;const h=yt("RouterLink");return t(),a("section",zi,[n("nav",Ii,[B(h,{to:"/attendance/overview"},{default:tn(()=>[...r[0]||(r[0]=[T("Chấm công",-1)])]),_:1}),n("span",null," / "+e((f=s.value)==null?void 0:f.label),1)]),b(d).meta.attendancePage==="daily"?(t(),fn(hl,{key:0})):b(d).meta.attendancePage==="monthly"?(t(),fn($o,{key:1})):b(d).meta.attendancePage==="reports"?(t(),fn(Fi,{key:2})):(t(),a(L,{key:3},[n("h1",null,e((w=s.value)==null?void 0:w.label),1),n("div",Oi,[n("i",{class:mn(["pi",(O=s.value)==null?void 0:O.icon])},null,2),n("h2",null,"Chưa có dữ liệu "+e((C=s.value)==null?void 0:C.label.toLocaleLowerCase()),1),r[2]||(r[2]=n("p",null," Chức năng đã được tách riêng trong module Chấm công. Chưa kết nối nguồn dữ liệu cho màn hình này. ",-1)),B(h,{to:"/attendance/overview"},{default:tn(()=>[...r[1]||(r[1]=[T("← Về tổng quan chấm công",-1)])]),_:1})])],64))])}}}),is=Te(Ki,[["__scopeId","data-v-75378769"]]);export{is as default};
