import{Q as He,S as ze,d as Ne,r as $,A as re,K as _e,c as s,n as ne,b as e,t as a,h as W,s as ie,B as le,C as Fe,H as Se,F as z,v as X,e as P,g as x,i as Q,N as Te,q as Kn,o,f as O,x as $e,_ as ue,w as ot,M as Ve,ax as ce,ay as Le,u as Jt,p as it,L as Dt,Y as Qt,az as Zt,aA as _t,V as el,J as oe,ao as nl,ap as tl,E as un,as as et,aq as ll,I as It,ak as al,W as ol,aw as il,k as sl,P as rl,j as ul}from"./index-FdXXlCeW.js";import{s as Ke,a as st,g as dl,b as cl}from"./schedule-shift.service-CQKUg3Eb.js";import{s as dn,a as Xe,i as Ue}from"./schedule-date-C26Sytjz.js";import{_ as en}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as cn}from"./index-BdthA_I9.js";import{u as nn}from"./useToast-DKilaYsg.js";import{s as St}from"./index-BvPvVx-8.js";import{e as Nt}from"./employee.service-BUrHqE4c.js";import{b as vl,s as Hn}from"./index-DZiQUQSD.js";import{s as hl}from"./index-B97XRUK2.js";import{_ as ml}from"./AppDialog.vue_vue_type_script_setup_true_lang-CoFlYch1.js";import{p as Tn,r as pl}from"./record.service-CWhyPkpu.js";import"./employee.documents-DOdmXTNj.js";import"./employee-history-iVni3t7W.js";function bt(n){if(!n||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(n))return{date:"",time:""};const r=n.slice(0,10),c=Ke(n.slice(11,19)),t=new Date(`${r}T12:00:00Z`);return!c||!Number.isFinite(t.getTime())||t.toISOString().slice(0,10)!==r?{date:"",time:""}:{date:r,time:c}}function zn(n){const r=Ke(n);if(!r)throw new Error("Invalid schedule clock time.");return`PT${Number(r.slice(0,2))}H${Number(r.slice(3))}M`}function fl(n,r,c,t=!1){const l=Ke(r),v=Ke(c);if(!/^\d{4}-\d{2}-\d{2}$/.test(n)||!l||!v||l===v)throw new Error("Ngày hoặc giờ của ca không hợp lệ.");const u=new Date(`${n}T12:00:00Z`);if(!Number.isFinite(u.getTime())||u.toISOString().slice(0,10)!==n)throw new Error("Ngày của ca không hợp lệ.");return(t||v<l)&&u.setUTCDate(u.getUTCDate()+1),{thoiGianBatDau:`${n}T${l}:00+07:00`,thoiGianKetThuc:`${u.toISOString().slice(0,10)}T${v}:00+07:00`}}function gl(n,r,c,t){if(console.log("Mapping bulk assignments:",{rows:n,shifts:r,departmentCode:c,employees:t}),!c||!n.length)throw new Error("Chọn bộ phận và ít nhất một phân công.");return[...n].sort((l,v)=>l.date.localeCompare(v.date)||l.employeeId.localeCompare(v.employeeId)).map(l=>{const v=r.find(y=>y.id===l.shiftId);if(l.status!=="SCHEDULED"||!v)throw new Error("Chỉ có thể tạo phân công với mã ca hợp lệ.");const u=t.find(y=>y.code===l.employeeId);if(!u)throw new Error("Không tìm thấy nhân viên trong bộ phận đã chọn.");const p=Ke(l.startTime||v.startTime),f=Ke(l.endTime||v.endTime);if(!/^\d{4}-\d{2}-\d{2}$/.test(l.date)||!/^\d{2}:\d{2}$/.test(p)||!/^\d{2}:\d{2}$/.test(f))throw new Error("Ngày hoặc giờ của ca không hợp lệ.");return{...l.fullTime===!1?{toanCa:!1}:{},ngayLamViec:`${l.date}T00:00:00+07:00`,maNhanVien:l.employeeId,maCa:v.id,maBoPhan:c,maChucVu:u.positionCode||null,...fl(l.date,p,f,l.crossDay??v.crossDay),trangThai:"2",nguonPhanCong:"1",ghiChu:l.note||null}})}async function yl(n){const r=n.map(v=>"{"+Object.entries(v).map(([u,p])=>`${u}: ${JSON.stringify(p)}`).join(",")+"}",3).join(","),c=He`mutation CreatePhanCongHangLoat {
    createPhanCongHangLoat(input: { danhSachPhanCong: [${r}] }) {
      isResults message data { tongSo thanhCong thatBai loi { maNhanVien ngayLamViec message } }
    }
  }`,{data:t}=await ze.mutate({mutation:c,errorPolicy:"none"}),l=t==null?void 0:t.createPhanCongHangLoat;if(!(l!=null&&l.data))throw new Error((l==null?void 0:l.message)||"Không thể lưu phân công ca.");if(!l.isResults&&!l.data.thatBai)throw new Error(l.message||"Không thể lưu phân công ca.");return{...l.data,loi:l.data.loi||[]}}const bl=He`
  query PhanCongCa($tuNgay: LocalDate!, $denNgay: LocalDate!, $maBoPhan: String) {
    phanCongCa(
      tuNgay: $tuNgay
      denNgay: $denNgay
      maBoPhan: $maBoPhan
      maNhanVien: null
      trangThai: null
    ) {
      isResults
      message
      data {
        id
        ngayLamViec
        maNhanVienThaThe
        gioCongChuan
        heSoCa
        isLocked
        maNhanVien
        hoTen
        maBoPhan
        tenBoPhan
        maChucVu
        tenChucVu
        maCa
        tenCa
        kyHieuCa
        thoiGianBatDau
        thoiGianKetThuc
        quaNgay
        trangThai
        nguonPhanCong
        toanCa
        maLoaiNghiPhep
        ghiChu
      }
    }
  }
`,ql=He`
  query NhanVienChuaXepCa($tuNgay: DateTime!, $denNgay: DateTime!) {
    nhanVienChuaXepCa(tuNgay: $tuNgay, denNgay: $denNgay, keyword: null, maBoPhan: null) {
      isResults
      message
      data {
        maNhanVien
        hoTen
        maBoPhan
        tenBoPhan
        maChucVu
        tenChucVu
        danhSachNgayXepCa
      }
    }
  }
`;async function kl(n,r){const{data:c}=await ze.query({query:ql,variables:{tuNgay:`${n}T00:00:00+07:00`,denNgay:`${r}T23:59:59.999+07:00`},fetchPolicy:"no-cache",errorPolicy:"none"}),t=c==null?void 0:c.nhanVienChuaXepCa;if(!(t!=null&&t.isResults)||!Array.isArray(t.data))throw new Error((t==null?void 0:t.message)||"Không thể tải danh sách nhân viên chưa xếp ca.");return t.data.filter(l=>!!l).map(l=>({...l,danhSachNgayXepCa:(l.danhSachNgayXepCa||[]).filter(v=>typeof v=="string").map(dn).filter(v=>/^\d{4}-\d{2}-\d{2}$/.test(v))}))}async function Sn(n,r,c=null){const{data:t}=await ze.query({query:bl,variables:{tuNgay:n,denNgay:r,maBoPhan:c},fetchPolicy:"no-cache",errorPolicy:"none"}),l=t==null?void 0:t.phanCongCa;if(!(l!=null&&l.isResults)||!Array.isArray(l.data))throw new Error((l==null?void 0:l.message)||"Không thể tải lịch phân công ca.");const v=l.data.filter(u=>!!u);return xt(v)}function xt(n){const r=new Map;return{assignments:n.map(t=>{var f;const{date:l,time:v}=bt(t.thoiGianBatDau),{date:u,time:p}=bt(t.thoiGianKetThuc);return r.set(t.maCa,{id:t.maCa,code:t.kyHieuCa||t.maCa,name:t.tenCa,scheduleType:"ROTATING",startTime:v,endTime:p,crossDay:l&&u?u>l:!!t.quaNgay,displayColor:"#2563eb",active:!0}),{id:String(t.id),employeeId:t.maNhanVien,employeeName:t.hoTen,departmentCode:t.maBoPhan,departmentName:t.tenBoPhan,positionCode:t.maChucVu,locked:t.isLocked===!0,date:dn(t.ngayLamViec),shiftId:t.maCa,shiftSymbol:t.kyHieuCa||t.maCa,shiftName:t.tenCa,scheduleType:"ROTATING",status:"SCHEDULED",note:t.ghiChu||"",revision:1,fullTime:t.toanCa!==!1,leaveTypeId:((f=t.maLoaiNghiPhep)==null?void 0:f.trim())||null,startTime:v,endTime:p,crossDay:l&&u?u>l:!!t.quaNgay,apiStatus:t.trangThai,assignmentSource:t.nguonPhanCong,startDate:l||dn(t.ngayLamViec),endDate:u||void 0}}),shifts:[...r.values()]}}async function wl(n){const r=Object.entries(n).map(([v,u])=>v+": "+JSON.stringify(u)).join(","),c=He`mutation CreatePhanCongCa {
    createPhanCongCa(input: { ${r} }) {
      isResults
      message
      data {
        id ngayLamViec maNhanVien maNhanVienThaThe gioCongChuan heSoCa isLocked
        hoTen maBoPhan tenBoPhan maChucVu tenChucVu maCa tenCa kyHieuCa
        thoiGianBatDau thoiGianKetThuc quaNgay trangThai nguonPhanCong
        toanCa maLoaiNghiPhep ghiChu
      }
    }
  }`,{data:t}=await ze.mutate({mutation:c,errorPolicy:"none"}),l=t==null?void 0:t.createPhanCongCa;if(!(l!=null&&l.isResults))throw new Error((l==null?void 0:l.message)||"Không thể tạo phân công ca.");return l}function xn(n,r){const c=new Date(`${n}T12:00:00`);r==="week"&&c.setDate(c.getDate()-(c.getDay()+6)%7),r==="month"&&c.setDate(1);const t=new Date(c);r==="week"&&t.setDate(t.getDate()+6),r==="month"&&t.setMonth(t.getMonth()+1,0);const l=v=>`${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,"0")}-${String(v.getDate()).padStart(2,"0")}`;return{from:l(c),to:l(t)}}const Cl={class:"calendar-header"},Tl={class:"calendar-heading"},$l={class:"calendar-subtitle"},Dl={class:"calendar-controls"},Il={class:"control-field"},Sl={class:"date-navigation"},Nl={class:"control-field"},xl={class:"control-field department-control"},El=["value"],Vl={class:"control-field search-control"},Al={class:"search-input-wrap"},Ml=["disabled"],Ll={key:0,class:"permission-note"},Ol={key:1,role:"status",class:"loading-note"},Pl={key:2,role:"alert",class:"error"},Bl={key:3,role:"alert",class:"error selection-error"},Ul={class:"calendar-scroll"},Fl=["aria-label"],Rl={class:"day-heading"},Hl={class:"day-name"},zl={class:"day-assignments"},Gl=["disabled","draggable","aria-pressed","aria-label","title","onClick","onDragstart","onDragover","onDrop"],Kl={class:"assignment-shift"},jl={class:"assignment-time"},Xl={class:"assignment-employee"},Wl={class:"assignment-code"},Yl={key:0,class:"empty-day-note"},Jl={key:0,class:"empty-state"},Ql={key:1,class:"empty-state"},Zl={key:4,class:"exchange-preview","aria-live":"polite"},_l={class:"preview-heading"},ea={class:"preview-pair"},na={class:"preview-card source-preview"},ta={key:0,class:"preview-card target-preview"},la={key:1,class:"preview-card target-placeholder"},aa={class:"reason-field"},oa=["disabled"],ia=["title"],sa=Ne({__name:"ScheduleActionCalendar",props:{employees:{},departments:{},canEdit:{type:Boolean}},setup(n){const r=n,c=$(Xe()),t=$("week"),l=$(""),v=$(""),u=$([]),p=$(!1),f=$(""),y=$(""),C=$(""),m=$(),S=$(),h=$(""),g=$("");let B=0,G=0;const k=Q(()=>xn(c.value||Xe(),t.value)),I=Q(()=>{var U;return((U=r.departments.find(D=>D.name===l.value))==null?void 0:U.code)||null}),w=Q(()=>{const U=[],D=new Date(k.value.from+"T12:00:00Z");for(;D.toISOString().slice(0,10)<=k.value.to;)U.push(D.toISOString().slice(0,10)),D.setUTCDate(D.getUTCDate()+1);return U}),M=Q(()=>{if(t.value==="week")return w.value;const U=new Date(w.value[0]+"T12:00:00").getDay(),D=[...Array((U+6)%7).fill(null),...w.value];for(;D.length%7;)D.push(null);return D}),_=Q(()=>r.employees.filter(U=>(!l.value||U.department===l.value)&&(U.code+" "+U.name).toLocaleLowerCase().includes(v.value.toLocaleLowerCase()))),Y=Q(()=>new Set(_.value.map(U=>U.code)));async function b(){const U=++G;p.value=!0,f.value="",u.value=[];try{const D=await Sn(k.value.from,k.value.to,I.value);U===G&&(u.value=D.assignments)}catch(D){U===G&&(f.value=Te(D))}finally{U===G&&(p.value=!1)}}re([k,I],b,{immediate:!0}),re([k,l,v],()=>{xe()}),_e(()=>{++G});function K(U){const D=new Date(c.value+"T12:00:00Z");t.value==="month"?(D.setUTCDate(1),D.setUTCMonth(D.getUTCMonth()+U)):D.setUTCDate(D.getUTCDate()+U*7),c.value=D.toISOString().slice(0,10)}function ee(U){return u.value.filter(D=>D.date===U&&Y.value.has(D.employeeId)).sort((D,we)=>(D.startTime||"").localeCompare(we.startTime||"")||te(D).localeCompare(te(we),"vi"))}function te(U){var D;return U.employeeName||((D=r.employees.find(we=>we.code===U.employeeId))==null?void 0:D.name)||U.employeeId}function ke(U){return U.status==="OFF"||[U.shiftId,U.shiftSymbol].some(D=>/^(DO(?:0+)?|OFF)$/i.test((D==null?void 0:D.trim())||""))}function De(U){return U.status==="SCHEDULED"&&U.leaveTypeId==null&&!ke(U)&&U.locked!==!0}function ae(U){return U.locked?"Đã khóa":U.leaveTypeId!=null||U.status==="LEAVE"?"Nghỉ phép · Không thể đổi":ke(U)?"Ngày nghỉ · Không thể đổi":U.status!=="SCHEDULED"?"Không thể đổi ca":"Có thể chọn"}function se(U){return r.canEdit&&!p.value&&De(U)}function de(U,D){return U.id!==D.id&&U.employeeId!==D.employeeId&&!!U.departmentCode&&!!D.departmentCode&&U.departmentCode===D.departmentCode&&De(D)}function ve(U,D){return U.employeeId===D.employeeId?"Ca đích phải thuộc một nhân viên khác.":!U.departmentCode||!D.departmentCode?"Không thể xác định phòng ban của cả hai ca để kiểm tra phạm vi hoán đổi.":U.departmentCode!==D.departmentCode?"Phase 1 chỉ hỗ trợ hoán đổi giữa nhân viên cùng phòng ban.":De(D)?"Vui lòng chọn một ca khác.":ae(D)}function pe(U){var D;if(!(Date.now()<B)){if(y.value="",!r.canEdit){y.value="Bạn không có quyền chọn ca để hoán đổi.";return}if(!De(U)){y.value=ae(U);return}if(!m.value||m.value.id===U.id){((D=m.value)==null?void 0:D.id)===U.id?xe():(m.value=U,S.value=void 0);return}if(de(m.value,U)){S.value=U;return}if(m.value.employeeId===U.employeeId){m.value=U,S.value=void 0,y.value="Chọn một ca của nhân viên khác trong cùng phòng ban.";return}y.value=ve(m.value,U)}}function xe(){m.value=void 0,S.value=void 0,y.value="",C.value="",h.value=""}function Ee(U,D){if(!se(D)){U.preventDefault();return}m.value=D,S.value=void 0,y.value="",g.value=D.id,U.dataTransfer&&(U.dataTransfer.effectAllowed="move",U.dataTransfer.setData("text/plain",D.id))}function Ae(U,D){const we=m.value;!we||!de(we,D)||(U.preventDefault(),U.dataTransfer&&(U.dataTransfer.dropEffect="move"),h.value=D.id)}function Oe(U,D){const we=m.value;we&&(de(we,D)?(U.preventDefault(),S.value=D,y.value="",B=Date.now()+500):we.id!==D.id&&(y.value=ve(we,D)),h.value="",g.value="")}function me(){g.value="",h.value=""}return(U,D)=>{const we=Kn("RouterLink");return o(),s("section",{class:ne(["action-calendar",{"month-view":t.value==="month"}])},[e("header",Cl,[e("div",Tl,[D[8]||(D[8]=e("span",{class:"calendar-heading-icon","aria-hidden":"true"},[e("i",{class:"pi pi-arrow-right-arrow-left"})],-1)),e("div",null,[D[7]||(D[7]=e("h2",null,"Hoán đổi ca",-1)),e("span",$l,a(_.value.length)+" nhân viên · Lịch "+a(t.value==="month"?"tháng":"tuần"),1)])]),W(we,{class:"calendar-back",to:"/schedules/assign"},{default:ie(()=>[...D[9]||(D[9]=[e("i",{class:"pi pi-arrow-left","aria-hidden":"true"},null,-1),P("Quay về lịch phân công ",-1)])]),_:1})]),e("div",Dl,[e("div",Il,[D[12]||(D[12]=e("span",{class:"control-label"},"Thời gian",-1)),e("div",Sl,[e("button",{type:"button",class:"calendar-nav-button","aria-label":"Xem kỳ trước",onClick:D[0]||(D[0]=V=>K(-1))},[...D[10]||(D[10]=[e("i",{class:"pi pi-chevron-left","aria-hidden":"true"},null,-1)])]),le(e("input",{"onUpdate:modelValue":D[1]||(D[1]=V=>c.value=V),class:"control-input calendar-date",type:"date","aria-label":"Ngày xem lịch"},null,512),[[Fe,c.value]]),e("button",{type:"button",class:"calendar-nav-button","aria-label":"Xem kỳ sau",onClick:D[2]||(D[2]=V=>K(1))},[...D[11]||(D[11]=[e("i",{class:"pi pi-chevron-right","aria-hidden":"true"},null,-1)])])])]),e("label",Nl,[D[14]||(D[14]=e("span",{class:"control-label"},"Chế độ xem",-1)),le(e("select",{"onUpdate:modelValue":D[3]||(D[3]=V=>t.value=V),class:"control-input"},[...D[13]||(D[13]=[e("option",{value:"week"},"Lịch tuần",-1),e("option",{value:"month"},"Lịch tháng",-1)])],512),[[Se,t.value]])]),e("label",xl,[D[16]||(D[16]=e("span",{class:"control-label"},"Phòng ban",-1)),le(e("select",{"onUpdate:modelValue":D[4]||(D[4]=V=>l.value=V),class:"control-input"},[D[15]||(D[15]=e("option",{value:""},"Tất cả phòng ban",-1)),(o(!0),s(z,null,X(n.departments,V=>(o(),s("option",{key:V.code,value:V.name},a(V.name),9,El))),128))],512),[[Se,l.value]])]),e("label",Vl,[D[18]||(D[18]=e("span",{class:"control-label"},"Nhân viên",-1)),e("span",Al,[D[17]||(D[17]=e("i",{class:"pi pi-search","aria-hidden":"true"},null,-1)),le(e("input",{"onUpdate:modelValue":D[5]||(D[5]=V=>v.value=V),class:"control-input",placeholder:"Tìm mã hoặc họ tên"},null,512),[[Fe,v.value]])])]),e("button",{type:"button",class:"calendar-reload",disabled:p.value,onClick:b},[e("i",{class:ne(p.value?"pi pi-spin pi-spinner":"pi pi-refresh"),"aria-hidden":"true"},null,2),D[19]||(D[19]=P(" Tải lại ",-1))],8,Ml)]),D[29]||(D[29]=e("div",{class:"calendar-hint"},[e("i",{class:"pi pi-info-circle","aria-hidden":"true"}),P(" Chọn ca hiện tại, sau đó chọn ca của nhân viên cùng phòng ban; hoặc kéo ca hiện tại sang ca muốn đổi. Hai ca sẽ được xem trước trước khi gửi yêu cầu. ")],-1)),n.canEdit?x("",!0):(o(),s("p",Ll," Bạn không có quyền điều chỉnh lịch. ")),p.value?(o(),s("p",Ol," Đang tải lịch phân công… ")):x("",!0),f.value?(o(),s("p",Pl,a(f.value),1)):x("",!0),y.value?(o(),s("p",Bl,a(y.value),1)):x("",!0),e("div",Ul,[e("div",{class:ne(["calendar-grid",t.value==="week"?"week-grid":"month-grid"]),role:"grid","aria-label":t.value==="week"?"Lịch hoán đổi theo tuần":"Lịch hoán đổi theo tháng"},[(o(!0),s(z,null,X(M.value,(V,E)=>(o(),s("div",{key:V||`empty-${E}`,class:ne(["day-column",{"empty-day":!V,"past-day":V&&O(Ue)(V),"today-day":V===O(Xe)()}]),role:"row"},[V?(o(),s(z,{key:0},[e("header",Rl,[e("span",Hl,a(new Date(V+"T12:00:00").toLocaleDateString("vi-VN",{weekday:"long"})),1),e("strong",null,a(V.slice(8))+"/"+a(V.slice(5,7)),1)]),e("div",zl,[(o(!0),s(z,null,X(ee(V),T=>{var A,L,N,R;return o(),s("button",{key:T.id,type:"button",class:ne(["assignment-card",{eligible:De(T),selected:((A=m.value)==null?void 0:A.id)===T.id,target:((L=S.value)==null?void 0:L.id)===T.id,"drop-target":h.value===T.id,"drag-source":g.value===T.id,unavailable:!De(T)}]),disabled:!se(T),draggable:se(T),"aria-pressed":((N=m.value)==null?void 0:N.id)===T.id||((R=S.value)==null?void 0:R.id)===T.id,"aria-label":`${T.shiftName||T.shiftSymbol||T.shiftId}, ${te(T)}, ${ae(T)}`,title:ae(T),onClick:j=>pe(T),onDragstart:j=>Ee(j,T),onDragover:j=>Ae(j,T),onDrop:j=>Oe(j,T),onDragend:me},[e("span",Kl,a(T.shiftName||T.shiftSymbol||T.shiftId),1),e("span",jl,a(T.startTime||"—")+"–"+a(T.endTime||"—")+a(T.crossDay?" (+1)":""),1),e("span",Xl,a(te(T)),1),e("span",Wl,[P(a(T.employeeId)+" ",1),T.departmentCode?(o(),s(z,{key:0},[P(" · "+a(T.departmentCode),1)],64)):x("",!0)]),e("span",{class:ne(["assignment-status",De(T)?"status-available":"status-unavailable"])},a(ae(T)),3)],42,Gl)}),128)),ee(V).length?x("",!0):(o(),s("p",Yl,a(t.value==="week"?"Không có ca trong ngày":"—"),1))])],64)):x("",!0)],2))),128))],10,Fl),_.value.length?!p.value&&!f.value&&!u.value.length?(o(),s("p",Ql," Chưa có phân công ca trong khoảng thời gian này. ")):x("",!0):(o(),s("p",Jl," Không tìm thấy nhân viên phù hợp. "))]),m.value?(o(),s("section",Zl,[e("div",_l,[e("div",null,[D[20]||(D[20]=e("span",{class:"preview-eyebrow"},"Xem trước hoán đổi",-1)),e("h3",null,a(S.value?"Kiểm tra hai ca trước khi gửi":"Ca hiện tại đã được chọn"),1)]),e("button",{type:"button",class:"clear-selection",onClick:xe},[...D[21]||(D[21]=[e("i",{class:"pi pi-times","aria-hidden":"true"},null,-1),P(" Hủy lựa chọn ",-1)])])]),e("div",ea,[e("article",na,[D[22]||(D[22]=e("span",{class:"preview-label"},"Ca hiện tại",-1)),e("strong",null,a(te(m.value)),1),e("span",null,a(m.value.employeeId)+" · "+a(m.value.departmentCode),1),e("span",null,a(m.value.date.split("-").reverse().join("/"))+" · "+a(m.value.shiftName||m.value.shiftSymbol||m.value.shiftId),1),e("span",null,a(m.value.startTime||"—")+"–"+a(m.value.endTime||"—"),1)]),D[25]||(D[25]=e("span",{class:"preview-arrow","aria-hidden":"true"},[e("i",{class:"pi pi-arrow-right-arrow-left"})],-1)),S.value?(o(),s("article",ta,[D[23]||(D[23]=e("span",{class:"preview-label"},"Ca muốn đổi",-1)),e("strong",null,a(te(S.value)),1),e("span",null,a(S.value.employeeId)+" · "+a(S.value.departmentCode),1),e("span",null,a(S.value.date.split("-").reverse().join("/"))+" · "+a(S.value.shiftName||S.value.shiftSymbol||S.value.shiftId),1),e("span",null,a(S.value.startTime||"—")+"–"+a(S.value.endTime||"—"),1)])):(o(),s("article",la,[...D[24]||(D[24]=[e("span",{class:"preview-label"},"Ca muốn đổi",-1),e("strong",null,"Chưa chọn ca đích",-1),e("span",null,"Chọn hoặc kéo một thẻ ca của nhân viên khác trong cùng phòng ban.",-1)])]))]),e("label",aa,[D[26]||(D[26]=e("span",null,"Lý do hoán đổi",-1)),le(e("textarea",{"onUpdate:modelValue":D[6]||(D[6]=V=>C.value=V),rows:"2",placeholder:"Nhập lý do để người duyệt xem xét",disabled:!S.value},null,8,oa),[[Fe,C.value]])]),D[28]||(D[28]=e("div",{class:"api-notice",role:"status"},[e("i",{class:"pi pi-clock","aria-hidden":"true"}),e("span",null," Giao diện gửi yêu cầu đang chờ API tạo/duyệt từ hệ thống. Hiện tại chưa gửi hoặc thay đổi lịch ca. ")],-1)),e("button",{class:"submit-request",type:"button",disabled:"",title:S.value?"Chưa có API tạo yêu cầu hoán đổi":"Hãy chọn ca đích trước"},[...D[27]||(D[27]=[e("i",{class:"pi pi-lock","aria-hidden":"true"},null,-1),P(" Gửi yêu cầu hoán đổi ",-1)])],8,ia)])):x("",!0)],2)}}}),ra=en(sa,[["__scopeId","data-v-1bc37671"]]);async function ua(n){var l,v;const r=Object.entries(n).map(([u,p])=>u+": "+(u==="id"&&/^\d+$/.test(String(p))?String(p):JSON.stringify(p))).join(","),c=He`mutation UpdatePhanCongCa {
    updatePhanCongCa(input: { ${r} }) { isResults message }
  }`,{data:t}=await ze.mutate({mutation:c,errorPolicy:"none"});if(!((l=t==null?void 0:t.updatePhanCongCa)!=null&&l.isResults))throw new Error(((v=t==null?void 0:t.updatePhanCongCa)==null?void 0:v.message)||"Không thể cập nhật phân công.");return t.updatePhanCongCa}function da(n,r,c){if(!n.id||Ue(n.date))throw new Error("Không thể sửa phân công ngày quá khứ.");const t=c.find(u=>u.id===r&&u.active&&u.workType!=="0"&&u.scheduleType===n.scheduleType);if(!t||r===n.shiftId)throw new Error("Vui lòng chọn ca làm việc khác ca hiện tại.");const l=Ke(t.startTime),v=Ke(t.endTime);if(!l||!v||l===v)throw new Error("Ca được chọn chưa có giờ làm việc hợp lệ. Vui lòng cấu hình giờ của ca.");return{id:n.id,maNhanVien:n.employeeId,ngayLamViec:`${n.date}T00:00:00+07:00`,maCa:r,toanCa:!0,gioBatDau:zn(l),gioKetThuc:zn(v),maLoaiNghiPhep:null,ghiChu:(n.note||"").trim()||null}}const ca={class:"employee-summary"},va={key:0,role:"status"},ha={key:1,class:"hint"},ma={key:2,class:"error",role:"alert"},pa=Ne({__name:"ScheduleEditDialog",props:{assignment:{},departmentCode:{},employeeName:{}},emits:["close","saved","busy"],setup(n,{emit:r}){const c=n,t=r,l=nn(),v=$(""),u=$([]),p=$(!1),f=$(!1),y=$("");let C=0;const m=Q(()=>u.value.filter(g=>{var B,G;return g.active&&g.workType!=="0"&&g.scheduleType===((B=c.assignment)==null?void 0:B.scheduleType)&&g.id!==((G=c.assignment)==null?void 0:G.shiftId)}).map(g=>({...g,label:`${g.code} · ${g.name}${g.startTime&&g.endTime?` (${g.startTime}–${g.endTime})`:""}`})));re(f,g=>t("busy",g),{flush:"sync"});async function S(){const g=++C;if(u.value=[],y.value="",!c.assignment){p.value=!1;return}p.value=!0;try{if(!c.departmentCode)throw new Error("Chưa xác định bộ phận của phân công.");const B=await st(c.departmentCode,c.assignment.scheduleType);g===C&&(u.value=B)}catch(B){g===C&&(y.value=Te(B))}finally{g===C&&(p.value=!1)}}re(()=>[c.assignment,c.departmentCode],()=>{v.value="",S()},{immediate:!0});async function h(){if(!(!c.assignment||f.value||p.value)){y.value="",f.value=!0;try{await ua(da(c.assignment,v.value,u.value)),t("saved")}catch(g){l.error(g),y.value=Te(g)}finally{f.value=!1}}}return _e(()=>{++C}),(g,B)=>(o(),$e(O(Ve),{class:"schedule-dialog",visible:!!n.assignment,modal:"",header:"Điều chỉnh phân công ca",closable:!f.value,"close-on-escape":!f.value,style:{width:"520px",maxWidth:"95vw"},"onUpdate:visible":B[2]||(B[2]=G=>!f.value&&t("close"))},{default:ie(()=>{var G,k,I;return[e("form",{class:"edit-form",onSubmit:ot(h,["prevent"])},[e("p",ca,[e("strong",null,a(n.employeeName),1),B[3]||(B[3]=e("br",null,null,-1)),P(a((G=n.assignment)==null?void 0:G.date)+" · Ca hiện tại: "+a(((k=n.assignment)==null?void 0:k.shiftSymbol)||((I=n.assignment)==null?void 0:I.shiftId)),1)]),p.value?(o(),s("p",va,"Đang tải danh mục ca...")):x("",!0),e("label",null,[B[4]||(B[4]=P("Ca làm việc mới *",-1)),W(O(cn),{modelValue:v.value,"onUpdate:modelValue":B[0]||(B[0]=w=>v.value=w),options:m.value,"option-label":"label","option-value":"id",placeholder:"Chọn ca làm việc",disabled:p.value||f.value},null,8,["modelValue","options","disabled"])]),!p.value&&!y.value&&!m.value.length?(o(),s("p",ha," Chưa có ca làm việc khác trong bộ phận để đổi. ")):x("",!0),y.value?(o(),s("p",ma,[P(a(y.value),1),u.value.length?x("",!0):(o(),$e(ue,{key:0,type:"button",label:"Tải lại danh mục",text:"",disabled:f.value||p.value,onClick:S},null,8,["disabled"]))])):x("",!0),e("footer",null,[W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:f.value,onClick:B[1]||(B[1]=w=>t("close"))},null,8,["disabled"]),W(ue,{type:"submit",label:"Xác nhận",loading:f.value,disabled:p.value||!m.value.length||!v.value},null,8,["loading","disabled"])])],32)]}),_:1},8,["visible","closable","close-on-escape"]))}}),fa=en(pa,[["__scopeId","data-v-12ed9831"]]),ga={key:0},ya={class:"actions"},ba={key:1},qa={key:0},ka={class:"schedule-dialog"},wa={key:0,class:"error"},Ca={class:"preview-calendar-toolbar"},Ta=["aria-label"],$a={key:0},Da=["aria-label"],Ia={class:"preview-calendar-mode"},Sa={class:"preview-calendar-table"},Na={class:"preview-calendar-employee"},xa={key:0},Ea={key:0},Va={key:0},Aa=["colspan"],Ma={key:1,class:"error",role:"alert",style:{"white-space":"pre-line"}},La={class:"actions"},Oa=["disabled"],Pa=["disabled"],Ba=Ne({__name:"ScheduleAssignmentDialogs",props:Le({history:{},issues:{},error:{},busy:{type:Boolean},today:{},canEdit:{type:Boolean},name:{type:Function},employeeName:{type:Function},fmt:{type:Function},label:{type:Function},symbol:{type:Function},pending:{type:Function},saveAssignments:{type:Function},editAssignment:{type:Function}},{detail:{},detailModifiers:{},detailOpen:{type:Boolean,required:!0},detailOpenModifiers:{},historyOpen:{type:Boolean,required:!0},historyOpenModifiers:{},preview:{required:!0},previewModifiers:{},previewOpen:{type:Boolean,required:!0},previewOpenModifiers:{}}),emits:Le(["closePreview"],["update:detail","update:detailOpen","update:historyOpen","update:preview","update:previewOpen"]),setup(n,{emit:r}){const c=ce(n,"detail"),t=ce(n,"detailOpen"),l=ce(n,"historyOpen"),v=ce(n,"preview"),u=ce(n,"previewOpen"),p=n,f=r,y=$("week"),C=$(p.today),m=["T2","T3","T4","T5","T6","T7","CN"];re(u,k=>{if(!k)return;const I=v.value.map(_=>_.date).sort(),w=I[0]||p.today,M=I[I.length-1]||w;C.value=w,y.value=S(w,M)>6?"month":"week"});function S(k,I){return Math.round((new Date(`${I}T12:00:00`).getTime()-new Date(`${k}T12:00:00`).getTime())/864e5)}const h=Q(()=>{const k=new Date(C.value+"T12:00:00");y.value==="week"?k.setDate(k.getDate()-(k.getDay()+6)%7):k.setDate(1);const I=y.value==="week"?7:new Date(k.getFullYear(),k.getMonth()+1,0).getDate();return Array.from({length:I},(w,M)=>{const _=new Date(k);return _.setDate(_.getDate()+M),`${_.getFullYear()}-${String(_.getMonth()+1).padStart(2,"0")}-${String(_.getDate()).padStart(2,"0")}`})}),g=Q(()=>[...new Set(v.value.map(I=>I.employeeId))].map(I=>({code:I,name:p.employeeName(I)})).sort((I,w)=>I.name.localeCompare(w.name,"vi")));function B(k,I){return v.value.filter(w=>w.employeeId===k&&w.date===I)}function G(k){const I=new Date(C.value+"T12:00:00");y.value==="month"?(I.setDate(1),I.setMonth(I.getMonth()+k)):I.setDate(I.getDate()+k*7),C.value=`${I.getFullYear()}-${String(I.getMonth()+1).padStart(2,"0")}-${String(I.getDate()).padStart(2,"0")}`}return(k,I)=>(o(),s(z,null,[W(O(St),{visible:t.value,"onUpdate:visible":I[2]||(I[2]=w=>t.value=w),header:"Chi tiết phân công",position:"right",class:"schedule-drawer"},{default:ie(()=>[c.value?(o(),s(z,{key:0},[e("h3",null,a(n.name(c.value.employeeId)),1),e("p",null,a(n.fmt(c.value.date))+" · "+a(c.value.scheduleType==="ADMINISTRATIVE"?"Hành chính":"Xoay ca"),1),e("p",null,a(n.label(c.value)),1),e("p",null,a(c.value.note||"Chưa có ghi chú"),1),n.pending(c.value)?(o(),s("p",ga,"↔ Có yêu cầu đổi ca chờ duyệt")):x("",!0),e("div",ya,[e("button",{onClick:I[0]||(I[0]=w=>l.value=!l.value)},"Lịch sử"),n.canEdit?(o(),s("button",{key:0,onClick:I[1]||(I[1]=(...w)=>n.editAssignment&&n.editAssignment(...w))},"Sửa phân công")):x("",!0)]),l.value?(o(),s("ul",ba,[(o(!0),s(z,null,X(n.history.filter(w=>{var M;return w.assignmentId===((M=c.value)==null?void 0:M.id)}),(w,M)=>(o(),s("li",{key:M},a(w.action)+" · "+a(new Date(w.date).toLocaleString("vi-VN")),1))),128)),n.history.some(w=>{var M;return w.assignmentId===((M=c.value)==null?void 0:M.id)})?x("",!0):(o(),s("li",qa," Chưa có lịch sử thay đổi. "))])):x("",!0)],64)):x("",!0)]),_:1},8,["visible"]),W(O(Ve),{visible:u.value,"onUpdate:visible":I[9]||(I[9]=w=>u.value=w),modal:"",header:"Xem trước phân công",style:{width:"1000px",maxWidth:"95vw"}},{default:ie(()=>[e("div",ka,[e("p",null,a(v.value.length)+" phân công · "+a(g.value.length)+" nhân viên",1),n.issues.length?(o(),s("div",wa,[e("strong",null,"⚠ "+a(n.issues.length)+" xung đột — không thể lưu",1),(o(!0),s(z,null,X(n.issues,(w,M)=>(o(),s("p",{key:M},[P(a(n.name(w.row.employeeId))+" · "+a(n.fmt(w.row.date)),1),I[10]||(I[10]=e("br",null,null,-1)),P(" Ca mới: "+a(n.label(w.row)),1),I[11]||(I[11]=e("br",null,null,-1)),P(" Đã có: "+a(n.label(w.existing))+" · "+a(n.fmt(w.existing.date)),1),I[12]||(I[12]=e("br",null,null,-1)),P(" "+a(w.reason),1)]))),128))])):x("",!0),e("div",Ca,[e("button",{type:"button","aria-label":y.value==="week"?"Tuần trước":"Tháng trước",onClick:I[3]||(I[3]=w=>G(-1))}," ‹ ",8,Ta),h.value.length?(o(),s("strong",$a,a(n.fmt(h.value[0]))+" – "+a(n.fmt(h.value[h.value.length-1])),1)):x("",!0),e("button",{type:"button","aria-label":y.value==="week"?"Tuần sau":"Tháng sau",onClick:I[4]||(I[4]=w=>G(1))}," › ",8,Da),e("div",Ia,[e("button",{class:ne({active:y.value==="week"}),onClick:I[5]||(I[5]=w=>y.value="week")}," Tuần ",2),e("button",{class:ne({active:y.value==="month"}),onClick:I[6]||(I[6]=w=>y.value="month")}," Tháng ",2)])]),e("div",{class:ne(["preview-calendar-scroll","mode-"+y.value])},[e("table",Sa,[e("thead",null,[e("tr",null,[I[13]||(I[13]=e("th",{class:"preview-calendar-employee"},"Nhân viên",-1)),(o(!0),s(z,null,X(h.value,w=>(o(),s("th",{key:w,class:ne({weekend:[0,6].includes(new Date(w+"T12:00:00").getDay()),today:w===n.today})},[P(a(m[(new Date(w+"T12:00:00").getDay()+6)%7])+" ",1),e("small",null,a(Number(w.slice(-2)))+"/"+a(Number(w.slice(5,7))),1)],2))),128))])]),e("tbody",null,[(o(!0),s(z,null,X(g.value,w=>(o(),s("tr",{key:w.code},[e("th",Na,[e("strong",null,a(w.name),1),e("small",null,a(w.code),1)]),(o(!0),s(z,null,X(h.value,M=>(o(),s("td",{key:M,class:ne({weekend:[0,6].includes(new Date(M+"T12:00:00").getDay())})},[(o(!0),s(z,null,X(B(w.code,M),_=>(o(),s(z,{key:_.id+_.shiftId},[e("strong",null,a(_.status==="OFF"?"Nghỉ":n.symbol(_)),1),_.startTime&&_.endTime?(o(),s("small",xa,a(O(Ke)(_.startTime))+"–"+a(O(Ke)(_.endTime))+a(_.crossDay?" (+1 ngày)":""),1)):x("",!0)],64))),128)),B(w.code,M).length?x("",!0):(o(),s("span",Ea,"—"))],2))),128))]))),128)),g.value.length?x("",!0):(o(),s("tr",Va,[e("td",{colspan:h.value.length+1,class:"empty-state"}," Không có phân công trong khoảng này. ",8,Aa)]))])])],2),n.error?(o(),s("p",Ma,a(n.error),1)):x("",!0),e("div",La,[e("button",{disabled:n.busy,onClick:I[7]||(I[7]=w=>f("closePreview"))},"Quay lại",8,Oa),e("button",{class:"primary",disabled:n.busy||!!n.issues.length||!v.value.length,onClick:I[8]||(I[8]=(...w)=>n.saveAssignments&&n.saveAssignments(...w))},a(n.busy?"Đang lưu…":"Lưu phân công"),9,Pa)])])]),_:1},8,["visible"])],64))}}),Ua={class:"table-scroll schedule-dialog"},Fa={class:"report"},Ra={key:0},Ha=Ne({__name:"ScheduleDrillDialog",props:Le({assignments:{},name:{type:Function},fmt:{type:Function},label:{type:Function}},{open:{type:Boolean,required:!0},openModifiers:{}}),emits:["update:open"],setup(n){const r=ce(n,"open");return(c,t)=>(o(),$e(O(Ve),{visible:r.value,"onUpdate:visible":t[0]||(t[0]=l=>r.value=l),modal:"",header:"Lịch chi tiết",style:{width:"800px",maxWidth:"95vw"}},{default:ie(()=>[e("div",Ua,[e("table",Fa,[t[2]||(t[2]=e("thead",null,[e("tr",null,[e("th",null,"Nhân viên"),e("th",null,"Ngày"),e("th",null,"Phân công")])],-1)),e("tbody",null,[(o(!0),s(z,null,X(n.assignments,l=>(o(),s("tr",{key:l.id},[e("td",null,a(n.name(l.employeeId)),1),e("td",null,a(n.fmt(l.date)),1),e("td",null,a(n.label(l)),1)]))),128)),n.assignments.length?x("",!0):(o(),s("tr",Ra,[...t[1]||(t[1]=[e("td",{colspan:"3"},"Chưa có lịch phù hợp.",-1)])]))])])])]),_:1},8,["visible"]))}}),za={class:"schedule-dialog"},Ga=["value"],Ka={key:0},ja=["value"],Xa={key:1},Wa=["value"],Ya={key:2,class:"error"},Ja=["disabled"],Qa={key:0},Za={key:1},_a={key:2},eo={key:0,class:"error"},no={class:"actions"},to=["disabled"],lo=["disabled"],ao=Ne({__name:"ScheduleSwapDialogs",props:Le({scheduled:{},assignments:{},shifts:{},busy:{type:Boolean},error:{},canApprove:{type:Boolean},assignmentLabel:{type:Function},shiftName:{type:Function},swapBefore:{type:Function},swapAfter:{type:Function}},{open:{type:Boolean,required:!0},openModifiers:{},detailOpen:{type:Boolean,required:!0},detailOpenModifiers:{},swap:{required:!0},swapModifiers:{},mode:{required:!0},modeModifiers:{},detail:{},detailModifiers:{},decision:{required:!0},decisionModifiers:{}}),emits:Le(["send","decide"],["update:open","update:detailOpen","update:swap","update:mode","update:detail","update:decision"]),setup(n,{emit:r}){const c=ce(n,"open"),t=ce(n,"detailOpen"),l=ce(n,"swap"),v=ce(n,"mode"),u=ce(n,"detail"),p=ce(n,"decision"),f=n,y=r,C={PENDING:"Chờ duyệt",APPROVED:"Đã duyệt",REJECTED:"Từ chối",CANCELLED:"Đã hủy"},m=Q(()=>f.assignments.find(S=>S.id===l.value.assignmentId));return(S,h)=>(o(),s(z,null,[W(O(Ve),{visible:c.value,"onUpdate:visible":h[7]||(h[7]=g=>c.value=g),modal:"",header:"Tạo yêu cầu đổi ca",style:{width:"650px",maxWidth:"95vw"}},{default:ie(()=>[e("div",za,[e("label",null,[h[13]||(h[13]=P(" Ca muốn đổi * ",-1)),le(e("select",{"onUpdate:modelValue":h[0]||(h[0]=g=>l.value.assignmentId=g)},[h[12]||(h[12]=e("option",{value:""},"Chọn ca đã phân công",-1)),(o(!0),s(z,null,X(n.scheduled,g=>(o(),s("option",{key:g.id,value:g.id},a(n.assignmentLabel(g.id)),9,Ga))),128))],512),[[Se,l.value.assignmentId]])]),e("label",null,[h[15]||(h[15]=P(" Hình thức ",-1)),le(e("select",{"onUpdate:modelValue":h[1]||(h[1]=g=>v.value=g),onChange:h[2]||(h[2]=g=>{l.value.targetAssignmentId="",l.value.shiftId=""})},[...h[14]||(h[14]=[e("option",{value:"employee"},"Đổi với nhân viên khác",-1),e("option",{value:"shift"},"Xin đổi sang ca khác",-1)])],544),[[Se,v.value]])]),v.value==="employee"?(o(),s("label",Ka,[h[17]||(h[17]=P(" Ca của nhân viên đổi cùng ",-1)),le(e("select",{"onUpdate:modelValue":h[3]||(h[3]=g=>l.value.targetAssignmentId=g)},[h[16]||(h[16]=e("option",{value:""},"Chọn nhân viên / ca",-1)),(o(!0),s(z,null,X(n.scheduled.filter(g=>{var B;return g.employeeId!==((B=m.value)==null?void 0:B.employeeId)}),g=>(o(),s("option",{key:g.id,value:g.id},a(n.assignmentLabel(g.id)),9,ja))),128))],512),[[Se,l.value.targetAssignmentId]])])):(o(),s("label",Xa,[h[19]||(h[19]=P(" Ca muốn đổi sang ",-1)),le(e("select",{"onUpdate:modelValue":h[4]||(h[4]=g=>l.value.shiftId=g)},[h[18]||(h[18]=e("option",{value:""},"Chọn ca",-1)),(o(!0),s(z,null,X(n.shifts.filter(g=>g.active),g=>(o(),s("option",{key:g.id,value:g.id},a(n.shiftName(g.id)),9,Wa))),128))],512),[[Se,l.value.shiftId]])])),e("label",null,[h[20]||(h[20]=P("Lý do *",-1)),le(e("textarea",{"onUpdate:modelValue":h[5]||(h[5]=g=>l.value.reason=g)},null,512),[[Fe,l.value.reason]])]),n.error?(o(),s("p",Ya,a(n.error),1)):x("",!0),e("button",{class:"primary",disabled:n.busy,onClick:h[6]||(h[6]=g=>y("send"))},a(n.busy?"Đang gửi…":"Gửi yêu cầu"),9,Ja)])]),_:1},8,["visible"]),W(O(St),{visible:t.value,"onUpdate:visible":h[11]||(h[11]=g=>t.value=g),header:"Chi tiết yêu cầu đổi ca",position:"right",class:"schedule-drawer"},{default:ie(()=>[u.value?(o(),s(z,{key:0},[e("h3",null,a(u.value.code)+" · "+a(C[u.value.status]),1),h[22]||(h[22]=e("h4",null,"Trước khi đổi",-1)),e("p",null,a(n.swapBefore(u.value)),1),u.value.targetAssignmentId?(o(),s("p",Qa,a(n.swapBefore(u.value,!0)),1)):x("",!0),h[23]||(h[23]=e("h4",null,"Sau khi đổi (dự kiến)",-1)),e("p",null,a(n.swapAfter(u.value)),1),u.value.targetAssignmentId?(o(),s("p",Za,a(n.swapAfter(u.value,!0)),1)):x("",!0),e("p",null,"Lý do: "+a(u.value.reason),1),u.value.decision?(o(),s("p",_a,"Phản hồi: "+a(u.value.decision),1)):x("",!0),u.value.status==="PENDING"&&n.canApprove?(o(),s(z,{key:3},[e("label",null,[h[21]||(h[21]=P("Phản hồi / lý do từ chối",-1)),le(e("textarea",{"onUpdate:modelValue":h[8]||(h[8]=g=>p.value=g)},null,512),[[Fe,p.value]])]),n.error?(o(),s("p",eo,a(n.error),1)):x("",!0),e("div",no,[e("button",{disabled:n.busy,onClick:h[9]||(h[9]=g=>y("decide",!1))},"Từ chối",8,to),e("button",{class:"primary",disabled:n.busy,onClick:h[10]||(h[10]=g=>y("decide",!0))}," Duyệt đổi ca ",8,lo)])],64)):x("",!0)],64)):x("",!0)]),_:1},8,["visible"])],64))}}),oo={class:"schedule-dialog"},io=["disabled"],so={class:"form-grid"},ro={class:"pattern"},uo=["onUpdate:modelValue"],co=["value"],vo={key:0,class:"error"},ho=["disabled"],mo=Ne({__name:"ScheduleTemplateDialog",props:Le({departments:{},shifts:{},busy:{type:Boolean},error:{}},{open:{type:Boolean,required:!0},openModifiers:{},read:{type:Boolean,required:!0},readModifiers:{},template:{required:!0},templateModifiers:{}}),emits:Le(["save"],["update:open","update:read","update:template"]),setup(n,{emit:r}){const c=ce(n,"open"),t=ce(n,"read"),l=ce(n,"template"),v=r,u=["T2","T3","T4","T5","T6","T7","CN"];return(p,f)=>(o(),$e(O(Ve),{visible:c.value,"onUpdate:visible":f[10]||(f[10]=y=>c.value=y),modal:"",header:t.value?"Chi tiết mẫu lịch":"Cấu hình mẫu lịch",style:{width:"800px",maxWidth:"95vw"}},{default:ie(()=>[e("div",oo,[e("fieldset",{disabled:t.value||n.busy},[e("div",so,[e("label",null,[f[11]||(f[11]=P("Tên mẫu *",-1)),le(e("input",{"onUpdate:modelValue":f[0]||(f[0]=y=>l.value.name=y)},null,512),[[Fe,l.value.name]])]),e("label",null,[f[13]||(f[13]=P(" Loại lịch ",-1)),le(e("select",{"onUpdate:modelValue":f[1]||(f[1]=y=>l.value.scheduleType=y),onChange:f[2]||(f[2]=y=>l.value.days=Array(l.value.days.length).fill("OFF"))},[...f[12]||(f[12]=[e("option",{value:"ADMINISTRATIVE"},"Hành chính",-1),e("option",{value:"ROTATING"},"Xoay ca",-1)])],544),[[Se,l.value.scheduleType]])]),e("label",null,[f[15]||(f[15]=P(" Bộ phận ",-1)),le(e("select",{"onUpdate:modelValue":f[3]||(f[3]=y=>l.value.department=y)},[f[14]||(f[14]=e("option",{value:""},"Tất cả",-1)),(o(!0),s(z,null,X(n.departments,y=>(o(),s("option",{key:y},a(y),1))),128))],512),[[Se,l.value.department]])]),e("label",null,[f[17]||(f[17]=P(" Loại mẫu ",-1)),le(e("select",{"onUpdate:modelValue":f[4]||(f[4]=y=>l.value.kind=y),onChange:f[5]||(f[5]=y=>l.value.days=Array(7).fill("OFF"))},[...f[16]||(f[16]=[e("option",{value:"WEEK"},"Mẫu tuần",-1),e("option",{value:"CYCLE"},"Chu kỳ xoay",-1)])],544),[[Se,l.value.kind]])])]),e("div",ro,[(o(!0),s(z,null,X(l.value.days,(y,C)=>(o(),s("label",{key:C},[P(a(l.value.kind==="WEEK"?u[C]:"Ngày "+(C+1))+" ",1),le(e("select",{"onUpdate:modelValue":m=>l.value.days[C]=m},[f[18]||(f[18]=e("option",{value:"OFF"},"Nghỉ",-1)),(o(!0),s(z,null,X(n.shifts.filter(m=>m.active&&m.scheduleType===l.value.scheduleType),m=>(o(),s("option",{key:m.id,value:m.id},a(m.name),9,co))),128))],8,uo),[[Se,l.value.days[C]]])]))),128)),l.value.kind==="CYCLE"?(o(),s("button",{key:0,onClick:f[6]||(f[6]=y=>l.value.days.push("OFF"))}," + Thêm ngày ")):x("",!0),l.value.kind==="CYCLE"&&l.value.days.length>1?(o(),s("button",{key:1,onClick:f[7]||(f[7]=y=>l.value.days.pop())}," Bỏ ngày cuối ")):x("",!0)]),e("label",null,[f[19]||(f[19]=P("Ghi chú",-1)),le(e("textarea",{"onUpdate:modelValue":f[8]||(f[8]=y=>l.value.note=y)},null,512),[[Fe,l.value.note]])])],8,io),n.error?(o(),s("p",vo,a(n.error),1)):x("",!0),t.value?x("",!0):(o(),s("button",{key:1,class:"primary",disabled:n.busy,onClick:f[9]||(f[9]=y=>v("save"))},a(n.busy?"Đang lưu…":"Lưu mẫu"),9,ho))])]),_:1},8,["visible","header"]))}});async function po(n){if(!n.length||n.length>1e4)throw new Error("scheduleManual.errors.batch");const r=new Set,c=new Set,t=n.map(p=>{if(p.id!==null&&(!/^[1-9]\d*$/.test(p.id)||BigInt(p.id)>9223372036854775807n||c.has(p.id)))throw new Error("scheduleManual.errors.id");p.id!==null&&c.add(p.id);const f=`${p.maNhanVien}/${p.ngayLamViec}`;if(r.has(f))throw new Error("scheduleManual.errors.duplicate");return r.add(f),"{"+Object.entries(p).map(([y,C])=>`${y}: ${y==="id"?C??"null":JSON.stringify(C)}`).join(",")+"}"}),l=He`mutation PhanCongCaManual {
    phanCongCaManual(danhSach: [${t.join(",")}]) {
      isResults message data { soCapNhat soThemMoi tongSo }
    }
  }`,{data:v}=await ze.mutate({mutation:l,errorPolicy:"none"}),u=v==null?void 0:v.phanCongCaManual;if(!(u!=null&&u.isResults)||!u.data)throw new Error((u==null?void 0:u.message)||"scheduleManual.errors.save");return u.data}function qt(n){const{from:r}=xn(n,"week"),c=new Date(`${r}T12:00:00Z`);return Number.isFinite(c.getTime())?Array.from({length:7},(t,l)=>{const v=new Date(c);return v.setUTCDate(v.getUTCDate()+l),v.toISOString().slice(0,10)}):[]}function nt(n){return n.id.trim().toUpperCase().endsWith("XXX")}function Et(n){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(n))return"";const r=Number(n.slice(0,2))*60+Number(n.slice(3))+480;return`${String(Math.floor(r/60)%24).padStart(2,"0")}:${String(r%60).padStart(2,"0")}`}function fo(n,r,c,t){const l=new Map;for(const v of c){const u=`${v.employeeId}/${v.date}`;l.set(u,[...l.get(u)||[],v])}return n.flatMap(v=>r.map(u=>{const p=l.get(`${v.code}/${u}`)||[],f=p[0];return{employee:v,date:u,original:f,shiftId:(f==null?void 0:f.shiftId)||"",startTime:(f==null?void 0:f.startTime)||"",endTime:(f==null?void 0:f.endTime)||"",crossDay:!!(f!=null&&f.crossDay),dirty:!1,blocked:u<t||p.length>1||!!(f!=null&&f.locked)&&!(f.assignmentSource==="M"&&["1","2"].includes(String(f.apiStatus).trim()))||!!(f!=null&&f.leaveTypeId)||(f==null?void 0:f.status)==="LEAVE"||(f==null?void 0:f.apiStatus)!=null&&!["1","2"].includes(String(f.apiStatus).trim())}}))}function kt(n,r,c){if(n.blocked)return;if(!r){if(n.original)return;Object.assign(n,{shiftId:"",startTime:"",endTime:"",crossDay:!1,dirty:!1});return}const t=nt(r),l=t?c||"":r.startTime,v=t?Et(l):r.endTime;if(!l||!v)throw new Error("scheduleManual.errors.time");const u=t?v<l:r.crossDay||v<l;Object.assign(n,{shiftId:r.id,startTime:l,endTime:v,crossDay:u,dirty:!n.original||n.original.shiftId!==r.id||n.original.startTime!==l||n.original.endTime!==v||!!n.original.crossDay!==u})}function go(n){return n.filter(r=>r.dirty&&!r.blocked&&r.shiftId).map(r=>{var t,l,v;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.endTime))throw new Error("scheduleManual.errors.time");const c=new Date(`${r.date}T12:00:00Z`);return(r.crossDay||r.endTime<r.startTime)&&c.setUTCDate(c.getUTCDate()+1),{id:((t=r.original)==null?void 0:t.id)??null,maNhanVien:r.employee.code,maBoPhan:((l=r.original)==null?void 0:l.departmentCode)||r.employee.departmentCode,maChucVu:((v=r.original)==null?void 0:v.positionCode)??r.employee.positionCode,maCa:r.shiftId,ngayLamViec:r.date,thoiGianBatDau:`${r.date}T${r.startTime}:00Z`,thoiGianKetThuc:`${c.toISOString().slice(0,10)}T${r.endTime}:00Z`}})}const yo={class:"manual-schedule"},bo={class:"manual-intro"},qo={class:"manual-controls"},ko=["value","disabled"],wo={value:"",disabled:""},Co=["value"],To={class:"manual-week-nav"},$o=["aria-label","disabled"],Do=["value","disabled"],Io=["aria-label","disabled"],So={class:"manual-search"},No=["placeholder","disabled"],xo={class:"manual-summary","aria-live":"polite"},Eo={key:0},Vo={class:"manual-changes"},Ao={key:0,class:"manual-error",role:"alert"},Mo=["disabled"],Lo={key:1,class:"manual-state",role:"status"},Oo={key:2,class:"manual-state"},Po=["aria-label"],Bo={class:"manual-grid"},Uo={class:"manual-sr-only"},Fo={scope:"col",class:"manual-employee"},Ro={scope:"row",class:"manual-employee"},Ho=["value","disabled","aria-label","onChange"],zo=["disabled"],Go=["value"],Ko=["value"],jo={class:"manual-cell-time"},Xo={key:0},Wo=["disabled","aria-label","onClick"],Yo={class:"manual-cell-state"},Jo=["disabled","onClick"],Qo={key:0},Zo={colspan:"8",class:"manual-state"},_o={class:"manual-footnote"},ei={class:"manual-footer"},ni=["value"],ti={key:0},li={class:"manual-time-actions"},ai=Ne({__name:"ScheduleManualDialog",props:{departments:{},departmentCode:{},anchor:{},disabled:{type:Boolean}},emits:["saved","busy"],setup(n,{emit:r}){const c=n,t=r,{t:l,te:v,locale:u}=Jt(),p=it(),f=nn(),y=$(!1),C=$(!1),m=$(!1),S=$(""),h=$(""),g=$(""),B=$(""),G=$([]),k=$([]),I=$(null),w=$(null),M=$(null),_=$("08:00"),Y=Q(()=>Et(_.value)),b=Q(()=>qt(g.value)),K=Q(()=>G.value.filter(L=>L.dirty)),ee=Q(()=>K.value.length>0),te=Q(()=>K.value.filter(L=>!L.original).length),ke=Q(()=>{const L=B.value.trim().toLocaleLowerCase(),N=[];for(let R=0;R<G.value.length;R+=7){const j=G.value.slice(R,R+7),Z=j[0].employee;(!L||`${Z.code} ${Z.name}`.toLocaleLowerCase().includes(L))&&N.push({employee:Z,cells:j})}return N}),De=Q(()=>G.value.length/7),ae=Q(()=>C.value||m.value||!!I.value||!!M.value||!!w.value),se=(L,N=!1)=>new Intl.DateTimeFormat(u.value,N?{weekday:"short",timeZone:"UTC"}:{day:"2-digit",month:"2-digit",timeZone:"UTC"}).format(new Date(L+"T12:00:00Z")),de=L=>{const N=L instanceof Error?L.message:Te(L);return N.startsWith("scheduleManual.")?l(N):v(`scheduleManual.apiErrors.${N}`)?l(`scheduleManual.apiErrors.${N}`):Te(L)};let ve=0;async function pe(){const L=++ve;if(G.value=[],k.value=[],S.value="",!(!h.value||b.value.length!==7)){C.value=!0;try{const N=h.value,[R,j,Z]=await Promise.all([Nt.list(null),Sn(b.value[0],b.value[6],N),st(N,"ROTATING")]);if(L!==ve||!y.value)return;const he=R.filter(fe=>String(fe.maBoPhan||"").trim()===N).map(fe=>({code:fe.maNhanVien,name:String(fe.hoTen||[fe.ho,fe.tenDem,fe.ten].filter(Boolean).join(" ")),departmentCode:N,positionCode:fe.maChucVu==null?null:String(fe.maChucVu)}));G.value=fo(he,b.value,j.assignments,Xe()),k.value=Z.filter(fe=>fe.active&&fe.workType!=="0")}catch(N){L===ve&&(S.value=de(N))}finally{L===ve&&(C.value=!1)}}}function xe(){c.disabled||!p.can("schedules","manual")||(h.value=c.departmentCode,g.value=c.anchor||Xe(),B.value="",y.value=!0,t("busy",!0),pe())}function Ee(L){ae.value||(ee.value?w.value=L:L())}function Ae(){if(m.value||I.value||M.value||w.value)return;const L=()=>{++ve,C.value=!1,y.value=!1,G.value=[],t("busy",!1)};ee.value?w.value=L:L()}function Oe(L,N){N&&(N.value=h.value),Ee(()=>{h.value=L,pe()})}function me(L,N){N&&(N.value=g.value),!(!/^\d{4}-\d{2}-\d{2}$/.test(L)||!qt(L).length)&&Ee(()=>{g.value=L,pe()})}function U(L){const N=new Date(b.value[0]+"T12:00:00Z");N.setUTCDate(N.getUTCDate()+L*7),me(N.toISOString().slice(0,10))}function D(L,N,R){if(R.value=L.shiftId,ae.value||L.blocked||!p.can("schedules","manual"))return;const j=k.value.find(Z=>Z.id===N);if(j&&nt(j))_.value=L.startTime||"08:00",M.value={cell:L,shift:j};else try{kt(L,j),S.value=""}catch(Z){S.value=de(Z)}}function we(){!M.value||!Y.value||(kt(M.value.cell,M.value.shift,_.value),M.value=null,S.value="")}function V(L){var N,R,j,Z;ae.value||Object.assign(L,{shiftId:((N=L.original)==null?void 0:N.shiftId)||"",startTime:((R=L.original)==null?void 0:R.startTime)||"",endTime:((j=L.original)==null?void 0:j.endTime)||"",crossDay:!!((Z=L.original)!=null&&Z.crossDay),dirty:!1})}function E(){if(!(ae.value||!ee.value||!p.can("schedules","manual"))){if(K.value.some(L=>L.date<Xe())){S.value=l("scheduleManual.errors.past");return}try{I.value=go(G.value)}catch(L){S.value=de(L)}}}async function T(){var L;if(!(m.value||!((L=I.value)!=null&&L.length)||!p.can("schedules","manual"))){if(I.value.some(N=>N.ngayLamViec<Xe())){I.value=null,S.value=l("scheduleManual.errors.past");return}m.value=!0,S.value="";try{const N=await po(I.value);I.value=null,G.value=[],f.success(l("scheduleManual.saved",{created:N.soThemMoi,updated:N.soCapNhat,total:N.tongSo})),t("saved",b.value[0]),await pe()}catch(N){I.value=null,S.value=de(N)}finally{m.value=!1}}}function A(L){y.value&&(ee.value||m.value)&&L.preventDefault()}return typeof window<"u"&&window.addEventListener("beforeunload",A),Dt(()=>!y.value||!m.value&&(!ee.value||window.confirm(l("scheduleManual.discardBody")))),re(()=>p.can("schedules","manual"),L=>{!L&&!m.value&&(++ve,y.value=!1,G.value=[],t("busy",!1))}),_e(()=>{++ve,typeof window<"u"&&window.removeEventListener("beforeunload",A),y.value&&t("busy",!1)}),(L,N)=>(o(),s(z,null,[W(ue,{label:O(l)("scheduleManual.open"),icon:"pi pi-table",disabled:n.disabled,onClick:xe},null,8,["label","disabled"]),W(O(Ve),{visible:y.value,modal:"",header:O(l)("scheduleManual.title"),class:"schedule-dialog manual-schedule-dialog",closable:!m.value,"close-on-escape":!m.value&&!I.value&&!M.value&&!w.value,"dismissable-mask":!1,style:{width:"1440px",maxWidth:"97vw"},"onUpdate:visible":N[5]||(N[5]=R=>!R&&Ae())},{footer:ie(()=>[e("div",ei,[e("span",null,a(O(l)("scheduleManual.saveSummary",{created:te.value,updated:K.value.length-te.value})),1),e("div",null,[W(ue,{label:O(l)("scheduleManual.close"),severity:"secondary",outlined:"",disabled:m.value||!!I.value||!!M.value||!!w.value,onClick:Ae},null,8,["label","disabled"]),W(ue,{label:O(l)("scheduleManual.review"),icon:"pi pi-check",disabled:ae.value||!ee.value||!!S.value&&!G.value.length,onClick:E},null,8,["label","disabled"])])])]),default:ie(()=>[e("div",yo,[e("p",bo,a(O(l)("scheduleManual.intro")),1),e("div",qo,[e("label",null,[P(a(O(l)("scheduleManual.department"))+" ",1),e("select",{value:h.value,disabled:ae.value,onChange:N[0]||(N[0]=R=>Oe(R.target.value,R.target))},[e("option",wo,a(O(l)("scheduleManual.chooseDepartment")),1),(o(!0),s(z,null,X(n.departments,R=>(o(),s("option",{key:R.code,value:R.code},a(R.name)+" ("+a(R.code)+") ",9,Co))),128))],40,ko)]),e("div",To,[e("button",{type:"button","aria-label":O(l)("scheduleManual.previousWeek"),disabled:ae.value,onClick:N[1]||(N[1]=R=>U(-1))},[...N[14]||(N[14]=[e("i",{class:"pi pi-chevron-left","aria-hidden":"true"},null,-1)])],8,$o),e("label",null,[P(a(O(l)("scheduleManual.week")),1),e("input",{type:"date",value:g.value,disabled:ae.value,onChange:N[2]||(N[2]=R=>me(R.target.value,R.target))},null,40,Do)]),e("button",{type:"button","aria-label":O(l)("scheduleManual.nextWeek"),disabled:ae.value,onClick:N[3]||(N[3]=R=>U(1))},[...N[15]||(N[15]=[e("i",{class:"pi pi-chevron-right","aria-hidden":"true"},null,-1)])],8,Io)]),e("label",So,[P(a(O(l)("scheduleManual.search")),1),le(e("input",{"onUpdate:modelValue":N[4]||(N[4]=R=>B.value=R),type:"search",placeholder:O(l)("scheduleManual.searchPlaceholder"),disabled:ae.value},null,8,No),[[Fe,B.value]])])]),e("div",xo,[e("span",null,a(O(l)("scheduleManual.employees",{count:De.value})),1),b.value.length?(o(),s("strong",Eo,a(se(b.value[0]))+" – "+a(se(b.value[6])),1)):x("",!0),e("span",Vo,a(O(l)("scheduleManual.changes",{count:K.value.length})),1)]),S.value?(o(),s("div",Ao,[P(a(S.value),1),!G.value.length&&!C.value?(o(),s("button",{key:0,type:"button",disabled:m.value,onClick:pe},a(O(l)("scheduleManual.retry")),9,Mo)):x("",!0)])):x("",!0),C.value?(o(),s("div",Lo,[N[16]||(N[16]=e("i",{class:"pi pi-spin pi-spinner","aria-hidden":"true"},null,-1)),P(a(O(l)("scheduleManual.loading")),1)])):h.value?!S.value||G.value.length?(o(),s("div",{key:3,class:"manual-grid-wrap",tabindex:"0",role:"region","aria-label":O(l)("scheduleManual.gridLabel")},[e("table",Bo,[e("caption",Uo,a(O(l)("scheduleManual.gridLabel")),1),e("thead",null,[e("tr",null,[e("th",Fo,a(O(l)("scheduleManual.employee")),1),(o(!0),s(z,null,X(b.value,R=>(o(),s("th",{key:R,scope:"col",class:ne({"manual-weekend":[0,6].includes(new Date(R).getUTCDay())})},[e("span",null,a(se(R,!0)),1),e("strong",null,a(se(R)),1)],2))),128))])]),e("tbody",null,[(o(!0),s(z,null,X(ke.value,R=>(o(),s("tr",{key:R.employee.code},[e("th",Ro,[e("strong",null,a(R.employee.name),1),e("small",null,a(R.employee.code),1)]),(o(!0),s(z,null,X(R.cells,j=>(o(),s("td",{key:j.date,class:ne({"manual-dirty":j.dirty,"manual-blocked":j.blocked,"manual-weekend":[0,6].includes(new Date(j.date).getUTCDay())})},[e("select",{value:j.shiftId,disabled:ae.value||j.blocked,"aria-label":`${R.employee.name} · ${se(j.date)}`,onChange:Z=>D(j,Z.target.value,Z.target)},[e("option",{value:"",disabled:!!j.original},a(O(l)("scheduleManual.emptyCell")),9,zo),j.original&&!k.value.some(Z=>{var he;return Z.id===((he=j.original)==null?void 0:he.shiftId)})?(o(),s("option",{key:0,value:j.original.shiftId,disabled:""},a(j.original.shiftSymbol||j.original.shiftId),9,Go)):x("",!0),(o(!0),s(z,null,X(k.value,Z=>(o(),s("option",{key:Z.id,value:Z.id},a(Z.code)+" · "+a(Z.name||Z.id),9,Ko))),128))],40,Ho),e("div",jo,[e("span",null,[P(a(j.startTime&&j.endTime?`${j.startTime}–${j.endTime}`:"—"),1),j.crossDay?(o(),s("small",Xo,a(O(l)("scheduleManual.nextDay")),1)):x("",!0)]),j.shiftId&&k.value.some(Z=>Z.id===j.shiftId&&O(nt)(Z))&&!j.blocked?(o(),s("button",{key:0,type:"button",disabled:ae.value,"aria-label":O(l)("scheduleManual.editTime")+" · "+R.employee.name+" · "+se(j.date),onClick:Z=>{M.value={cell:j,shift:k.value.find(he=>he.id===j.shiftId)},_.value=j.startTime||"08:00"}},[...N[17]||(N[17]=[e("i",{class:"pi pi-clock","aria-hidden":"true"},null,-1)])],8,Wo)):x("",!0)]),e("div",Yo,[e("small",null,a(j.dirty?O(l)("scheduleManual.changed"):j.blocked?O(l)("scheduleManual.readonly"):j.original?O(l)("scheduleManual.existing"):O(l)("scheduleManual.unassigned")),1),j.dirty?(o(),s("button",{key:0,type:"button",disabled:ae.value,onClick:Z=>V(j)},a(O(l)("scheduleManual.undo")),9,Jo)):x("",!0)])],2))),128))]))),128)),ke.value.length?x("",!0):(o(),s("tr",Qo,[e("td",Zo,a(O(l)("scheduleManual.noEmployees")),1)]))])])],8,Po)):x("",!0):(o(),s("div",Oo,a(O(l)("scheduleManual.chooseDepartment")),1)),e("p",_o,[N[18]||(N[18]=e("i",{class:"pi pi-info-circle","aria-hidden":"true"},null,-1)),P(a(O(l)("scheduleManual.note")),1)])])]),_:1},8,["visible","header","closable","close-on-escape"]),W(O(Ve),{visible:!!M.value,modal:"",header:O(l)("scheduleManual.flexTitle"),class:"schedule-dialog",style:{width:"430px",maxWidth:"95vw"},"onUpdate:visible":N[8]||(N[8]=R=>!R&&(M.value=null))},{default:ie(()=>{var R,j;return[e("form",{class:"manual-time-form",onSubmit:ot(we,["prevent"])},[e("p",null,a((R=M.value)==null?void 0:R.cell.employee.name)+" · "+a((j=M.value)==null?void 0:j.cell.date),1),e("label",null,[P(a(O(l)("scheduleManual.start")),1),le(e("input",{"onUpdate:modelValue":N[6]||(N[6]=Z=>_.value=Z),type:"time",required:""},null,512),[[Fe,_.value]])]),e("label",null,[P(a(O(l)("scheduleManual.end")),1),e("input",{value:Y.value,type:"time",disabled:""},null,8,ni)]),e("p",null,[P(a(O(l)("scheduleManual.eightHours"))+" ",1),Y.value&&Y.value<_.value?(o(),s("strong",ti,a(O(l)("scheduleManual.nextDay")),1)):x("",!0)]),e("div",li,[W(ue,{label:O(l)("scheduleManual.cancel"),severity:"secondary",outlined:"",onClick:N[7]||(N[7]=Z=>M.value=null)},null,8,["label"]),W(ue,{type:"submit",label:O(l)("scheduleManual.apply"),disabled:!Y.value},null,8,["label","disabled"])])],32)]}),_:1},8,["visible","header"]),W(O(Ve),{visible:!!I.value,modal:"",header:O(l)("scheduleManual.confirmTitle"),class:"schedule-dialog",closable:!m.value,"close-on-escape":!m.value,style:{width:"560px",maxWidth:"95vw"},"onUpdate:visible":N[10]||(N[10]=R=>!R&&!m.value&&(I.value=null))},{footer:ie(()=>[W(ue,{label:O(l)("scheduleManual.back"),severity:"secondary",outlined:"",disabled:m.value,onClick:N[9]||(N[9]=R=>I.value=null)},null,8,["label","disabled"]),W(ue,{label:O(l)("scheduleManual.confirmSave"),icon:"pi pi-save",loading:m.value,disabled:m.value,onClick:T},null,8,["label","loading","disabled"])]),default:ie(()=>{var R,j;return[e("p",null,a(O(l)("scheduleManual.confirmBody",{count:((R=I.value)==null?void 0:R.length)||0})),1),e("p",null,a((j=n.departments.find(Z=>Z.code===h.value))==null?void 0:j.name)+" · "+a(b.value[0])+" – "+a(b.value[6]),1),e("p",null,a(O(l)("scheduleManual.saveSummary",{created:te.value,updated:K.value.length-te.value})),1)]}),_:1},8,["visible","header","closable","close-on-escape"]),W(O(Ve),{visible:!!w.value,modal:"",header:O(l)("scheduleManual.discardTitle"),class:"schedule-dialog",style:{width:"460px",maxWidth:"95vw"},"onUpdate:visible":N[13]||(N[13]=R=>!R&&(w.value=null))},{footer:ie(()=>[W(ue,{label:O(l)("scheduleManual.continueEditing"),severity:"secondary",outlined:"",onClick:N[11]||(N[11]=R=>w.value=null)},null,8,["label"]),W(ue,{label:O(l)("scheduleManual.discard"),severity:"danger",onClick:N[12]||(N[12]=R=>{var j;(j=w.value)==null||j.call(w),w.value=null})},null,8,["label"])]),default:ie(()=>[e("p",null,a(O(l)("scheduleManual.discardBody")),1)]),_:1},8,["visible","header"])],64))}});function tt(n,r=dn(new Date().toISOString())){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const{from:c}=xn(n,"week");return c>=r}const oi=He`
  mutation CreateLichXoayCa($maBoPhan: String!, $tuNgay: LocalDate!, $denNgay: LocalDate!) {
    createLichXoayCa(input: { maBoPhan: $maBoPhan, tuNgay: $tuNgay, denNgay: $denNgay }) {
      isResults
      message
      data {
        maBoPhan
        tuNgay
        denNgay
        soPhanCong
        soCaLamViec
        soNgayDO000
        duDinhBien
        tatCaNhanVienDuSauNgay
        canhBao
      }
    }
  }
`;async function ii(n,r){if(!n||!tt(r))throw new Error("Chỉ được tạo lịch tuần tương lai hoặc tuần hiện tại vào thứ Hai.");const{from:c,to:t}=xn(r,"week"),{data:l}=await ze.mutate({mutation:oi,variables:{maBoPhan:n,tuNgay:c,denNgay:t},errorPolicy:"none"});if(!(l!=null&&l.createLichXoayCa))throw new Error("Không nhận được kết quả xếp ca.");return l.createLichXoayCa}const si={key:0,class:"auto-schedule"},ri=["disabled"],ui={key:0},di={key:1},ci={key:0,class:"schedule-dialog-body"},vi={key:0,class:"schedule-dialog-details"},hi={key:1,class:"schedule-dialog-message warning"},mi=Ne({__name:"ScheduleRotatingDialog",props:{eligible:{type:Boolean},departmentCode:{},anchor:{},week:{type:Boolean},disabled:{type:Boolean}},emits:["saved","busy"],setup(n,{emit:r}){const c=nn(),t=n,l=r,v=$(!1),u=$(!1),p=$(),f=Q(()=>t.week&&tt(t.anchor));async function y(){if(!(!t.eligible||t.disabled||v.value||!t.departmentCode||!t.week||!tt(t.anchor))){v.value=!0,l("busy",!0);try{p.value=await ii(t.departmentCode,t.anchor),p.value.isResults?l("saved"):(p.value.message=Te(p.value),c.error(p.value.message))}catch(C){c.error(C),p.value={isResults:!1,message:Te(C)}}finally{u.value=!0,v.value=!1,l("busy",!1)}}}return(C,m)=>(o(),s(z,null,[n.eligible?(o(),s("div",si,[e("button",{type:"button",class:"auto-schedule-button",disabled:n.disabled||v.value||!f.value||!n.departmentCode,onClick:y},a(v.value?"Đang tạo lịch…":"Tự động tạo lịch"),9,ri),n.week?f.value?x("",!0):(o(),s("p",di,"Chỉ được tạo lịch tuần tương lai hoặc tuần hiện tại vào thứ Hai.")):(o(),s("p",ui,"Chọn chế độ tuần để tự động tạo lịch."))])):x("",!0),W(O(Ve),{class:"schedule-dialog",visible:u.value,"onUpdate:visible":m[1]||(m[1]=S=>u.value=S),modal:"",header:"Kết quả xếp ca",style:{width:"520px",maxWidth:"95vw"}},{footer:ie(()=>[W(ue,{type:"button",label:"Đóng",severity:"secondary",outlined:"",onClick:m[0]||(m[0]=S=>u.value=!1)})]),default:ie(()=>{var S;return[p.value?(o(),s("div",ci,[e("p",{class:ne(["schedule-dialog-message",p.value.isResults?"success":"error"]),role:"status"},a(p.value.message||(p.value.isResults?"Tạo lịch thành công.":"Tạo lịch không thành công.")),3),p.value.data?(o(),s("dl",vi,[m[2]||(m[2]=e("dt",null,"Bộ phận",-1)),e("dd",null,a(p.value.data.maBoPhan),1),m[3]||(m[3]=e("dt",null,"Từ ngày",-1)),e("dd",null,a(p.value.data.tuNgay),1),m[4]||(m[4]=e("dt",null,"Đến ngày",-1)),e("dd",null,a(p.value.data.denNgay),1),m[5]||(m[5]=e("dt",null,"Số phân công",-1)),e("dd",null,a(p.value.data.soPhanCong),1),m[6]||(m[6]=e("dt",null,"Số ca làm việc",-1)),e("dd",null,a(p.value.data.soCaLamViec),1),m[7]||(m[7]=e("dt",null,"Số ngày DO000",-1)),e("dd",null,a(p.value.data.soNgayDO000),1),m[8]||(m[8]=e("dt",null,"Đủ định biên",-1)),e("dd",null,a(p.value.data.duDinhBien?"Có":"Không"),1),m[9]||(m[9]=e("dt",null,"Tất cả nhân viên đủ sáu ngày",-1)),e("dd",null,a(p.value.data.tatCaNhanVienDuSauNgay?"Có":"Không"),1)])):x("",!0),(S=p.value.data)!=null&&S.canhBao?(o(),s("p",hi,a(Array.isArray(p.value.data.canhBao)?p.value.data.canhBao.join(`
`):p.value.data.canhBao),1)):x("",!0)])):x("",!0)]}),_:1},8,["visible"])],64))}});var pi=`
    /*!
* Quill Editor v1.3.3
* https://quilljs.com/
* Copyright (c) 2014, Jason Chen
* Copyright (c) 2013, salesforce.com
*/
    .ql-container {
        box-sizing: border-box;
        font-family: Helvetica, Arial, sans-serif;
        font-size: 13px;
        height: 100%;
        margin: 0;
        position: relative;
    }
    .ql-container.ql-disabled .ql-tooltip {
        visibility: hidden;
    }
    .ql-container.ql-disabled .ql-editor ul[data-checked] > li::before {
        pointer-events: none;
    }
    .ql-clipboard {
        inset-inline-start: -100000px;
        height: 1px;
        overflow-y: hidden;
        position: absolute;
        top: 50%;
    }
    .ql-clipboard p {
        margin: 0;
        padding: 0;
    }
    .ql-editor {
        box-sizing: border-box;
        line-height: 1.42;
        height: 100%;
        outline: none;
        overflow-y: auto;
        padding: 12px 15px;
        tab-size: 4;
        -moz-tab-size: 4;
        text-align: left;
        white-space: pre-wrap;
        word-wrap: break-word;
    }
    .ql-editor > * {
        cursor: text;
    }
    .ql-editor p,
    .ql-editor ol,
    .ql-editor ul,
    .ql-editor pre,
    .ql-editor blockquote,
    .ql-editor h1,
    .ql-editor h2,
    .ql-editor h3,
    .ql-editor h4,
    .ql-editor h5,
    .ql-editor h6 {
        margin: 0;
        padding: 0;
        counter-reset: list-1 list-2 list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor ol,
    .ql-editor ul {
        padding-inline-start: 1.5rem;
    }
    .ql-editor ol > li,
    .ql-editor ul > li {
        list-style-type: none;
    }
    .ql-editor ul > li::before {
        content: '\\2022';
    }
    .ql-editor ul[data-checked='true'],
    .ql-editor ul[data-checked='false'] {
        pointer-events: none;
    }
    .ql-editor ul[data-checked='true'] > li *,
    .ql-editor ul[data-checked='false'] > li * {
        pointer-events: all;
    }
    .ql-editor ul[data-checked='true'] > li::before,
    .ql-editor ul[data-checked='false'] > li::before {
        color: #777;
        cursor: pointer;
        pointer-events: all;
    }
    .ql-editor ul[data-checked='true'] > li::before {
        content: '\\2611';
    }
    .ql-editor ul[data-checked='false'] > li::before {
        content: '\\2610';
    }
    .ql-editor li::before {
        display: inline-block;
        white-space: nowrap;
        width: 1.2rem;
    }
    .ql-editor li:not(.ql-direction-rtl)::before {
        margin-inline-start: -1.5rem;
        margin-inline-end: 0.3rem;
        text-align: right;
    }
    .ql-editor li.ql-direction-rtl::before {
        margin-inline-start: 0.3rem;
        margin-inline-end: -1.5rem;
    }
    .ql-editor ol li:not(.ql-direction-rtl),
    .ql-editor ul li:not(.ql-direction-rtl) {
        padding-inline-start: 1.5rem;
    }
    .ql-editor ol li.ql-direction-rtl,
    .ql-editor ul li.ql-direction-rtl {
        padding-inline-end: 1.5rem;
    }
    .ql-editor ol li {
        counter-reset: list-1 list-2 list-3 list-4 list-5 list-6 list-7 list-8 list-9;
        counter-increment: list-0;
    }
    .ql-editor ol li:before {
        content: counter(list-0, decimal) '. ';
    }
    .ql-editor ol li.ql-indent-1 {
        counter-increment: list-1;
    }
    .ql-editor ol li.ql-indent-1:before {
        content: counter(list-1, lower-alpha) '. ';
    }
    .ql-editor ol li.ql-indent-1 {
        counter-reset: list-2 list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor ol li.ql-indent-2 {
        counter-increment: list-2;
    }
    .ql-editor ol li.ql-indent-2:before {
        content: counter(list-2, lower-roman) '. ';
    }
    .ql-editor ol li.ql-indent-2 {
        counter-reset: list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor ol li.ql-indent-3 {
        counter-increment: list-3;
    }
    .ql-editor ol li.ql-indent-3:before {
        content: counter(list-3, decimal) '. ';
    }
    .ql-editor ol li.ql-indent-3 {
        counter-reset: list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor ol li.ql-indent-4 {
        counter-increment: list-4;
    }
    .ql-editor ol li.ql-indent-4:before {
        content: counter(list-4, lower-alpha) '. ';
    }
    .ql-editor ol li.ql-indent-4 {
        counter-reset: list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor ol li.ql-indent-5 {
        counter-increment: list-5;
    }
    .ql-editor ol li.ql-indent-5:before {
        content: counter(list-5, lower-roman) '. ';
    }
    .ql-editor ol li.ql-indent-5 {
        counter-reset: list-6 list-7 list-8 list-9;
    }
    .ql-editor ol li.ql-indent-6 {
        counter-increment: list-6;
    }
    .ql-editor ol li.ql-indent-6:before {
        content: counter(list-6, decimal) '. ';
    }
    .ql-editor ol li.ql-indent-6 {
        counter-reset: list-7 list-8 list-9;
    }
    .ql-editor ol li.ql-indent-7 {
        counter-increment: list-7;
    }
    .ql-editor ol li.ql-indent-7:before {
        content: counter(list-7, lower-alpha) '. ';
    }
    .ql-editor ol li.ql-indent-7 {
        counter-reset: list-8 list-9;
    }
    .ql-editor ol li.ql-indent-8 {
        counter-increment: list-8;
    }
    .ql-editor ol li.ql-indent-8:before {
        content: counter(list-8, lower-roman) '. ';
    }
    .ql-editor ol li.ql-indent-8 {
        counter-reset: list-9;
    }
    .ql-editor ol li.ql-indent-9 {
        counter-increment: list-9;
    }
    .ql-editor ol li.ql-indent-9:before {
        content: counter(list-9, decimal) '. ';
    }
    .ql-editor .ql-video {
        display: block;
        max-width: 100%;
    }
    .ql-editor .ql-video.ql-align-center {
        margin: 0 auto;
    }
    .ql-editor .ql-video.ql-align-right {
        margin: 0 0 0 auto;
    }
    .ql-editor .ql-bg-black {
        background: #000;
    }
    .ql-editor .ql-bg-red {
        background: #e60000;
    }
    .ql-editor .ql-bg-orange {
        background: #f90;
    }
    .ql-editor .ql-bg-yellow {
        background: #ff0;
    }
    .ql-editor .ql-bg-green {
        background: #008a00;
    }
    .ql-editor .ql-bg-blue {
        background: #06c;
    }
    .ql-editor .ql-bg-purple {
        background: #93f;
    }
    .ql-editor .ql-color-white {
        color: #fff;
    }
    .ql-editor .ql-color-red {
        color: #e60000;
    }
    .ql-editor .ql-color-orange {
        color: #f90;
    }
    .ql-editor .ql-color-yellow {
        color: #ff0;
    }
    .ql-editor .ql-color-green {
        color: #008a00;
    }
    .ql-editor .ql-color-blue {
        color: #06c;
    }
    .ql-editor .ql-color-purple {
        color: #93f;
    }
    .ql-editor .ql-font-serif {
        font-family:
            Georgia,
            Times New Roman,
            serif;
    }
    .ql-editor .ql-font-monospace {
        font-family:
            Monaco,
            Courier New,
            monospace;
    }
    .ql-editor .ql-size-small {
        font-size: 0.75rem;
    }
    .ql-editor .ql-size-large {
        font-size: 1.5rem;
    }
    .ql-editor .ql-size-huge {
        font-size: 2.5rem;
    }
    .ql-editor .ql-direction-rtl {
        direction: rtl;
        text-align: inherit;
    }
    .ql-editor .ql-align-center {
        text-align: center;
    }
    .ql-editor .ql-align-justify {
        text-align: justify;
    }
    .ql-editor .ql-align-right {
        text-align: right;
    }
    .ql-editor.ql-blank::before {
        color: dt('form.field.placeholder.color');
        content: attr(data-placeholder);
        font-style: italic;
        inset-inline-start: 15px;
        pointer-events: none;
        position: absolute;
        inset-inline-end: 15px;
    }
    .ql-snow.ql-toolbar:after,
    .ql-snow .ql-toolbar:after {
        clear: both;
        content: '';
        display: table;
    }
    .ql-snow.ql-toolbar button,
    .ql-snow .ql-toolbar button {
        background: none;
        border: none;
        cursor: pointer;
        display: inline-block;
        float: left;
        height: 24px;
        padding-block: 3px;
        padding-inline: 5px;
        width: 28px;
    }
    .ql-snow.ql-toolbar button svg,
    .ql-snow .ql-toolbar button svg {
        float: left;
        height: 100%;
    }
    .ql-snow.ql-toolbar button:active:hover,
    .ql-snow .ql-toolbar button:active:hover {
        outline: none;
    }
    .ql-snow.ql-toolbar input.ql-image[type='file'],
    .ql-snow .ql-toolbar input.ql-image[type='file'] {
        display: none;
    }
    .ql-snow.ql-toolbar button:hover,
    .ql-snow .ql-toolbar button:hover,
    .ql-snow.ql-toolbar button:focus,
    .ql-snow .ql-toolbar button:focus,
    .ql-snow.ql-toolbar button.ql-active,
    .ql-snow .ql-toolbar button.ql-active,
    .ql-snow.ql-toolbar .ql-picker-label:hover,
    .ql-snow .ql-toolbar .ql-picker-label:hover,
    .ql-snow.ql-toolbar .ql-picker-label.ql-active,
    .ql-snow .ql-toolbar .ql-picker-label.ql-active,
    .ql-snow.ql-toolbar .ql-picker-item:hover,
    .ql-snow .ql-toolbar .ql-picker-item:hover,
    .ql-snow.ql-toolbar .ql-picker-item.ql-selected,
    .ql-snow .ql-toolbar .ql-picker-item.ql-selected {
        color: #06c;
    }
    .ql-snow.ql-toolbar button:hover .ql-fill,
    .ql-snow .ql-toolbar button:hover .ql-fill,
    .ql-snow.ql-toolbar button:focus .ql-fill,
    .ql-snow .ql-toolbar button:focus .ql-fill,
    .ql-snow.ql-toolbar button.ql-active .ql-fill,
    .ql-snow .ql-toolbar button.ql-active .ql-fill,
    .ql-snow.ql-toolbar .ql-picker-label:hover .ql-fill,
    .ql-snow .ql-toolbar .ql-picker-label:hover .ql-fill,
    .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-fill,
    .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-fill,
    .ql-snow.ql-toolbar .ql-picker-item:hover .ql-fill,
    .ql-snow .ql-toolbar .ql-picker-item:hover .ql-fill,
    .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-fill,
    .ql-snow .ql-toolbar .ql-picker-item.ql-selected .ql-fill,
    .ql-snow.ql-toolbar button:hover .ql-stroke.ql-fill,
    .ql-snow .ql-toolbar button:hover .ql-stroke.ql-fill,
    .ql-snow.ql-toolbar button:focus .ql-stroke.ql-fill,
    .ql-snow .ql-toolbar button:focus .ql-stroke.ql-fill,
    .ql-snow.ql-toolbar button.ql-active .ql-stroke.ql-fill,
    .ql-snow .ql-toolbar button.ql-active .ql-stroke.ql-fill,
    .ql-snow.ql-toolbar .ql-picker-label:hover .ql-stroke.ql-fill,
    .ql-snow .ql-toolbar .ql-picker-label:hover .ql-stroke.ql-fill,
    .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-stroke.ql-fill,
    .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-stroke.ql-fill,
    .ql-snow.ql-toolbar .ql-picker-item:hover .ql-stroke.ql-fill,
    .ql-snow .ql-toolbar .ql-picker-item:hover .ql-stroke.ql-fill,
    .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-stroke.ql-fill,
    .ql-snow .ql-toolbar .ql-picker-item.ql-selected .ql-stroke.ql-fill {
        fill: #06c;
    }
    .ql-snow.ql-toolbar button:hover .ql-stroke,
    .ql-snow .ql-toolbar button:hover .ql-stroke,
    .ql-snow.ql-toolbar button:focus .ql-stroke,
    .ql-snow .ql-toolbar button:focus .ql-stroke,
    .ql-snow.ql-toolbar button.ql-active .ql-stroke,
    .ql-snow .ql-toolbar button.ql-active .ql-stroke,
    .ql-snow.ql-toolbar .ql-picker-label:hover .ql-stroke,
    .ql-snow .ql-toolbar .ql-picker-label:hover .ql-stroke,
    .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-stroke,
    .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-stroke,
    .ql-snow.ql-toolbar .ql-picker-item:hover .ql-stroke,
    .ql-snow .ql-toolbar .ql-picker-item:hover .ql-stroke,
    .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-stroke,
    .ql-snow .ql-toolbar .ql-picker-item.ql-selected .ql-stroke,
    .ql-snow.ql-toolbar button:hover .ql-stroke-miter,
    .ql-snow .ql-toolbar button:hover .ql-stroke-miter,
    .ql-snow.ql-toolbar button:focus .ql-stroke-miter,
    .ql-snow .ql-toolbar button:focus .ql-stroke-miter,
    .ql-snow.ql-toolbar button.ql-active .ql-stroke-miter,
    .ql-snow.ql-toolbar button.ql-active .ql-stroke-miter,
    .ql-snow.ql-toolbar .ql-picker-label:hover .ql-stroke-miter,
    .ql-snow .ql-toolbar .ql-picker-label:hover .ql-stroke-miter,
    .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-stroke-miter,
    .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-stroke-miter,
    .ql-snow.ql-toolbar .ql-picker-item:hover .ql-stroke-miter,
    .ql-snow .ql-toolbar .ql-picker-item:hover .ql-stroke-miter,
    .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-stroke-miter,
    .ql-snow .ql-toolbar .ql-picker-item.ql-selected .ql-stroke-miter {
        stroke: #06c;
    }
    @media (pointer: coarse) {
        .ql-snow.ql-toolbar button:hover:not(.ql-active),
        .ql-snow .ql-toolbar button:hover:not(.ql-active) {
            color: #444;
        }
        .ql-snow.ql-toolbar button:hover:not(.ql-active) .ql-fill,
        .ql-snow .ql-toolbar button:hover:not(.ql-active) .ql-fill,
        .ql-snow.ql-toolbar button:hover:not(.ql-active) .ql-stroke.ql-fill,
        .ql-snow .ql-toolbar button:hover:not(.ql-active) .ql-stroke.ql-fill {
            fill: #444;
        }
        .ql-snow.ql-toolbar button:hover:not(.ql-active) .ql-stroke,
        .ql-snow .ql-toolbar button:hover:not(.ql-active) .ql-stroke,
        .ql-snow.ql-toolbar button:hover:not(.ql-active) .ql-stroke-miter,
        .ql-snow .ql-toolbar button:hover:not(.ql-active) .ql-stroke-miter {
            stroke: #444;
        }
    }
    .ql-snow {
        box-sizing: border-box;
    }
    .ql-snow * {
        box-sizing: border-box;
    }
    .ql-snow .ql-hidden {
        display: none;
    }
    .ql-snow .ql-out-bottom,
    .ql-snow .ql-out-top {
        visibility: hidden;
    }
    .ql-snow .ql-tooltip {
        position: absolute;
        transform: translateY(10px);
    }
    .ql-snow .ql-tooltip a {
        cursor: pointer;
        text-decoration: none;
    }
    .ql-snow .ql-tooltip.ql-flip {
        transform: translateY(-10px);
    }
    .ql-snow .ql-formats {
        display: inline-block;
        vertical-align: middle;
    }
    .ql-snow .ql-formats:after {
        clear: both;
        content: '';
        display: table;
    }
    .ql-snow .ql-stroke {
        fill: none;
        stroke: #444;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 2;
    }
    .ql-snow .ql-stroke-miter {
        fill: none;
        stroke: #444;
        stroke-miterlimit: 10;
        stroke-width: 2;
    }
    .ql-snow .ql-fill,
    .ql-snow .ql-stroke.ql-fill {
        fill: #444;
    }
    .ql-snow .ql-empty {
        fill: none;
    }
    .ql-snow .ql-even {
        fill-rule: evenodd;
    }
    .ql-snow .ql-thin,
    .ql-snow .ql-stroke.ql-thin {
        stroke-width: 1;
    }
    .ql-snow .ql-transparent {
        opacity: 0.4;
    }
    .ql-snow .ql-direction svg:last-child {
        display: none;
    }
    .ql-snow .ql-direction.ql-active svg:last-child {
        display: inline;
    }
    .ql-snow .ql-direction.ql-active svg:first-child {
        display: none;
    }
    .ql-snow .ql-editor h1 {
        font-size: 2rem;
    }
    .ql-snow .ql-editor h2 {
        font-size: 1.5rem;
    }
    .ql-snow .ql-editor h3 {
        font-size: 1.17rem;
    }
    .ql-snow .ql-editor h4 {
        font-size: 1rem;
    }
    .ql-snow .ql-editor h5 {
        font-size: 0.83rem;
    }
    .ql-snow .ql-editor h6 {
        font-size: 0.67rem;
    }
    .ql-snow .ql-editor a {
        text-decoration: underline;
    }
    .ql-snow .ql-editor blockquote {
        border-inline-start: 4px solid #ccc;
        margin-block-end: 5px;
        margin-block-start: 5px;
        padding-inline-start: 16px;
    }
    .ql-snow .ql-editor code,
    .ql-snow .ql-editor pre {
        background: #f0f0f0;
        border-radius: 3px;
    }
    .ql-snow .ql-editor pre {
        white-space: pre-wrap;
        margin-block-end: 5px;
        margin-block-start: 5px;
        padding: 5px 10px;
    }
    .ql-snow .ql-editor code {
        font-size: 85%;
        padding: 2px 4px;
    }
    .ql-snow .ql-editor pre.ql-syntax {
        background: #23241f;
        color: #f8f8f2;
        overflow: visible;
    }
    .ql-snow .ql-editor img {
        max-width: 100%;
    }
    .ql-snow .ql-picker {
        color: #444;
        display: inline-block;
        float: left;
        inset-inline-start: 0;
        font-size: 14px;
        font-weight: 500;
        height: 24px;
        position: relative;
        vertical-align: middle;
    }
    .ql-snow .ql-picker-label {
        cursor: pointer;
        display: inline-block;
        height: 100%;
        padding-inline-start: 8px;
        padding-inline-end: 2px;
        position: relative;
        width: 100%;
    }
    .ql-snow .ql-picker-label::before {
        display: inline-block;
        line-height: 22px;
    }
    .ql-snow .ql-picker-options {
        background: #fff;
        display: none;
        min-width: 100%;
        padding: 4px 8px;
        position: absolute;
        white-space: nowrap;
    }
    .ql-snow .ql-picker-options .ql-picker-item {
        cursor: pointer;
        display: block;
        padding-block-end: 5px;
        padding-block-start: 5px;
    }
    .ql-snow .ql-picker.ql-expanded .ql-picker-label {
        color: #ccc;
        z-index: 2;
    }
    .ql-snow .ql-picker.ql-expanded .ql-picker-label .ql-fill {
        fill: #ccc;
    }
    .ql-snow .ql-picker.ql-expanded .ql-picker-label .ql-stroke {
        stroke: #ccc;
    }
    .ql-snow .ql-picker.ql-expanded .ql-picker-options {
        display: block;
        margin-block-start: -1px;
        top: 100%;
        z-index: 1;
    }
    .ql-snow .ql-color-picker,
    .ql-snow .ql-icon-picker {
        width: 28px;
    }
    .ql-snow .ql-color-picker .ql-picker-label,
    .ql-snow .ql-icon-picker .ql-picker-label {
        padding: 2px 4px;
    }
    .ql-snow .ql-color-picker .ql-picker-label svg,
    .ql-snow .ql-icon-picker .ql-picker-label svg {
        inset-inline-end: 4px;
    }
    .ql-snow .ql-icon-picker .ql-picker-options {
        padding: 4px 0;
    }
    .ql-snow .ql-icon-picker .ql-picker-item {
        height: 24px;
        width: 24px;
        padding: 2px 4px;
    }
    .ql-snow .ql-color-picker .ql-picker-options {
        padding: 3px 5px;
        width: 152px;
    }
    .ql-snow .ql-color-picker .ql-picker-item {
        border: 1px solid transparent;
        float: left;
        height: 16px;
        margin: 2px;
        padding: 0;
        width: 16px;
    }
    .ql-snow .ql-picker:not(.ql-color-picker):not(.ql-icon-picker) svg {
        position: absolute;
        margin-block-start: -9px;
        inset-inline-end: 0;
        top: 50%;
        width: 18px;
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label[data-label]:not([data-label=''])::before,
    .ql-snow .ql-picker.ql-font .ql-picker-label[data-label]:not([data-label=''])::before,
    .ql-snow .ql-picker.ql-size .ql-picker-label[data-label]:not([data-label=''])::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-label]:not([data-label=''])::before,
    .ql-snow .ql-picker.ql-font .ql-picker-item[data-label]:not([data-label=''])::before,
    .ql-snow .ql-picker.ql-size .ql-picker-item[data-label]:not([data-label=''])::before {
        content: attr(data-label);
    }
    .ql-snow .ql-picker.ql-header {
        width: 98px;
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item::before {
        content: 'Normal';
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label[data-value='1']::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='1']::before {
        content: 'Heading 1';
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label[data-value='2']::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='2']::before {
        content: 'Heading 2';
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label[data-value='3']::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='3']::before {
        content: 'Heading 3';
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label[data-value='4']::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='4']::before {
        content: 'Heading 4';
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label[data-value='5']::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='5']::before {
        content: 'Heading 5';
    }
    .ql-snow .ql-picker.ql-header .ql-picker-label[data-value='6']::before,
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='6']::before {
        content: 'Heading 6';
    }
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='1']::before {
        font-size: 2rem;
    }
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='2']::before {
        font-size: 1.5rem;
    }
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='3']::before {
        font-size: 1.17rem;
    }
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='4']::before {
        font-size: 1rem;
    }
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='5']::before {
        font-size: 0.83rem;
    }
    .ql-snow .ql-picker.ql-header .ql-picker-item[data-value='6']::before {
        font-size: 0.67rem;
    }
    .ql-snow .ql-picker.ql-font {
        width: 108px;
    }
    .ql-snow .ql-picker.ql-font .ql-picker-label::before,
    .ql-snow .ql-picker.ql-font .ql-picker-item::before {
        content: 'Sans Serif';
    }
    .ql-snow .ql-picker.ql-font .ql-picker-label[data-value='serif']::before,
    .ql-snow .ql-picker.ql-font .ql-picker-item[data-value='serif']::before {
        content: 'Serif';
    }
    .ql-snow .ql-picker.ql-font .ql-picker-label[data-value='monospace']::before,
    .ql-snow .ql-picker.ql-font .ql-picker-item[data-value='monospace']::before {
        content: 'Monospace';
    }
    .ql-snow .ql-picker.ql-font .ql-picker-item[data-value='serif']::before {
        font-family:
            Georgia,
            Times New Roman,
            serif;
    }
    .ql-snow .ql-picker.ql-font .ql-picker-item[data-value='monospace']::before {
        font-family:
            Monaco,
            Courier New,
            monospace;
    }
    .ql-snow .ql-picker.ql-size {
        width: 98px;
    }
    .ql-snow .ql-picker.ql-size .ql-picker-label::before,
    .ql-snow .ql-picker.ql-size .ql-picker-item::before {
        content: 'Normal';
    }
    .ql-snow .ql-picker.ql-size .ql-picker-label[data-value='small']::before,
    .ql-snow .ql-picker.ql-size .ql-picker-item[data-value='small']::before {
        content: 'Small';
    }
    .ql-snow .ql-picker.ql-size .ql-picker-label[data-value='large']::before,
    .ql-snow .ql-picker.ql-size .ql-picker-item[data-value='large']::before {
        content: 'Large';
    }
    .ql-snow .ql-picker.ql-size .ql-picker-label[data-value='huge']::before,
    .ql-snow .ql-picker.ql-size .ql-picker-item[data-value='huge']::before {
        content: 'Huge';
    }
    .ql-snow .ql-picker.ql-size .ql-picker-item[data-value='small']::before {
        font-size: 10px;
    }
    .ql-snow .ql-picker.ql-size .ql-picker-item[data-value='large']::before {
        font-size: 18px;
    }
    .ql-snow .ql-picker.ql-size .ql-picker-item[data-value='huge']::before {
        font-size: 32px;
    }
    .ql-snow .ql-color-picker.ql-background .ql-picker-item {
        background: #fff;
    }
    .ql-snow .ql-color-picker.ql-color .ql-picker-item {
        background: #000;
    }
    .ql-toolbar.ql-snow {
        border: 1px solid #ccc;
        box-sizing: border-box;
        font-family: 'Helvetica Neue', 'Helvetica', 'Arial', sans-serif;
        padding: 8px;
    }
    .ql-toolbar.ql-snow .ql-formats {
        margin-inline-end: 15px;
    }
    .ql-toolbar.ql-snow .ql-picker-label {
        border: 1px solid transparent;
    }
    .ql-toolbar.ql-snow .ql-picker-options {
        border: 1px solid transparent;
        box-shadow: rgba(0, 0, 0, 0.2) 0 2px 8px;
    }
    .ql-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-label {
        border-color: #ccc;
    }
    .ql-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-options {
        border-color: #ccc;
    }
    .ql-toolbar.ql-snow .ql-color-picker .ql-picker-item.ql-selected,
    .ql-toolbar.ql-snow .ql-color-picker .ql-picker-item:hover {
        border-color: #000;
    }
    .ql-toolbar.ql-snow + .ql-container.ql-snow {
        border-block-start: 0;
    }
    .ql-snow .ql-tooltip {
        background: #fff;
        border: 1px solid #ccc;
        box-shadow: 0 0 5px #ddd;
        color: #444;
        padding: 5px 12px;
        white-space: nowrap;
    }
    .ql-snow .ql-tooltip::before {
        content: 'Visit URL:';
        line-height: 26px;
        margin-inline-end: 8px;
    }
    .ql-snow .ql-tooltip input[type='text'] {
        display: none;
        border: 1px solid #ccc;
        font-size: 13px;
        height: 26px;
        margin: 0;
        padding: 3px 5px;
        width: 170px;
    }
    .ql-snow .ql-tooltip a.ql-preview {
        display: inline-block;
        max-width: 200px;
        overflow-x: hidden;
        text-overflow: ellipsis;
        vertical-align: top;
    }
    .ql-snow .ql-tooltip a.ql-action::after {
        border-inline-end: 1px solid #ccc;
        content: 'Edit';
        margin-inline-start: 16px;
        padding-inline-end: 8px;
    }
    .ql-snow .ql-tooltip a.ql-remove::before {
        content: 'Remove';
        margin-inline-start: 8px;
    }
    .ql-snow .ql-tooltip a {
        line-height: 26px;
    }
    .ql-snow .ql-tooltip.ql-editing a.ql-preview,
    .ql-snow .ql-tooltip.ql-editing a.ql-remove {
        display: none;
    }
    .ql-snow .ql-tooltip.ql-editing input[type='text'] {
        display: inline-block;
    }
    .ql-snow .ql-tooltip.ql-editing a.ql-action::after {
        border-inline-end: 0;
        content: 'Save';
        padding-inline-end: 0;
    }
    .ql-snow .ql-tooltip[data-mode='link']::before {
        content: 'Enter link:';
    }
    .ql-snow .ql-tooltip[data-mode='formula']::before {
        content: 'Enter formula:';
    }
    .ql-snow .ql-tooltip[data-mode='video']::before {
        content: 'Enter video:';
    }
    .ql-snow a {
        color: #06c;
    }
    .ql-container.ql-snow {
        border: 1px solid #ccc;
    }

    .p-editor {
        display: block;
    }

    .p-editor .p-editor-toolbar {
        background: dt('editor.toolbar.background');
        border-start-end-radius: dt('editor.toolbar.border.radius');
        border-start-start-radius: dt('editor.toolbar.border.radius');
    }

    .p-editor .p-editor-toolbar.ql-snow {
        border: 1px solid dt('editor.toolbar.border.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-stroke {
        stroke: dt('editor.toolbar.item.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-fill {
        fill: dt('editor.toolbar.item.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker .ql-picker-label {
        border: 0 none;
        color: dt('editor.toolbar.item.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker .ql-picker-label:hover {
        color: dt('editor.toolbar.item.hover.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker .ql-picker-label:hover .ql-stroke {
        stroke: dt('editor.toolbar.item.hover.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker .ql-picker-label:hover .ql-fill {
        fill: dt('editor.toolbar.item.hover.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-label {
        color: dt('editor.toolbar.item.active.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-label .ql-stroke {
        stroke: dt('editor.toolbar.item.active.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-label .ql-fill {
        fill: dt('editor.toolbar.item.active.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-options {
        background: dt('editor.overlay.background');
        border: 1px solid dt('editor.overlay.border.color');
        box-shadow: dt('editor.overlay.shadow');
        border-radius: dt('editor.overlay.border.radius');
        padding: dt('editor.overlay.padding');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-options .ql-picker-item {
        color: dt('editor.overlay.option.color');
        border-radius: dt('editor.overlay.option.border.radius');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-options .ql-picker-item:hover {
        background: dt('editor.overlay.option.focus.background');
        color: dt('editor.overlay.option.focus.color');
    }

    .p-editor .p-editor-toolbar.ql-snow .ql-picker.ql-expanded:not(.ql-color-picker, .ql-icon-picker) .ql-picker-item {
        padding: dt('editor.overlay.option.padding');
    }

    .p-editor .p-editor-content {
        border-end-end-radius: dt('editor.content.border.radius');
        border-end-start-radius: dt('editor.content.border.radius');
    }

    .p-editor .p-editor-content.ql-snow {
        border: 1px solid dt('editor.content.border.color');
    }

    .p-editor .p-editor-content .ql-editor {
        background: dt('editor.content.background');
        color: dt('editor.content.color');
        border-end-end-radius: dt('editor.content.border.radius');
        border-end-start-radius: dt('editor.content.border.radius');
    }

    .p-editor .ql-snow.ql-toolbar button:hover,
    .p-editor .ql-snow.ql-toolbar button:focus {
        color: dt('editor.toolbar.item.hover.color');
    }

    .p-editor .ql-snow.ql-toolbar button:hover .ql-stroke,
    .p-editor .ql-snow.ql-toolbar button:focus .ql-stroke {
        stroke: dt('editor.toolbar.item.hover.color');
    }

    .p-editor .ql-snow.ql-toolbar button:hover .ql-fill,
    .p-editor .ql-snow.ql-toolbar button:focus .ql-fill {
        fill: dt('editor.toolbar.item.hover.color');
    }

    .p-editor .ql-snow.ql-toolbar button.ql-active,
    .p-editor .ql-snow.ql-toolbar .ql-picker-label.ql-active,
    .p-editor .ql-snow.ql-toolbar .ql-picker-item.ql-selected {
        color: dt('editor.toolbar.item.active.color');
    }

    .p-editor .ql-snow.ql-toolbar button.ql-active .ql-stroke,
    .p-editor .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-stroke,
    .p-editor .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-stroke {
        stroke: dt('editor.toolbar.item.active.color');
    }

    .p-editor .ql-snow.ql-toolbar button.ql-active .ql-fill,
    .p-editor .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-fill,
    .p-editor .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-fill {
        fill: dt('editor.toolbar.item.active.color');
    }

    .p-editor .ql-snow.ql-toolbar button.ql-active .ql-picker-label,
    .p-editor .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-picker-label,
    .p-editor .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-picker-label {
        color: dt('editor.toolbar.item.active.color');
    }
`,fi={root:function(r){var c=r.instance;return["p-editor",{"p-invalid":c.$invalid}]},toolbar:"p-editor-toolbar",content:"p-editor-content"},gi=Qt.extend({name:"editor",style:pi,classes:fi}),yi={name:"BaseEditor",extends:vl,props:{placeholder:String,readonly:Boolean,formats:Array,editorStyle:null,modules:null},style:gi,provide:function(){return{$pcEditor:this,$parentInstance:this}}};function Nn(n){"@babel/helpers - typeof";return Nn=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(r){return typeof r}:function(r){return r&&typeof Symbol=="function"&&r.constructor===Symbol&&r!==Symbol.prototype?"symbol":typeof r},Nn(n)}function wt(n,r){var c=Object.keys(n);if(Object.getOwnPropertySymbols){var t=Object.getOwnPropertySymbols(n);r&&(t=t.filter(function(l){return Object.getOwnPropertyDescriptor(n,l).enumerable})),c.push.apply(c,t)}return c}function bi(n){for(var r=1;r<arguments.length;r++){var c=arguments[r]!=null?arguments[r]:{};r%2?wt(Object(c),!0).forEach(function(t){qi(n,t,c[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(n,Object.getOwnPropertyDescriptors(c)):wt(Object(c)).forEach(function(t){Object.defineProperty(n,t,Object.getOwnPropertyDescriptor(c,t))})}return n}function qi(n,r,c){return(r=ki(r))in n?Object.defineProperty(n,r,{value:c,enumerable:!0,configurable:!0,writable:!0}):n[r]=c,n}function ki(n){var r=wi(n,"string");return Nn(r)=="symbol"?r:r+""}function wi(n,r){if(Nn(n)!="object"||!n)return n;var c=n[Symbol.toPrimitive];if(c!==void 0){var t=c.call(n,r);if(Nn(t)!="object")return t;throw new TypeError("@@toPrimitive must return a primitive value.")}return(r==="string"?String:Number)(n)}var Ct=(function(){try{return window.Quill}catch{return null}})(),lt={name:"Editor",extends:yi,inheritAttrs:!1,emits:["text-change","selection-change","load"],quill:null,watch:{modelValue:function(r,c){r!==c&&this.quill&&!this.quill.hasFocus()&&this.renderValue(r)},d_value:function(r,c){r!==c&&this.quill&&!this.quill.hasFocus()&&this.renderValue(r)},readonly:function(){this.handleReadOnlyChange()}},mounted:function(){var r=this,c={modules:bi({toolbar:this.$refs.toolbarElement},this.modules),readOnly:this.readonly,theme:"snow",formats:this.formats,placeholder:this.placeholder};Ct?(this.quill=new Ct(this.$refs.editorElement,c),this.initQuill(),this.handleLoad()):Zt(()=>import("./quill-BKoT5U3A.js"),[]).then(function(t){t&&_t(r.$refs.editorElement)&&(t.default?r.quill=new t.default(r.$refs.editorElement,c):r.quill=new t(r.$refs.editorElement,c),r.initQuill())}).then(function(){r.handleLoad()})},beforeUnmount:function(){this.quill=null},methods:{renderValue:function(r){if(this.quill)if(r){var c=this.quill.clipboard.convert({html:r});this.quill.setContents(c)}else this.quill.setText("")},initQuill:function(){var r=this;this.renderValue(this.d_value),this.quill.on("text-change",function(c,t,l){if(l==="user"){var v=r.quill.getSemanticHTML(),u=r.quill.getText().trim();v==="<p><br></p>"&&(v=""),r.writeValue(v),r.$emit("text-change",{htmlValue:v,textValue:u,delta:c,source:l,instance:r.quill})}}),this.quill.on("selection-change",function(c,t,l){var v=r.quill.getSemanticHTML(),u=r.quill.getText().trim();r.$emit("selection-change",{htmlValue:v,textValue:u,range:c,oldRange:t,source:l,instance:r.quill})})},handleLoad:function(){this.quill&&this.quill.getModule("toolbar")&&this.$emit("load",{instance:this.quill})},handleReadOnlyChange:function(){this.quill&&this.quill.enable(!this.readonly)}}};function Ci(n,r,c,t,l,v){return o(),s("div",oe({class:n.cx("root")},n.ptmi("root")),[e("div",oe({ref:"toolbarElement",class:n.cx("toolbar")},n.ptm("toolbar")),[el(n.$slots,"toolbar",{},function(){return[e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("select",oe({class:"ql-header",defaultValue:"0"},n.ptm("header")),[e("option",oe({value:"1"},n.ptm("option")),"Heading",16),e("option",oe({value:"2"},n.ptm("option")),"Subheading",16),e("option",oe({value:"0"},n.ptm("option")),"Normal",16)],16),e("select",oe({class:"ql-font"},n.ptm("font")),[e("option",nl(tl(n.ptm("option"))),null,16),e("option",oe({value:"serif"},n.ptm("option")),null,16),e("option",oe({value:"monospace"},n.ptm("option")),null,16)],16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-bold",type:"button"},n.ptm("bold")),null,16),e("button",oe({class:"ql-italic",type:"button"},n.ptm("italic")),null,16),e("button",oe({class:"ql-underline",type:"button"},n.ptm("underline")),null,16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("select",oe({class:"ql-color"},n.ptm("color")),null,16),e("select",oe({class:"ql-background"},n.ptm("background")),null,16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-list",value:"ordered",type:"button"},n.ptm("list")),null,16),e("button",oe({class:"ql-list",value:"bullet",type:"button"},n.ptm("list")),null,16),e("select",oe({class:"ql-align"},n.ptm("select")),[e("option",oe({defaultValue:""},n.ptm("option")),null,16),e("option",oe({value:"center"},n.ptm("option")),null,16),e("option",oe({value:"right"},n.ptm("option")),null,16),e("option",oe({value:"justify"},n.ptm("option")),null,16)],16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-link",type:"button"},n.ptm("link")),null,16),e("button",oe({class:"ql-image",type:"button"},n.ptm("image")),null,16),e("button",oe({class:"ql-code-block",type:"button"},n.ptm("codeBlock")),null,16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-clean",type:"button"},n.ptm("clean")),null,16)],16)]})],16),e("div",oe({ref:"editorElement",class:n.cx("content"),style:n.editorStyle},n.ptm("content")),null,16)],16)}lt.render=Ci;const Ti=He`
  query LoadDanhSachNgay($selectedNgay: String!, $maBoPhan: String) {
    loadDanhSachNgay(selectedNgay: $selectedNgay, maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        id
        ngayLamViec
        maNhanVien
        maNhanVienThaThe
        gioCongChuan
        heSoCa
        isLocked
        hoTen
        maBoPhan
        tenBoPhan
        maChucVu
        tenChucVu
        maCa
        tenCa
        kyHieuCa
        thoiGianBatDau
        thoiGianKetThuc
        quaNgay
        trangThai
        nguonPhanCong
        toanCa
        maLoaiNghiPhep
        ghiChu
      }
    }
  }
`;async function $i(n,r=null){const{data:c}=await ze.query({query:Ti,variables:{selectedNgay:n,maBoPhan:r},fetchPolicy:"no-cache",errorPolicy:"none"}),t=c==null?void 0:c.loadDanhSachNgay;if(!(t!=null&&t.isResults)||!Array.isArray(t.data))throw new Error((t==null?void 0:t.message)||"Không thể tải danh sách đổi ca.");return xt(t.data.filter(l=>!!l))}async function Di(n,r,c=""){var p,f;const t=y=>!!y.id.trim()&&y.leaveTypeId==null&&y.status!=="OFF"&&![y.shiftId,y.shiftSymbol].some(C=>/^(DO(?:0+)?|OFF)$/i.test((C==null?void 0:C.trim())||""));if(!t(n)||!t(r)||n.id===r.id||n.employeeId===r.employeeId||n.date===r.date&&n.shiftId.trim()===r.shiftId.trim())throw new Error("Chọn hai ca làm việc hợp lệ của hai nhân viên khác nhau.");const l=y=>/^\d+$/.test(y.trim())?y.trim().replace(/^0+(?=\d)/,""):JSON.stringify(y.trim()),v=He`mutation DoiCa($lyDoDoiCa: String!) {
    doiCa(idCaYeuCauDoi: ${l(n.id)}, idCaDuocDoi: ${l(r.id)}, lyDoDoiCa: $lyDoDoiCa) {
      isResults
      message
      data {
        id
        ngayLamViec
        ngayLamViecCu
        maNhanVienYeuCau
        maNhanVienDoi
        maCaCu
        maCaMoi
        lyDo
        trangThai
        nguoiDuyet
        ngayDuyet
      }
    }
  }`,{data:u}=await ze.mutate({mutation:v,variables:{lyDoDoiCa:c||null},errorPolicy:"none"});if(!((p=u==null?void 0:u.doiCa)!=null&&p.isResults))throw new Error(((f=u==null?void 0:u.doiCa)==null?void 0:f.message)||"Không thể đổi ca. Vui lòng thử lại.");return u.doiCa}const Ii={key:0,class:"exchange-form"},Si={class:"employee-summary","aria-label":"Ca làm việc hiện tại"},Ni={class:"employee-code"},xi={class:"shift-details"},Ei={class:"shift-name"},Vi={key:0,class:"error",role:"alert"},Ai={class:"date-actions"},Mi={class:"date-field",for:"exchange-date"},Li={class:"reason-field","aria-labelledby":"exchange-reason-label"},Oi={key:1,class:"error",role:"alert"},Pi={class:"candidate-list","aria-label":"Nhân viên có thể đổi ca"},Bi={class:"list-heading"},Ui={class:"hint"},Fi={key:0,class:"empty-state",role:"status"},Ri={key:1,class:"empty-state"},Hi={key:2,class:"candidate-scroll"},zi={class:"candidate-table","aria-label":"Danh sách ca làm việc có thể đổi"},Gi={class:"selection-column"},Ki=["id","value","aria-label","onChange"],ji=["for"],Xi={class:"date-column"},Wi={class:"time-column"},Yi={class:"dialog-footer"},Ji={key:0,class:"exchange-form"},Qi={class:"confirmation-pair"},Zi={class:"employee-summary"},_i={class:"employee-code"},es={class:"hint"},ns={class:"employee-summary"},ts={class:"employee-code"},ls={class:"hint"},as={class:"reason-field reason-preview","aria-label":"Lý do đổi ca"},os={key:1,class:"hint"},is={key:0,class:"error",role:"alert"},ss={class:"dialog-footer"},rs=Ne({__name:"ScheduleExchangeDialog",props:{assignment:{},departmentCode:{},employeeName:{}},emits:["close","confirmed","busy"],setup(n,{emit:r}){const c=n,t=r,l=$(!1),v=nn();re(l,I=>t("busy",I),{flush:"sync"});const u=$(""),p=$([]),f=$(!1),y=$(""),C=$(),m=$("");let S=0;const h=I=>I.status==="OFF"||[I.shiftId,I.shiftSymbol].some(w=>/^(DO(?:0+)?|OFF)$/i.test((w==null?void 0:w.trim())||"")),g=I=>I.leaveTypeId===null&&!h(I);function B(){++S,p.value=[],C.value=void 0,y.value="",f.value=!1}re(()=>c.assignment,I=>{B(),u.value=(I==null?void 0:I.date)||"",m.value=""}),re(u,B),_e(()=>{++S});async function G(){const I=c.assignment;if(!I||!u.value||!g(I))return;const w=++S,M=u.value;p.value=[],C.value=void 0,y.value="",f.value=!0;try{const _=await $i(M,c.departmentCode);w===S&&(p.value=_.assignments.filter(Y=>Y.employeeId!==I.employeeId&&g(Y)&&!(M===I.date&&Y.shiftId.trim()===I.shiftId.trim())).map(Y=>({...Y,date:M})))}catch(_){w===S&&(y.value=Te(_))}finally{w===S&&(f.value=!1)}}async function k(){if(!(l.value||!c.assignment||!C.value||!g(c.assignment)||!g(C.value)||C.value.date===c.assignment.date&&C.value.shiftId.trim()===c.assignment.shiftId.trim())){l.value=!0,y.value="";try{const I=await Di(c.assignment,C.value,m.value);v.success(I.message||"Đổi ca thành công."),C.value=void 0,t("close"),t("confirmed")}catch(I){v.error(I),y.value=Te(I)}finally{l.value=!1}}}return(I,w)=>(o(),s(z,null,[W(O(Ve),{visible:!!n.assignment&&!C.value,modal:"",header:"Chọn nhân viên đổi ca",style:{width:"900px",maxWidth:"95vw"},"onUpdate:visible":w[3]||(w[3]=M=>!M&&t("close"))},{default:ie(()=>[n.assignment?(o(),s("div",Ii,[e("section",Si,[w[8]||(w[8]=e("span",{class:"section-label"},"Ca làm việc hiện tại",-1)),e("strong",null,[P(a(n.employeeName)+" ",1),e("span",Ni,a(n.assignment.employeeId),1)]),e("div",xi,[e("span",null,[w[6]||(w[6]=e("i",{class:"pi pi-calendar","aria-hidden":"true"},null,-1)),P(a(n.assignment.date),1)]),e("span",Ei,a(n.assignment.shiftName||n.assignment.shiftSymbol||n.assignment.shiftId),1),e("span",null,[w[7]||(w[7]=e("i",{class:"pi pi-clock","aria-hidden":"true"},null,-1)),P(a(n.assignment.startTime)+"–"+a(n.assignment.endTime)+a(n.assignment.crossDay?" (+1 ngày)":""),1)])])]),g(n.assignment)?x("",!0):(o(),s("p",Vi," Chỉ ca làm việc không có mã nghỉ phép mới được đổi ca. Ca nghỉ DO không thể đổi ca. ")),e("div",Ai,[e("label",Mi,[w[9]||(w[9]=P("Chọn ngày ",-1)),W(O(Hn),{id:"exchange-date",modelValue:u.value,"onUpdate:modelValue":w[0]||(w[0]=M=>u.value=M),type:"date"},null,8,["modelValue"])]),W(ue,{type:"button",label:"Tải lại danh sách",icon:"pi pi-refresh",outlined:"",loading:f.value,disabled:f.value||!u.value||!g(n.assignment),onClick:G},null,8,["loading","disabled"])]),e("section",Li,[w[11]||(w[11]=e("label",{id:"exchange-reason-label"},"Lý do đổi ca",-1)),W(O(lt),{modelValue:m.value,"onUpdate:modelValue":w[1]||(w[1]=M=>m.value=M),"editor-style":"height: 140px",placeholder:"Nhập lý do đổi ca…"},{toolbar:ie(()=>[...w[10]||(w[10]=[e("span",{class:"ql-formats"},[e("button",{class:"ql-bold",type:"button","aria-label":"In đậm",title:"In đậm"}),e("button",{class:"ql-italic",type:"button","aria-label":"In nghiêng",title:"In nghiêng"}),e("button",{class:"ql-underline",type:"button","aria-label":"Gạch chân",title:"Gạch chân"})],-1),e("span",{class:"ql-formats"},[e("button",{class:"ql-list",value:"ordered",type:"button","aria-label":"Danh sách đánh số",title:"Danh sách đánh số"}),e("button",{class:"ql-list",value:"bullet",type:"button","aria-label":"Danh sách dấu chấm",title:"Danh sách dấu chấm"}),e("button",{class:"ql-clean",type:"button","aria-label":"Xóa định dạng",title:"Xóa định dạng"})],-1)])]),_:1},8,["modelValue"])]),y.value?(o(),s("p",Oi,a(y.value),1)):x("",!0),e("section",Pi,[e("div",Bi,[w[12]||(w[12]=e("strong",null,"Nhân viên có thể đổi ca",-1)),e("span",Ui,a(p.value.length)+" nhân viên",1)]),f.value?(o(),s("div",Fi,[...w[13]||(w[13]=[e("i",{class:"pi pi-spin pi-spinner","aria-hidden":"true"},null,-1),P("Đang tải danh sách nhân viên… ",-1)])])):p.value.length?(o(),s("div",Hi,[e("table",zi,[w[15]||(w[15]=e("thead",null,[e("tr",null,[e("th",{scope:"col",class:"selection-column"},"Chọn"),e("th",{scope:"col"},"Mã nhân viên"),e("th",{scope:"col"},"Họ tên"),e("th",{scope:"col"},"Ngày làm việc"),e("th",{scope:"col"},"Ca làm việc"),e("th",{scope:"col"},"Giờ làm việc")])],-1)),e("tbody",null,[(o(!0),s(z,null,X(p.value,M=>(o(),s("tr",{key:M.id,class:"candidate"},[e("td",Gi,[e("input",{id:"exchange-candidate-"+M.id,type:"radio",name:"exchange-employee",value:M.id,"aria-label":"Chọn "+(M.employeeName||M.employeeId)+" · "+M.date,onChange:_=>C.value=M},null,40,Ki)]),e("td",null,a(M.employeeId),1),e("td",null,[e("label",{for:"exchange-candidate-"+M.id},a(M.employeeName||M.employeeId),9,ji)]),e("td",Xi,a(M.date.split("-").reverse().join("/")),1),e("td",null,a(M.shiftName||M.shiftSymbol||M.shiftId),1),e("td",Wi,a(M.startTime||"—")+"–"+a(M.endTime||"—")+a(M.crossDay?" (+1 ngày)":""),1)]))),128))])])])):(o(),s("div",Ri,[...w[14]||(w[14]=[e("i",{class:"pi pi-users","aria-hidden":"true"},null,-1),e("p",null,"Chưa có nhân viên phù hợp.",-1),e("span",{class:"hint"},"Chọn ngày rồi nhấn Tải lại danh sách.",-1)])]))]),w[16]||(w[16]=e("p",{class:"hint"},"Chọn nhân viên để xem thông tin xác nhận chuyển ca.",-1)),e("footer",Yi,[W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",onClick:w[2]||(w[2]=M=>t("close"))})])])):x("",!0)]),_:1},8,["visible"]),W(O(Ve),{visible:!!C.value,modal:"",header:"Xác nhận chuyển ca",closable:!l.value,"close-on-escape":!l.value,style:{width:"560px",maxWidth:"95vw"},"onUpdate:visible":w[5]||(w[5]=M=>!l.value&&!M&&(C.value=void 0))},{default:ie(()=>[n.assignment&&C.value?(o(),s("div",Ji,[w[22]||(w[22]=e("p",null,"Bạn có xác nhận chuyển ca giữa hai nhân viên sau không?",-1)),e("div",Qi,[e("section",Zi,[w[17]||(w[17]=e("span",{class:"section-label"},"Ca hiện tại",-1)),e("strong",null,[P(a(n.employeeName)+" ",1),e("span",_i,a(n.assignment.employeeId),1)]),e("span",null,a(n.assignment.date)+" · "+a(n.assignment.shiftName||n.assignment.shiftId),1),e("span",es,a(n.assignment.startTime)+"–"+a(n.assignment.endTime)+a(n.assignment.crossDay?" (+1 ngày)":""),1)]),w[19]||(w[19]=e("i",{class:"pi pi-arrow-right-arrow-left exchange-icon","aria-hidden":"true"},null,-1)),e("section",ns,[w[18]||(w[18]=e("span",{class:"section-label"},"Ca được chọn",-1)),e("strong",null,[P(a(C.value.employeeName||C.value.employeeId)+" ",1),e("span",ts,a(C.value.employeeId),1)]),e("span",null,a(C.value.date)+" · "+a(C.value.shiftName||C.value.shiftId),1),e("span",ls,a(C.value.startTime)+"–"+a(C.value.endTime)+a(C.value.crossDay?" (+1 ngày)":""),1)])]),e("section",as,[w[21]||(w[21]=e("strong",null,"Lý do đổi ca",-1)),m.value?(o(),$e(O(lt),{key:0,"model-value":m.value,readonly:"","editor-style":"min-height: 80px"},{toolbar:ie(()=>[...w[20]||(w[20]=[e("span",{class:"hint"},"Nội dung lý do đã nhập",-1)])]),_:1},8,["model-value"])):(o(),s("p",os,"Chưa nhập lý do đổi ca."))]),y.value?(o(),s("p",is,a(y.value),1)):x("",!0),e("footer",ss,[W(ue,{type:"button",label:"Quay lại",severity:"secondary",outlined:"",disabled:l.value,onClick:w[4]||(w[4]=M=>C.value=void 0)},null,8,["disabled"]),W(ue,{type:"button",label:"OK",icon:"pi pi-check",loading:l.value,disabled:l.value,onClick:k},null,8,["loading","disabled"])])])):x("",!0)]),_:1},8,["visible","closable","close-on-escape"])],64))}}),us=en(rs,[["__scopeId","data-v-6f0ce4b9"]]);function Gn(n=new Date){const r=new Date(n.getTime()+252e5);return{month:r.getUTCMonth()+1,year:r.getUTCFullYear()}}function ds(n,r,c=new Date){const t=Gn(c);if(!Number.isInteger(n)||!Number.isInteger(r)||n<1||n>12||r<1)throw new Error("Vui lòng chọn tháng và năm hợp lệ.");if(r<t.year||r===t.year&&n<t.month)throw new Error("Không thể phân ca cho tháng/năm quá khứ.")}const cs=He`
  mutation CreateLichHanhChinh($thang: Int!, $nam: Int!) {
    createLichHanhChinh(thang: $thang, nam: $nam) {
      isResults
      message
    }
  }
`;async function vs(n,r){var t,l;ds(n,r);const{data:c}=await ze.mutate({mutation:cs,variables:{thang:n,nam:r},errorPolicy:"none"});if(!((t=c==null?void 0:c.createLichHanhChinh)!=null&&t.isResults))throw new Error(((l=c==null?void 0:c.createLichHanhChinh)==null?void 0:l.message)||"Phân ca hành chính thất bại.");return c.createLichHanhChinh.message||"Phân ca hành chính thành công."}const hs={class:"period-fields"},ms=Ne({__name:"ScheduleAdministrativeDialog",props:{disabled:{type:Boolean}},emits:["saved","busy"],setup(n,{emit:r}){const c=n,t=r,l=nn(),v=$(!1),u=$(!1),p=$(Gn()),f=$(p.value.month),y=$(p.value.year),C=Q(()=>Array.from({length:12},(g,B)=>({value:B+1,label:"Tháng "+(B+1)})).filter(g=>y.value!==p.value.year||g.value>=p.value.month)),m=Q(()=>Array.from({length:Math.max(0,2100-p.value.year+1)},(g,B)=>({value:p.value.year+B,label:String(p.value.year+B)})));re(y,g=>{g===p.value.year&&(f.value==null||f.value<p.value.month)&&(f.value=p.value.month)});function S(){c.disabled||u.value||(p.value=Gn(),f.value=p.value.month,y.value=p.value.year,v.value=!0)}async function h(){if(!(u.value||c.disabled)){u.value=!0,t("busy",!0);try{const g=await vs(f.value,y.value);l.success(g),v.value=!1,t("saved",{month:f.value,year:y.value})}catch(g){l.error(g)}finally{u.value=!1,t("busy",!1)}}}return(g,B)=>(o(),s(z,null,[W(ue,{label:"Phân ca hành chính",icon:"pi pi-calendar-plus",disabled:n.disabled||u.value,onClick:S},null,8,["disabled"]),W(O(Ve),{class:"schedule-dialog",visible:v.value,modal:"",header:"Phân ca hành chính",closable:!u.value,"close-on-escape":!u.value,style:{width:"440px",maxWidth:"95vw"},"onUpdate:visible":B[3]||(B[3]=G=>!u.value&&(v.value=G))},{default:ie(()=>[e("form",{class:"period-form",onSubmit:ot(h,["prevent"])},[e("div",hs,[e("label",null,[B[4]||(B[4]=P("Tháng",-1)),W(O(cn),{modelValue:f.value,"onUpdate:modelValue":B[0]||(B[0]=G=>f.value=G),options:C.value,"option-label":"label","option-value":"value",disabled:u.value,placeholder:"Chọn tháng"},null,8,["modelValue","options","disabled"])]),e("label",null,[B[5]||(B[5]=P("Năm",-1)),W(O(cn),{modelValue:y.value,"onUpdate:modelValue":B[1]||(B[1]=G=>y.value=G),options:m.value,"option-label":"label","option-value":"value",filter:"",disabled:u.value,placeholder:"Chọn năm"},null,8,["modelValue","options","disabled"])])]),e("footer",null,[W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:u.value,onClick:B[2]||(B[2]=G=>v.value=!1)},null,8,["disabled"]),W(ue,{type:"submit",label:"Xác nhận",icon:"pi pi-check",loading:u.value,disabled:f.value==null||y.value==null||y.value<p.value.year},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"])],64))}}),ps=en(ms,[["__scopeId","data-v-993bb40c"]]),fs={class:"assignment-calendar"},gs={class:"calendar-toolbar"},ys={class:"calendar-navigation"},bs=["aria-label","disabled"],qs=["value","disabled"],ks=["value","disabled"],ws=["aria-label","disabled"],Cs={key:2},Ts={class:"view-toggle",role:"group","aria-label":"Phạm vi lịch phân công"},$s=["aria-pressed"],Ds=["aria-pressed"],Is={class:"employee-calendar-wrap"},Ss={class:"employee-calendar"},Ns={class:"employee-column"},xs={class:"department-column"},Es=["title"],Vs={key:0,class:"assigned-shift-stack"},As=["disabled","title","onClick"],Ms=["disabled","aria-label","onClick"],Ls={key:0},Os={key:1},Ps={key:0},Bs=["colspan"],Us=["disabled"],Fs={class:"schedule-dialog-summary"},Rs={class:"full-time"},Hs={key:0},zs={key:0,class:"full-time"},Gs={key:1},Ks={key:2},js={key:3,role:"alert"},Xs={key:0},Ws={key:2,class:"schedule-dialog-message error",role:"alert"},Ys={class:"schedule-dialog-actions"},Js={class:"schedule-dialog-body"},Qs={class:"schedule-dialog-summary"},Zs={class:"schedule-dialog-details"},_s=Ne({__name:"AssignmentCalendar",props:{employees:{},shifts:{},existingAssignments:{},canEdit:{type:Boolean},scheduledDates:{},shiftsLoading:{type:Boolean},shiftsError:{},modelValue:{},createAssignment:{type:Function},initialDate:{},viewMode:{},anchorDate:{},fixedDate:{},disabled:{type:Boolean},administrative:{type:Boolean},administrativeShiftId:{}},emits:["edit","request-shifts","update:modelValue","update:viewMode","update:anchorDate"],setup(n,{emit:r}){const c=nn(),t=n,l=r,v=$(!1),u=$(!1),p=$(),f=$(!1),y=$(""),C=$(""),m=$(!0),S=$(""),h=$(""),g=$(""),B=$("12:00");re(()=>t.disabled,V=>{V&&!v.value&&(f.value=!1,u.value=!1)});const G=Q(()=>t.shifts.find(V=>V.id===C.value)),k=Q(()=>{var V;return!t.administrative&&!!((V=G.value)!=null&&V.code.endsWith("XX"))}),I=Q(()=>{if(t.administrative&&!m.value)return B.value;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(g.value))return"";const[V,E]=g.value.split(":").map(Number);return`${String((V+(m.value?8:4))%24).padStart(2,"0")}:${String(E).padStart(2,"0")}`}),w=Q(()=>!!I.value&&I.value<=g.value);re([C,G],()=>{var V,E,T,A;if(t.administrative){g.value="08:00";return}g.value=((V=se(y.value))==null?void 0:V.shiftId)===C.value?((E=se(y.value))==null?void 0:E.startTime)||((T=G.value)==null?void 0:T.startTime)||"":((A=G.value)==null?void 0:A.startTime)||""});const M=$(Xe());let _;un(()=>{_=setInterval(()=>{M.value=Xe()},3e4)}),_e(()=>clearInterval(_));const Y=["T2","T3","T4","T5","T6","T7","CN"],b=$(""),K=Q(()=>t.employees.find(V=>V.code===b.value)),ee=Q(()=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(t.anchorDate))return[];const V=new Date(t.anchorDate+"T12:00:00");if(Number.isNaN(V.getTime()))return[];t.viewMode==="week"?V.setDate(V.getDate()-(V.getDay()+6)%7):V.setDate(1);const E=t.viewMode==="week"?7:new Date(V.getFullYear(),V.getMonth()+1,0).getDate();return Array.from({length:E},(T,A)=>{const L=new Date(V);return L.setDate(L.getDate()+A),`${L.getFullYear()}-${String(L.getMonth()+1).padStart(2,"0")}-${String(L.getDate()).padStart(2,"0")}`})});function te(V){const E=new Date(t.anchorDate+"T12:00:00");t.viewMode==="month"?(E.setDate(1),E.setMonth(E.getMonth()+V)):E.setDate(E.getDate()+V*7),ke(E)}function ke(V){l("update:anchorDate",`${V.getFullYear()}-${String(V.getMonth()+1).padStart(2,"0")}-${String(V.getDate()).padStart(2,"0")}`)}function De(V){/^\d{4}-\d{2}$/.test(V)&&ke(new Date(`${V}-01T12:00:00`))}function ae(V){return new Date(`${V}T12:00:00`).toLocaleDateString("vi-VN")}function se(V,E=b.value){return t.modelValue.find(T=>T.date===V&&T.employeeId===E)}const de=Q(()=>{const V=new Map;for(const E of t.existingAssignments||[]){const T=`${E.employeeId}/${E.date}`;V.set(T,[...V.get(T)||[],E])}return V});function ve(V,E){return de.value.get(`${E}/${V}`)||[]}function pe(V,E){var T,A;return t.fixedDate===V?!1:((T=t.scheduledDates)==null?void 0:T.some(L=>L.employeeId===E&&L.dates.includes(V)))||((A=t.existingAssignments)==null?void 0:A.some(L=>L.employeeId===E&&L.date===V))}function xe(V,E){var T,A;return((A=(T=t.existingAssignments)==null?void 0:T.find(L=>L.employeeId===E&&L.date===V))==null?void 0:A.assignmentSource)==="S"}function Ee(V){return t.administrative&&new Date(`${V}T12:00:00`).getDay()===0}function Ae(V,E){var L,N;if(v.value||u.value)return;const T=(L=t.existingAssignments)==null?void 0:L.find(R=>R.employeeId===E&&R.date===V);if(T&&t.canEdit&&!t.disabled&&!Ue(V)){l("edit",T);return}if(t.administrative||t.disabled||Ee(V)||Ue(V)||pe(V,E))return;b.value=E;const A=se(V);y.value=V,C.value=t.administrative?t.administrativeShiftId||"":(A==null?void 0:A.shiftId)||"",m.value=t.createAssignment?!0:(A==null?void 0:A.fullTime)??!0,S.value=(A==null?void 0:A.note)||"",h.value="",g.value=t.administrative?"08:00":(A==null?void 0:A.startTime)||((N=G.value)==null?void 0:N.startTime)||"",B.value=(A==null?void 0:A.fullTime)===!1&&A.endTime||"12:00",f.value=!0,t.administrative||l("request-shifts")}function Oe(){var V,E,T;if(!(t.disabled||v.value)){if(t.administrative&&!m.value&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(B.value)||B.value<="08:00"||B.value>"16:00")){h.value="Giờ kết thúc phải sau 08:00 và không quá 16:00.";return}if(Ue(y.value)){h.value="Không được phân công ngày trong quá khứ.";return}if(!(!t.administrative&&(t.shiftsLoading||t.shiftsError))){if(k.value&&!I.value){h.value="Vui lòng nhập giờ bắt đầu hợp lệ.";return}if(!t.administrative&&(!C.value||C.value!=="OFF"&&!t.shifts.some(A=>A.id===C.value))||t.administrative&&!t.administrativeShiftId){h.value="Vui lòng chọn ca đang hoạt động.";return}if(t.createAssignment){const A=G.value;if(!A||!A.active||A.workType==="0"){h.value="Vui lòng chọn ca làm việc đang hoạt động.";return}if(!m.value){h.value="Vui lòng chọn toàn thời gian để tạo phân công ca.";return}p.value={employeeId:b.value,date:y.value,shiftId:A.id,fullTime:!0,note:S.value,startTime:k.value?g.value:A.startTime,endTime:k.value?I.value:A.endTime,crossDay:k.value?w.value:A.crossDay},u.value=!0;return}l("update:modelValue",[...t.modelValue.filter(A=>A.date!==y.value||A.employeeId!==b.value),{employeeId:b.value,date:y.value,shiftId:t.administrative?t.administrativeShiftId:C.value,fullTime:C.value==="OFF"?!0:m.value,note:t.administrative?"":S.value,...t.administrative&&!m.value?{startTime:g.value,endTime:I.value,crossDay:w.value}:{},...!t.administrative&&C.value!=="OFF"?{startTime:k.value?g.value:(V=G.value)==null?void 0:V.startTime,endTime:k.value?I.value:(E=G.value)==null?void 0:E.endTime,crossDay:k.value?w.value:(T=G.value)==null?void 0:T.crossDay}:{}}].sort((A,L)=>A.date.localeCompare(L.date))),f.value=!1}}}async function me(){if(u.value&&!(!u.value||!p.value||!t.createAssignment||v.value||t.disabled)){if(Ue(p.value.date)||pe(p.value.date,p.value.employeeId)){u.value=!1,h.value="Ngày phân công không còn hợp lệ hoặc nhân viên đã được phân ca. Vui lòng tải lại lịch.";return}v.value=!0,h.value="";try{await t.createAssignment({...p.value}),u.value=!1,f.value=!1,p.value=void 0}catch(V){c.error(V),u.value=!1,h.value=Te(V)}finally{v.value=!1}}}function U(){l("update:modelValue",t.modelValue.filter(V=>V.date!==y.value||V.employeeId!==b.value)),f.value=!1}function D(V,E=b.value){var L,N,R,j,Z;const T=(L=t.existingAssignments)==null?void 0:L.find(he=>he.employeeId===E&&he.date===V);if(T)return((N=T.shiftSymbol)==null?void 0:N.trim())||((R=t.shifts.find(he=>he.id===T.shiftId))==null?void 0:R.code)||T.shiftId;const A=se(V,E);return A?A.shiftId==="OFF"?"Nghỉ":((j=t.shifts.find(he=>he.id===A.shiftId))==null?void 0:j.code)||A.shiftId:pe(V,E)?t.administrative&&(((Z=t.shifts.find(he=>he.id===t.administrativeShiftId))==null?void 0:Z.code)||t.administrativeShiftId)||"Đã xếp":Ee(V)?"Không xếp":""}function we(V,E){var fe,Ye;const T=(fe=t.existingAssignments)==null?void 0:fe.find(je=>je.employeeId===E&&je.date===V),A=se(V,E);if(!T&&!A)return;const L=t.shifts.find(je=>je.id===((T==null?void 0:T.shiftId)||(A==null?void 0:A.shiftId))),N=((Ye=t.employees.find(je=>je.code===E))==null?void 0:Ye.name)||(T==null?void 0:T.employeeName)||E,R=(T==null?void 0:T.shiftName)||(L==null?void 0:L.name)||D(V,E),j=(T==null?void 0:T.startTime)||(A==null?void 0:A.startTime)||(L==null?void 0:L.startTime),Z=(T==null?void 0:T.endTime)||(A==null?void 0:A.endTime)||(L==null?void 0:L.endTime),he=(T==null?void 0:T.crossDay)??(A==null?void 0:A.crossDay)??(L==null?void 0:L.crossDay);return[`Họ tên: ${N} (${E})`,`Ngày làm việc: ${ae(V)}`,`Ca làm việc: ${R}`,`Thời gian làm việc: ${j||"—"}–${Z||"—"}${he?" (+1 ngày)":""}`].join(`
`)}return(V,E)=>(o(),s("section",fs,[e("div",gs,[e("div",null,[E[17]||(E[17]=e("h3",null,"Lịch phân công theo nhân viên",-1)),e("p",null,a(n.administrative?"Lịch hành chính được sắp xếp sẵn.":"Bấm ô ngày của nhân viên để chọn ca.")+" "+a(n.employees.length)+" nhân viên · "+a(n.modelValue.length)+" phân công đã chọn. ",1)]),e("div",ys,[e("button",{type:"button","aria-label":n.viewMode==="week"?"Tuần trước":"Tháng trước",disabled:!!n.fixedDate,onClick:E[0]||(E[0]=T=>te(-1))}," ‹",8,bs),n.viewMode==="week"?(o(),s("input",{key:0,value:n.anchorDate,type:"date","aria-label":"Ngày trong tuần phân công",disabled:!!n.fixedDate,onInput:E[1]||(E[1]=T=>ke(new Date(T.target.value+"T12:00:00")))},null,40,qs)):(o(),s("input",{key:1,value:n.anchorDate.slice(0,7),type:"month","aria-label":"Tháng phân công",disabled:!!n.fixedDate,onInput:E[2]||(E[2]=T=>De(T.target.value))},null,40,ks)),e("button",{type:"button","aria-label":n.viewMode==="week"?"Tuần sau":"Tháng sau",disabled:!!n.fixedDate,onClick:E[3]||(E[3]=T=>te(1))}," › ",8,ws),ee.value.length?(o(),s("strong",Cs,a(ae(ee.value[0]))+" – "+a(ae(ee.value[ee.value.length-1])),1)):x("",!0),e("div",Ts,[e("button",{type:"button",class:ne({active:n.viewMode==="week"}),"aria-pressed":n.viewMode==="week",onClick:E[4]||(E[4]=T=>l("update:viewMode","week"))}," Tuần ",10,$s),e("button",{type:"button",class:ne({active:n.viewMode==="month"}),"aria-pressed":n.viewMode==="month",onClick:E[5]||(E[5]=T=>l("update:viewMode","month"))}," Tháng ",10,Ds)])])]),e("div",Is,[e("table",Ss,[e("thead",null,[e("tr",null,[E[18]||(E[18]=e("th",{class:"employee-column"},"Nhân viên",-1)),E[19]||(E[19]=e("th",{class:"department-column"},"Bộ phận",-1)),(o(!0),s(z,null,X(ee.value,T=>(o(),s("th",{key:T,class:ne({weekend:[0,6].includes(new Date(T+"T12:00:00").getDay())})},[P(a(Y[(new Date(T+"T12:00:00").getDay()+6)%7]),1),e("small",null,a(Number(T.slice(-2)))+"/"+a(Number(T.slice(5,7))),1)],2))),128))])]),e("tbody",null,[(o(!0),s(z,null,X(n.employees,T=>(o(),s("tr",{key:T.code},[e("th",Ns,[e("strong",null,a(T.name),1),e("small",null,a(T.code),1)]),e("td",xs,a(T.department||"Chưa có bộ phận"),1),(o(!0),s(z,null,X(ee.value,A=>{var L,N;return o(),s("td",{key:A,title:we(A,T.code),class:ne({weekend:[0,6].includes(new Date(A+"T12:00:00").getDay())})},[ve(A,T.code).length>1?(o(),s("div",Vs,[(o(!0),s(z,null,X(ve(A,T.code),R=>(o(),s("button",{key:R.id,type:"button",class:"assigned",disabled:n.disabled||!n.canEdit||A<M.value,title:`${R.shiftName||R.shiftId} · ${R.startTime||"—"}–${R.endTime||"—"}`,onClick:j=>l("edit",R)},[e("strong",null,a(R.shiftSymbol||R.shiftId),1),e("small",null,a(R.startTime||"—")+"–"+a(R.endTime||"—")+a(R.crossDay?" (+1)":""),1)],8,As))),128))])):(o(),s("button",{key:1,type:"button",class:ne({picked:!!se(A,T.code),assigned:pe(A,T.code),"source-s":xe(A,T.code)}),disabled:n.administrative&&!(n.canEdit&&pe(A,T.code))||n.disabled||A<M.value||!!n.fixedDate&&A!==n.fixedDate||Ee(A)||pe(A,T.code)&&!n.canEdit,"aria-label":T.name+" · "+A+" · "+D(A,T.code),onClick:R=>Ae(A,T.code)},[e("strong",null,a(D(A,T.code)||"+ Chọn ca"),1),ve(A,T.code)[0]?(o(),s("small",Ls,a(ve(A,T.code)[0].startTime||"—")+"–"+a(ve(A,T.code)[0].endTime||"—")+a(ve(A,T.code)[0].crossDay?" (+1)":""),1)):se(A,T.code)&&((L=se(A,T.code))==null?void 0:L.shiftId)!=="OFF"?(o(),s("small",Os,a((N=se(A,T.code))!=null&&N.fullTime?"Cả ca":"1/2 ca"),1)):x("",!0)],10,Ms))],10,Es)}),128))]))),128)),n.employees.length?x("",!0):(o(),s("tr",Ps,[e("td",{colspan:ee.value.length+2,class:"empty-state"}," Không tìm thấy nhân viên thuộc bộ phận hoặc từ khóa đã chọn. ",8,Bs)]))])])]),W(O(Ve),{class:"schedule-dialog",visible:f.value,"onUpdate:visible":E[14]||(E[14]=T=>f.value=T),modal:"",closable:!v.value,"close-on-escape":!v.value,header:n.createAssignment?"Tạo phân công ca":"Chọn ca",style:{width:"520px",maxWidth:"95vw"}},{default:ie(()=>{var T,A,L;return[e("fieldset",{class:"day-shift-dialog",disabled:v.value||u.value},[e("p",Fs,[e("strong",null,a((T=K.value)==null?void 0:T.name),1),P(" · "+a((A=K.value)==null?void 0:A.code),1),E[20]||(E[20]=e("br",null,null,-1)),P(a(ae(y.value))+" · "+a((L=K.value)==null?void 0:L.department),1)]),n.administrative?(o(),s(z,{key:0},[e("label",Rs,[le(e("input",{"onUpdate:modelValue":E[6]||(E[6]=N=>m.value=N),type:"checkbox"},null,512),[[et,m.value]]),E[21]||(E[21]=P("Toàn ca",-1))]),m.value?x("",!0):(o(),s("label",Hs,[E[22]||(E[22]=P("Giờ kết thúc",-1)),W(O(Hn),{modelValue:B.value,"onUpdate:modelValue":E[7]||(E[7]=N=>B.value=N),type:"time",min:"08:01",max:"16:00",required:""},null,8,["modelValue"])]))],64)):(o(),s(z,{key:1},[e("label",null,[E[23]||(E[23]=P("Ca làm việc *",-1)),W(O(cn),{modelValue:C.value,"onUpdate:modelValue":E[8]||(E[8]=N=>C.value=N),options:[...n.shifts.map(N=>({value:N.id,label:N.code+" · "+N.name+(N.startTime&&N.endTime?" · "+N.startTime+"–"+N.endTime:"")+(N.crossDay?" (+1 ngày)":"")})),...n.createAssignment?[]:[{value:"OFF",label:"Nghỉ"}]],"option-label":"label","option-value":"value",placeholder:"Chọn ca làm việc",disabled:v.value||u.value||n.shiftsLoading||!!n.shiftsError},null,8,["modelValue","options","disabled"])]),!n.createAssignment&&C.value&&C.value!=="OFF"?(o(),s("label",zs,[le(e("input",{"onUpdate:modelValue":E[9]||(E[9]=N=>m.value=N),type:"checkbox"},null,512),[[et,m.value]]),E[24]||(E[24]=P("Toàn thời gian",-1))])):x("",!0),C.value&&C.value!=="OFF"?(o(),s("p",Gs,[P(a(m.value?"Làm cả ca đã chọn.":"Làm 1/2 ca đã chọn.")+" ",1),m.value?x("",!0):(o(),s(z,{key:0},[P("Khung giờ cụ thể của nửa ca chưa được xác định.")],64))])):x("",!0),n.shiftsLoading?(o(),s("p",Ks,"Đang tải danh sách ca...")):x("",!0),n.shiftsError?(o(),s("p",js,[P(a(n.shiftsError)+" ",1),W(ue,{type:"button",label:"Thử lại",text:"",size:"small",onClick:E[10]||(E[10]=N=>l("request-shifts"))})])):x("",!0),k.value?(o(),s(z,{key:4},[e("label",null,[E[25]||(E[25]=P("Giờ bắt đầu *",-1)),W(O(Hn),{modelValue:g.value,"onUpdate:modelValue":E[11]||(E[11]=N=>g.value=N),type:"time",required:""},null,8,["modelValue"])]),e("label",null,[E[26]||(E[26]=P("Giờ kết thúc",-1)),W(O(Hn),{"model-value":I.value,type:"time",readonly:""},null,8,["model-value"])]),w.value?(o(),s("p",Xs,"Giờ kết thúc thuộc ngày hôm sau.")):x("",!0)],64)):x("",!0),e("label",null,[E[27]||(E[27]=P("Ghi chú",-1)),W(O(hl),{modelValue:S.value,"onUpdate:modelValue":E[12]||(E[12]=N=>S.value=N),rows:"3","auto-resize":"",placeholder:"Nhập ghi chú (nếu có)"},null,8,["modelValue"])])],64)),h.value?(o(),s("p",Ws,a(h.value),1)):x("",!0),e("div",Ys,[se(y.value)?(o(),$e(ue,{key:0,type:"button",label:"Bỏ ngày này",severity:"danger",text:"",onClick:U})):x("",!0),W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",onClick:E[13]||(E[13]=N=>f.value=!1)}),W(ue,{type:"button",label:n.createAssignment?"Tạo ca":"Chọn ca",icon:"pi pi-check",disabled:!n.administrative&&(n.shiftsLoading||!!n.shiftsError),onClick:Oe},null,8,["label","disabled"])])],8,Us)]}),_:1},8,["visible","closable","close-on-escape","header"]),W(O(Ve),{class:"schedule-dialog",visible:u.value,modal:"",header:"Xác nhận tạo phân công ca",closable:!v.value,"close-on-escape":!v.value,style:{width:"520px",maxWidth:"95vw"},"onUpdate:visible":E[16]||(E[16]=T=>!v.value&&(u.value=T))},{footer:ie(()=>[W(ue,{type:"button",label:"Quay lại",severity:"secondary",outlined:"",disabled:v.value,onClick:E[15]||(E[15]=T=>u.value=!1)},null,8,["disabled"]),W(ue,{type:"button",label:"Xác nhận tạo ca",icon:"pi pi-check",loading:v.value,disabled:v.value,onClick:me},null,8,["loading","disabled"])]),default:ie(()=>{var T,A,L,N,R,j,Z,he,fe,Ye;return[e("div",Js,[e("p",Qs,[E[28]||(E[28]=P(" Xác nhận tạo ca cho ",-1)),e("strong",null,a((T=K.value)==null?void 0:T.name)+" ("+a((A=p.value)==null?void 0:A.employeeId)+")",1),E[29]||(E[29]=P(". ",-1))]),e("dl",Zs,[E[31]||(E[31]=e("dt",null,"Ngày làm việc",-1)),e("dd",null,a((L=p.value)!=null&&L.date?ae(p.value.date):""),1),E[32]||(E[32]=e("dt",null,"Bộ phận",-1)),e("dd",null,a(((N=K.value)==null?void 0:N.department)||"—"),1),E[33]||(E[33]=e("dt",null,"Ca làm việc",-1)),e("dd",null,a((R=G.value)==null?void 0:R.code)+" · "+a((j=G.value)==null?void 0:j.name),1),E[34]||(E[34]=e("dt",null,"Giờ làm",-1)),e("dd",null,a(((Z=p.value)==null?void 0:Z.startTime)||"Theo cấu hình ca")+" – "+a(((he=p.value)==null?void 0:he.endTime)||"Theo cấu hình ca")+a((fe=p.value)!=null&&fe.crossDay?" (+1 ngày)":""),1),(Ye=p.value)!=null&&Ye.note?(o(),s(z,{key:0},[E[30]||(E[30]=e("dt",null,"Ghi chú",-1)),e("dd",null,a(p.value.note),1)],64)):x("",!0)])])]}),_:1},8,["visible","closable","close-on-escape"])]))}}),er=en(_s,[["__scopeId","data-v-6f36546d"]]),nr={class:"panel form"},tr={class:"toolbar"},lr={key:0,class:"actions"},ar={key:0},or={key:1,class:"assignment-workspace"},ir={class:"department-tree-panel"},sr={key:0,role:"status"},rr={key:1,role:"alert"},ur={key:2,"aria-label":"Cây bộ phận theo loại lịch"},dr=["aria-pressed","disabled","onClick"],cr={key:0,class:"tree-hint"},vr={key:3,class:"tree-unavailable"},hr={class:"assignment-schedule-panel"},mr={key:0,class:"assignment-lock"},pr={key:1,role:"status"},fr={key:2,role:"alert",class:"error"},gr={key:3,class:"department-schedule-type"},yr={key:4,class:"employee-picker"},br={key:0},qr=["checked"],kr=["value"],wr=["checked","disabled","onChange"],Cr={key:1},Tr={class:"actions schedule-actions"},$r=["disabled"],Dr=Ne({__name:"ScheduleAssignmentTab",props:Le({editing:{},busy:{type:Boolean},canCreate:{type:Boolean},canEdit:{type:Boolean},canUpdate:{type:Boolean},canBulk:{type:Boolean},canManual:{type:Boolean},departments:{},treeLoading:{type:Boolean},treeError:{},departmentGroups:{},unclassifiedDepartments:{},loadDepartmentTree:{type:Function},shiftsLoading:{type:Boolean},shiftsError:{},loadManualShifts:{type:Function},eligible:{},name:{type:Function},manualShifts:{},data:{},scheduledDates:{},start:{},administrativeShiftId:{},makePreview:{type:Function},createAssignment:{type:Function}},{bulk:{type:Boolean,required:!0},bulkModifiers:{},selected:{required:!0},selectedModifiers:{},formDepartment:{required:!0},formDepartmentModifiers:{},formSearch:{required:!0},formSearchModifiers:{},scheduleType:{required:!0},scheduleTypeModifiers:{},method:{required:!0},methodModifiers:{},dayPlans:{required:!0},dayPlansModifiers:{},calendarMode:{required:!0},calendarModeModifiers:{},calendarAnchor:{required:!0},calendarAnchorModifiers:{}}),emits:Le(["edit","reload","administrative-created","administrative-busy"],["update:bulk","update:selected","update:formDepartment","update:formSearch","update:scheduleType","update:method","update:dayPlans","update:calendarMode","update:calendarAnchor"]),setup(n,{emit:r}){const c=$(),t=ce(n,"bulk"),l=ce(n,"selected"),v=ce(n,"formDepartment"),u=ce(n,"formSearch"),p=ce(n,"scheduleType"),f=ce(n,"method"),y=ce(n,"dayPlans"),C=ce(n,"calendarMode"),m=ce(n,"calendarAnchor"),S=r,h=n,g=Q(()=>{var G;return((G=h.departmentGroups.flatMap(k=>k.departments).find(k=>k.name===v.value))==null?void 0:G.code)||""}),B=Q(()=>h.manualShifts.some(G=>{var k;return G.active&&((k=G.workType)==null?void 0:k.trim().toUpperCase())==="C"}));return(G,k)=>{var w,M,_,Y;const I=Kn("RouterLink");return o(),s("section",nr,[e("div",tr,[e("h2",null,a(n.editing?"Sửa phân công":"Tạo phân công"),1),n.editing?x("",!0):(o(),s("div",lr,[n.canManual?(o(),$e(ai,{key:0,departments:n.departments,"department-code":((w=n.departments.find(b=>b.name===v.value))==null?void 0:w.code)||"",anchor:m.value,disabled:n.busy,onBusy:k[0]||(k[0]=b=>S("administrative-busy",b)),onSaved:k[1]||(k[1]=b=>{C.value="week",m.value=b,y.value=[],S("reload")})},null,8,["departments","department-code","anchor","disabled"])):x("",!0),n.canUpdate?(o(),$e(I,{key:1,class:"schedule-action-link",to:"/schedules/exchange"},{default:ie(()=>[...k[21]||(k[21]=[P("Đổi ca",-1)])]),_:1})):x("",!0),n.canCreate?(o(),$e(ps,{key:2,disabled:n.busy,onSaved:k[2]||(k[2]=b=>{C.value="month",m.value=`${b.year}-${String(b.month).padStart(2,"0")}-01`,v.value="",y.value=[],S("administrative-created")}),onBusy:k[3]||(k[3]=b=>S("administrative-busy",b))},null,8,["disabled"])):x("",!0),e("button",{class:ne({chosen:!t.value}),onClick:k[4]||(k[4]=b=>{t.value=!1,l.value=[],f.value="calendar"})}," Cá nhân ",2),n.canBulk?(o(),s("button",{key:3,class:ne({chosen:t.value}),onClick:k[5]||(k[5]=b=>{t.value=!0,l.value=[]})}," Hàng loạt ",2)):x("",!0)]))]),!n.canEdit&&!n.canManual?(o(),s("p",ar,"Bạn không có quyền phân công ca.")):x("",!0),n.canEdit?(o(),s("div",or,[e("aside",ir,[k[24]||(k[24]=e("h3",null,"Bộ phận",-1)),k[25]||(k[25]=e("p",{class:"tree-hint"},"Chọn bộ phận để phân công ca",-1)),n.treeLoading?(o(),s("p",sr,"Đang phân loại bộ phận…")):x("",!0),n.treeError?(o(),s("p",rr,a(n.treeError),1)):x("",!0),n.treeLoading?x("",!0):(o(),s("nav",ur,[(o(!0),s(z,null,X(n.departmentGroups,b=>(o(),s("details",{key:b.type,open:"",class:"department-tree-group"},[e("summary",null,[P(a(b.label)+" ",1),e("span",null,a(b.departments.length),1)]),(o(!0),s(z,null,X(b.departments,K=>(o(),s("button",{key:K.code,type:"button",class:ne({selected:v.value===K.name}),"aria-pressed":v.value===K.name,disabled:n.busy||!!n.editing,onClick:ee=>v.value=K.name},[k[22]||(k[22]=e("i",{class:"pi pi-building","aria-hidden":"true"},null,-1)),e("span",null,[P(a(K.name),1),e("small",null,a(K.code),1)])],10,dr))),128)),b.departments.length?x("",!0):(o(),s("p",cr,"Chưa có bộ phận"))]))),128))])),!n.treeLoading&&n.unclassifiedDepartments.length?(o(),s("div",vr,[k[23]||(k[23]=e("p",null,"Chưa xác định loại lịch hoặc chưa có ca hoạt động:",-1)),(o(!0),s(z,null,X(n.unclassifiedDepartments,b=>(o(),s("small",{key:b.code},a(b.name),1))),128)),e("button",{type:"button",onClick:k[6]||(k[6]=(...b)=>n.loadDepartmentTree&&n.loadDepartmentTree(...b))},"Tải lại")])):x("",!0)]),e("div",hr,[v.value?x("",!0):(o(),s("p",mr,[...k[26]||(k[26]=[e("i",{class:"pi pi-lock","aria-hidden":"true"},null,-1),P(" Chọn bộ phận ở bên trái để mở chức năng chọn ca. ",-1)])])),n.shiftsLoading?(o(),s("p",pr,"Đang tải ca và xác định loại lịch…")):x("",!0),n.shiftsError?(o(),s("p",fr,[P(a(n.shiftsError)+" ",1),e("button",{onClick:k[7]||(k[7]=(...b)=>n.loadManualShifts&&n.loadManualShifts(...b))},"Thử lại")])):x("",!0),v.value&&!n.shiftsLoading&&!n.shiftsError&&n.manualShifts.length?(o(),s("p",gr," Loại lịch của bộ phận: "+a(p.value==="ADMINISTRATIVE"?"Hành chính":"Làm theo ca"),1)):x("",!0),e("h3",null,a(f.value==="calendar"?"Tìm nhân viên trong lịch":"1. Chọn nhân viên · "+l.value.length+" đã chọn"),1),le(e("input",{"onUpdate:modelValue":k[8]||(k[8]=b=>u.value=b),placeholder:"Tìm mã NV hoặc họ tên","aria-label":"Tìm nhân viên"},null,512),[[Fe,u.value]]),f.value!=="calendar"?(o(),s("div",yr,[t.value?(o(),s("label",br,[e("input",{type:"checkbox",checked:!!n.eligible.length&&n.eligible.every(b=>l.value.includes(b.code)),onChange:k[9]||(k[9]=b=>l.value=n.eligible.every(K=>l.value.includes(K.code))?[]:n.eligible.map(K=>K.code))},null,40,qr),k[27]||(k[27]=P("Chọn tất cả kết quả ",-1))])):x("",!0),(o(!0),s(z,null,X(n.eligible,b=>(o(),s("label",{key:b.code},[t.value?le((o(),s("input",{key:0,"onUpdate:modelValue":k[10]||(k[10]=K=>l.value=K),type:"checkbox",value:b.code},null,8,kr)),[[et,l.value]]):(o(),s("input",{key:1,type:"radio",name:"employee",checked:l.value.includes(b.code),disabled:!!n.editing,onChange:K=>l.value=[b.code]},null,40,wr)),P(a(n.name(b.code)),1)]))),128)),n.eligible.length?x("",!0):(o(),s("p",Cr,"Không tìm thấy nhân viên."))])):x("",!0),f.value==="calendar"?(o(),$e(er,{key:((M=n.editing)==null?void 0:M.id)||n.start,modelValue:y.value,"onUpdate:modelValue":k[11]||(k[11]=b=>y.value=b),employees:(n.editing?n.eligible.filter(b=>{var K;return b.code===((K=n.editing)==null?void 0:K.employeeId)}):n.eligible).map(b=>({code:b.code,name:b.name,department:String(b.department||"")})),shifts:n.manualShifts,"existing-assignments":n.data.assignments,"create-assignment":n.createAssignment,"can-edit":n.canUpdate&&!n.editing,onEdit:k[12]||(k[12]=b=>c.value=b),"scheduled-dates":n.scheduledDates,"shifts-loading":n.shiftsLoading,"shifts-error":n.shiftsError,onRequestShifts:n.loadManualShifts,"view-mode":C.value,"anchor-date":m.value,"onUpdate:viewMode":k[13]||(k[13]=b=>C.value=b),"onUpdate:anchorDate":k[14]||(k[14]=b=>m.value=b),administrative:p.value==="ADMINISTRATIVE","administrative-shift-id":n.administrativeShiftId,"initial-date":n.start,"fixed-date":(_=n.editing)==null?void 0:_.date,disabled:n.busy||!v.value||p.value==="ADMINISTRATIVE"&&(n.shiftsLoading||!!n.shiftsError||!n.administrativeShiftId)},null,8,["modelValue","employees","shifts","existing-assignments","create-assignment","can-edit","scheduled-dates","shifts-loading","shifts-error","onRequestShifts","view-mode","anchor-date","administrative","administrative-shift-id","initial-date","fixed-date","disabled"])):x("",!0),!n.editing&&n.canCreate?(o(),$e(mi,{key:6,eligible:B.value,"department-code":g.value,anchor:m.value,week:C.value==="week",disabled:n.busy||n.shiftsLoading||!!n.shiftsError,onBusy:k[15]||(k[15]=b=>S("administrative-busy",b)),onSaved:k[16]||(k[16]=b=>{y.value=[],S("reload")})},null,8,["eligible","department-code","anchor","week","disabled"])):x("",!0),e("div",Tr,[e("button",{class:"primary",disabled:n.busy||!v.value||n.shiftsLoading||!!n.shiftsError||!n.manualShifts.length||(f.value==="calendar"?!y.value.length:!l.value.length),onClick:k[17]||(k[17]=(...b)=>n.makePreview&&n.makePreview(...b))}," Xem trước phân công ",8,$r),k[28]||(k[28]=e("span",null,"Không ghi đè lịch âm thầm.",-1))])])])):x("",!0),W(us,{onBusy:k[18]||(k[18]=b=>S("administrative-busy",b)),assignment:c.value,"department-code":((Y=[...n.departmentGroups.flatMap(b=>b.departments),...n.unclassifiedDepartments].find(b=>b.name===v.value))==null?void 0:Y.code)||null,"employee-name":c.value?n.name(c.value.employeeId):"",onClose:k[19]||(k[19]=b=>c.value=void 0),onConfirmed:k[20]||(k[20]=b=>S("reload"))},null,8,["assignment","department-code","employee-name"])])}}}),Ir=en(Dr,[["__scopeId","data-v-faa9ccdb"]]),Sr={class:"toolbar"},Nr={class:"actions"},xr={class:"actions"},Er=["onClick"],Vr={key:0,class:"panel empty-state"},Ar={key:0,class:"demo"},Mr={key:0},Lr={key:1,class:"panel month-calendar"},Or={class:"month-heading"},Pr={class:"calendar-employee"},Br={class:"month-shifts"},Ur=["title","onClick"],Fr={class:"assignment-date"},Rr={key:0,class:"unassigned-note"},Hr={key:2,class:"day-calendar"},zr={class:"calendar-employee"},Gr={class:"day-shifts"},Kr=["title","onClick"],jr={class:"shift-symbol"},Xr={key:0,class:"day-unassigned"},Wr=["onClick"],Yr={key:3,class:"panel grid-wrap"},Jr=["title","onClick"],Qr=["title","disabled","onClick"],Zr={key:2},_r={key:4,class:"agenda"},eu=["onClick"],nu=Ne({__name:"ScheduleCalendarTab",props:Le({employees:{},visibleEmployees:{},groupByDepartment:{type:Boolean},dates:{},today:{},shifts:{},canCreate:{type:Boolean},employeeAssignments:{type:Function},cell:{type:Function},matches:{type:Function},fmt:{type:Function},name:{type:Function},shiftName:{type:Function},symbol:{type:Function},label:{type:Function},pending:{type:Function}},{view:{required:!0},viewModifiers:{},anchor:{required:!0},anchorModifiers:{}}),emits:Le(["move","open"],["update:view","update:anchor"]),setup(n,{emit:r}){const c=ce(n,"view"),t=ce(n,"anchor"),l=n,v=r,u=["T2","T3","T4","T5","T6","T7","CN"];function p(C){return C?C.status==="OFF"?"OFF":C.status==="LEAVE"?C.shiftSymbol||C.shiftId||"NP":l.symbol(C)||"—":"—"}const f=Q(()=>{if(!l.groupByDepartment)return[{department:"",employees:l.visibleEmployees}];const C=new Map;for(const m of l.visibleEmployees){const S=m.department||"Chưa có bộ phận",h=C.get(S)||[];h.push(m),C.set(S,h)}return[...C.entries()].sort(([m],[S])=>m.localeCompare(S,"vi")).map(([m,S])=>({department:m,employees:S.sort((h,g)=>h.name.localeCompare(g.name,"vi"))}))});function y(C){if(!C)return"unassigned";const m="employeeId"in C?C:void 0;if((m==null?void 0:m.status)==="OFF"||(m==null?void 0:m.shiftId)==="OFF"||C.id==="OFF")return"off";if((m==null?void 0:m.status)==="LEAVE")return"leave";const S="employeeId"in C?l.shifts.find(k=>k.id===C.shiftId):C,h=String((S==null?void 0:S.code)||(m==null?void 0:m.shiftSymbol)||(m==null?void 0:m.shiftId)||"").toUpperCase(),g=String((S==null?void 0:S.name)||(m==null?void 0:m.shiftName)||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();if((m==null?void 0:m.scheduleType)==="ADMINISTRATIVE"||(S==null?void 0:S.scheduleType)==="ADMINISTRATIVE"||["D","HC","ADMINISTRATIVE"].includes(h)||g.includes("hanh chinh"))return"administrative";if(h.endsWith("XX")||g.includes("tuy chon")||g.includes("linh hoat")||g.includes("flex"))return"flexible";if(h==="M"||g.includes("sang")||g.includes("morning"))return"morning";if(h==="E"||g.includes("chieu")||g.includes("afternoon"))return"afternoon";if(h==="N"||g.includes("toi")||g.includes("dem")||g.includes("night"))return"night";const B=(m==null?void 0:m.startTime)||(S==null?void 0:S.startTime)||"",G=Number(B.slice(0,2));return B&&Number.isFinite(G)?G<5||G>=18?"night":G<11?"morning":"afternoon":"unassigned"}return(C,m)=>(o(),s(z,null,[e("div",Sr,[e("div",Nr,[e("button",{"aria-label":"Kỳ trước",onClick:m[0]||(m[0]=S=>v("move",-1))},"‹"),e("button",{onClick:m[1]||(m[1]=S=>t.value=n.today)},"Hôm nay"),e("button",{"aria-label":"Kỳ sau",onClick:m[2]||(m[2]=S=>v("move",1))},"›"),e("strong",null,a(n.fmt(n.dates[0]))+" – "+a(n.fmt(n.dates[n.dates.length-1])),1)]),e("div",xr,[(o(),s(z,null,X([{id:"day",name:"Ngày"},{id:"week",name:"Tuần"},{id:"month",name:"Tháng"}],S=>e("button",{key:S.id,class:ne({chosen:c.value===S.id}),onClick:h=>c.value=S.id},a(S.name),11,Er)),64))])]),m[7]||(m[7]=ll('<div class="legend"><span class="shift-legend-item shift-tone--morning"><i></i>Ca sáng</span><span class="shift-legend-item shift-tone--afternoon"><i></i>Ca chiều</span><span class="shift-legend-item shift-tone--flexible"><i></i>Ca tùy chọn</span><span class="shift-legend-item shift-tone--night"><i></i>Ca tối</span><span class="shift-legend-item shift-tone--off"><i></i>OFF</span><span class="shift-legend-item shift-tone--administrative"><i></i>Hành chính</span><span class="shift-legend-item shift-tone--leave"><i></i>Nghỉ phép</span><span>↔ Chờ đổi ca</span></div>',1)),n.visibleEmployees.length?(o(),s(z,{key:1},[n.visibleEmployees.some(S=>n.dates.some(h=>n.cell(S.code,h)))?x("",!0):(o(),s("p",Ar," Chưa có lịch làm việc trong khoảng thời gian này. Chọn Phân công ca để lập lịch. ")),(o(!0),s(z,null,X(f.value,S=>(o(),$e(al(n.groupByDepartment?"details":"div"),{key:S.department||"selected-department",class:"department-calendar-group",open:n.groupByDepartment?!0:void 0},{default:ie(()=>[n.groupByDepartment?(o(),s("summary",Mr,[e("strong",null,a(S.department),1),e("small",null,a(S.employees.length)+" nhân viên",1)])):x("",!0),c.value==="month"?(o(),s("section",Lr,[e("div",Or,[m[3]||(m[3]=e("strong",null,"Nhân viên / Bộ phận",-1)),e("strong",null,"Ca được phân công trong tháng · "+a(t.value.slice(0,7)),1)]),(o(!0),s(z,null,X(S.employees,h=>(o(),s("article",{key:h.code,class:"month-row"},[e("div",Pr,[e("strong",null,a(h.name),1),e("small",null,a(h.code),1),e("small",null,a(h.department||"Chưa có bộ phận"),1)]),e("div",Br,[(o(!0),s(z,null,X(n.employeeAssignments(h.code),g=>(o(),s("button",{key:g.id,class:ne(["assignment-chip",`shift-tone--${y(g)}`]),title:n.label(g),onClick:B=>v("open",h.code,g.date)},[e("span",Fr,a(n.fmt(g.date)),1),e("strong",null,a(n.symbol(g)),1)],10,Ur))),128)),n.employeeAssignments(h.code).length?x("",!0):(o(),s("p",Rr," Chưa phân công ca trong tháng "))])]))),128))])):c.value==="day"?(o(),s("section",Hr,[(o(!0),s(z,null,X(S.employees,h=>(o(),s("article",{key:h.code,class:"panel day-employee"},[e("div",zr,[e("strong",null,a(h.name),1),e("small",null,a(h.code)+" · "+a(h.department||"Chưa có bộ phận"),1)]),e("div",Gr,[(o(!0),s(z,null,X(n.employeeAssignments(h.code),g=>(o(),s("button",{key:g.id,title:n.label(g),class:ne(["day-assignment",`shift-tone--${y(g)}`]),onClick:B=>v("open",h.code,g.date)},[e("strong",jr,a(n.symbol(g)),1)],10,Kr))),128)),n.employeeAssignments(h.code).length?x("",!0):(o(),s("div",Xr,[m[4]||(m[4]=e("span",null,"Chưa phân công",-1)),n.canCreate?(o(),s("button",{key:0,onClick:g=>v("open",h.code,n.dates[0])}," + Phân công ca ",8,Wr)):x("",!0)]))])]))),128))])):(o(),s("section",Yr,[e("table",{class:"schedule-grid",style:It({minWidth:240+n.dates.length*88+"px"})},[e("colgroup",null,[m[5]||(m[5]=e("col",{class:"employee-col"},null,-1)),(o(!0),s(z,null,X(n.dates,h=>(o(),s("col",{key:h}))),128))]),e("thead",null,[e("tr",null,[e("th",null,[m[6]||(m[6]=P(" NHÂN VIÊN",-1)),e("small",null,a(S.employees.length)+" nhân viên",1)]),(o(!0),s(z,null,X(n.dates,h=>(o(),s("th",{key:h,class:ne({today:h===n.today,weekend:[0,6].includes(new Date(h+"T12:00:00").getDay())})},[P(a(u[(new Date(h+"T12:00:00").getDay()+6)%7])+" ",1),e("small",null,a(n.fmt(h)),1)],2))),128))])]),e("tbody",null,[(o(!0),s(z,null,X(S.employees,h=>(o(),s("tr",{key:h.code},[e("th",null,[e("strong",null,a(h.name),1),e("small",null,a(h.code)+" · "+a(h.department),1)]),(o(!0),s(z,null,X(n.dates,g=>(o(),s("td",{key:g,class:ne({today:g===n.today,weekend:[0,6].includes(new Date(g+"T12:00:00").getDay())})},[n.employeeAssignments(h.code).some(B=>B.date===g)?(o(!0),s(z,{key:0},X(n.employeeAssignments(h.code).filter(B=>B.date===g),B=>(o(),s("button",{key:B.id,class:ne(["shift-cell",`shift-tone--${y(B)}`]),title:n.label(B),onClick:G=>v("open",h.code,g)},[e("strong",null,a(p(B)),1)],10,Jr))),128)):n.matches(n.cell(h.code,g))?(o(),s("button",{key:1,class:ne(["shift-cell",`shift-tone--${y(n.cell(h.code,g))}`]),title:n.label(n.cell(h.code,g)),disabled:!n.cell(h.code,g)&&!n.canCreate,onClick:B=>v("open",h.code,g)},[e("strong",null,a(p(n.cell(h.code,g))),1)],10,Qr)):(o(),s("span",Zr,"—"))],2))),128))]))),128))])],4)])),c.value==="week"?(o(),s("section",_r,[(o(!0),s(z,null,X(n.dates,h=>(o(),s("article",{key:h,class:"panel"},[e("h3",null,a(n.fmt(h))+" "+a(h===n.today?"· Hôm nay":""),1),(o(!0),s(z,null,X(S.employees.filter(g=>n.matches(n.cell(g.code,h))),g=>(o(),s("button",{key:g.code,class:ne(["agenda-assignment",`shift-tone--${y(n.cell(g.code,h))}`]),onClick:B=>v("open",g.code,h)},[e("strong",null,a(n.name(g.code)),1),e("small",null,a(n.label(n.cell(g.code,h)))+" "+a(n.pending(n.cell(g.code,h))?"↔ Chờ đổi ca":""),1)],10,eu))),128))]))),128))])):x("",!0)]),_:2},1032,["open"]))),128))],64)):(o(),s("div",Vr," Không tìm thấy nhân viên theo bộ lọc. "))],64))}}),tu={class:"tabs","aria-label":"Xếp ca"},lu=Ne({__name:"ScheduleModuleNavigation",props:{items:{},activeKey:{}},setup(n){return(r,c)=>{const t=Kn("RouterLink");return o(),s("nav",tu,[(o(!0),s(z,null,X(n.items,l=>(o(),$e(t,{key:l.key,to:l.key==="calendar"?"/schedules":"/schedules/"+l.key,class:ne({active:n.activeKey===l.key})},{default:ie(()=>[P(a(l.label),1)]),_:2},1032,["to","class"]))),128))])}}}),au=He`
  query BaoCaoCaLamViecThang($nam: Int!, $thang: Int!) {
    baoCaoCaLamViecThang(nam: $nam, thang: $thang) {
      isResults
      message
      data {
        nam
        thang
        soNgayTrongThang
        cotNgay {
          ngayTrongThang
          ngay
        }
        nhanVien {
          tt
          maNhanVien
          hoVaTen
          maBoPhan
          boPhan
          maChucVu
          chucVu
          al
          do
          ph
          cl
          ul
          soNgayCongThucTe
          soNgayCongTieuChuan
          soNgayPhep
          soNgayCongHuongLuong
          cacNgay {
            ngayTrongThang
            giaTri
          }
        }
      }
    }
  }
`;async function ou(n,r){if(!Number.isInteger(n)||n<2e3||n>2100||!Number.isInteger(r)||r<1||r>12)throw new Error("Tháng/năm báo cáo không hợp lệ.");const{data:c}=await ze.query({query:au,variables:{nam:n,thang:r},fetchPolicy:"no-cache",errorPolicy:"none"}),t=c==null?void 0:c.baoCaoCaLamViecThang;if(!(t!=null&&t.isResults)||!t.data)throw new Error((t==null?void 0:t.message)||"Không thể tải báo cáo ca làm việc.");return{...t.data,cotNgay:[...t.data.cotNgay||[]].sort((l,v)=>l.ngayTrongThang-v.ngayTrongThang),nhanVien:t.data.nhanVien||[]}}const iu={class:"monthly-report"},su={class:"report-toolbar"},ru={class:"report-controls"},uu={key:0,class:"report-status",role:"status"},du={key:1,class:"report-status error",role:"alert"},cu={class:"report-summary"},vu={key:0,class:"outline-controls","aria-label":"Hiển thị nhóm bộ phận"},hu=["disabled"],mu=["disabled"],pu={class:"print-heading"},fu={class:"schedule-sheet"},gu=["title"],yu={class:"department-heading"},bu={colspan:"3",scope:"rowgroup",class:"frozen department-label"},qu=["aria-expanded","aria-label","onClick"],ku={class:"outline-icon","aria-hidden":"true"},wu={class:"department-title"},Cu={class:"department-count"},Tu=["colspan"],$u={class:"frozen ordinal"},Du={class:"frozen employee-code"},Iu={class:"frozen employee-name name"},Su={class:"department"},Nu={class:"position"},xu=["title","onMouseenter"],Eu={key:0},Vu=["colspan"],Au=Ne({__name:"ScheduleReportsTab",setup(n){const r=Gn(),c=$(r.month),t=$(r.year),l=Array.from({length:12},(Y,b)=>({value:b+1,label:"Tháng "+(b+1)})),v=Array.from({length:101},(Y,b)=>({value:2e3+b,label:String(2e3+b)})),u=$(),p=$(!1),f=$(""),y=$(null),C=$(),m=$(new Set);let S=0;async function h(){const Y=++S;p.value=!0,f.value="",u.value=void 0,m.value=new Set;try{const b=await ou(t.value,c.value);Y===S&&(u.value=b)}catch(b){Y===S&&(f.value=Te(b))}finally{Y===S&&(p.value=!1)}}re([c,t],h,{immediate:!0}),_e(()=>++S);const g=Q(()=>{var Y;return(((Y=u.value)==null?void 0:Y.nhanVien)||[]).map(b=>({...b,days:new Map((b.cacNgay||[]).map(K=>[K.ngayTrongThang,K.giaTri]))}))}),B=Q(()=>{var b,K;const Y=new Map;for(const ee of g.value){const te=(b=ee.maBoPhan)==null?void 0:b.trim(),ke=(K=ee.boPhan)==null?void 0:K.trim(),De=te?`code:${te}`:ke?`name:${ke}`:"unassigned";let ae=Y.get(De);ae||(ae={key:De,label:ke||te||"Chưa có bộ phận",employees:[]},Y.set(De,ae)),ae.employees.push(ee)}return[...Y.values()]});function G(Y){const b=new Set(m.value);b.has(Y)?b.delete(Y):b.add(Y),m.value=b,y.value=null}function k(){m.value=new Set}function I(){m.value=new Set(B.value.map(Y=>Y.key)),y.value=null}const w=[{key:"al",label:"AL"},{key:"do",label:"DO"},{key:"ph",label:"PH"},{key:"cl",label:"CL"},{key:"ul",label:"UL"},{key:"soNgayCongThucTe",label:"Số ngày công thực tế"},{key:"soNgayCongTieuChuan",label:"Số ngày công tiêu chuẩn"},{key:"soNgayPhep",label:"Số ngày phép"},{key:"soNgayCongHuongLuong",label:"Số ngày công hưởng lương"}];function M(Y){return[0,6].includes(new Date(u.value.nam,u.value.thang-1,Y).getDay())}function _(){if(!C.value||!u.value||p.value)return;const Y=document.createElement("iframe");Y.title="In báo cáo ca làm việc",Y.style.cssText="position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;",Y.onload=()=>{const b=Y.contentWindow;if(!b){Y.remove();return}b.addEventListener("afterprint",()=>Y.remove(),{once:!0}),b.focus(),b.print(),setTimeout(()=>Y.remove(),6e4)},Y.srcdoc='<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Báo cáo ca làm việc</title><style>@page{size:A3 landscape;margin:10mm}body{font-family:Arial,sans-serif;color:#111}h2{font-size:16px}p{font-size:10px}col{width:auto!important}table{width:100%;border-collapse:collapse;table-layout:auto;font-size:7px}th,td{border:1px solid #777;padding:4px 2px;text-align:center}th{background:#eee}thead{display:table-header-group}tr{break-inside:avoid}.name,.department,.position{text-align:left}small{display:block}.employee-name{min-width:90px}.department-heading th{background:#e2efda;text-align:left}.department-toggle{border:0;background:transparent;font:inherit;color:inherit;text-align:left}.outline-icon{display:none}.department-count{margin-left:8px;font-weight:normal}.employee-row{display:table-row!important}</style></head><body>'+C.value.innerHTML+"</body></html>",document.body.appendChild(Y)}return(Y,b)=>(o(),s("section",iu,[e("div",su,[b[5]||(b[5]=e("div",null,[e("h2",null,"Báo cáo ca làm việc tháng"),e("p",null,"Chọn tháng và năm để xem lịch và tổng công.")],-1)),e("div",ru,[e("label",null,[b[3]||(b[3]=P("Tháng",-1)),W(O(cn),{modelValue:c.value,"onUpdate:modelValue":b[0]||(b[0]=K=>c.value=K),options:O(l),"option-label":"label","option-value":"value"},null,8,["modelValue","options"])]),e("label",null,[b[4]||(b[4]=P("Năm",-1)),W(O(cn),{modelValue:t.value,"onUpdate:modelValue":b[1]||(b[1]=K=>t.value=K),options:O(v),"option-label":"label","option-value":"value",filter:""},null,8,["modelValue","options"])]),W(ue,{label:"In báo cáo",icon:"pi pi-print",outlined:"",disabled:p.value||!u.value||!g.value.length,onClick:_},null,8,["disabled"])])]),p.value?(o(),s("div",uu,[b[6]||(b[6]=e("i",{class:"pi pi-spin pi-spinner"},null,-1)),P(" Đang tải báo cáo tháng "+a(c.value)+"/"+a(t.value)+"... ",1)])):f.value?(o(),s("div",du,[P(a(f.value)+" ",1),W(ue,{label:"Thử lại",text:"",onClick:h})])):u.value?(o(),s(z,{key:2},[e("div",cu,[e("span",null," Tháng "+a(u.value.thang)+"/"+a(u.value.nam)+" · "+a(u.value.soNgayTrongThang)+" ngày · "+a(g.value.length)+" nhân viên · "+a(B.value.length)+" bộ phận ",1),g.value.length?(o(),s("div",vu,[e("button",{type:"button",disabled:!m.value.size,onClick:k},[...b[7]||(b[7]=[e("i",{class:"pi pi-plus","aria-hidden":"true"},null,-1),P(" Mở tất cả ",-1)])],8,hu),e("button",{type:"button",disabled:m.value.size===B.value.length,onClick:I},[...b[8]||(b[8]=[e("i",{class:"pi pi-minus","aria-hidden":"true"},null,-1),P(" Thu gọn tất cả ",-1)])],8,mu)])):x("",!0)]),e("div",{class:"sheet-scroll",onMouseleave:b[2]||(b[2]=K=>y.value=null)},[e("div",{ref_key:"printable",ref:C},[e("div",pu,[e("h2",null,"Báo cáo ca làm việc tháng "+a(u.value.thang)+"/"+a(u.value.nam),1),e("p",null,a(g.value.length)+" nhân viên",1)]),e("table",fu,[e("colgroup",null,[b[9]||(b[9]=e("col",{style:{width:"44px"}},null,-1)),b[10]||(b[10]=e("col",{style:{width:"90px"}},null,-1)),b[11]||(b[11]=e("col",{style:{width:"180px"}},null,-1)),b[12]||(b[12]=e("col",{style:{width:"140px"}},null,-1)),b[13]||(b[13]=e("col",{style:{width:"140px"}},null,-1)),(o(!0),s(z,null,X(u.value.cotNgay,K=>(o(),s("col",{key:K.ngayTrongThang,style:{width:"44px"}}))),128)),(o(),s(z,null,X(w,K=>e("col",{key:K.key,style:It({width:K.key.startsWith("soNgay")?"110px":"56px"})},null,4)),64))]),e("thead",null,[e("tr",null,[b[14]||(b[14]=e("th",{class:"frozen ordinal"},"TT",-1)),b[15]||(b[15]=e("th",{class:"frozen employee-code"},"Mã NV",-1)),b[16]||(b[16]=e("th",{class:"frozen employee-name"},"Họ và tên",-1)),b[17]||(b[17]=e("th",null,"Bộ phận",-1)),b[18]||(b[18]=e("th",null,"Chức vụ",-1)),(o(!0),s(z,null,X(u.value.cotNgay,K=>(o(),s("th",{key:K.ngayTrongThang,title:K.ngay,class:ne({weekend:M(K.ngayTrongThang),highlight:y.value===K.ngayTrongThang})},a(String(K.ngayTrongThang).padStart(2,"0")),11,gu))),128)),(o(),s(z,null,X(w,K=>e("th",{key:K.key,class:"total"},a(K.label),1)),64))])]),(o(!0),s(z,null,X(B.value,K=>(o(),s("tbody",{key:K.key},[e("tr",yu,[e("th",bu,[e("button",{type:"button",class:"department-toggle","aria-expanded":!m.value.has(K.key),"aria-label":`${m.value.has(K.key)?"Mở":"Thu gọn"} bộ phận ${K.label}`,onClick:ee=>G(K.key)},[e("span",ku,a(m.value.has(K.key)?"+":"−"),1),e("span",wu,a(K.label),1),e("span",Cu,a(K.employees.length)+" NV",1)],8,qu)]),e("th",{colspan:2+u.value.cotNgay.length+w.length,class:"department-fill"},null,8,Tu)]),(o(!0),s(z,null,X(K.employees,ee=>le((o(),s("tr",{key:ee.maNhanVien,class:"employee-row"},[e("td",$u,a(ee.tt),1),e("td",Du,a(ee.maNhanVien),1),e("td",Iu,a(ee.hoVaTen),1),e("td",Su,a(ee.boPhan||ee.maBoPhan||"—"),1),e("td",Nu,a(ee.chucVu||ee.maChucVu||"—"),1),(o(!0),s(z,null,X(u.value.cotNgay,te=>(o(),s("td",{key:te.ngayTrongThang,class:ne({weekend:M(te.ngayTrongThang),highlight:y.value===te.ngayTrongThang}),title:ee.hoVaTen+" · "+te.ngay+" · "+(ee.days.get(te.ngayTrongThang)||"Chưa phân công"),onMouseenter:ke=>y.value=te.ngayTrongThang},a(ee.days.get(te.ngayTrongThang)||""),43,xu))),128)),(o(),s(z,null,X(w,te=>e("td",{key:te.key,class:"total"},a(ee[te.key]??0),1)),64))])),[[ol,!m.value.has(K.key)]])),128))]))),128)),g.value.length?x("",!0):(o(),s("tbody",Eu,[e("tr",null,[e("td",{colspan:5+u.value.cotNgay.length+w.length,class:"empty"}," Chưa có dữ liệu báo cáo trong tháng này. ",8,Vu)])]))])],512)],32)],64)):x("",!0)]))}}),Mu=en(Au,[["__scopeId","data-v-4fb17054"]]),Lu={class:"panel form"},Ou={class:"toolbar"},Pu={class:"actions"},Bu={class:"table-scroll"},Uu={class:"report"},Fu=["onClick"],Ru={key:0},Hu=Ne({__name:"ScheduleSwapsTab",props:Le({rows:{},canApprove:{type:Boolean},canCreate:{type:Boolean},assignmentLabel:{type:Function},shiftName:{type:Function}},{tab:{required:!0},tabModifiers:{}}),emits:Le(["create","detail"],["update:tab"]),setup(n,{emit:r}){const c=ce(n,"tab"),t=r,l={PENDING:"Chờ duyệt",APPROVED:"Đã duyệt",REJECTED:"Từ chối",CANCELLED:"Đã hủy"};return(v,u)=>(o(),s("section",Lu,[e("div",Ou,[e("div",Pu,[e("button",{class:ne({chosen:c.value==="ALL"}),onClick:u[0]||(u[0]=p=>c.value="ALL")},"Yêu cầu",2),n.canApprove?(o(),s("button",{key:0,class:ne({chosen:c.value==="PENDING"}),onClick:u[1]||(u[1]=p=>c.value="PENDING")}," Chờ tôi duyệt ",2)):x("",!0),e("button",{class:ne({chosen:c.value==="DONE"}),onClick:u[2]||(u[2]=p=>c.value="DONE")},"Đã xử lý",2)]),n.canCreate?(o(),s("button",{key:0,class:"primary",onClick:u[3]||(u[3]=p=>t("create"))},"+ Tạo yêu cầu")):x("",!0)]),e("div",Bu,[e("table",Uu,[u[5]||(u[5]=e("thead",null,[e("tr",null,[e("th",null,"Mã yêu cầu"),e("th",null,"Ca hiện tại"),e("th",null,"Đổi với / ca sau đổi"),e("th",null,"Lý do"),e("th",null,"Ngày gửi"),e("th",null,"Trạng thái"),e("th",null,"Thao tác")])],-1)),e("tbody",null,[(o(!0),s(z,null,X(n.rows,p=>(o(),s("tr",{key:p.id},[e("td",null,a(p.code),1),e("td",null,a(n.assignmentLabel(p.assignmentId)),1),e("td",null,a(p.targetAssignmentId?n.assignmentLabel(p.targetAssignmentId):n.shiftName(p.shiftId)),1),e("td",null,a(p.reason),1),e("td",null,a(new Date(p.createdAt).toLocaleString("vi-VN")),1),e("td",null,a(l[p.status]),1),e("td",null,[e("button",{onClick:f=>t("detail",p)},"Xem",8,Fu)])]))),128)),n.rows.length?x("",!0):(o(),s("tr",Ru,[...u[4]||(u[4]=[e("td",{colspan:"7",class:"empty-state"},"Không có yêu cầu trong trạng thái này.",-1)])]))])])])]))}}),zu={class:"panel form"},Gu={class:"toolbar"},Ku={key:0,class:"empty-state"},ju={class:"toolbar"},Xu={class:"pattern"},Wu={class:"actions"},Yu=["onClick"],Ju=["onClick"],Qu=["onClick"],Zu=["disabled","onClick"],_u=["onClick"],ed=Ne({__name:"ScheduleTemplatesTab",props:{templates:{},shifts:{},departments:{},busy:{type:Boolean},canCreate:{type:Boolean},canEdit:{type:Boolean},canBulk:{type:Boolean}},emits:["create","open","toggle","apply"],setup(n,{emit:r}){const c=r;return(t,l)=>(o(),s("section",zu,[e("div",Gu,[l[1]||(l[1]=e("div",null,[e("h2",null,"Mẫu lịch tái sử dụng"),e("p",null,"Mẫu chỉ trở thành lịch thực tế khi được áp dụng.")],-1)),n.canCreate?(o(),s("button",{key:0,class:"primary",onClick:l[0]||(l[0]=v=>c("create"))},"+ Tạo mẫu")):x("",!0)]),n.templates.length?x("",!0):(o(),s("p",Ku," Chưa có mẫu lịch. Tạo mẫu để tái sử dụng khi phân công. ")),(o(!0),s(z,null,X(n.templates,v=>(o(),s("article",{key:v.id,class:"template-card"},[e("div",ju,[e("h3",null,a(v.name),1),e("span",null,a(v.active?"Hoạt động":"Ngừng sử dụng"),1)]),e("p",null,a(v.scheduleType==="ADMINISTRATIVE"?"Hành chính":"Xoay ca")+" · "+a(v.department||"Tất cả bộ phận")+" · "+a(v.kind==="WEEK"?"Tuần":"Chu kỳ "+v.days.length+" ngày"),1),e("div",Xu,[(o(!0),s(z,null,X(v.days,(u,p)=>{var f;return o(),s("span",{key:p},[e("small",null,a(v.kind==="WEEK"?["T2","T3","T4","T5","T6","T7","CN"][p]:p+1),1),P(" "+a(u==="OFF"?"Nghỉ":(f=n.shifts.find(y=>y.id===u))==null?void 0:f.name),1)])}),128))]),e("div",Wu,[e("button",{onClick:u=>c("open",v,!1,!0)},"Xem",8,Yu),n.canEdit?(o(),s("button",{key:0,onClick:u=>c("open",v,!1,!1)},"Sửa",8,Ju)):x("",!0),n.canCreate?(o(),s("button",{key:1,onClick:u=>c("open",v,!0,!1)},"Nhân bản",8,Qu)):x("",!0),n.canEdit?(o(),s("button",{key:2,disabled:n.busy,onClick:u=>c("toggle",v)},a(v.active?"Ngừng sử dụng":"Kích hoạt"),9,Zu)):x("",!0),v.active&&n.canBulk?(o(),s("button",{key:3,onClick:u=>c("apply",v)}," Áp dụng mẫu ",8,_u)):x("",!0)])]))),128))]))}}),Tt=[{id:"HC",code:"D",name:"Ca D · Hành chính",scheduleType:"ADMINISTRATIVE",startTime:"08:00",endTime:"17:00",crossDay:!1,displayColor:"#2563eb",active:!0},{id:"M",code:"M",name:"Ca sáng",scheduleType:"ROTATING",startTime:"06:00",endTime:"14:00",crossDay:!1,displayColor:"#059669",active:!0},{id:"E",code:"E",name:"Ca chiều",scheduleType:"ROTATING",startTime:"14:00",endTime:"22:00",crossDay:!1,displayColor:"#d97706",active:!0},{id:"N",code:"N",name:"Ca đêm",scheduleType:"ROTATING",startTime:"22:00",endTime:"06:00",crossDay:!0,displayColor:"#7c3aed",active:!0}],Vt="hotel-shift-scheduling-v2";let We;function $n(n){if(!it().can("schedules",n))throw new Error("Bạn không có quyền thực hiện thao tác này.")}async function Dn(){if(We)return We;const n=localStorage.getItem(Vt);if(n){We=JSON.parse(n);const c=We.shifts.find(t=>t.id==="HC"||t.code==="HC");return c&&(c.code="D",c.name="Ca D · Hành chính"),We}const r=await pl.list("schedules",{page:1,pageSize:1e3,search:"",filters:{},sortField:"date",sortOrder:1});return We={shifts:structuredClone(Tt),templates:[],swaps:[],history:[],assignments:r.all.map(c=>{const t=Tt.find(l=>`${l.startTime}–${l.endTime}`===c.shift||l.code===c.shift);return{id:c.id,employeeId:String(c.employeeId),date:String(c.date),shiftId:(t==null?void 0:t.id)||"",scheduleType:(t==null?void 0:t.scheduleType)||"ROTATING",status:c.shift==="OFF"?"OFF":["AL","SL"].includes(String(c.shift))?"LEAVE":"SCHEDULED",note:String(c.note||""),revision:1}})},We}function Rn(n){return localStorage.setItem(Vt,JSON.stringify(n)),We=n,structuredClone(n)}function at(n,r){const c=[],t=l=>{const v=n.shifts.find(u=>u.id===l.shiftId);if(!(!v||l.status!=="SCHEDULED"))return[Date.parse(`${l.date}T${l.startTime||v.startTime}:00`),Date.parse(`${l.date}T${l.endTime||v.endTime}:00`)+(l.crossDay??v.crossDay?864e5:0)]};return r.forEach((l,v)=>{for(const u of[...n.assignments.filter(p=>p.id!==l.id),...r.slice(0,v)]){if(l.employeeId!==u.employeeId)continue;const p=t(l),f=t(u);(l.date===u.date||p&&f&&p[0]<f[1]&&f[0]<p[1])&&c.push({row:l,existing:u,reason:u.status==="LEAVE"?"Nhân viên đang nghỉ phép":l.date===u.date?"Đã có phân công trong ngày":"Ca chồng lấn thời gian, có thể qua đêm"})}}),c}const In={load:()=>Tn(async()=>($n("view"),structuredClone(await Dn()))),assign:(n,r=[])=>Tn(async()=>{var v;if($n(n.length>1?"bulk":(v=n[0])!=null&&v.id?"edit":"create"),n.some(u=>Ue(u.date)))throw new Error("Không được phân công ngày trong quá khứ.");const c=await Dn(),t={...c,shifts:[...c.shifts.filter(u=>!r.some(p=>p.id===u.id)),...r]};if(!n.length)throw new Error("Chưa có phân công để lưu.");if(at(t,n).length)throw new Error("Lịch có xung đột. Hãy kiểm tra nhân viên, ngày và ca hiện có.");const l=structuredClone(t);for(const u of n){const p=t.assignments.find(y=>y.id===u.id);if(u.id&&(!p||p.revision!==u.revision))throw new Error("Lịch gốc đã thay đổi. Vui lòng tải lại.");if(u.status==="SCHEDULED"&&!t.shifts.some(y=>y.id===u.shiftId&&y.active&&y.scheduleType===u.scheduleType))throw new Error("Ca không hoạt động hoặc không phù hợp loại lịch.");const f={...u,id:u.id||crypto.randomUUID(),revision:((p==null?void 0:p.revision)||0)+1};l.assignments=[...l.assignments.filter(y=>y.id!==f.id),f],l.history.push({assignmentId:f.id,date:new Date().toISOString(),action:p?"Sửa phân công":"Tạo phân công"})}return Rn(l)}),template:n=>Tn(async()=>{$n(n.id?"edit":"create");const r=structuredClone(await Dn());if(!n.name.trim()||!n.days.length||n.kind==="WEEK"&&n.days.length!==7)throw new Error("Nhập tên mẫu và cấu hình đầy đủ các ngày.");if(n.days.some(t=>t!=="OFF"&&!r.shifts.some(l=>l.id===t&&l.active&&l.scheduleType===n.scheduleType)))throw new Error("Mẫu có ca không hợp lệ.");const c={...n,id:n.id||crypto.randomUUID()};return r.templates=[...r.templates.filter(t=>t.id!==c.id),c],Rn(r)}),request:n=>Tn(async()=>{$n("create");const r=structuredClone(await Dn()),c=r.assignments.find(l=>l.id===n.assignmentId),t=r.assignments.find(l=>l.id===n.targetAssignmentId);if(!c||c.status!=="SCHEDULED"||!n.reason.trim())throw new Error("Chọn ca đã phân công và nhập lý do.");if(n.targetAssignmentId&&(!t||t.employeeId===c.employeeId||t.status!=="SCHEDULED"))throw new Error("Chọn ca của nhân viên khác.");if(!t&&!r.shifts.some(l=>l.id===n.shiftId&&l.active))throw new Error("Chọn ca muốn đổi.");if(r.swaps.some(l=>l.status==="PENDING"&&[l.assignmentId,l.targetAssignmentId].some(v=>v&&[c.id,t==null?void 0:t.id].includes(v))))throw new Error("Ca đã có yêu cầu chờ duyệt.");return r.swaps.push({...n,id:crypto.randomUUID(),code:"DC"+String(r.swaps.length+1).padStart(5,"0"),status:"PENDING",createdAt:new Date().toISOString(),sourceSnapshot:{...c},targetSnapshot:t?{...t}:void 0,sourceRevision:c.revision,targetRevision:(t==null?void 0:t.revision)||0,decision:""}),Rn(r)}),decide:(n,r,c)=>Tn(async()=>{$n(r?"approve":"reject");const t=structuredClone(await Dn()),l=t.swaps.find(v=>v.id===n);if(!l||l.status!=="PENDING")throw new Error("Yêu cầu đã xử lý hoặc không tồn tại.");if(!r&&!c.trim())throw new Error("Nhập lý do từ chối.");if(r){const v=t.assignments.find(C=>C.id===l.assignmentId),u=t.assignments.find(C=>C.id===l.targetAssignmentId);if(!v||v.revision!==l.sourceRevision||l.targetAssignmentId&&(!u||u.revision!==l.targetRevision))throw new Error("Lịch gốc đã thay đổi; yêu cầu không còn hợp lệ.");const p=[{...v,shiftId:(u==null?void 0:u.shiftId)||l.shiftId,revision:v.revision+1}];u&&p.push({...u,shiftId:v.shiftId,revision:u.revision+1}),p.forEach(C=>{const m=t.shifts.find(S=>S.id===C.shiftId&&S.active);if(!m)throw new Error("Ca không còn hoạt động.");C.scheduleType=m.scheduleType});const f={...t,assignments:t.assignments.filter(C=>!p.some(m=>m.id===C.id))},y=at(f,p);if(y.length)throw new Error(y.map(C=>`${C.row.employeeId} · ${C.row.date}: ${C.row.shiftId} xung đột ${C.existing.shiftId} (${C.reason})`).join(`
`));t.assignments=[...f.assignments,...p],p.forEach(C=>t.history.push({assignmentId:C.id,date:new Date().toISOString(),action:"Duyệt đổi ca "+l.code}))}return l.status=r?"APPROVED":"REJECTED",l.decision=c,Rn(t)})};function nd(n,r,c,t,l){const v=f=>c.scheduleType==="ADMINISTRATIVE"&&new Date(`${f}T12:00:00`).getDay()===0,u=l.filter(f=>!v(f.date)),p=new Set([...t,...u].map(f=>`${f.employeeId}:${f.date}`));for(const f of n)for(const y of r)v(y)||Ue(y)||p.has(`${f.code}:${y}`)||(u.push({employeeId:f.code,date:y,shiftId:c.id,fullTime:!0,note:""}),p.add(`${f.code}:${y}`));return u.sort((f,y)=>f.date.localeCompare(y.date))}function $t(n,r,c){const t=new Map(n.map(l=>[l.code,{...l}]));for(const l of r)c&&l.departmentCode!==c||t.has(l.employeeId)||t.set(l.employeeId,{code:l.employeeId,name:l.employeeName||l.employeeId,department:l.departmentName||"",departmentCode:l.departmentCode||""});return[...t.values()]}const td={class:"shift-module"},ld={class:"page-heading"},ad={key:0,class:"demo"},od={key:1,class:"error",role:"alert"},id={key:2,role:"status"},sd={key:0,class:"panel filters"},rd=["value"],ud=["value"],dd={class:"schedule-filter-fields"},cd=["value"],vd=["value"],hd={class:"schedule-filter-search"},md={class:"schedule-filter-actions"},pd={key:2,class:"schedule-calendar-layout"},fd={class:"department-filter-tree","aria-labelledby":"department-filter-title"},gd={key:0,role:"status"},yd={key:1,role:"alert",class:"error"},bd=["aria-pressed"],qd={"aria-label":"Cây bộ phận theo loại lịch"},kd=["aria-pressed","onClick"],wd={key:0,open:""},Cd=["aria-pressed","onClick"],Td={class:"schedule-calendar-pane"},$d={class:"schedule-filter-toolbar"},Dd=["aria-label"],Id={key:0,class:"schedule-filter-count"},Hd=Ne({__name:"ScheduleListView",setup(n){const r=sl(),c=ul(),t=it(),l=nn(),v={all:$([]),loading:$(!1),error:$(""),async load(){v.loading.value=!0,v.error.value="";try{v.all.value=(await Nt.list(null)).map(d=>({id:d.maNhanVien,code:d.maNhanVien,name:String(d.hoTen||[d.ho,d.tenDem,d.ten].filter(Boolean).join(" ")),department:String(d.tenBoPhan||""),departmentCode:String(d.maBoPhan||""),position:String(d.tenChucVu||""),positionCode:d.maChucVu==null?"":String(d.maChucVu),status:String(d.trangThaiNhanVien??"")}))}catch(d){v.error.value=Te(d)}finally{v.loading.value=!1}}};un(()=>v.load());const u={all:$([]),loading:$(!1),error:$(""),async load(){u.loading.value=!0,u.error.value="";try{u.all.value=await dl()}catch(d){u.error.value=Te(d)}finally{u.loading.value=!1}}};un(()=>u.load());const p=$([]),f=$([]),y=$(!1),C=$("");let m=0;async function S(){const d=++m;y.value=!0,C.value="";try{const i=await cl(u.all.value);if(d!==m)return;p.value=i.groups,f.value=i.unavailable}catch(i){d===m&&(C.value=Te(i))}finally{d===m&&(y.value=!1)}}re(()=>u.all.value,()=>{S()});const h=$({shifts:[],assignments:[],templates:[],swaps:[],history:[]}),g=$([]),B=$(!1),G=$(!1),k=$(""),I=$(!1),w=[{key:"assign",label:"Phân công ca"},{key:"reports",label:"Báo cáo lịch làm việc"}],M=Q(()=>String(r.meta.schedulePage||"assign")),_=Q(()=>{var d;return M.value==="exchange"?"Đổi ca":(d=w.find(i=>i.key===M.value))==null?void 0:d.label});function Y(d){return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}const b=Y(new Date),K=$(b),ee=$("week");function te(d,i){const F=[],H=new Date(d+"T12:00:00");for(;Y(H)<=i&&F.length<367;)F.push(Y(H)),H.setDate(H.getDate()+1);return F}const ke=Q(()=>xn(K.value,ee.value)),De=Q(()=>te(ke.value.from,ke.value.to));function ae(d){const i=new Date(K.value+"T12:00:00");ee.value==="month"?(i.setDate(1),i.setMonth(i.getMonth()+d)):i.setDate(i.getDate()+d*(ee.value==="week"?7:1)),K.value=Y(i)}function se(d){return new Date(d+"T12:00:00").toLocaleDateString("vi-VN")}const de=$(""),ve=$(""),pe=$(""),xe=$(""),Ee=$(""),Ae=$(""),Oe=$(!1),me=rl({employee:"",type:"",shiftFilter:"",status:"",search:""}),U=Q(()=>[de.value,ve.value,pe.value,xe.value,Ee.value,Ae.value].filter(d=>d.trim()).length);function D(){Object.assign(me,{employee:ve.value,type:pe.value,shiftFilter:xe.value,status:Ee.value,search:Ae.value}),Oe.value=!0}function we(){ve.value=me.employee,pe.value=me.type,xe.value=me.shiftFilter,Ee.value=me.status,Ae.value=me.search.trim(),Oe.value=!1}function V(){de.value="",ve.value="",pe.value="",xe.value="",Ee.value="",Ae.value="",Object.assign(me,{employee:"",type:"",shiftFilter:"",status:"",search:""}),Oe.value=!1}const E=Q(()=>u.all.value.map(d=>d.name)),T=Q(()=>$t(v.all.value.map(d=>({code:d.code,name:d.name,department:String(d.department||""),departmentCode:String(d.departmentCode||"")})),h.value.assignments).filter(d=>(!de.value||d.department===de.value)&&(!ve.value||d.code===ve.value)&&`${d.code} ${d.name}`.toLocaleLowerCase().includes(Ae.value.toLocaleLowerCase())));function A(d){const i=v.all.value.find(F=>F.code===d);return i?`${i.code} · ${i.name}`:d}function L(d){var i;return((i=v.all.value.find(F=>F.code===d))==null?void 0:i.name)||d}function N(d){if(d==="OFF")return"Nghỉ";const i=h.value.shifts.find(F=>F.id===d);return i?`${i.name} · ${i.startTime}–${i.endTime}${i.crossDay?" (+1 ngày)":""}`:"⚠ Ca chưa có trong danh mục"}function R(d){return h.value.assignments.filter(i=>i.employeeId===d&&De.value.includes(i.date)&&fe(i)).sort((i,F)=>i.date.localeCompare(F.date)||(i.startTime||"").localeCompare(F.startTime||""))}function j(d){var i;return d.shiftSymbol||((i=h.value.shifts.find(F=>F.id===d.shiftId))==null?void 0:i.code)||d.shiftId}function Z(d,i){return h.value.assignments.find(F=>F.employeeId===d&&F.date===i)}function he(d){var i;return d?d.status==="OFF"?"Nghỉ":d.status==="LEAVE"?"Nghỉ phép":(d.startTime&&d.endTime?`${d.shiftName||((i=h.value.shifts.find(F=>F.id===d.shiftId))==null?void 0:i.name)||d.shiftId} · ${d.startTime}–${d.endTime}${d.crossDay?" (+1 ngày)":""}`:N(d.shiftId))+(d.fullTime===!1?" · 1/2 ca":" · Cả ca"):"Chưa phân công"}function fe(d){return(!pe.value||(d==null?void 0:d.scheduleType)===pe.value)&&(!xe.value||(d==null?void 0:d.shiftId)===xe.value)&&(!Ee.value||((d==null?void 0:d.status)||"UNASSIGNED")===Ee.value)}const Ye=Q(()=>T.value.filter(d=>De.value.some(i=>fe(Z(d.code,i))))),je=d=>!!d&&h.value.swaps.some(i=>i.status==="PENDING"&&[i.assignmentId,i.targetAssignmentId].includes(d.id));let tn=0;async function ln(){const d=++tn;if(M.value==="exchange"){B.value=!1,k.value="";return}B.value=!0,k.value="";try{if(M.value==="calendar"){const i=await Sn(ke.value.from,ke.value.to);if(d!==tn)return;h.value={...h.value,...i}}else if(M.value==="assign"){const i=await Sn(Ze.value.start,Ze.value.end);if(d!==tn)return;h.value={...h.value,...i}}else{const i=await In.load();if(d!==tn)return;h.value=i}}catch(i){d===tn&&(k.value=Te(i))}finally{d===tn&&(B.value=!1)}}un(ln);let jn=0;async function Xn(){if(M.value!=="assign")return;const d=++jn,{start:i,end:F}=Zn.value;try{const H=await kl(i,F);d===jn&&M.value==="assign"&&(g.value=H)}catch(H){d===jn&&(k.value=Te(H))}}un(Xn),re([M,()=>ke.value.from,()=>ke.value.to],([d])=>{d==="calendar"&&ln()}),re(M,()=>{M.value!=="calendar"&&ln()});async function En(d){if(G.value)return!1;G.value=!0,k.value="";try{return h.value=await d(),I.value=!1,l.success("success"),!0}catch(i){return k.value=Te(i),!1}finally{G.value=!1}}Dt(()=>!I.value||window.confirm("Có thay đổi chưa lưu. Bạn muốn rời màn hình?")),il(()=>!I.value||window.confirm("Có thay đổi chưa lưu. Bạn muốn rời màn hình?"));const rt=d=>{I.value&&d.preventDefault()};window.addEventListener("beforeunload",rt),_e(()=>window.removeEventListener("beforeunload",rt));const an=$();function ut(d){G.value||!t.can("schedules","edit")||(an.value={...d,scheduleType:ye.value})}async function At(){an.value=void 0,await on()}const Vn=$(),Wn=$(!1),dt=$(!1);function Mt(d,i){Z(d,i)||t.can("schedules","create")&&c.push({path:"/schedules/assign",query:{employee:d,date:i}})}const Je=$(!1),ge=$(""),Pe=$([]),Yn=$(""),ye=$("ROTATING"),Re=$(b),Qe=$(b),vn=$(""),Me=$("calendar"),hn=$(Array(7).fill("OFF")),mn=$(""),Jn=$(""),be=$(),Be=$([]),pn=$(!1),Ce=$([]),Ge=$([]),fn=$(!1),An=$("");let gn=0;async function Qn(){var F,H;const d=++gn;fn.value=!0,An.value="",Ge.value=[];const i=((F=u.all.value.find(J=>J.name===ge.value))==null?void 0:F.code)||null;if(!i){fn.value=!1;return}try{const[J,q]=await Promise.all([st(i,ye.value),Sn(Ze.value.start,Ze.value.end)]);if(d!==gn)return;h.value.assignments=q.assignments,Ge.value=J.filter(Ie=>Ie.workType!=="0"),be.value||(ye.value=((H=J[0])==null?void 0:H.scheduleType)||"ROTATING"),h.value.shifts=[...h.value.shifts.filter(Ie=>!J.some(qe=>qe.id===Ie.id)),...J],!be.value&&ye.value==="ADMINISTRATIVE"&&bn()}catch(J){d===gn&&(An.value=Te(J))}finally{d===gn&&(fn.value=!1)}}async function Lt(d){var Ie;if(G.value||!t.can("schedules","create"))throw new Error("Bạn không có quyền tạo phân công ca hoặc hệ thống đang bận.");if(Ue(d.date))throw new Error("Không được phân công ngày trong quá khứ.");const i=(Ie=u.all.value.find(qe=>qe.name===ge.value))==null?void 0:Ie.code,F=g.value.find(qe=>qe.maNhanVien===d.employeeId),H=v.all.value.find(qe=>qe.code===d.employeeId),J=Ge.value.find(qe=>qe.id===d.shiftId&&qe.active&&qe.workType!=="0");if(!i||!Mn.value.some(qe=>qe.code===d.employeeId)||!J)throw new Error("Nhân viên, bộ phận hoặc ca làm việc không hợp lệ.");if(h.value.assignments.some(qe=>qe.employeeId===d.employeeId&&qe.date===d.date))throw new Error("Nhân viên đã có phân công trong ngày này. Vui lòng tải lại lịch.");const q={maBoPhan:i,maChucVu:(F==null?void 0:F.maChucVu)||(H!=null&&H.positionCode?String(H.positionCode):null),maNhanVien:d.employeeId,ngayLamViec:d.date+"T00:00:00+07:00",maCa:d.shiftId,gioBatDau:d.startTime?zn(d.startTime):null,gioKetThuc:d.endTime?zn(d.endTime):null,ghiChu:d.note.trim()||null};G.value=!0;try{const qe=await wl(q);Ce.value=Ce.value.filter(Cn=>Cn.employeeId!==d.employeeId||Cn.date!==d.date),l.success(qe.message||"Tạo phân công ca thành công."),await on()}finally{G.value=!1}}async function on(){await ln(),await Qn(),await Xn()}re(ge,()=>{++gn,Ge.value=[],fn.value=!1,An.value="",be.value||(Ce.value=[])}),re(Ce,()=>{I.value=!0,Be.value=[]},{deep:!0});const Mn=Q(()=>{var F;const d=((F=u.all.value.find(H=>H.name===ge.value))==null?void 0:F.code)||"",i=g.value.filter(H=>!ge.value||H.maBoPhan===d||H.tenBoPhan===ge.value).map(H=>({code:H.maNhanVien,name:H.hoTen,department:H.tenBoPhan||""}));for(const H of v.all.value.filter(J=>J.department===ge.value))i.some(J=>J.code===H.code)||i.push({code:H.code,name:H.name,department:String(H.department||"")});return $t(i,h.value.assignments,d)}),Ot=Q(()=>(be.value?v.all.value.filter(i=>{var F;return i.code===((F=be.value)==null?void 0:F.employeeId)}).map(i=>({code:i.code,name:i.name,department:String(i.department||"")})):Mn.value).filter(i=>`${i.code} ${i.name}`.toLowerCase().includes(Yn.value.toLowerCase())));function ct(){var d;return((d=Ge.value[0])==null?void 0:d.scheduleType)||"ROTATING"}const vt=Q(()=>Ge.value.filter(d=>d.active&&d.scheduleType===ye.value)),sn=$("week"),yn=$(b),Ze=Q(()=>{const d=new Date(yn.value+"T12:00:00");sn.value==="week"?d.setDate(d.getDate()-(d.getDay()+6)%7):d.setDate(1);const i=new Date(d);return sn.value==="week"?i.setDate(i.getDate()+6):i.setMonth(i.getMonth()+1,0),{start:Y(d),end:Y(i)}}),Zn=Q(()=>Ze.value);re([M,()=>Zn.value.start,()=>Zn.value.end],([d])=>{d==="assign"&&Xn()});function bn(d=!1){const i=Ge.value.find(H=>H.active&&H.scheduleType==="ADMINISTRATIVE");if(!ge.value||!i){d&&(Ce.value=[]);return}const F=Mn.value;Ce.value=nd(F,te(Ze.value.start,Ze.value.end),i,h.value.assignments,d?[]:Ce.value).filter(H=>!g.value.some(J=>J.maNhanVien===H.employeeId&&J.danhSachNgayXepCa.includes(H.date)))}re([Pe,ye,Re,Qe,vn,Me,hn,mn,Jn,Je],()=>{I.value=!0,Be.value=[]},{deep:!0}),re(ye,()=>{vn.value="",mn.value="",hn.value=Array(7).fill("OFF"),be.value||(ye.value==="ADMINISTRATIVE"?bn(!0):Ce.value=[])}),re(ge,()=>{be.value||(Pe.value=[]),mn.value="",be.value||(ye.value=ct()),!be.value&&ye.value==="ADMINISTRATIVE"&&bn(!0)}),re([ge,sn,yn,()=>u.all.value],()=>{M.value==="assign"&&(ge.value?Qn():ln())}),re(()=>g.value,()=>{!be.value&&ye.value==="ADMINISTRATIVE"&&bn()});const Pt=Q(()=>g.value.map(d=>({employeeId:d.maNhanVien,dates:d.danhSachNgayXepCa})));function _n(){var i,F;be.value=void 0,Ce.value=[],Me.value="calendar",Je.value=!1,ge.value="",ye.value="ROTATING",Pe.value=r.query.employee?[String(r.query.employee)]:[],Re.value=String(r.query.date||b),Qe.value=Re.value,sn.value="week",yn.value=Re.value;const d=h.value.assignments.find(H=>H.id===r.query.edit);if(d)be.value=d,Pe.value=[d.employeeId],ge.value=String(((i=v.all.value.find(H=>H.code===d.employeeId))==null?void 0:i.department)||""),ye.value=d.scheduleType,Re.value=Qe.value=d.date,Jn.value=d.note,setTimeout(()=>{vn.value=d.status==="OFF"?"OFF":d.shiftId,Ce.value=[{employeeId:d.employeeId,date:d.date,shiftId:vn.value,fullTime:d.fullTime!==!1,note:d.note,startTime:d.startTime,endTime:d.endTime,crossDay:d.crossDay}],I.value=!1},0);else if(Pe.value.length){const H=Pe.value[0];ge.value=String(((F=v.all.value.find(J=>J.code===H))==null?void 0:F.department)||""),ye.value=ct(),setTimeout(()=>{Pe.value=[H],I.value=!1},0)}!d&&ye.value==="ADMINISTRATIVE"&&ge.value&&bn(),setTimeout(()=>{I.value=!1},0)}re(()=>r.fullPath,_n),re(()=>h.value.assignments.length,()=>{r.query.edit&&!be.value&&_n()}),un(_n);function Bt(){if(be.value){ut(be.value);return}if(k.value="",Me.value==="calendar"?Ce.value.some(F=>Ue(F.date)):Ue(Re.value)){k.value="Không được phân công ngày trong quá khứ.";return}if(Me.value==="calendar"&&ye.value==="ADMINISTRATIVE"&&Ce.value.some(F=>new Date(`${F.date}T12:00:00`).getDay()===0)){k.value="Không phân công ca hành chính vào Chủ nhật.";return}if(!ge.value){k.value="Chọn bộ phận để xác định loại lịch phân công.";return}if(Me.value!=="calendar"&&(!Pe.value.length||!Je.value&&Pe.value.length!==1)){k.value="Chọn nhân viên cần phân công.";return}if(!Re.value||!Qe.value||Re.value>Qe.value||te(Re.value,Qe.value).length>366){k.value="Khoảng ngày không hợp lệ (tối đa 366 ngày mỗi lần).";return}if(Me.value==="calendar"){if(!Ce.value.length){k.value="Chọn ít nhất một ngày trên lịch và ca cho ngày đó.";return}if(Ce.value.some(H=>!Mn.value.some(J=>J.code===H.employeeId))){k.value="Nhân viên trong phân công không còn tồn tại.";return}const F=Ce.value.map(H=>{var J,q;return{id:((J=be.value)==null?void 0:J.id)||"",employeeId:H.employeeId,date:H.date,shiftId:H.shiftId==="OFF"?"":H.shiftId,scheduleType:ye.value,status:H.shiftId==="OFF"?"OFF":"SCHEDULED",note:H.note,fullTime:H.fullTime,startTime:H.startTime,endTime:H.endTime,crossDay:H.crossDay,revision:((q=be.value)==null?void 0:q.revision)||0}});if(F.some(H=>H.status==="SCHEDULED"&&!vt.value.some(J=>J.id===H.shiftId))){k.value="Ca đã chọn không còn hoạt động hoặc không phù hợp loại lịch. Chọn lại ca.";return}mt(F);return}const d=h.value.templates.find(F=>F.id===mn.value&&F.active);if(Me.value==="template"&&!d){k.value="Chọn mẫu đang hoạt động.";return}const i=[];for(const F of Pe.value)te(Re.value,Qe.value).forEach((H,J)=>{var qe,Cn;const q=(new Date(H+"T12:00:00").getDay()+6)%7;if(ye.value==="ADMINISTRATIVE"&&q===6)return;const Ie=Me.value==="template"&&d?d.days[d.kind==="WEEK"?q:J%d.days.length]:Me.value==="weekly"?hn.value[q]:Me.value==="cycle"?hn.value[J%hn.value.length]:vn.value;i.push({id:((qe=be.value)==null?void 0:qe.id)||"",employeeId:F,date:H,shiftId:Ie==="OFF"?"":Ie,scheduleType:ye.value,status:Ie==="OFF"?"OFF":"SCHEDULED",note:Jn.value,revision:((Cn=be.value)==null?void 0:Cn.revision)||0})});if(!i.length||i.some(F=>F.status==="SCHEDULED"&&!vt.value.some(H=>H.id===F.shiftId))){k.value="Chọn ca hợp lệ và ít nhất một ngày áp dụng.";return}mt(i)}const ht=Q(()=>at(h.value,Be.value));function mt(d){Be.value=d.map(i=>{const F=Ge.value.find(J=>J.id===i.shiftId);if(!F)return i;const H=new Date(`${i.date}T12:00:00Z`);return F.crossDay&&H.setUTCDate(H.getUTCDate()+1),{...i,startTime:i.startTime||F.startTime,endTime:i.endTime||F.endTime,startDate:i.date,endDate:H.toISOString().slice(0,10),crossDay:F.crossDay}}),pn.value=!0}async function Ut(){if(!(G.value||ht.value.length||!Be.value.length)){if(!t.can("schedules",Be.value.length>1?"bulk":"create")){k.value="Bạn không có quyền tạo phân công này.";return}if(Be.value.some(d=>Ue(d.date))){k.value="Không được phân công ngày trong quá khứ.";return}G.value=!0,k.value="";try{const d=u.all.value.find(H=>H.name===ge.value),i=gl(Be.value,Ge.value,(d==null?void 0:d.code)||"",g.value.filter(H=>H.maBoPhan===(d==null?void 0:d.code)||H.tenBoPhan===ge.value).map(H=>({code:H.maNhanVien,positionCode:H.maChucVu})));console.log("Saving assignments:",i);const F=await yl(i);if(F.thatBai>0){k.value=`Đã lưu ${F.thanhCong}/${F.tongSo}. ${F.thatBai} phân công thất bại. `+F.loi.map(J=>`${J.maNhanVien} · ${dn(J.ngayLamViec)}: ${Te(J)}`).join(`
`),l.error(k.value);const H=new Set(F.loi.map(J=>`${J.maNhanVien}:${dn(J.ngayLamViec)}`));Be.value=Be.value.filter(J=>H.has(`${J.employeeId}:${J.date}`)),Ce.value=Ce.value.filter(J=>H.has(`${J.employeeId}:${J.date}`)),await on();return}Ce.value=[],I.value=!1,pn.value=!1,l.success(`Đã lưu ${F.thanhCong} phân công ca.`),await on()}catch(d){l.error(d),k.value=Te(d)}finally{G.value=!1}}}function Ft(){Vn.value&&(Wn.value=!1,c.push({path:"/schedules/assign",query:{edit:Vn.value.id}}))}const qn=$(!1),Ln=$(!1),rn=$({id:"",name:"",scheduleType:"ROTATING",department:"",active:!0,kind:"WEEK",days:Array(7).fill("OFF"),note:""});function pt(d,i=!1,F=!1){rn.value=d?{...d,id:i?"":d.id,name:d.name+(i?" (bản sao)":""),days:[...d.days]}:{id:"",name:"",scheduleType:"ROTATING",department:"",active:!0,kind:"WEEK",days:Array(7).fill("OFF"),note:""},Ln.value=F,qn.value=!0}async function Rt(){await En(()=>In.template({...rn.value,days:[...rn.value.days]}))&&(qn.value=!1)}async function Ht(d){await c.push("/schedules/assign"),Je.value=!0,ye.value=d.scheduleType,ge.value=d.department,Me.value="template",setTimeout(()=>{mn.value=d.id},0)}const kn=$(!1),On=$("ALL"),wn=$({assignmentId:"",targetAssignmentId:"",shiftId:"",reason:""}),ft=$("employee"),Pn=$(),Bn=$(!1),Un=$(""),zt=Q(()=>h.value.swaps.filter(d=>On.value==="ALL"||(On.value==="DONE"?d.status!=="PENDING":d.status==="PENDING"))),Gt=Q(()=>h.value.assignments.filter(d=>d.status==="SCHEDULED"));function gt(d){const i=h.value.assignments.find(F=>F.id===d);return i?`${A(i.employeeId)} · ${se(i.date)} · ${he(i)}`:"Lịch không còn tồn tại"}const Kt=$([]),yt=$(!1);function Fn(d,i=!1){return(i?d.targetSnapshot:d.sourceSnapshot)||h.value.assignments.find(F=>F.id===(i?d.targetAssignmentId:d.assignmentId))}function jt(d,i=!1){const F=Fn(d,i);return F?`${A(F.employeeId)} · ${se(F.date)} · ${he(F)}`:"Lịch không còn tồn tại"}re(rn,()=>{qn.value&&!Ln.value&&(I.value=!0)},{deep:!0}),re(wn,()=>{kn.value&&(I.value=!0)},{deep:!0});function Xt(d,i=!1){var J,q;const F=Fn(d,i),H=i?(J=Fn(d))==null?void 0:J.shiftId:d.targetAssignmentId?(q=Fn(d,!0))==null?void 0:q.shiftId:d.shiftId;return F?`${A(F.employeeId)} · ${se(F.date)} · ${N(H||"")}`:"Lịch không còn tồn tại"}async function Wt(){await En(()=>In.request({...wn.value}))&&(kn.value=!1)}async function Yt(d){const i=Pn.value;i&&await En(()=>In.decide(i.id,d,Un.value))&&(Bn.value=!1)}return(d,i)=>{var H,J;const F=Kn("RouterLink");return o(),s("div",td,[e("div",ld,[e("div",null,[i[50]||(i[50]=e("div",{class:"eyebrow"},"VẬN HÀNH KHÁCH SẠN / XẾP CA",-1)),e("h1",null,a(_.value),1),i[51]||(i[51]=e("p",null,"Quản lý lịch hành chính và ca xoay của đội ngũ khách sạn",-1))]),M.value==="calendar"&&O(t).can("schedules","create")?(o(),$e(F,{key:0,class:"primary",to:"/schedules/assign"},{default:ie(()=>[...i[52]||(i[52]=[P(" + Phân công ca ",-1)])]),_:1})):x("",!0)]),W(lu,{items:w,"active-key":M.value==="exchange"?"assign":M.value},null,8,["active-key"]),M.value==="templates"||M.value==="swaps"?(o(),s("p",ad," ⓘ Chế độ demo · Dữ liệu lưu trên trình duyệt. API xếp ca thật chưa được cung cấp. ")):x("",!0),k.value||v.error.value||u.error.value?(o(),s("p",od,[P(a(k.value||v.error.value||u.error.value)+" ",1),e("button",{onClick:i[0]||(i[0]=q=>{ln(),v.load(),u.load()})}," Tải lại dữ liệu ")])):x("",!0),B.value||v.loading.value||u.loading.value?(o(),s("p",id," Đang tải dữ liệu xếp ca… ")):(o(),s(z,{key:3},[M.value==="reports"?(o(),s("section",sd,[e("label",null,[i[54]||(i[54]=P("Bộ phận",-1)),le(e("select",{"onUpdate:modelValue":i[1]||(i[1]=q=>de.value=q)},[i[53]||(i[53]=e("option",{value:""},"Tất cả bộ phận",-1)),(o(!0),s(z,null,X(E.value,q=>(o(),s("option",{key:q},a(q),1))),128))],512),[[Se,de.value]])]),e("label",null,[i[56]||(i[56]=P("Nhân viên",-1)),le(e("select",{"onUpdate:modelValue":i[2]||(i[2]=q=>ve.value=q)},[i[55]||(i[55]=e("option",{value:""},"Tất cả nhân viên",-1)),(o(!0),s(z,null,X(v.all.value,q=>(o(),s("option",{key:q.code,value:q.code},a(A(q.code)),9,rd))),128))],512),[[Se,ve.value]])]),e("label",null,[i[58]||(i[58]=P("Loại lịch",-1)),le(e("select",{"onUpdate:modelValue":i[3]||(i[3]=q=>pe.value=q)},[...i[57]||(i[57]=[e("option",{value:""},"Tất cả",-1),e("option",{value:"ADMINISTRATIVE"},"Hành chính",-1),e("option",{value:"ROTATING"},"Xoay ca",-1)])],512),[[Se,pe.value]])]),e("label",null,[i[60]||(i[60]=P("Ca",-1)),le(e("select",{"onUpdate:modelValue":i[4]||(i[4]=q=>xe.value=q)},[i[59]||(i[59]=e("option",{value:""},"Tất cả ca",-1)),(o(!0),s(z,null,X(h.value.shifts,q=>(o(),s("option",{key:q.id,value:q.id},a(q.name),9,ud))),128))],512),[[Se,xe.value]])]),e("label",null,[i[61]||(i[61]=P("Tìm kiếm",-1)),le(e("input",{"onUpdate:modelValue":i[5]||(i[5]=q=>Ae.value=q),placeholder:"Mã NV hoặc họ tên"},null,512),[[Fe,Ae.value]])])])):x("",!0),M.value==="calendar"?(o(),$e(ml,{key:1,visible:Oe.value,"onUpdate:visible":i[12]||(i[12]=q=>Oe.value=q),modal:"",header:"Bộ lọc lịch phân công",style:{width:"min(680px, 94vw)"},class:"schedule-filter-dialog"},{footer:ie(()=>[e("button",{type:"button",class:"schedule-filter-clear",onClick:V},[...i[71]||(i[71]=[e("i",{class:"pi pi-filter-slash","aria-hidden":"true"},null,-1),P(" Xóa bộ lọc ",-1)])]),e("div",md,[e("button",{type:"button",onClick:i[11]||(i[11]=q=>Oe.value=!1)},"Hủy"),e("button",{type:"button",class:"schedule-filter-apply",onClick:we}," Áp dụng ")])]),default:ie(()=>[e("div",dd,[e("label",null,[i[63]||(i[63]=P("Nhân viên",-1)),le(e("select",{"onUpdate:modelValue":i[6]||(i[6]=q=>me.employee=q)},[i[62]||(i[62]=e("option",{value:""},"Tất cả nhân viên",-1)),(o(!0),s(z,null,X(v.all.value,q=>(o(),s("option",{key:q.code,value:q.code},a(A(q.code)),9,cd))),128))],512),[[Se,me.employee]])]),e("label",null,[i[65]||(i[65]=P("Loại lịch",-1)),le(e("select",{"onUpdate:modelValue":i[7]||(i[7]=q=>me.type=q)},[...i[64]||(i[64]=[e("option",{value:""},"Tất cả loại lịch",-1),e("option",{value:"ADMINISTRATIVE"},"Hành chính",-1),e("option",{value:"ROTATING"},"Xoay ca",-1)])],512),[[Se,me.type]])]),e("label",null,[i[67]||(i[67]=P("Ca",-1)),le(e("select",{"onUpdate:modelValue":i[8]||(i[8]=q=>me.shiftFilter=q)},[i[66]||(i[66]=e("option",{value:""},"Tất cả ca",-1)),(o(!0),s(z,null,X(h.value.shifts,q=>(o(),s("option",{key:q.id,value:q.id},a(q.name),9,vd))),128))],512),[[Se,me.shiftFilter]])]),e("label",null,[i[69]||(i[69]=P("Trạng thái",-1)),le(e("select",{"onUpdate:modelValue":i[9]||(i[9]=q=>me.status=q)},[...i[68]||(i[68]=[e("option",{value:""},"Tất cả trạng thái",-1),e("option",{value:"SCHEDULED"},"Đã xếp",-1),e("option",{value:"UNASSIGNED"},"Chưa xếp",-1),e("option",{value:"OFF"},"Nghỉ",-1),e("option",{value:"LEAVE"},"Nghỉ phép",-1)])],512),[[Se,me.status]])]),e("label",hd,[i[70]||(i[70]=P("Tìm kiếm",-1)),le(e("input",{"onUpdate:modelValue":i[10]||(i[10]=q=>me.search=q),placeholder:"Mã NV hoặc họ tên",type:"search"},null,512),[[Fe,me.search]])])])]),_:1},8,["visible"])):x("",!0),M.value==="calendar"?(o(),s("div",pd,[e("aside",fd,[i[73]||(i[73]=e("h2",{id:"department-filter-title"},"Bộ phận",-1)),y.value?(o(),s("p",gd,"Đang tải cây bộ phận…")):x("",!0),C.value?(o(),s("p",yd,[P(a(C.value)+" ",1),e("button",{type:"button",onClick:S},"Tải lại")])):x("",!0),e("button",{type:"button",class:ne(["department-filter-all",{selected:!de.value}]),"aria-pressed":!de.value,onClick:i[13]||(i[13]=q=>de.value="")}," Tất cả bộ phận ",10,bd),e("nav",qd,[(o(!0),s(z,null,X(p.value,q=>(o(),s("details",{key:q.type,open:""},[e("summary",null,[P(a(q.label)+" ",1),e("small",null,a(q.departments.length),1)]),(o(!0),s(z,null,X(q.departments,Ie=>(o(),s("button",{key:Ie.code,type:"button",class:ne({selected:de.value===Ie.name}),"aria-pressed":de.value===Ie.name,onClick:qe=>de.value=Ie.name},[e("span",null,a(Ie.name),1),e("small",null,a(Ie.code),1)],10,kd))),128))]))),128)),f.value.length?(o(),s("details",wd,[e("summary",null,[i[72]||(i[72]=P(" Chưa phân loại ",-1)),e("small",null,a(f.value.length),1)]),(o(!0),s(z,null,X(f.value,q=>(o(),s("button",{key:q.code,type:"button",class:ne({selected:de.value===q.name}),"aria-pressed":de.value===q.name,onClick:Ie=>de.value=q.name},[e("span",null,a(q.name),1),e("small",null,a(q.code),1)],10,Cd))),128))])):x("",!0)])]),e("div",Td,[e("div",$d,[e("button",{type:"button",class:"schedule-filter-launcher","aria-label":`Mở bộ lọc lịch${U.value?`, ${U.value} mục đang áp dụng`:""}`,onClick:D},[i[74]||(i[74]=e("i",{class:"pi pi-filter","aria-hidden":"true"},null,-1)),i[75]||(i[75]=e("span",null,"Bộ lọc",-1)),U.value?(o(),s("span",Id,a(U.value),1)):x("",!0)],8,Dd)]),W(nu,{view:ee.value,"onUpdate:view":i[14]||(i[14]=q=>ee.value=q),anchor:K.value,"onUpdate:anchor":i[15]||(i[15]=q=>K.value=q),employees:v.all.value.map(q=>({code:q.code,name:q.name,department:String(q.department||"")})),"visible-employees":Ye.value.map(q=>({code:q.code,name:q.name,department:String(q.department||"")})),"group-by-department":!de.value,dates:De.value,today:O(b),shifts:h.value.shifts,"can-create":O(t).can("schedules","create"),"employee-assignments":R,cell:Z,matches:fe,fmt:se,name:A,"shift-name":N,symbol:j,label:he,pending:je,onMove:ae,onOpen:Mt},null,8,["view","anchor","employees","visible-employees","group-by-department","dates","today","shifts","can-create"])])])):x("",!0),M.value==="exchange"?(o(),$e(ra,{key:3,employees:v.all.value,departments:u.all.value,"can-edit":O(t).can("schedules","edit")},null,8,["employees","departments","can-edit"])):x("",!0),M.value==="assign"?(o(),$e(Ir,{key:4,onReload:on,bulk:Je.value,"onUpdate:bulk":i[16]||(i[16]=q=>Je.value=q),selected:Pe.value,"onUpdate:selected":i[17]||(i[17]=q=>Pe.value=q),"form-department":ge.value,"onUpdate:formDepartment":i[18]||(i[18]=q=>ge.value=q),"form-search":Yn.value,"onUpdate:formSearch":i[19]||(i[19]=q=>Yn.value=q),"schedule-type":ye.value,"onUpdate:scheduleType":i[20]||(i[20]=q=>ye.value=q),method:Me.value,"onUpdate:method":i[21]||(i[21]=q=>Me.value=q),"day-plans":Ce.value,"onUpdate:dayPlans":i[22]||(i[22]=q=>Ce.value=q),"calendar-mode":sn.value,"onUpdate:calendarMode":i[23]||(i[23]=q=>sn.value=q),"calendar-anchor":yn.value,"onUpdate:calendarAnchor":i[24]||(i[24]=q=>yn.value=q),editing:be.value,busy:G.value,"can-create":O(t).can("schedules","create"),"can-edit":O(t).can("schedules",be.value?"edit":Je.value?"bulk":"create"),"can-update":O(t).can("schedules","edit"),"can-bulk":O(t).can("schedules","bulk"),"can-manual":O(t).can("schedules","manual"),departments:u.all.value,"tree-loading":y.value,"tree-error":C.value,"department-groups":p.value,"unclassified-departments":f.value,"load-department-tree":S,"shifts-loading":fn.value,"shifts-error":An.value,"load-manual-shifts":Qn,eligible:Ot.value,name:A,"manual-shifts":Ge.value,data:h.value,"scheduled-dates":Pt.value,start:Re.value,"administrative-shift-id":(H=h.value.shifts.find(q=>q.active&&q.code==="D"))==null?void 0:H.id,"make-preview":Bt,"create-assignment":be.value?void 0:Lt,onEdit:ut,onAdministrativeBusy:i[25]||(i[25]=q=>G.value=q),onAdministrativeCreated:on,onInput:i[26]||(i[26]=q=>I.value=!0),onChange:i[27]||(i[27]=q=>I.value=!0)},null,8,["bulk","selected","form-department","form-search","schedule-type","method","day-plans","calendar-mode","calendar-anchor","editing","busy","can-create","can-edit","can-update","can-bulk","can-manual","departments","tree-loading","tree-error","department-groups","unclassified-departments","shifts-loading","shifts-error","eligible","manual-shifts","data","scheduled-dates","start","administrative-shift-id","create-assignment"])):x("",!0),M.value==="templates"?(o(),$e(ed,{key:5,templates:h.value.templates,shifts:h.value.shifts,departments:E.value,busy:G.value,"can-create":O(t).can("schedules","create"),"can-edit":O(t).can("schedules","edit"),"can-bulk":O(t).can("schedules","bulk"),onCreate:i[28]||(i[28]=q=>pt()),onOpen:pt,onToggle:i[29]||(i[29]=q=>En(()=>O(In).template({...q,days:[...q.days],active:!q.active}))),onApply:Ht},null,8,["templates","shifts","departments","busy","can-create","can-edit","can-bulk"])):x("",!0),M.value==="swaps"?(o(),$e(Hu,{key:6,tab:On.value,"onUpdate:tab":i[30]||(i[30]=q=>On.value=q),rows:zt.value,"can-approve":O(t).can("schedules","approve"),"can-create":O(t).can("schedules","create"),"assignment-label":gt,"shift-name":N,onCreate:i[31]||(i[31]=q=>{wn.value={assignmentId:"",targetAssignmentId:"",shiftId:"",reason:""},kn.value=!0}),onDetail:i[32]||(i[32]=q=>{Pn.value=q,Un.value="",Bn.value=!0})},null,8,["tab","rows","can-approve","can-create"])):x("",!0),M.value==="reports"?(o(),$e(Mu,{key:7})):x("",!0)],64)),W(fa,{assignment:an.value,"department-code":((J=u.all.value.find(q=>q.name===ge.value))==null?void 0:J.code)||"","employee-name":an.value?A(an.value.employeeId):"",onClose:i[33]||(i[33]=q=>an.value=void 0),onSaved:At},null,8,["assignment","department-code","employee-name"]),W(Ba,{detail:Vn.value,"onUpdate:detail":i[34]||(i[34]=q=>Vn.value=q),"detail-open":Wn.value,"onUpdate:detailOpen":i[35]||(i[35]=q=>Wn.value=q),"history-open":dt.value,"onUpdate:historyOpen":i[36]||(i[36]=q=>dt.value=q),preview:Be.value,"onUpdate:preview":i[37]||(i[37]=q=>Be.value=q),"preview-open":pn.value,"onUpdate:previewOpen":i[38]||(i[38]=q=>pn.value=q),history:h.value.history,issues:ht.value,error:k.value,busy:G.value,today:O(b),"can-edit":O(t).can("schedules","edit"),name:A,"employee-name":L,fmt:se,label:he,symbol:j,pending:je,"save-assignments":Ut,"edit-assignment":Ft,onClosePreview:i[39]||(i[39]=q=>pn.value=!1)},null,8,["detail","detail-open","history-open","preview","preview-open","history","issues","error","busy","today","can-edit"]),W(mo,{open:qn.value,"onUpdate:open":i[40]||(i[40]=q=>qn.value=q),read:Ln.value,"onUpdate:read":i[41]||(i[41]=q=>Ln.value=q),template:rn.value,"onUpdate:template":i[42]||(i[42]=q=>rn.value=q),departments:E.value,shifts:h.value.shifts,busy:G.value,error:k.value,onSave:Rt},null,8,["open","read","template","departments","shifts","busy","error"]),W(ao,{open:kn.value,"onUpdate:open":i[43]||(i[43]=q=>kn.value=q),"detail-open":Bn.value,"onUpdate:detailOpen":i[44]||(i[44]=q=>Bn.value=q),swap:wn.value,"onUpdate:swap":i[45]||(i[45]=q=>wn.value=q),mode:ft.value,"onUpdate:mode":i[46]||(i[46]=q=>ft.value=q),detail:Pn.value,"onUpdate:detail":i[47]||(i[47]=q=>Pn.value=q),decision:Un.value,"onUpdate:decision":i[48]||(i[48]=q=>Un.value=q),scheduled:Gt.value,assignments:h.value.assignments,shifts:h.value.shifts,busy:G.value,error:k.value,"can-approve":O(t).can("schedules","approve"),"assignment-label":gt,"shift-name":N,"swap-before":jt,"swap-after":Xt,onSend:Wt,onDecide:Yt},null,8,["open","detail-open","swap","mode","detail","decision","scheduled","assignments","shifts","busy","error","can-approve"]),W(Ha,{open:yt.value,"onUpdate:open":i[49]||(i[49]=q=>yt.value=q),assignments:Kt.value,name:A,fmt:se,label:he},null,8,["open","assignments"])])}}});export{Hd as default};
