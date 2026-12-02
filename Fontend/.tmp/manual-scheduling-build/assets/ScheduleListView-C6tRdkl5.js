import{Q as He,S as ze,d as Ne,r as $,A as re,K as _e,c as s,n as ne,b as e,t as a,h as W,s as ie,B as ae,C as Fe,H as Se,F as H,v as X,e as P,g as N,i as Q,N as Te,q as Kn,o,f as O,x as $e,_ as ue,w as ot,M as Ve,ax as ce,ay as Le,u as Jt,p as it,L as Dt,Y as Qt,az as Zt,aA as _t,V as el,J as oe,ao as nl,ap as tl,E as un,as as et,aq as ll,I as It,ak as al,W as ol,aw as il,k as sl,P as rl,j as ul}from"./index-DGio4I72.js";import{s as Ke,a as st,g as dl,b as cl}from"./schedule-shift.service-N8EC57mz.js";import{s as dn,a as Xe,i as Ue}from"./schedule-date-C26Sytjz.js";import{_ as en}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as cn}from"./index-DCaACrKd.js";import{u as nn}from"./useToast-Deflb9aj.js";import{s as St}from"./index-C1XY_jlY.js";import{e as Nt}from"./employee.service-aNPvYVEr.js";import{b as vl,s as Hn}from"./index-Co2w9uYn.js";import{s as hl}from"./index-SHYIezS_.js";import{_ as ml}from"./AppDialog.vue_vue_type_script_setup_true_lang-DBN40HAJ.js";import{p as Tn,r as pl}from"./record.service-Bk5kS2eR.js";import"./employee.documents-Cs-WOSZe.js";import"./employee-history-DfzkPHUd.js";function bt(n){if(!n||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(n))return{date:"",time:""};const r=n.slice(0,10),c=Ke(n.slice(11,19)),l=new Date(`${r}T12:00:00Z`);return!c||!Number.isFinite(l.getTime())||l.toISOString().slice(0,10)!==r?{date:"",time:""}:{date:r,time:c}}function zn(n){const r=Ke(n);if(!r)throw new Error("Invalid schedule clock time.");return`PT${Number(r.slice(0,2))}H${Number(r.slice(3))}M`}function fl(n,r,c,l=!1){const t=Ke(r),v=Ke(c);if(!/^\d{4}-\d{2}-\d{2}$/.test(n)||!t||!v||t===v)throw new Error("Ngày hoặc giờ của ca không hợp lệ.");const u=new Date(`${n}T12:00:00Z`);if(!Number.isFinite(u.getTime())||u.toISOString().slice(0,10)!==n)throw new Error("Ngày của ca không hợp lệ.");return(l||v<t)&&u.setUTCDate(u.getUTCDate()+1),{thoiGianBatDau:`${n}T${t}:00+07:00`,thoiGianKetThuc:`${u.toISOString().slice(0,10)}T${v}:00+07:00`}}function gl(n,r,c,l){if(console.log("Mapping bulk assignments:",{rows:n,shifts:r,departmentCode:c,employees:l}),!c||!n.length)throw new Error("Chọn bộ phận và ít nhất một phân công.");return[...n].sort((t,v)=>t.date.localeCompare(v.date)||t.employeeId.localeCompare(v.employeeId)).map(t=>{const v=r.find(b=>b.id===t.shiftId);if(t.status!=="SCHEDULED"||!v)throw new Error("Chỉ có thể tạo phân công với mã ca hợp lệ.");const u=l.find(b=>b.code===t.employeeId);if(!u)throw new Error("Không tìm thấy nhân viên trong bộ phận đã chọn.");const m=Ke(t.startTime||v.startTime),p=Ke(t.endTime||v.endTime);if(!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||!/^\d{2}:\d{2}$/.test(m)||!/^\d{2}:\d{2}$/.test(p))throw new Error("Ngày hoặc giờ của ca không hợp lệ.");return{...t.fullTime===!1?{toanCa:!1}:{},ngayLamViec:`${t.date}T00:00:00+07:00`,maNhanVien:t.employeeId,maCa:v.id,maBoPhan:c,maChucVu:u.positionCode||null,...fl(t.date,m,p,t.crossDay??v.crossDay),trangThai:"2",nguonPhanCong:"1",ghiChu:t.note||null}})}async function yl(n){const r=n.map(v=>"{"+Object.entries(v).map(([u,m])=>`${u}: ${JSON.stringify(m)}`).join(",")+"}",3).join(","),c=He`mutation CreatePhanCongHangLoat {
    createPhanCongHangLoat(input: { danhSachPhanCong: [${r}] }) {
      isResults message data { tongSo thanhCong thatBai loi { maNhanVien ngayLamViec message } }
    }
  }`,{data:l}=await ze.mutate({mutation:c,errorPolicy:"none"}),t=l==null?void 0:l.createPhanCongHangLoat;if(!(t!=null&&t.data))throw new Error((t==null?void 0:t.message)||"Không thể lưu phân công ca.");if(!t.isResults&&!t.data.thatBai)throw new Error(t.message||"Không thể lưu phân công ca.");return{...t.data,loi:t.data.loi||[]}}const bl=He`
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
`;async function kl(n,r){const{data:c}=await ze.query({query:ql,variables:{tuNgay:`${n}T00:00:00+07:00`,denNgay:`${r}T23:59:59.999+07:00`},fetchPolicy:"no-cache",errorPolicy:"none"}),l=c==null?void 0:c.nhanVienChuaXepCa;if(!(l!=null&&l.isResults)||!Array.isArray(l.data))throw new Error((l==null?void 0:l.message)||"Không thể tải danh sách nhân viên chưa xếp ca.");return l.data.filter(t=>!!t).map(t=>({...t,danhSachNgayXepCa:(t.danhSachNgayXepCa||[]).filter(v=>typeof v=="string").map(dn).filter(v=>/^\d{4}-\d{2}-\d{2}$/.test(v))}))}async function Sn(n,r,c=null){const{data:l}=await ze.query({query:bl,variables:{tuNgay:n,denNgay:r,maBoPhan:c},fetchPolicy:"no-cache",errorPolicy:"none"}),t=l==null?void 0:l.phanCongCa;if(!(t!=null&&t.isResults)||!Array.isArray(t.data))throw new Error((t==null?void 0:t.message)||"Không thể tải lịch phân công ca.");const v=t.data.filter(u=>!!u);return xt(v)}function xt(n){const r=new Map;return{assignments:n.map(l=>{var p;const{date:t,time:v}=bt(l.thoiGianBatDau),{date:u,time:m}=bt(l.thoiGianKetThuc);return r.set(l.maCa,{id:l.maCa,code:l.kyHieuCa||l.maCa,name:l.tenCa,scheduleType:"ROTATING",startTime:v,endTime:m,crossDay:t&&u?u>t:!!l.quaNgay,displayColor:"#2563eb",active:!0}),{id:String(l.id),employeeId:l.maNhanVien,employeeName:l.hoTen,departmentCode:l.maBoPhan,departmentName:l.tenBoPhan,positionCode:l.maChucVu,locked:l.isLocked===!0,date:dn(l.ngayLamViec),shiftId:l.maCa,shiftSymbol:l.kyHieuCa||l.maCa,shiftName:l.tenCa,scheduleType:"ROTATING",status:"SCHEDULED",note:l.ghiChu||"",revision:1,fullTime:l.toanCa!==!1,leaveTypeId:((p=l.maLoaiNghiPhep)==null?void 0:p.trim())||null,startTime:v,endTime:m,crossDay:t&&u?u>t:!!l.quaNgay,apiStatus:l.trangThai,assignmentSource:l.nguonPhanCong,startDate:t||dn(l.ngayLamViec),endDate:u||void 0}}),shifts:[...r.values()]}}async function wl(n){const r=Object.entries(n).map(([v,u])=>v+": "+JSON.stringify(u)).join(","),c=He`mutation CreatePhanCongCa {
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
  }`,{data:l}=await ze.mutate({mutation:c,errorPolicy:"none"}),t=l==null?void 0:l.createPhanCongCa;if(!(t!=null&&t.isResults))throw new Error((t==null?void 0:t.message)||"Không thể tạo phân công ca.");return t}function xn(n,r){const c=new Date(`${n}T12:00:00`);r==="week"&&c.setDate(c.getDate()-(c.getDay()+6)%7),r==="month"&&c.setDate(1);const l=new Date(c);r==="week"&&l.setDate(l.getDate()+6),r==="month"&&l.setMonth(l.getMonth()+1,0);const t=v=>`${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,"0")}-${String(v.getDate()).padStart(2,"0")}`;return{from:t(c),to:t(l)}}const Cl={class:"calendar-header"},Tl={class:"calendar-heading"},$l={class:"calendar-subtitle"},Dl={class:"calendar-controls"},Il={class:"control-field"},Sl={class:"date-navigation"},Nl={class:"control-field"},xl={class:"control-field department-control"},El=["value"],Vl={class:"control-field search-control"},Al={class:"search-input-wrap"},Ml=["disabled"],Ll={key:0,class:"permission-note"},Ol={key:1,role:"status",class:"loading-note"},Pl={key:2,role:"alert",class:"error"},Bl={key:3,role:"alert",class:"error selection-error"},Ul={class:"calendar-scroll"},Fl=["aria-label"],Rl={class:"day-heading"},Hl={class:"day-name"},zl={class:"day-assignments"},Gl=["disabled","draggable","aria-pressed","aria-label","title","onClick","onDragstart","onDragover","onDrop"],Kl={class:"assignment-shift"},jl={class:"assignment-time"},Xl={class:"assignment-employee"},Wl={class:"assignment-code"},Yl={key:0,class:"empty-day-note"},Jl={key:0,class:"empty-state"},Ql={key:1,class:"empty-state"},Zl={key:4,class:"exchange-preview","aria-live":"polite"},_l={class:"preview-heading"},ea={class:"preview-pair"},na={class:"preview-card source-preview"},ta={key:0,class:"preview-card target-preview"},la={key:1,class:"preview-card target-placeholder"},aa={class:"reason-field"},oa=["disabled"],ia=["title"],sa=Ne({__name:"ScheduleActionCalendar",props:{employees:{},departments:{},canEdit:{type:Boolean}},setup(n){const r=n,c=$(Xe()),l=$("week"),t=$(""),v=$(""),u=$([]),m=$(!1),p=$(""),b=$(""),C=$(""),f=$(),I=$(),h=$(""),g=$("");let B=0,z=0;const k=Q(()=>xn(c.value||Xe(),l.value)),S=Q(()=>{var U;return((U=r.departments.find(D=>D.name===t.value))==null?void 0:U.code)||null}),w=Q(()=>{const U=[],D=new Date(k.value.from+"T12:00:00Z");for(;D.toISOString().slice(0,10)<=k.value.to;)U.push(D.toISOString().slice(0,10)),D.setUTCDate(D.getUTCDate()+1);return U}),M=Q(()=>{if(l.value==="week")return w.value;const U=new Date(w.value[0]+"T12:00:00").getDay(),D=[...Array((U+6)%7).fill(null),...w.value];for(;D.length%7;)D.push(null);return D}),_=Q(()=>r.employees.filter(U=>(!t.value||U.department===t.value)&&(U.code+" "+U.name).toLocaleLowerCase().includes(v.value.toLocaleLowerCase()))),Y=Q(()=>new Set(_.value.map(U=>U.code)));async function y(){const U=++z;m.value=!0,p.value="",u.value=[];try{const D=await Sn(k.value.from,k.value.to,S.value);U===z&&(u.value=D.assignments)}catch(D){U===z&&(p.value=Te(D))}finally{U===z&&(m.value=!1)}}re([k,S],y,{immediate:!0}),re([k,t,v],()=>{xe()}),_e(()=>{++z});function K(U){const D=new Date(c.value+"T12:00:00Z");l.value==="month"?(D.setUTCDate(1),D.setUTCMonth(D.getUTCMonth()+U)):D.setUTCDate(D.getUTCDate()+U*7),c.value=D.toISOString().slice(0,10)}function ee(U){return u.value.filter(D=>D.date===U&&Y.value.has(D.employeeId)).sort((D,we)=>(D.startTime||"").localeCompare(we.startTime||"")||te(D).localeCompare(te(we),"vi"))}function te(U){var D;return U.employeeName||((D=r.employees.find(we=>we.code===U.employeeId))==null?void 0:D.name)||U.employeeId}function ke(U){return U.status==="OFF"||[U.shiftId,U.shiftSymbol].some(D=>/^(DO(?:0+)?|OFF)$/i.test((D==null?void 0:D.trim())||""))}function De(U){return U.status==="SCHEDULED"&&U.leaveTypeId==null&&!ke(U)&&U.locked!==!0}function le(U){return U.locked?"Đã khóa":U.leaveTypeId!=null||U.status==="LEAVE"?"Nghỉ phép · Không thể đổi":ke(U)?"Ngày nghỉ · Không thể đổi":U.status!=="SCHEDULED"?"Không thể đổi ca":"Có thể chọn"}function se(U){return r.canEdit&&!m.value&&De(U)}function de(U,D){return U.id!==D.id&&U.employeeId!==D.employeeId&&!!U.departmentCode&&!!D.departmentCode&&U.departmentCode===D.departmentCode&&De(D)}function ve(U,D){return U.employeeId===D.employeeId?"Ca đích phải thuộc một nhân viên khác.":!U.departmentCode||!D.departmentCode?"Không thể xác định phòng ban của cả hai ca để kiểm tra phạm vi hoán đổi.":U.departmentCode!==D.departmentCode?"Phase 1 chỉ hỗ trợ hoán đổi giữa nhân viên cùng phòng ban.":De(D)?"Vui lòng chọn một ca khác.":le(D)}function pe(U){var D;if(!(Date.now()<B)){if(b.value="",!r.canEdit){b.value="Bạn không có quyền chọn ca để hoán đổi.";return}if(!De(U)){b.value=le(U);return}if(!f.value||f.value.id===U.id){((D=f.value)==null?void 0:D.id)===U.id?xe():(f.value=U,I.value=void 0);return}if(de(f.value,U)){I.value=U;return}if(f.value.employeeId===U.employeeId){f.value=U,I.value=void 0,b.value="Chọn một ca của nhân viên khác trong cùng phòng ban.";return}b.value=ve(f.value,U)}}function xe(){f.value=void 0,I.value=void 0,b.value="",C.value="",h.value=""}function Ee(U,D){if(!se(D)){U.preventDefault();return}f.value=D,I.value=void 0,b.value="",g.value=D.id,U.dataTransfer&&(U.dataTransfer.effectAllowed="move",U.dataTransfer.setData("text/plain",D.id))}function Ae(U,D){const we=f.value;!we||!de(we,D)||(U.preventDefault(),U.dataTransfer&&(U.dataTransfer.dropEffect="move"),h.value=D.id)}function Oe(U,D){const we=f.value;we&&(de(we,D)?(U.preventDefault(),I.value=D,b.value="",B=Date.now()+500):we.id!==D.id&&(b.value=ve(we,D)),h.value="",g.value="")}function me(){g.value="",h.value=""}return(U,D)=>{const we=Kn("RouterLink");return o(),s("section",{class:ne(["action-calendar",{"month-view":l.value==="month"}])},[e("header",Cl,[e("div",Tl,[D[8]||(D[8]=e("span",{class:"calendar-heading-icon","aria-hidden":"true"},[e("i",{class:"pi pi-arrow-right-arrow-left"})],-1)),e("div",null,[D[7]||(D[7]=e("h2",null,"Hoán đổi ca",-1)),e("span",$l,a(_.value.length)+" nhân viên · Lịch "+a(l.value==="month"?"tháng":"tuần"),1)])]),W(we,{class:"calendar-back",to:"/schedules/assign"},{default:ie(()=>[...D[9]||(D[9]=[e("i",{class:"pi pi-arrow-left","aria-hidden":"true"},null,-1),P("Quay về lịch phân công ",-1)])]),_:1})]),e("div",Dl,[e("div",Il,[D[12]||(D[12]=e("span",{class:"control-label"},"Thời gian",-1)),e("div",Sl,[e("button",{type:"button",class:"calendar-nav-button","aria-label":"Xem kỳ trước",onClick:D[0]||(D[0]=V=>K(-1))},[...D[10]||(D[10]=[e("i",{class:"pi pi-chevron-left","aria-hidden":"true"},null,-1)])]),ae(e("input",{"onUpdate:modelValue":D[1]||(D[1]=V=>c.value=V),class:"control-input calendar-date",type:"date","aria-label":"Ngày xem lịch"},null,512),[[Fe,c.value]]),e("button",{type:"button",class:"calendar-nav-button","aria-label":"Xem kỳ sau",onClick:D[2]||(D[2]=V=>K(1))},[...D[11]||(D[11]=[e("i",{class:"pi pi-chevron-right","aria-hidden":"true"},null,-1)])])])]),e("label",Nl,[D[14]||(D[14]=e("span",{class:"control-label"},"Chế độ xem",-1)),ae(e("select",{"onUpdate:modelValue":D[3]||(D[3]=V=>l.value=V),class:"control-input"},[...D[13]||(D[13]=[e("option",{value:"week"},"Lịch tuần",-1),e("option",{value:"month"},"Lịch tháng",-1)])],512),[[Se,l.value]])]),e("label",xl,[D[16]||(D[16]=e("span",{class:"control-label"},"Phòng ban",-1)),ae(e("select",{"onUpdate:modelValue":D[4]||(D[4]=V=>t.value=V),class:"control-input"},[D[15]||(D[15]=e("option",{value:""},"Tất cả phòng ban",-1)),(o(!0),s(H,null,X(n.departments,V=>(o(),s("option",{key:V.code,value:V.name},a(V.name),9,El))),128))],512),[[Se,t.value]])]),e("label",Vl,[D[18]||(D[18]=e("span",{class:"control-label"},"Nhân viên",-1)),e("span",Al,[D[17]||(D[17]=e("i",{class:"pi pi-search","aria-hidden":"true"},null,-1)),ae(e("input",{"onUpdate:modelValue":D[5]||(D[5]=V=>v.value=V),class:"control-input",placeholder:"Tìm mã hoặc họ tên"},null,512),[[Fe,v.value]])])]),e("button",{type:"button",class:"calendar-reload",disabled:m.value,onClick:y},[e("i",{class:ne(m.value?"pi pi-spin pi-spinner":"pi pi-refresh"),"aria-hidden":"true"},null,2),D[19]||(D[19]=P(" Tải lại ",-1))],8,Ml)]),D[29]||(D[29]=e("div",{class:"calendar-hint"},[e("i",{class:"pi pi-info-circle","aria-hidden":"true"}),P(" Chọn ca hiện tại, sau đó chọn ca của nhân viên cùng phòng ban; hoặc kéo ca hiện tại sang ca muốn đổi. Hai ca sẽ được xem trước trước khi gửi yêu cầu. ")],-1)),n.canEdit?N("",!0):(o(),s("p",Ll," Bạn không có quyền điều chỉnh lịch. ")),m.value?(o(),s("p",Ol," Đang tải lịch phân công… ")):N("",!0),p.value?(o(),s("p",Pl,a(p.value),1)):N("",!0),b.value?(o(),s("p",Bl,a(b.value),1)):N("",!0),e("div",Ul,[e("div",{class:ne(["calendar-grid",l.value==="week"?"week-grid":"month-grid"]),role:"grid","aria-label":l.value==="week"?"Lịch hoán đổi theo tuần":"Lịch hoán đổi theo tháng"},[(o(!0),s(H,null,X(M.value,(V,x)=>(o(),s("div",{key:V||`empty-${x}`,class:ne(["day-column",{"empty-day":!V,"past-day":V&&O(Ue)(V),"today-day":V===O(Xe)()}]),role:"row"},[V?(o(),s(H,{key:0},[e("header",Rl,[e("span",Hl,a(new Date(V+"T12:00:00").toLocaleDateString("vi-VN",{weekday:"long"})),1),e("strong",null,a(V.slice(8))+"/"+a(V.slice(5,7)),1)]),e("div",zl,[(o(!0),s(H,null,X(ee(V),T=>{var A,L,E,G;return o(),s("button",{key:T.id,type:"button",class:ne(["assignment-card",{eligible:De(T),selected:((A=f.value)==null?void 0:A.id)===T.id,target:((L=I.value)==null?void 0:L.id)===T.id,"drop-target":h.value===T.id,"drag-source":g.value===T.id,unavailable:!De(T)}]),disabled:!se(T),draggable:se(T),"aria-pressed":((E=f.value)==null?void 0:E.id)===T.id||((G=I.value)==null?void 0:G.id)===T.id,"aria-label":`${T.shiftName||T.shiftSymbol||T.shiftId}, ${te(T)}, ${le(T)}`,title:le(T),onClick:j=>pe(T),onDragstart:j=>Ee(j,T),onDragover:j=>Ae(j,T),onDrop:j=>Oe(j,T),onDragend:me},[e("span",Kl,a(T.shiftName||T.shiftSymbol||T.shiftId),1),e("span",jl,a(T.startTime||"—")+"–"+a(T.endTime||"—")+a(T.crossDay?" (+1)":""),1),e("span",Xl,a(te(T)),1),e("span",Wl,[P(a(T.employeeId)+" ",1),T.departmentCode?(o(),s(H,{key:0},[P(" · "+a(T.departmentCode),1)],64)):N("",!0)]),e("span",{class:ne(["assignment-status",De(T)?"status-available":"status-unavailable"])},a(le(T)),3)],42,Gl)}),128)),ee(V).length?N("",!0):(o(),s("p",Yl,a(l.value==="week"?"Không có ca trong ngày":"—"),1))])],64)):N("",!0)],2))),128))],10,Fl),_.value.length?!m.value&&!p.value&&!u.value.length?(o(),s("p",Ql," Chưa có phân công ca trong khoảng thời gian này. ")):N("",!0):(o(),s("p",Jl," Không tìm thấy nhân viên phù hợp. "))]),f.value?(o(),s("section",Zl,[e("div",_l,[e("div",null,[D[20]||(D[20]=e("span",{class:"preview-eyebrow"},"Xem trước hoán đổi",-1)),e("h3",null,a(I.value?"Kiểm tra hai ca trước khi gửi":"Ca hiện tại đã được chọn"),1)]),e("button",{type:"button",class:"clear-selection",onClick:xe},[...D[21]||(D[21]=[e("i",{class:"pi pi-times","aria-hidden":"true"},null,-1),P(" Hủy lựa chọn ",-1)])])]),e("div",ea,[e("article",na,[D[22]||(D[22]=e("span",{class:"preview-label"},"Ca hiện tại",-1)),e("strong",null,a(te(f.value)),1),e("span",null,a(f.value.employeeId)+" · "+a(f.value.departmentCode),1),e("span",null,a(f.value.date.split("-").reverse().join("/"))+" · "+a(f.value.shiftName||f.value.shiftSymbol||f.value.shiftId),1),e("span",null,a(f.value.startTime||"—")+"–"+a(f.value.endTime||"—"),1)]),D[25]||(D[25]=e("span",{class:"preview-arrow","aria-hidden":"true"},[e("i",{class:"pi pi-arrow-right-arrow-left"})],-1)),I.value?(o(),s("article",ta,[D[23]||(D[23]=e("span",{class:"preview-label"},"Ca muốn đổi",-1)),e("strong",null,a(te(I.value)),1),e("span",null,a(I.value.employeeId)+" · "+a(I.value.departmentCode),1),e("span",null,a(I.value.date.split("-").reverse().join("/"))+" · "+a(I.value.shiftName||I.value.shiftSymbol||I.value.shiftId),1),e("span",null,a(I.value.startTime||"—")+"–"+a(I.value.endTime||"—"),1)])):(o(),s("article",la,[...D[24]||(D[24]=[e("span",{class:"preview-label"},"Ca muốn đổi",-1),e("strong",null,"Chưa chọn ca đích",-1),e("span",null,"Chọn hoặc kéo một thẻ ca của nhân viên khác trong cùng phòng ban.",-1)])]))]),e("label",aa,[D[26]||(D[26]=e("span",null,"Lý do hoán đổi",-1)),ae(e("textarea",{"onUpdate:modelValue":D[6]||(D[6]=V=>C.value=V),rows:"2",placeholder:"Nhập lý do để người duyệt xem xét",disabled:!I.value},null,8,oa),[[Fe,C.value]])]),D[28]||(D[28]=e("div",{class:"api-notice",role:"status"},[e("i",{class:"pi pi-clock","aria-hidden":"true"}),e("span",null," Giao diện gửi yêu cầu đang chờ API tạo/duyệt từ hệ thống. Hiện tại chưa gửi hoặc thay đổi lịch ca. ")],-1)),e("button",{class:"submit-request",type:"button",disabled:"",title:I.value?"Chưa có API tạo yêu cầu hoán đổi":"Hãy chọn ca đích trước"},[...D[27]||(D[27]=[e("i",{class:"pi pi-lock","aria-hidden":"true"},null,-1),P(" Gửi yêu cầu hoán đổi ",-1)])],8,ia)])):N("",!0)],2)}}}),ra=en(sa,[["__scopeId","data-v-1bc37671"]]);async function ua(n){var t,v;const r=Object.entries(n).map(([u,m])=>u+": "+(u==="id"&&/^\d+$/.test(String(m))?String(m):JSON.stringify(m))).join(","),c=He`mutation UpdatePhanCongCa {
    updatePhanCongCa(input: { ${r} }) { isResults message }
  }`,{data:l}=await ze.mutate({mutation:c,errorPolicy:"none"});if(!((t=l==null?void 0:l.updatePhanCongCa)!=null&&t.isResults))throw new Error(((v=l==null?void 0:l.updatePhanCongCa)==null?void 0:v.message)||"Không thể cập nhật phân công.");return l.updatePhanCongCa}function da(n,r,c){if(!n.id||Ue(n.date))throw new Error("Không thể sửa phân công ngày quá khứ.");const l=c.find(u=>u.id===r&&u.active&&u.workType!=="0"&&u.scheduleType===n.scheduleType);if(!l||r===n.shiftId)throw new Error("Vui lòng chọn ca làm việc khác ca hiện tại.");const t=Ke(l.startTime),v=Ke(l.endTime);if(!t||!v||t===v)throw new Error("Ca được chọn chưa có giờ làm việc hợp lệ. Vui lòng cấu hình giờ của ca.");return{id:n.id,maNhanVien:n.employeeId,ngayLamViec:`${n.date}T00:00:00+07:00`,maCa:r,toanCa:!0,gioBatDau:zn(t),gioKetThuc:zn(v),maLoaiNghiPhep:null,ghiChu:(n.note||"").trim()||null}}const ca={class:"employee-summary"},va={key:0,role:"status"},ha={key:1,class:"hint"},ma={key:2,class:"error",role:"alert"},pa=Ne({__name:"ScheduleEditDialog",props:{assignment:{},departmentCode:{},employeeName:{}},emits:["close","saved","busy"],setup(n,{emit:r}){const c=n,l=r,t=nn(),v=$(""),u=$([]),m=$(!1),p=$(!1),b=$("");let C=0;const f=Q(()=>u.value.filter(g=>{var B,z;return g.active&&g.workType!=="0"&&g.scheduleType===((B=c.assignment)==null?void 0:B.scheduleType)&&g.id!==((z=c.assignment)==null?void 0:z.shiftId)}).map(g=>({...g,label:`${g.code} · ${g.name}${g.startTime&&g.endTime?` (${g.startTime}–${g.endTime})`:""}`})));re(p,g=>l("busy",g),{flush:"sync"});async function I(){const g=++C;if(u.value=[],b.value="",!c.assignment){m.value=!1;return}m.value=!0;try{if(!c.departmentCode)throw new Error("Chưa xác định bộ phận của phân công.");const B=await st(c.departmentCode,c.assignment.scheduleType);g===C&&(u.value=B)}catch(B){g===C&&(b.value=Te(B))}finally{g===C&&(m.value=!1)}}re(()=>[c.assignment,c.departmentCode],()=>{v.value="",I()},{immediate:!0});async function h(){if(!(!c.assignment||p.value||m.value)){b.value="",p.value=!0;try{await ua(da(c.assignment,v.value,u.value)),l("saved")}catch(g){t.error(g),b.value=Te(g)}finally{p.value=!1}}}return _e(()=>{++C}),(g,B)=>(o(),$e(O(Ve),{class:"schedule-dialog",visible:!!n.assignment,modal:"",header:"Điều chỉnh phân công ca",closable:!p.value,"close-on-escape":!p.value,style:{width:"520px",maxWidth:"95vw"},"onUpdate:visible":B[2]||(B[2]=z=>!p.value&&l("close"))},{default:ie(()=>{var z,k,S;return[e("form",{class:"edit-form",onSubmit:ot(h,["prevent"])},[e("p",ca,[e("strong",null,a(n.employeeName),1),B[3]||(B[3]=e("br",null,null,-1)),P(a((z=n.assignment)==null?void 0:z.date)+" · Ca hiện tại: "+a(((k=n.assignment)==null?void 0:k.shiftSymbol)||((S=n.assignment)==null?void 0:S.shiftId)),1)]),m.value?(o(),s("p",va,"Đang tải danh mục ca...")):N("",!0),e("label",null,[B[4]||(B[4]=P("Ca làm việc mới *",-1)),W(O(cn),{modelValue:v.value,"onUpdate:modelValue":B[0]||(B[0]=w=>v.value=w),options:f.value,"option-label":"label","option-value":"id",placeholder:"Chọn ca làm việc",disabled:m.value||p.value},null,8,["modelValue","options","disabled"])]),!m.value&&!b.value&&!f.value.length?(o(),s("p",ha," Chưa có ca làm việc khác trong bộ phận để đổi. ")):N("",!0),b.value?(o(),s("p",ma,[P(a(b.value),1),u.value.length?N("",!0):(o(),$e(ue,{key:0,type:"button",label:"Tải lại danh mục",text:"",disabled:p.value||m.value,onClick:I},null,8,["disabled"]))])):N("",!0),e("footer",null,[W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:p.value,onClick:B[1]||(B[1]=w=>l("close"))},null,8,["disabled"]),W(ue,{type:"submit",label:"Xác nhận",loading:p.value,disabled:m.value||!f.value.length||!v.value},null,8,["loading","disabled"])])],32)]}),_:1},8,["visible","closable","close-on-escape"]))}}),fa=en(pa,[["__scopeId","data-v-12ed9831"]]),ga={key:0},ya={class:"actions"},ba={key:1},qa={key:0},ka={class:"schedule-dialog"},wa={key:0,class:"error"},Ca={class:"preview-calendar-toolbar"},Ta=["aria-label"],$a={key:0},Da=["aria-label"],Ia={class:"preview-calendar-mode"},Sa={class:"preview-calendar-table"},Na={class:"preview-calendar-employee"},xa={key:0},Ea={key:0},Va={key:0},Aa=["colspan"],Ma={key:1,class:"error",role:"alert",style:{"white-space":"pre-line"}},La={class:"actions"},Oa=["disabled"],Pa=["disabled"],Ba=Ne({__name:"ScheduleAssignmentDialogs",props:Le({history:{},issues:{},error:{},busy:{type:Boolean},today:{},canEdit:{type:Boolean},name:{type:Function},employeeName:{type:Function},fmt:{type:Function},label:{type:Function},symbol:{type:Function},pending:{type:Function},saveAssignments:{type:Function},editAssignment:{type:Function}},{detail:{},detailModifiers:{},detailOpen:{type:Boolean,required:!0},detailOpenModifiers:{},historyOpen:{type:Boolean,required:!0},historyOpenModifiers:{},preview:{required:!0},previewModifiers:{},previewOpen:{type:Boolean,required:!0},previewOpenModifiers:{}}),emits:Le(["closePreview"],["update:detail","update:detailOpen","update:historyOpen","update:preview","update:previewOpen"]),setup(n,{emit:r}){const c=ce(n,"detail"),l=ce(n,"detailOpen"),t=ce(n,"historyOpen"),v=ce(n,"preview"),u=ce(n,"previewOpen"),m=n,p=r,b=$("week"),C=$(m.today),f=["T2","T3","T4","T5","T6","T7","CN"];re(u,k=>{if(!k)return;const S=v.value.map(_=>_.date).sort(),w=S[0]||m.today,M=S[S.length-1]||w;C.value=w,b.value=I(w,M)>6?"month":"week"});function I(k,S){return Math.round((new Date(`${S}T12:00:00`).getTime()-new Date(`${k}T12:00:00`).getTime())/864e5)}const h=Q(()=>{const k=new Date(C.value+"T12:00:00");b.value==="week"?k.setDate(k.getDate()-(k.getDay()+6)%7):k.setDate(1);const S=b.value==="week"?7:new Date(k.getFullYear(),k.getMonth()+1,0).getDate();return Array.from({length:S},(w,M)=>{const _=new Date(k);return _.setDate(_.getDate()+M),`${_.getFullYear()}-${String(_.getMonth()+1).padStart(2,"0")}-${String(_.getDate()).padStart(2,"0")}`})}),g=Q(()=>[...new Set(v.value.map(S=>S.employeeId))].map(S=>({code:S,name:m.employeeName(S)})).sort((S,w)=>S.name.localeCompare(w.name,"vi")));function B(k,S){return v.value.filter(w=>w.employeeId===k&&w.date===S)}function z(k){const S=new Date(C.value+"T12:00:00");b.value==="month"?(S.setDate(1),S.setMonth(S.getMonth()+k)):S.setDate(S.getDate()+k*7),C.value=`${S.getFullYear()}-${String(S.getMonth()+1).padStart(2,"0")}-${String(S.getDate()).padStart(2,"0")}`}return(k,S)=>(o(),s(H,null,[W(O(St),{visible:l.value,"onUpdate:visible":S[2]||(S[2]=w=>l.value=w),header:"Chi tiết phân công",position:"right",class:"schedule-drawer"},{default:ie(()=>[c.value?(o(),s(H,{key:0},[e("h3",null,a(n.name(c.value.employeeId)),1),e("p",null,a(n.fmt(c.value.date))+" · "+a(c.value.scheduleType==="ADMINISTRATIVE"?"Hành chính":"Xoay ca"),1),e("p",null,a(n.label(c.value)),1),e("p",null,a(c.value.note||"Chưa có ghi chú"),1),n.pending(c.value)?(o(),s("p",ga,"↔ Có yêu cầu đổi ca chờ duyệt")):N("",!0),e("div",ya,[e("button",{onClick:S[0]||(S[0]=w=>t.value=!t.value)},"Lịch sử"),n.canEdit?(o(),s("button",{key:0,onClick:S[1]||(S[1]=(...w)=>n.editAssignment&&n.editAssignment(...w))},"Sửa phân công")):N("",!0)]),t.value?(o(),s("ul",ba,[(o(!0),s(H,null,X(n.history.filter(w=>{var M;return w.assignmentId===((M=c.value)==null?void 0:M.id)}),(w,M)=>(o(),s("li",{key:M},a(w.action)+" · "+a(new Date(w.date).toLocaleString("vi-VN")),1))),128)),n.history.some(w=>{var M;return w.assignmentId===((M=c.value)==null?void 0:M.id)})?N("",!0):(o(),s("li",qa," Chưa có lịch sử thay đổi. "))])):N("",!0)],64)):N("",!0)]),_:1},8,["visible"]),W(O(Ve),{visible:u.value,"onUpdate:visible":S[9]||(S[9]=w=>u.value=w),modal:"",header:"Xem trước phân công",style:{width:"1000px",maxWidth:"95vw"}},{default:ie(()=>[e("div",ka,[e("p",null,a(v.value.length)+" phân công · "+a(g.value.length)+" nhân viên",1),n.issues.length?(o(),s("div",wa,[e("strong",null,"⚠ "+a(n.issues.length)+" xung đột — không thể lưu",1),(o(!0),s(H,null,X(n.issues,(w,M)=>(o(),s("p",{key:M},[P(a(n.name(w.row.employeeId))+" · "+a(n.fmt(w.row.date)),1),S[10]||(S[10]=e("br",null,null,-1)),P(" Ca mới: "+a(n.label(w.row)),1),S[11]||(S[11]=e("br",null,null,-1)),P(" Đã có: "+a(n.label(w.existing))+" · "+a(n.fmt(w.existing.date)),1),S[12]||(S[12]=e("br",null,null,-1)),P(" "+a(w.reason),1)]))),128))])):N("",!0),e("div",Ca,[e("button",{type:"button","aria-label":b.value==="week"?"Tuần trước":"Tháng trước",onClick:S[3]||(S[3]=w=>z(-1))}," ‹ ",8,Ta),h.value.length?(o(),s("strong",$a,a(n.fmt(h.value[0]))+" – "+a(n.fmt(h.value[h.value.length-1])),1)):N("",!0),e("button",{type:"button","aria-label":b.value==="week"?"Tuần sau":"Tháng sau",onClick:S[4]||(S[4]=w=>z(1))}," › ",8,Da),e("div",Ia,[e("button",{class:ne({active:b.value==="week"}),onClick:S[5]||(S[5]=w=>b.value="week")}," Tuần ",2),e("button",{class:ne({active:b.value==="month"}),onClick:S[6]||(S[6]=w=>b.value="month")}," Tháng ",2)])]),e("div",{class:ne(["preview-calendar-scroll","mode-"+b.value])},[e("table",Sa,[e("thead",null,[e("tr",null,[S[13]||(S[13]=e("th",{class:"preview-calendar-employee"},"Nhân viên",-1)),(o(!0),s(H,null,X(h.value,w=>(o(),s("th",{key:w,class:ne({weekend:[0,6].includes(new Date(w+"T12:00:00").getDay()),today:w===n.today})},[P(a(f[(new Date(w+"T12:00:00").getDay()+6)%7])+" ",1),e("small",null,a(Number(w.slice(-2)))+"/"+a(Number(w.slice(5,7))),1)],2))),128))])]),e("tbody",null,[(o(!0),s(H,null,X(g.value,w=>(o(),s("tr",{key:w.code},[e("th",Na,[e("strong",null,a(w.name),1),e("small",null,a(w.code),1)]),(o(!0),s(H,null,X(h.value,M=>(o(),s("td",{key:M,class:ne({weekend:[0,6].includes(new Date(M+"T12:00:00").getDay())})},[(o(!0),s(H,null,X(B(w.code,M),_=>(o(),s(H,{key:_.id+_.shiftId},[e("strong",null,a(_.status==="OFF"?"Nghỉ":n.symbol(_)),1),_.startTime&&_.endTime?(o(),s("small",xa,a(O(Ke)(_.startTime))+"–"+a(O(Ke)(_.endTime))+a(_.crossDay?" (+1 ngày)":""),1)):N("",!0)],64))),128)),B(w.code,M).length?N("",!0):(o(),s("span",Ea,"—"))],2))),128))]))),128)),g.value.length?N("",!0):(o(),s("tr",Va,[e("td",{colspan:h.value.length+1,class:"empty-state"}," Không có phân công trong khoảng này. ",8,Aa)]))])])],2),n.error?(o(),s("p",Ma,a(n.error),1)):N("",!0),e("div",La,[e("button",{disabled:n.busy,onClick:S[7]||(S[7]=w=>p("closePreview"))},"Quay lại",8,Oa),e("button",{class:"primary",disabled:n.busy||!!n.issues.length||!v.value.length,onClick:S[8]||(S[8]=(...w)=>n.saveAssignments&&n.saveAssignments(...w))},a(n.busy?"Đang lưu…":"Lưu phân công"),9,Pa)])])]),_:1},8,["visible"])],64))}}),Ua={class:"table-scroll schedule-dialog"},Fa={class:"report"},Ra={key:0},Ha=Ne({__name:"ScheduleDrillDialog",props:Le({assignments:{},name:{type:Function},fmt:{type:Function},label:{type:Function}},{open:{type:Boolean,required:!0},openModifiers:{}}),emits:["update:open"],setup(n){const r=ce(n,"open");return(c,l)=>(o(),$e(O(Ve),{visible:r.value,"onUpdate:visible":l[0]||(l[0]=t=>r.value=t),modal:"",header:"Lịch chi tiết",style:{width:"800px",maxWidth:"95vw"}},{default:ie(()=>[e("div",Ua,[e("table",Fa,[l[2]||(l[2]=e("thead",null,[e("tr",null,[e("th",null,"Nhân viên"),e("th",null,"Ngày"),e("th",null,"Phân công")])],-1)),e("tbody",null,[(o(!0),s(H,null,X(n.assignments,t=>(o(),s("tr",{key:t.id},[e("td",null,a(n.name(t.employeeId)),1),e("td",null,a(n.fmt(t.date)),1),e("td",null,a(n.label(t)),1)]))),128)),n.assignments.length?N("",!0):(o(),s("tr",Ra,[...l[1]||(l[1]=[e("td",{colspan:"3"},"Chưa có lịch phù hợp.",-1)])]))])])])]),_:1},8,["visible"]))}}),za={class:"schedule-dialog"},Ga=["value"],Ka={key:0},ja=["value"],Xa={key:1},Wa=["value"],Ya={key:2,class:"error"},Ja=["disabled"],Qa={key:0},Za={key:1},_a={key:2},eo={key:0,class:"error"},no={class:"actions"},to=["disabled"],lo=["disabled"],ao=Ne({__name:"ScheduleSwapDialogs",props:Le({scheduled:{},assignments:{},shifts:{},busy:{type:Boolean},error:{},canApprove:{type:Boolean},assignmentLabel:{type:Function},shiftName:{type:Function},swapBefore:{type:Function},swapAfter:{type:Function}},{open:{type:Boolean,required:!0},openModifiers:{},detailOpen:{type:Boolean,required:!0},detailOpenModifiers:{},swap:{required:!0},swapModifiers:{},mode:{required:!0},modeModifiers:{},detail:{},detailModifiers:{},decision:{required:!0},decisionModifiers:{}}),emits:Le(["send","decide"],["update:open","update:detailOpen","update:swap","update:mode","update:detail","update:decision"]),setup(n,{emit:r}){const c=ce(n,"open"),l=ce(n,"detailOpen"),t=ce(n,"swap"),v=ce(n,"mode"),u=ce(n,"detail"),m=ce(n,"decision"),p=n,b=r,C={PENDING:"Chờ duyệt",APPROVED:"Đã duyệt",REJECTED:"Từ chối",CANCELLED:"Đã hủy"},f=Q(()=>p.assignments.find(I=>I.id===t.value.assignmentId));return(I,h)=>(o(),s(H,null,[W(O(Ve),{visible:c.value,"onUpdate:visible":h[7]||(h[7]=g=>c.value=g),modal:"",header:"Tạo yêu cầu đổi ca",style:{width:"650px",maxWidth:"95vw"}},{default:ie(()=>[e("div",za,[e("label",null,[h[13]||(h[13]=P(" Ca muốn đổi * ",-1)),ae(e("select",{"onUpdate:modelValue":h[0]||(h[0]=g=>t.value.assignmentId=g)},[h[12]||(h[12]=e("option",{value:""},"Chọn ca đã phân công",-1)),(o(!0),s(H,null,X(n.scheduled,g=>(o(),s("option",{key:g.id,value:g.id},a(n.assignmentLabel(g.id)),9,Ga))),128))],512),[[Se,t.value.assignmentId]])]),e("label",null,[h[15]||(h[15]=P(" Hình thức ",-1)),ae(e("select",{"onUpdate:modelValue":h[1]||(h[1]=g=>v.value=g),onChange:h[2]||(h[2]=g=>{t.value.targetAssignmentId="",t.value.shiftId=""})},[...h[14]||(h[14]=[e("option",{value:"employee"},"Đổi với nhân viên khác",-1),e("option",{value:"shift"},"Xin đổi sang ca khác",-1)])],544),[[Se,v.value]])]),v.value==="employee"?(o(),s("label",Ka,[h[17]||(h[17]=P(" Ca của nhân viên đổi cùng ",-1)),ae(e("select",{"onUpdate:modelValue":h[3]||(h[3]=g=>t.value.targetAssignmentId=g)},[h[16]||(h[16]=e("option",{value:""},"Chọn nhân viên / ca",-1)),(o(!0),s(H,null,X(n.scheduled.filter(g=>{var B;return g.employeeId!==((B=f.value)==null?void 0:B.employeeId)}),g=>(o(),s("option",{key:g.id,value:g.id},a(n.assignmentLabel(g.id)),9,ja))),128))],512),[[Se,t.value.targetAssignmentId]])])):(o(),s("label",Xa,[h[19]||(h[19]=P(" Ca muốn đổi sang ",-1)),ae(e("select",{"onUpdate:modelValue":h[4]||(h[4]=g=>t.value.shiftId=g)},[h[18]||(h[18]=e("option",{value:""},"Chọn ca",-1)),(o(!0),s(H,null,X(n.shifts.filter(g=>g.active),g=>(o(),s("option",{key:g.id,value:g.id},a(n.shiftName(g.id)),9,Wa))),128))],512),[[Se,t.value.shiftId]])])),e("label",null,[h[20]||(h[20]=P("Lý do *",-1)),ae(e("textarea",{"onUpdate:modelValue":h[5]||(h[5]=g=>t.value.reason=g)},null,512),[[Fe,t.value.reason]])]),n.error?(o(),s("p",Ya,a(n.error),1)):N("",!0),e("button",{class:"primary",disabled:n.busy,onClick:h[6]||(h[6]=g=>b("send"))},a(n.busy?"Đang gửi…":"Gửi yêu cầu"),9,Ja)])]),_:1},8,["visible"]),W(O(St),{visible:l.value,"onUpdate:visible":h[11]||(h[11]=g=>l.value=g),header:"Chi tiết yêu cầu đổi ca",position:"right",class:"schedule-drawer"},{default:ie(()=>[u.value?(o(),s(H,{key:0},[e("h3",null,a(u.value.code)+" · "+a(C[u.value.status]),1),h[22]||(h[22]=e("h4",null,"Trước khi đổi",-1)),e("p",null,a(n.swapBefore(u.value)),1),u.value.targetAssignmentId?(o(),s("p",Qa,a(n.swapBefore(u.value,!0)),1)):N("",!0),h[23]||(h[23]=e("h4",null,"Sau khi đổi (dự kiến)",-1)),e("p",null,a(n.swapAfter(u.value)),1),u.value.targetAssignmentId?(o(),s("p",Za,a(n.swapAfter(u.value,!0)),1)):N("",!0),e("p",null,"Lý do: "+a(u.value.reason),1),u.value.decision?(o(),s("p",_a,"Phản hồi: "+a(u.value.decision),1)):N("",!0),u.value.status==="PENDING"&&n.canApprove?(o(),s(H,{key:3},[e("label",null,[h[21]||(h[21]=P("Phản hồi / lý do từ chối",-1)),ae(e("textarea",{"onUpdate:modelValue":h[8]||(h[8]=g=>m.value=g)},null,512),[[Fe,m.value]])]),n.error?(o(),s("p",eo,a(n.error),1)):N("",!0),e("div",no,[e("button",{disabled:n.busy,onClick:h[9]||(h[9]=g=>b("decide",!1))},"Từ chối",8,to),e("button",{class:"primary",disabled:n.busy,onClick:h[10]||(h[10]=g=>b("decide",!0))}," Duyệt đổi ca ",8,lo)])],64)):N("",!0)],64)):N("",!0)]),_:1},8,["visible"])],64))}}),oo={class:"schedule-dialog"},io=["disabled"],so={class:"form-grid"},ro={class:"pattern"},uo=["onUpdate:modelValue"],co=["value"],vo={key:0,class:"error"},ho=["disabled"],mo=Ne({__name:"ScheduleTemplateDialog",props:Le({departments:{},shifts:{},busy:{type:Boolean},error:{}},{open:{type:Boolean,required:!0},openModifiers:{},read:{type:Boolean,required:!0},readModifiers:{},template:{required:!0},templateModifiers:{}}),emits:Le(["save"],["update:open","update:read","update:template"]),setup(n,{emit:r}){const c=ce(n,"open"),l=ce(n,"read"),t=ce(n,"template"),v=r,u=["T2","T3","T4","T5","T6","T7","CN"];return(m,p)=>(o(),$e(O(Ve),{visible:c.value,"onUpdate:visible":p[10]||(p[10]=b=>c.value=b),modal:"",header:l.value?"Chi tiết mẫu lịch":"Cấu hình mẫu lịch",style:{width:"800px",maxWidth:"95vw"}},{default:ie(()=>[e("div",oo,[e("fieldset",{disabled:l.value||n.busy},[e("div",so,[e("label",null,[p[11]||(p[11]=P("Tên mẫu *",-1)),ae(e("input",{"onUpdate:modelValue":p[0]||(p[0]=b=>t.value.name=b)},null,512),[[Fe,t.value.name]])]),e("label",null,[p[13]||(p[13]=P(" Loại lịch ",-1)),ae(e("select",{"onUpdate:modelValue":p[1]||(p[1]=b=>t.value.scheduleType=b),onChange:p[2]||(p[2]=b=>t.value.days=Array(t.value.days.length).fill("OFF"))},[...p[12]||(p[12]=[e("option",{value:"ADMINISTRATIVE"},"Hành chính",-1),e("option",{value:"ROTATING"},"Xoay ca",-1)])],544),[[Se,t.value.scheduleType]])]),e("label",null,[p[15]||(p[15]=P(" Bộ phận ",-1)),ae(e("select",{"onUpdate:modelValue":p[3]||(p[3]=b=>t.value.department=b)},[p[14]||(p[14]=e("option",{value:""},"Tất cả",-1)),(o(!0),s(H,null,X(n.departments,b=>(o(),s("option",{key:b},a(b),1))),128))],512),[[Se,t.value.department]])]),e("label",null,[p[17]||(p[17]=P(" Loại mẫu ",-1)),ae(e("select",{"onUpdate:modelValue":p[4]||(p[4]=b=>t.value.kind=b),onChange:p[5]||(p[5]=b=>t.value.days=Array(7).fill("OFF"))},[...p[16]||(p[16]=[e("option",{value:"WEEK"},"Mẫu tuần",-1),e("option",{value:"CYCLE"},"Chu kỳ xoay",-1)])],544),[[Se,t.value.kind]])])]),e("div",ro,[(o(!0),s(H,null,X(t.value.days,(b,C)=>(o(),s("label",{key:C},[P(a(t.value.kind==="WEEK"?u[C]:"Ngày "+(C+1))+" ",1),ae(e("select",{"onUpdate:modelValue":f=>t.value.days[C]=f},[p[18]||(p[18]=e("option",{value:"OFF"},"Nghỉ",-1)),(o(!0),s(H,null,X(n.shifts.filter(f=>f.active&&f.scheduleType===t.value.scheduleType),f=>(o(),s("option",{key:f.id,value:f.id},a(f.name),9,co))),128))],8,uo),[[Se,t.value.days[C]]])]))),128)),t.value.kind==="CYCLE"?(o(),s("button",{key:0,onClick:p[6]||(p[6]=b=>t.value.days.push("OFF"))}," + Thêm ngày ")):N("",!0),t.value.kind==="CYCLE"&&t.value.days.length>1?(o(),s("button",{key:1,onClick:p[7]||(p[7]=b=>t.value.days.pop())}," Bỏ ngày cuối ")):N("",!0)]),e("label",null,[p[19]||(p[19]=P("Ghi chú",-1)),ae(e("textarea",{"onUpdate:modelValue":p[8]||(p[8]=b=>t.value.note=b)},null,512),[[Fe,t.value.note]])])],8,io),n.error?(o(),s("p",vo,a(n.error),1)):N("",!0),l.value?N("",!0):(o(),s("button",{key:1,class:"primary",disabled:n.busy,onClick:p[9]||(p[9]=b=>v("save"))},a(n.busy?"Đang lưu…":"Lưu mẫu"),9,ho))])]),_:1},8,["visible","header"]))}});async function po(n){if(!n.length||n.length>1e4)throw new Error("scheduleManual.errors.batch");const r=new Set,c=new Set,l=n.map(m=>{if(m.id!==null&&(!/^[1-9]\d*$/.test(m.id)||BigInt(m.id)>9223372036854775807n||c.has(m.id)))throw new Error("scheduleManual.errors.id");m.id!==null&&c.add(m.id);const p=`${m.maNhanVien}/${m.ngayLamViec}`;if(r.has(p))throw new Error("scheduleManual.errors.duplicate");return r.add(p),"{"+Object.entries(m).map(([b,C])=>`${b}: ${b==="id"?C??"null":JSON.stringify(C)}`).join(",")+"}"}),t=He`mutation PhanCongCaManual {
    phanCongCaManual(danhSach: [${l.join(",")}]) {
      isResults message data { soCapNhat soThemMoi tongSo }
    }
  }`,{data:v}=await ze.mutate({mutation:t,errorPolicy:"none"}),u=v==null?void 0:v.phanCongCaManual;if(!(u!=null&&u.isResults)||!u.data)throw new Error((u==null?void 0:u.message)||"scheduleManual.errors.save");return u.data}function qt(n){const{from:r}=xn(n,"week"),c=new Date(`${r}T12:00:00Z`);return Number.isFinite(c.getTime())?Array.from({length:7},(l,t)=>{const v=new Date(c);return v.setUTCDate(v.getUTCDate()+t),v.toISOString().slice(0,10)}):[]}function nt(n){return n.id.trim().toUpperCase().endsWith("XXX")}function Et(n){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(n))return"";const r=Number(n.slice(0,2))*60+Number(n.slice(3))+480;return`${String(Math.floor(r/60)%24).padStart(2,"0")}:${String(r%60).padStart(2,"0")}`}function fo(n,r,c,l){const t=new Map;for(const v of c){const u=`${v.employeeId}/${v.date}`;t.set(u,[...t.get(u)||[],v])}return n.flatMap(v=>r.map(u=>{const m=t.get(`${v.code}/${u}`)||[],p=m[0];return{employee:v,date:u,original:p,shiftId:(p==null?void 0:p.shiftId)||"",startTime:(p==null?void 0:p.startTime)||"",endTime:(p==null?void 0:p.endTime)||"",crossDay:!!(p!=null&&p.crossDay),dirty:!1,blocked:u<l||m.length>1||!!(p!=null&&p.locked)&&!(p.assignmentSource==="M"&&["1","2"].includes(String(p.apiStatus).trim()))||!!(p!=null&&p.leaveTypeId)||(p==null?void 0:p.status)==="LEAVE"||(p==null?void 0:p.apiStatus)!=null&&!["1","2"].includes(String(p.apiStatus).trim())}}))}function kt(n,r,c){if(n.blocked)return;if(!r){if(n.original)return;Object.assign(n,{shiftId:"",startTime:"",endTime:"",crossDay:!1,dirty:!1});return}const l=nt(r),t=l?c||"":r.startTime,v=l?Et(t):r.endTime;if(!t||!v)throw new Error("scheduleManual.errors.time");const u=l?v<t:r.crossDay||v<t;Object.assign(n,{shiftId:r.id,startTime:t,endTime:v,crossDay:u,dirty:!n.original||n.original.shiftId!==r.id||n.original.startTime!==t||n.original.endTime!==v||!!n.original.crossDay!==u})}function go(n){return n.filter(r=>r.dirty&&!r.blocked&&r.shiftId).map(r=>{var l,t,v;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.endTime))throw new Error("scheduleManual.errors.time");const c=new Date(`${r.date}T12:00:00Z`);return(r.crossDay||r.endTime<r.startTime)&&c.setUTCDate(c.getUTCDate()+1),{id:((l=r.original)==null?void 0:l.id)??null,maNhanVien:r.employee.code,maBoPhan:((t=r.original)==null?void 0:t.departmentCode)||r.employee.departmentCode,maChucVu:((v=r.original)==null?void 0:v.positionCode)??r.employee.positionCode,maCa:r.shiftId,ngayLamViec:r.date,thoiGianBatDau:`${r.date}T${r.startTime}:00+07:00`,thoiGianKetThuc:`${c.toISOString().slice(0,10)}T${r.endTime}:00+07:00`}})}const yo={class:"manual-schedule"},bo={class:"manual-intro"},qo={class:"manual-controls"},ko=["value","disabled"],wo={value:"",disabled:""},Co=["value"],To={class:"manual-week-nav"},$o=["aria-label","disabled"],Do=["value","disabled"],Io=["aria-label","disabled"],So={class:"manual-search"},No=["placeholder","disabled"],xo={class:"manual-summary","aria-live":"polite"},Eo={key:0},Vo={class:"manual-changes"},Ao={key:0,class:"manual-error",role:"alert"},Mo=["disabled"],Lo={key:1,class:"manual-state",role:"status"},Oo={key:2,class:"manual-state"},Po=["aria-label"],Bo={class:"manual-grid"},Uo={class:"manual-sr-only"},Fo={scope:"col",class:"manual-employee"},Ro={scope:"row",class:"manual-employee"},Ho=["value","disabled","aria-label","onChange"],zo=["disabled"],Go=["value"],Ko=["value"],jo={class:"manual-cell-time"},Xo={key:0},Wo=["disabled","aria-label","onClick"],Yo={class:"manual-cell-state"},Jo=["disabled","onClick"],Qo={key:0},Zo={colspan:"8",class:"manual-state"},_o={class:"manual-footnote"},ei={class:"manual-footer"},ni=["value"],ti={key:0},li={class:"manual-time-actions"},ai=Ne({__name:"ScheduleManualDialog",props:{departments:{},departmentCode:{},anchor:{},disabled:{type:Boolean}},emits:["saved","busy"],setup(n,{emit:r}){const c=n,l=r,{t,te:v,locale:u}=Jt(),m=it(),p=nn(),b=$(!1),C=$(!1),f=$(!1),I=$(""),h=$(""),g=$(""),B=$(""),z=$([]),k=$([]),S=$(null),w=$(null),M=$(null),_=$("08:00"),Y=Q(()=>Et(_.value)),y=Q(()=>qt(g.value)),K=Q(()=>z.value.filter(L=>L.dirty)),ee=Q(()=>K.value.length>0),te=Q(()=>K.value.filter(L=>!L.original).length),ke=Q(()=>{const L=B.value.trim().toLocaleLowerCase(),E=[];for(let G=0;G<z.value.length;G+=7){const j=z.value.slice(G,G+7),Z=j[0].employee;(!L||`${Z.code} ${Z.name}`.toLocaleLowerCase().includes(L))&&E.push({employee:Z,cells:j})}return E}),De=Q(()=>z.value.length/7),le=Q(()=>C.value||f.value||!!S.value||!!M.value||!!w.value),se=(L,E=!1)=>new Intl.DateTimeFormat(u.value,E?{weekday:"short",timeZone:"UTC"}:{day:"2-digit",month:"2-digit",timeZone:"UTC"}).format(new Date(L+"T12:00:00Z")),de=L=>{const E=L instanceof Error?L.message:Te(L);return E.startsWith("scheduleManual.")?t(E):v(`scheduleManual.apiErrors.${E}`)?t(`scheduleManual.apiErrors.${E}`):Te(L)};let ve=0;async function pe(){const L=++ve;if(z.value=[],k.value=[],I.value="",!(!h.value||y.value.length!==7)){C.value=!0;try{const E=h.value,[G,j,Z]=await Promise.all([Nt.list(null),Sn(y.value[0],y.value[6],E),st(E,"ROTATING")]);if(L!==ve||!b.value)return;const he=G.filter(fe=>String(fe.maBoPhan||"").trim()===E).map(fe=>({code:fe.maNhanVien,name:String(fe.hoTen||[fe.ho,fe.tenDem,fe.ten].filter(Boolean).join(" ")),departmentCode:E,positionCode:fe.maChucVu==null?null:String(fe.maChucVu)}));z.value=fo(he,y.value,j.assignments,Xe()),k.value=Z.filter(fe=>fe.active&&fe.workType!=="0")}catch(E){L===ve&&(I.value=de(E))}finally{L===ve&&(C.value=!1)}}}function xe(){c.disabled||!m.can("schedules","manual")||(h.value=c.departmentCode,g.value=c.anchor||Xe(),B.value="",b.value=!0,l("busy",!0),pe())}function Ee(L){le.value||(ee.value?w.value=L:L())}function Ae(){Ee(()=>{++ve,b.value=!1,z.value=[],l("busy",!1)})}function Oe(L){Ee(()=>{h.value=L,pe()})}function me(L){!/^\d{4}-\d{2}-\d{2}$/.test(L)||!qt(L).length||Ee(()=>{g.value=L,pe()})}function U(L){const E=new Date(y.value[0]+"T12:00:00Z");E.setUTCDate(E.getUTCDate()+L*7),me(E.toISOString().slice(0,10))}function D(L,E,G){if(G.value=L.shiftId,le.value||L.blocked||!m.can("schedules","manual"))return;const j=k.value.find(Z=>Z.id===E);if(j&&nt(j))_.value=L.startTime||"08:00",M.value={cell:L,shift:j};else try{kt(L,j),I.value=""}catch(Z){I.value=de(Z)}}function we(){!M.value||!Y.value||(kt(M.value.cell,M.value.shift,_.value),M.value=null,I.value="")}function V(L){var E,G,j,Z;le.value||Object.assign(L,{shiftId:((E=L.original)==null?void 0:E.shiftId)||"",startTime:((G=L.original)==null?void 0:G.startTime)||"",endTime:((j=L.original)==null?void 0:j.endTime)||"",crossDay:!!((Z=L.original)!=null&&Z.crossDay),dirty:!1})}function x(){if(!(le.value||!ee.value||!m.can("schedules","manual"))){if(K.value.some(L=>L.date<Xe())){I.value=t("scheduleManual.errors.past");return}try{S.value=go(z.value)}catch(L){I.value=de(L)}}}async function T(){var L;if(!(f.value||!((L=S.value)!=null&&L.length)||!m.can("schedules","manual"))){if(S.value.some(E=>E.ngayLamViec<Xe())){S.value=null,I.value=t("scheduleManual.errors.past");return}f.value=!0,I.value="";try{const E=await po(S.value);S.value=null,z.value=[],p.success(t("scheduleManual.saved",{created:E.soThemMoi,updated:E.soCapNhat,total:E.tongSo})),l("saved",y.value[0]),await pe()}catch(E){S.value=null,I.value=de(E)}finally{f.value=!1}}}function A(L){b.value&&(ee.value||f.value)&&L.preventDefault()}return typeof window<"u"&&window.addEventListener("beforeunload",A),Dt(()=>!b.value||!f.value&&(!ee.value||window.confirm(t("scheduleManual.discardBody")))),re(()=>m.can("schedules","manual"),L=>{!L&&!f.value&&(++ve,b.value=!1,z.value=[],l("busy",!1))}),_e(()=>{++ve,typeof window<"u"&&window.removeEventListener("beforeunload",A)}),(L,E)=>(o(),s(H,null,[W(ue,{label:O(t)("scheduleManual.open"),icon:"pi pi-table",disabled:n.disabled,onClick:xe},null,8,["label","disabled"]),W(O(Ve),{visible:b.value,modal:"",header:O(t)("scheduleManual.title"),class:"schedule-dialog manual-schedule-dialog",closable:!f.value&&!C.value,"close-on-escape":!le.value,"dismissable-mask":!1,style:{width:"1440px",maxWidth:"97vw"},"onUpdate:visible":E[5]||(E[5]=G=>!G&&Ae())},{footer:ie(()=>[e("div",ei,[e("span",null,a(O(t)("scheduleManual.saveSummary",{created:te.value,updated:K.value.length-te.value})),1),e("div",null,[W(ue,{label:O(t)("scheduleManual.close"),severity:"secondary",outlined:"",disabled:le.value,onClick:Ae},null,8,["label","disabled"]),W(ue,{label:O(t)("scheduleManual.review"),icon:"pi pi-check",disabled:le.value||!ee.value||!!I.value&&!z.value.length,onClick:x},null,8,["label","disabled"])])])]),default:ie(()=>[e("div",yo,[e("p",bo,a(O(t)("scheduleManual.intro")),1),e("div",qo,[e("label",null,[P(a(O(t)("scheduleManual.department"))+" ",1),e("select",{value:h.value,disabled:le.value,onChange:E[0]||(E[0]=G=>Oe(G.target.value))},[e("option",wo,a(O(t)("scheduleManual.chooseDepartment")),1),(o(!0),s(H,null,X(n.departments,G=>(o(),s("option",{key:G.code,value:G.code},a(G.name)+" ("+a(G.code)+") ",9,Co))),128))],40,ko)]),e("div",To,[e("button",{type:"button","aria-label":O(t)("scheduleManual.previousWeek"),disabled:le.value,onClick:E[1]||(E[1]=G=>U(-1))},[...E[14]||(E[14]=[e("i",{class:"pi pi-chevron-left","aria-hidden":"true"},null,-1)])],8,$o),e("label",null,[P(a(O(t)("scheduleManual.week")),1),e("input",{type:"date",value:g.value,disabled:le.value,onChange:E[2]||(E[2]=G=>me(G.target.value))},null,40,Do)]),e("button",{type:"button","aria-label":O(t)("scheduleManual.nextWeek"),disabled:le.value,onClick:E[3]||(E[3]=G=>U(1))},[...E[15]||(E[15]=[e("i",{class:"pi pi-chevron-right","aria-hidden":"true"},null,-1)])],8,Io)]),e("label",So,[P(a(O(t)("scheduleManual.search")),1),ae(e("input",{"onUpdate:modelValue":E[4]||(E[4]=G=>B.value=G),type:"search",placeholder:O(t)("scheduleManual.searchPlaceholder"),disabled:le.value},null,8,No),[[Fe,B.value]])])]),e("div",xo,[e("span",null,a(O(t)("scheduleManual.employees",{count:De.value})),1),y.value.length?(o(),s("strong",Eo,a(se(y.value[0]))+" – "+a(se(y.value[6])),1)):N("",!0),e("span",Vo,a(O(t)("scheduleManual.changes",{count:K.value.length})),1)]),I.value?(o(),s("div",Ao,[P(a(I.value),1),!z.value.length&&!C.value?(o(),s("button",{key:0,type:"button",disabled:f.value,onClick:pe},a(O(t)("scheduleManual.retry")),9,Mo)):N("",!0)])):N("",!0),C.value?(o(),s("div",Lo,[E[16]||(E[16]=e("i",{class:"pi pi-spin pi-spinner","aria-hidden":"true"},null,-1)),P(a(O(t)("scheduleManual.loading")),1)])):h.value?!I.value||z.value.length?(o(),s("div",{key:3,class:"manual-grid-wrap",tabindex:"0",role:"region","aria-label":O(t)("scheduleManual.gridLabel")},[e("table",Bo,[e("caption",Uo,a(O(t)("scheduleManual.gridLabel")),1),e("thead",null,[e("tr",null,[e("th",Fo,a(O(t)("scheduleManual.employee")),1),(o(!0),s(H,null,X(y.value,G=>(o(),s("th",{key:G,scope:"col",class:ne({"manual-weekend":[0,6].includes(new Date(G).getUTCDay())})},[e("span",null,a(se(G,!0)),1),e("strong",null,a(se(G)),1)],2))),128))])]),e("tbody",null,[(o(!0),s(H,null,X(ke.value,G=>(o(),s("tr",{key:G.employee.code},[e("th",Ro,[e("strong",null,a(G.employee.name),1),e("small",null,a(G.employee.code),1)]),(o(!0),s(H,null,X(G.cells,j=>(o(),s("td",{key:j.date,class:ne({"manual-dirty":j.dirty,"manual-blocked":j.blocked,"manual-weekend":[0,6].includes(new Date(j.date).getUTCDay())})},[e("select",{value:j.shiftId,disabled:le.value||j.blocked,"aria-label":`${G.employee.name} · ${se(j.date)}`,onChange:Z=>D(j,Z.target.value,Z.target)},[e("option",{value:"",disabled:!!j.original},a(O(t)("scheduleManual.emptyCell")),9,zo),j.original&&!k.value.some(Z=>{var he;return Z.id===((he=j.original)==null?void 0:he.shiftId)})?(o(),s("option",{key:0,value:j.original.shiftId,disabled:""},a(j.original.shiftSymbol||j.original.shiftId),9,Go)):N("",!0),(o(!0),s(H,null,X(k.value,Z=>(o(),s("option",{key:Z.id,value:Z.id},a(Z.code)+" · "+a(Z.name||Z.id),9,Ko))),128))],40,Ho),e("div",jo,[e("span",null,[P(a(j.startTime&&j.endTime?`${j.startTime}–${j.endTime}`:"—"),1),j.crossDay?(o(),s("small",Xo,a(O(t)("scheduleManual.nextDay")),1)):N("",!0)]),j.shiftId&&k.value.some(Z=>Z.id===j.shiftId&&O(nt)(Z))&&!j.blocked?(o(),s("button",{key:0,type:"button",disabled:le.value,"aria-label":O(t)("scheduleManual.editTime")+" · "+G.employee.name+" · "+se(j.date),onClick:Z=>{M.value={cell:j,shift:k.value.find(he=>he.id===j.shiftId)},_.value=j.startTime||"08:00"}},[...E[17]||(E[17]=[e("i",{class:"pi pi-clock","aria-hidden":"true"},null,-1)])],8,Wo)):N("",!0)]),e("div",Yo,[e("small",null,a(j.dirty?O(t)("scheduleManual.changed"):j.blocked?O(t)("scheduleManual.readonly"):j.original?O(t)("scheduleManual.existing"):O(t)("scheduleManual.unassigned")),1),j.dirty?(o(),s("button",{key:0,type:"button",disabled:le.value,onClick:Z=>V(j)},a(O(t)("scheduleManual.undo")),9,Jo)):N("",!0)])],2))),128))]))),128)),ke.value.length?N("",!0):(o(),s("tr",Qo,[e("td",Zo,a(O(t)("scheduleManual.noEmployees")),1)]))])])],8,Po)):N("",!0):(o(),s("div",Oo,a(O(t)("scheduleManual.chooseDepartment")),1)),e("p",_o,[E[18]||(E[18]=e("i",{class:"pi pi-info-circle","aria-hidden":"true"},null,-1)),P(a(O(t)("scheduleManual.note")),1)])])]),_:1},8,["visible","header","closable","close-on-escape"]),W(O(Ve),{visible:!!M.value,modal:"",header:O(t)("scheduleManual.flexTitle"),class:"schedule-dialog",style:{width:"430px",maxWidth:"95vw"},"onUpdate:visible":E[8]||(E[8]=G=>!G&&(M.value=null))},{default:ie(()=>{var G,j;return[e("form",{class:"manual-time-form",onSubmit:ot(we,["prevent"])},[e("p",null,a((G=M.value)==null?void 0:G.cell.employee.name)+" · "+a((j=M.value)==null?void 0:j.cell.date),1),e("label",null,[P(a(O(t)("scheduleManual.start")),1),ae(e("input",{"onUpdate:modelValue":E[6]||(E[6]=Z=>_.value=Z),type:"time",required:""},null,512),[[Fe,_.value]])]),e("label",null,[P(a(O(t)("scheduleManual.end")),1),e("input",{value:Y.value,type:"time",disabled:""},null,8,ni)]),e("p",null,[P(a(O(t)("scheduleManual.eightHours"))+" ",1),Y.value&&Y.value<_.value?(o(),s("strong",ti,a(O(t)("scheduleManual.nextDay")),1)):N("",!0)]),e("div",li,[W(ue,{label:O(t)("scheduleManual.cancel"),severity:"secondary",outlined:"",onClick:E[7]||(E[7]=Z=>M.value=null)},null,8,["label"]),W(ue,{type:"submit",label:O(t)("scheduleManual.apply"),disabled:!Y.value},null,8,["label","disabled"])])],32)]}),_:1},8,["visible","header"]),W(O(Ve),{visible:!!S.value,modal:"",header:O(t)("scheduleManual.confirmTitle"),class:"schedule-dialog",closable:!f.value,"close-on-escape":!f.value,style:{width:"560px",maxWidth:"95vw"},"onUpdate:visible":E[10]||(E[10]=G=>!G&&!f.value&&(S.value=null))},{footer:ie(()=>[W(ue,{label:O(t)("scheduleManual.back"),severity:"secondary",outlined:"",disabled:f.value,onClick:E[9]||(E[9]=G=>S.value=null)},null,8,["label","disabled"]),W(ue,{label:O(t)("scheduleManual.confirmSave"),icon:"pi pi-save",loading:f.value,disabled:f.value,onClick:T},null,8,["label","loading","disabled"])]),default:ie(()=>{var G,j;return[e("p",null,a(O(t)("scheduleManual.confirmBody",{count:((G=S.value)==null?void 0:G.length)||0})),1),e("p",null,a((j=n.departments.find(Z=>Z.code===h.value))==null?void 0:j.name)+" · "+a(y.value[0])+" – "+a(y.value[6]),1),e("p",null,a(O(t)("scheduleManual.saveSummary",{created:te.value,updated:K.value.length-te.value})),1)]}),_:1},8,["visible","header","closable","close-on-escape"]),W(O(Ve),{visible:!!w.value,modal:"",header:O(t)("scheduleManual.discardTitle"),class:"schedule-dialog",style:{width:"460px",maxWidth:"95vw"},"onUpdate:visible":E[13]||(E[13]=G=>!G&&(w.value=null))},{footer:ie(()=>[W(ue,{label:O(t)("scheduleManual.continueEditing"),severity:"secondary",outlined:"",onClick:E[11]||(E[11]=G=>w.value=null)},null,8,["label"]),W(ue,{label:O(t)("scheduleManual.discard"),severity:"danger",onClick:E[12]||(E[12]=G=>{var j;(j=w.value)==null||j.call(w),w.value=null})},null,8,["label"])]),default:ie(()=>[e("p",null,a(O(t)("scheduleManual.discardBody")),1)]),_:1},8,["visible","header"])],64))}});function tt(n,r=dn(new Date().toISOString())){if(!/^\d{4}-\d{2}-\d{2}$/.test(n))return!1;const{from:c}=xn(n,"week");return c>=r}const oi=He`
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
`;async function ii(n,r){if(!n||!tt(r))throw new Error("Chỉ được tạo lịch tuần tương lai hoặc tuần hiện tại vào thứ Hai.");const{from:c,to:l}=xn(r,"week"),{data:t}=await ze.mutate({mutation:oi,variables:{maBoPhan:n,tuNgay:c,denNgay:l},errorPolicy:"none"});if(!(t!=null&&t.createLichXoayCa))throw new Error("Không nhận được kết quả xếp ca.");return t.createLichXoayCa}const si={key:0,class:"auto-schedule"},ri=["disabled"],ui={key:0},di={key:1},ci={key:0,class:"schedule-dialog-body"},vi={key:0,class:"schedule-dialog-details"},hi={key:1,class:"schedule-dialog-message warning"},mi=Ne({__name:"ScheduleRotatingDialog",props:{eligible:{type:Boolean},departmentCode:{},anchor:{},week:{type:Boolean},disabled:{type:Boolean}},emits:["saved","busy"],setup(n,{emit:r}){const c=nn(),l=n,t=r,v=$(!1),u=$(!1),m=$(),p=Q(()=>l.week&&tt(l.anchor));async function b(){if(!(!l.eligible||l.disabled||v.value||!l.departmentCode||!l.week||!tt(l.anchor))){v.value=!0,t("busy",!0);try{m.value=await ii(l.departmentCode,l.anchor),m.value.isResults?t("saved"):(m.value.message=Te(m.value),c.error(m.value.message))}catch(C){c.error(C),m.value={isResults:!1,message:Te(C)}}finally{u.value=!0,v.value=!1,t("busy",!1)}}}return(C,f)=>(o(),s(H,null,[n.eligible?(o(),s("div",si,[e("button",{type:"button",class:"auto-schedule-button",disabled:n.disabled||v.value||!p.value||!n.departmentCode,onClick:b},a(v.value?"Đang tạo lịch…":"Tự động tạo lịch"),9,ri),n.week?p.value?N("",!0):(o(),s("p",di,"Chỉ được tạo lịch tuần tương lai hoặc tuần hiện tại vào thứ Hai.")):(o(),s("p",ui,"Chọn chế độ tuần để tự động tạo lịch."))])):N("",!0),W(O(Ve),{class:"schedule-dialog",visible:u.value,"onUpdate:visible":f[1]||(f[1]=I=>u.value=I),modal:"",header:"Kết quả xếp ca",style:{width:"520px",maxWidth:"95vw"}},{footer:ie(()=>[W(ue,{type:"button",label:"Đóng",severity:"secondary",outlined:"",onClick:f[0]||(f[0]=I=>u.value=!1)})]),default:ie(()=>{var I;return[m.value?(o(),s("div",ci,[e("p",{class:ne(["schedule-dialog-message",m.value.isResults?"success":"error"]),role:"status"},a(m.value.message||(m.value.isResults?"Tạo lịch thành công.":"Tạo lịch không thành công.")),3),m.value.data?(o(),s("dl",vi,[f[2]||(f[2]=e("dt",null,"Bộ phận",-1)),e("dd",null,a(m.value.data.maBoPhan),1),f[3]||(f[3]=e("dt",null,"Từ ngày",-1)),e("dd",null,a(m.value.data.tuNgay),1),f[4]||(f[4]=e("dt",null,"Đến ngày",-1)),e("dd",null,a(m.value.data.denNgay),1),f[5]||(f[5]=e("dt",null,"Số phân công",-1)),e("dd",null,a(m.value.data.soPhanCong),1),f[6]||(f[6]=e("dt",null,"Số ca làm việc",-1)),e("dd",null,a(m.value.data.soCaLamViec),1),f[7]||(f[7]=e("dt",null,"Số ngày DO000",-1)),e("dd",null,a(m.value.data.soNgayDO000),1),f[8]||(f[8]=e("dt",null,"Đủ định biên",-1)),e("dd",null,a(m.value.data.duDinhBien?"Có":"Không"),1),f[9]||(f[9]=e("dt",null,"Tất cả nhân viên đủ sáu ngày",-1)),e("dd",null,a(m.value.data.tatCaNhanVienDuSauNgay?"Có":"Không"),1)])):N("",!0),(I=m.value.data)!=null&&I.canhBao?(o(),s("p",hi,a(Array.isArray(m.value.data.canhBao)?m.value.data.canhBao.join(`
`):m.value.data.canhBao),1)):N("",!0)])):N("",!0)]}),_:1},8,["visible"])],64))}});var pi=`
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
`,fi={root:function(r){var c=r.instance;return["p-editor",{"p-invalid":c.$invalid}]},toolbar:"p-editor-toolbar",content:"p-editor-content"},gi=Qt.extend({name:"editor",style:pi,classes:fi}),yi={name:"BaseEditor",extends:vl,props:{placeholder:String,readonly:Boolean,formats:Array,editorStyle:null,modules:null},style:gi,provide:function(){return{$pcEditor:this,$parentInstance:this}}};function Nn(n){"@babel/helpers - typeof";return Nn=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(r){return typeof r}:function(r){return r&&typeof Symbol=="function"&&r.constructor===Symbol&&r!==Symbol.prototype?"symbol":typeof r},Nn(n)}function wt(n,r){var c=Object.keys(n);if(Object.getOwnPropertySymbols){var l=Object.getOwnPropertySymbols(n);r&&(l=l.filter(function(t){return Object.getOwnPropertyDescriptor(n,t).enumerable})),c.push.apply(c,l)}return c}function bi(n){for(var r=1;r<arguments.length;r++){var c=arguments[r]!=null?arguments[r]:{};r%2?wt(Object(c),!0).forEach(function(l){qi(n,l,c[l])}):Object.getOwnPropertyDescriptors?Object.defineProperties(n,Object.getOwnPropertyDescriptors(c)):wt(Object(c)).forEach(function(l){Object.defineProperty(n,l,Object.getOwnPropertyDescriptor(c,l))})}return n}function qi(n,r,c){return(r=ki(r))in n?Object.defineProperty(n,r,{value:c,enumerable:!0,configurable:!0,writable:!0}):n[r]=c,n}function ki(n){var r=wi(n,"string");return Nn(r)=="symbol"?r:r+""}function wi(n,r){if(Nn(n)!="object"||!n)return n;var c=n[Symbol.toPrimitive];if(c!==void 0){var l=c.call(n,r);if(Nn(l)!="object")return l;throw new TypeError("@@toPrimitive must return a primitive value.")}return(r==="string"?String:Number)(n)}var Ct=(function(){try{return window.Quill}catch{return null}})(),lt={name:"Editor",extends:yi,inheritAttrs:!1,emits:["text-change","selection-change","load"],quill:null,watch:{modelValue:function(r,c){r!==c&&this.quill&&!this.quill.hasFocus()&&this.renderValue(r)},d_value:function(r,c){r!==c&&this.quill&&!this.quill.hasFocus()&&this.renderValue(r)},readonly:function(){this.handleReadOnlyChange()}},mounted:function(){var r=this,c={modules:bi({toolbar:this.$refs.toolbarElement},this.modules),readOnly:this.readonly,theme:"snow",formats:this.formats,placeholder:this.placeholder};Ct?(this.quill=new Ct(this.$refs.editorElement,c),this.initQuill(),this.handleLoad()):Zt(()=>import("./quill-BKoT5U3A.js"),[]).then(function(l){l&&_t(r.$refs.editorElement)&&(l.default?r.quill=new l.default(r.$refs.editorElement,c):r.quill=new l(r.$refs.editorElement,c),r.initQuill())}).then(function(){r.handleLoad()})},beforeUnmount:function(){this.quill=null},methods:{renderValue:function(r){if(this.quill)if(r){var c=this.quill.clipboard.convert({html:r});this.quill.setContents(c)}else this.quill.setText("")},initQuill:function(){var r=this;this.renderValue(this.d_value),this.quill.on("text-change",function(c,l,t){if(t==="user"){var v=r.quill.getSemanticHTML(),u=r.quill.getText().trim();v==="<p><br></p>"&&(v=""),r.writeValue(v),r.$emit("text-change",{htmlValue:v,textValue:u,delta:c,source:t,instance:r.quill})}}),this.quill.on("selection-change",function(c,l,t){var v=r.quill.getSemanticHTML(),u=r.quill.getText().trim();r.$emit("selection-change",{htmlValue:v,textValue:u,range:c,oldRange:l,source:t,instance:r.quill})})},handleLoad:function(){this.quill&&this.quill.getModule("toolbar")&&this.$emit("load",{instance:this.quill})},handleReadOnlyChange:function(){this.quill&&this.quill.enable(!this.readonly)}}};function Ci(n,r,c,l,t,v){return o(),s("div",oe({class:n.cx("root")},n.ptmi("root")),[e("div",oe({ref:"toolbarElement",class:n.cx("toolbar")},n.ptm("toolbar")),[el(n.$slots,"toolbar",{},function(){return[e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("select",oe({class:"ql-header",defaultValue:"0"},n.ptm("header")),[e("option",oe({value:"1"},n.ptm("option")),"Heading",16),e("option",oe({value:"2"},n.ptm("option")),"Subheading",16),e("option",oe({value:"0"},n.ptm("option")),"Normal",16)],16),e("select",oe({class:"ql-font"},n.ptm("font")),[e("option",nl(tl(n.ptm("option"))),null,16),e("option",oe({value:"serif"},n.ptm("option")),null,16),e("option",oe({value:"monospace"},n.ptm("option")),null,16)],16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-bold",type:"button"},n.ptm("bold")),null,16),e("button",oe({class:"ql-italic",type:"button"},n.ptm("italic")),null,16),e("button",oe({class:"ql-underline",type:"button"},n.ptm("underline")),null,16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("select",oe({class:"ql-color"},n.ptm("color")),null,16),e("select",oe({class:"ql-background"},n.ptm("background")),null,16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-list",value:"ordered",type:"button"},n.ptm("list")),null,16),e("button",oe({class:"ql-list",value:"bullet",type:"button"},n.ptm("list")),null,16),e("select",oe({class:"ql-align"},n.ptm("select")),[e("option",oe({defaultValue:""},n.ptm("option")),null,16),e("option",oe({value:"center"},n.ptm("option")),null,16),e("option",oe({value:"right"},n.ptm("option")),null,16),e("option",oe({value:"justify"},n.ptm("option")),null,16)],16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-link",type:"button"},n.ptm("link")),null,16),e("button",oe({class:"ql-image",type:"button"},n.ptm("image")),null,16),e("button",oe({class:"ql-code-block",type:"button"},n.ptm("codeBlock")),null,16)],16),e("span",oe({class:"ql-formats"},n.ptm("formats")),[e("button",oe({class:"ql-clean",type:"button"},n.ptm("clean")),null,16)],16)]})],16),e("div",oe({ref:"editorElement",class:n.cx("content"),style:n.editorStyle},n.ptm("content")),null,16)],16)}lt.render=Ci;const Ti=He`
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
`;async function $i(n,r=null){const{data:c}=await ze.query({query:Ti,variables:{selectedNgay:n,maBoPhan:r},fetchPolicy:"no-cache",errorPolicy:"none"}),l=c==null?void 0:c.loadDanhSachNgay;if(!(l!=null&&l.isResults)||!Array.isArray(l.data))throw new Error((l==null?void 0:l.message)||"Không thể tải danh sách đổi ca.");return xt(l.data.filter(t=>!!t))}async function Di(n,r,c=""){var m,p;const l=b=>!!b.id.trim()&&b.leaveTypeId==null&&b.status!=="OFF"&&![b.shiftId,b.shiftSymbol].some(C=>/^(DO(?:0+)?|OFF)$/i.test((C==null?void 0:C.trim())||""));if(!l(n)||!l(r)||n.id===r.id||n.employeeId===r.employeeId||n.date===r.date&&n.shiftId.trim()===r.shiftId.trim())throw new Error("Chọn hai ca làm việc hợp lệ của hai nhân viên khác nhau.");const t=b=>/^\d+$/.test(b.trim())?b.trim().replace(/^0+(?=\d)/,""):JSON.stringify(b.trim()),v=He`mutation DoiCa($lyDoDoiCa: String!) {
    doiCa(idCaYeuCauDoi: ${t(n.id)}, idCaDuocDoi: ${t(r.id)}, lyDoDoiCa: $lyDoDoiCa) {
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
  }`,{data:u}=await ze.mutate({mutation:v,variables:{lyDoDoiCa:c||null},errorPolicy:"none"});if(!((m=u==null?void 0:u.doiCa)!=null&&m.isResults))throw new Error(((p=u==null?void 0:u.doiCa)==null?void 0:p.message)||"Không thể đổi ca. Vui lòng thử lại.");return u.doiCa}const Ii={key:0,class:"exchange-form"},Si={class:"employee-summary","aria-label":"Ca làm việc hiện tại"},Ni={class:"employee-code"},xi={class:"shift-details"},Ei={class:"shift-name"},Vi={key:0,class:"error",role:"alert"},Ai={class:"date-actions"},Mi={class:"date-field",for:"exchange-date"},Li={class:"reason-field","aria-labelledby":"exchange-reason-label"},Oi={key:1,class:"error",role:"alert"},Pi={class:"candidate-list","aria-label":"Nhân viên có thể đổi ca"},Bi={class:"list-heading"},Ui={class:"hint"},Fi={key:0,class:"empty-state",role:"status"},Ri={key:1,class:"empty-state"},Hi={key:2,class:"candidate-scroll"},zi={class:"candidate-table","aria-label":"Danh sách ca làm việc có thể đổi"},Gi={class:"selection-column"},Ki=["id","value","aria-label","onChange"],ji=["for"],Xi={class:"date-column"},Wi={class:"time-column"},Yi={class:"dialog-footer"},Ji={key:0,class:"exchange-form"},Qi={class:"confirmation-pair"},Zi={class:"employee-summary"},_i={class:"employee-code"},es={class:"hint"},ns={class:"employee-summary"},ts={class:"employee-code"},ls={class:"hint"},as={class:"reason-field reason-preview","aria-label":"Lý do đổi ca"},os={key:1,class:"hint"},is={key:0,class:"error",role:"alert"},ss={class:"dialog-footer"},rs=Ne({__name:"ScheduleExchangeDialog",props:{assignment:{},departmentCode:{},employeeName:{}},emits:["close","confirmed","busy"],setup(n,{emit:r}){const c=n,l=r,t=$(!1),v=nn();re(t,S=>l("busy",S),{flush:"sync"});const u=$(""),m=$([]),p=$(!1),b=$(""),C=$(),f=$("");let I=0;const h=S=>S.status==="OFF"||[S.shiftId,S.shiftSymbol].some(w=>/^(DO(?:0+)?|OFF)$/i.test((w==null?void 0:w.trim())||"")),g=S=>S.leaveTypeId===null&&!h(S);function B(){++I,m.value=[],C.value=void 0,b.value="",p.value=!1}re(()=>c.assignment,S=>{B(),u.value=(S==null?void 0:S.date)||"",f.value=""}),re(u,B),_e(()=>{++I});async function z(){const S=c.assignment;if(!S||!u.value||!g(S))return;const w=++I,M=u.value;m.value=[],C.value=void 0,b.value="",p.value=!0;try{const _=await $i(M,c.departmentCode);w===I&&(m.value=_.assignments.filter(Y=>Y.employeeId!==S.employeeId&&g(Y)&&!(M===S.date&&Y.shiftId.trim()===S.shiftId.trim())).map(Y=>({...Y,date:M})))}catch(_){w===I&&(b.value=Te(_))}finally{w===I&&(p.value=!1)}}async function k(){if(!(t.value||!c.assignment||!C.value||!g(c.assignment)||!g(C.value)||C.value.date===c.assignment.date&&C.value.shiftId.trim()===c.assignment.shiftId.trim())){t.value=!0,b.value="";try{const S=await Di(c.assignment,C.value,f.value);v.success(S.message||"Đổi ca thành công."),C.value=void 0,l("close"),l("confirmed")}catch(S){v.error(S),b.value=Te(S)}finally{t.value=!1}}}return(S,w)=>(o(),s(H,null,[W(O(Ve),{visible:!!n.assignment&&!C.value,modal:"",header:"Chọn nhân viên đổi ca",style:{width:"900px",maxWidth:"95vw"},"onUpdate:visible":w[3]||(w[3]=M=>!M&&l("close"))},{default:ie(()=>[n.assignment?(o(),s("div",Ii,[e("section",Si,[w[8]||(w[8]=e("span",{class:"section-label"},"Ca làm việc hiện tại",-1)),e("strong",null,[P(a(n.employeeName)+" ",1),e("span",Ni,a(n.assignment.employeeId),1)]),e("div",xi,[e("span",null,[w[6]||(w[6]=e("i",{class:"pi pi-calendar","aria-hidden":"true"},null,-1)),P(a(n.assignment.date),1)]),e("span",Ei,a(n.assignment.shiftName||n.assignment.shiftSymbol||n.assignment.shiftId),1),e("span",null,[w[7]||(w[7]=e("i",{class:"pi pi-clock","aria-hidden":"true"},null,-1)),P(a(n.assignment.startTime)+"–"+a(n.assignment.endTime)+a(n.assignment.crossDay?" (+1 ngày)":""),1)])])]),g(n.assignment)?N("",!0):(o(),s("p",Vi," Chỉ ca làm việc không có mã nghỉ phép mới được đổi ca. Ca nghỉ DO không thể đổi ca. ")),e("div",Ai,[e("label",Mi,[w[9]||(w[9]=P("Chọn ngày ",-1)),W(O(Hn),{id:"exchange-date",modelValue:u.value,"onUpdate:modelValue":w[0]||(w[0]=M=>u.value=M),type:"date"},null,8,["modelValue"])]),W(ue,{type:"button",label:"Tải lại danh sách",icon:"pi pi-refresh",outlined:"",loading:p.value,disabled:p.value||!u.value||!g(n.assignment),onClick:z},null,8,["loading","disabled"])]),e("section",Li,[w[11]||(w[11]=e("label",{id:"exchange-reason-label"},"Lý do đổi ca",-1)),W(O(lt),{modelValue:f.value,"onUpdate:modelValue":w[1]||(w[1]=M=>f.value=M),"editor-style":"height: 140px",placeholder:"Nhập lý do đổi ca…"},{toolbar:ie(()=>[...w[10]||(w[10]=[e("span",{class:"ql-formats"},[e("button",{class:"ql-bold",type:"button","aria-label":"In đậm",title:"In đậm"}),e("button",{class:"ql-italic",type:"button","aria-label":"In nghiêng",title:"In nghiêng"}),e("button",{class:"ql-underline",type:"button","aria-label":"Gạch chân",title:"Gạch chân"})],-1),e("span",{class:"ql-formats"},[e("button",{class:"ql-list",value:"ordered",type:"button","aria-label":"Danh sách đánh số",title:"Danh sách đánh số"}),e("button",{class:"ql-list",value:"bullet",type:"button","aria-label":"Danh sách dấu chấm",title:"Danh sách dấu chấm"}),e("button",{class:"ql-clean",type:"button","aria-label":"Xóa định dạng",title:"Xóa định dạng"})],-1)])]),_:1},8,["modelValue"])]),b.value?(o(),s("p",Oi,a(b.value),1)):N("",!0),e("section",Pi,[e("div",Bi,[w[12]||(w[12]=e("strong",null,"Nhân viên có thể đổi ca",-1)),e("span",Ui,a(m.value.length)+" nhân viên",1)]),p.value?(o(),s("div",Fi,[...w[13]||(w[13]=[e("i",{class:"pi pi-spin pi-spinner","aria-hidden":"true"},null,-1),P("Đang tải danh sách nhân viên… ",-1)])])):m.value.length?(o(),s("div",Hi,[e("table",zi,[w[15]||(w[15]=e("thead",null,[e("tr",null,[e("th",{scope:"col",class:"selection-column"},"Chọn"),e("th",{scope:"col"},"Mã nhân viên"),e("th",{scope:"col"},"Họ tên"),e("th",{scope:"col"},"Ngày làm việc"),e("th",{scope:"col"},"Ca làm việc"),e("th",{scope:"col"},"Giờ làm việc")])],-1)),e("tbody",null,[(o(!0),s(H,null,X(m.value,M=>(o(),s("tr",{key:M.id,class:"candidate"},[e("td",Gi,[e("input",{id:"exchange-candidate-"+M.id,type:"radio",name:"exchange-employee",value:M.id,"aria-label":"Chọn "+(M.employeeName||M.employeeId)+" · "+M.date,onChange:_=>C.value=M},null,40,Ki)]),e("td",null,a(M.employeeId),1),e("td",null,[e("label",{for:"exchange-candidate-"+M.id},a(M.employeeName||M.employeeId),9,ji)]),e("td",Xi,a(M.date.split("-").reverse().join("/")),1),e("td",null,a(M.shiftName||M.shiftSymbol||M.shiftId),1),e("td",Wi,a(M.startTime||"—")+"–"+a(M.endTime||"—")+a(M.crossDay?" (+1 ngày)":""),1)]))),128))])])])):(o(),s("div",Ri,[...w[14]||(w[14]=[e("i",{class:"pi pi-users","aria-hidden":"true"},null,-1),e("p",null,"Chưa có nhân viên phù hợp.",-1),e("span",{class:"hint"},"Chọn ngày rồi nhấn Tải lại danh sách.",-1)])]))]),w[16]||(w[16]=e("p",{class:"hint"},"Chọn nhân viên để xem thông tin xác nhận chuyển ca.",-1)),e("footer",Yi,[W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",onClick:w[2]||(w[2]=M=>l("close"))})])])):N("",!0)]),_:1},8,["visible"]),W(O(Ve),{visible:!!C.value,modal:"",header:"Xác nhận chuyển ca",closable:!t.value,"close-on-escape":!t.value,style:{width:"560px",maxWidth:"95vw"},"onUpdate:visible":w[5]||(w[5]=M=>!t.value&&!M&&(C.value=void 0))},{default:ie(()=>[n.assignment&&C.value?(o(),s("div",Ji,[w[22]||(w[22]=e("p",null,"Bạn có xác nhận chuyển ca giữa hai nhân viên sau không?",-1)),e("div",Qi,[e("section",Zi,[w[17]||(w[17]=e("span",{class:"section-label"},"Ca hiện tại",-1)),e("strong",null,[P(a(n.employeeName)+" ",1),e("span",_i,a(n.assignment.employeeId),1)]),e("span",null,a(n.assignment.date)+" · "+a(n.assignment.shiftName||n.assignment.shiftId),1),e("span",es,a(n.assignment.startTime)+"–"+a(n.assignment.endTime)+a(n.assignment.crossDay?" (+1 ngày)":""),1)]),w[19]||(w[19]=e("i",{class:"pi pi-arrow-right-arrow-left exchange-icon","aria-hidden":"true"},null,-1)),e("section",ns,[w[18]||(w[18]=e("span",{class:"section-label"},"Ca được chọn",-1)),e("strong",null,[P(a(C.value.employeeName||C.value.employeeId)+" ",1),e("span",ts,a(C.value.employeeId),1)]),e("span",null,a(C.value.date)+" · "+a(C.value.shiftName||C.value.shiftId),1),e("span",ls,a(C.value.startTime)+"–"+a(C.value.endTime)+a(C.value.crossDay?" (+1 ngày)":""),1)])]),e("section",as,[w[21]||(w[21]=e("strong",null,"Lý do đổi ca",-1)),f.value?(o(),$e(O(lt),{key:0,"model-value":f.value,readonly:"","editor-style":"min-height: 80px"},{toolbar:ie(()=>[...w[20]||(w[20]=[e("span",{class:"hint"},"Nội dung lý do đã nhập",-1)])]),_:1},8,["model-value"])):(o(),s("p",os,"Chưa nhập lý do đổi ca."))]),b.value?(o(),s("p",is,a(b.value),1)):N("",!0),e("footer",ss,[W(ue,{type:"button",label:"Quay lại",severity:"secondary",outlined:"",disabled:t.value,onClick:w[4]||(w[4]=M=>C.value=void 0)},null,8,["disabled"]),W(ue,{type:"button",label:"OK",icon:"pi pi-check",loading:t.value,disabled:t.value,onClick:k},null,8,["loading","disabled"])])])):N("",!0)]),_:1},8,["visible","closable","close-on-escape"])],64))}}),us=en(rs,[["__scopeId","data-v-6f0ce4b9"]]);function Gn(n=new Date){const r=new Date(n.getTime()+252e5);return{month:r.getUTCMonth()+1,year:r.getUTCFullYear()}}function ds(n,r,c=new Date){const l=Gn(c);if(!Number.isInteger(n)||!Number.isInteger(r)||n<1||n>12||r<1)throw new Error("Vui lòng chọn tháng và năm hợp lệ.");if(r<l.year||r===l.year&&n<l.month)throw new Error("Không thể phân ca cho tháng/năm quá khứ.")}const cs=He`
  mutation CreateLichHanhChinh($thang: Int!, $nam: Int!) {
    createLichHanhChinh(thang: $thang, nam: $nam) {
      isResults
      message
    }
  }
`;async function vs(n,r){var l,t;ds(n,r);const{data:c}=await ze.mutate({mutation:cs,variables:{thang:n,nam:r},errorPolicy:"none"});if(!((l=c==null?void 0:c.createLichHanhChinh)!=null&&l.isResults))throw new Error(((t=c==null?void 0:c.createLichHanhChinh)==null?void 0:t.message)||"Phân ca hành chính thất bại.");return c.createLichHanhChinh.message||"Phân ca hành chính thành công."}const hs={class:"period-fields"},ms=Ne({__name:"ScheduleAdministrativeDialog",props:{disabled:{type:Boolean}},emits:["saved","busy"],setup(n,{emit:r}){const c=n,l=r,t=nn(),v=$(!1),u=$(!1),m=$(Gn()),p=$(m.value.month),b=$(m.value.year),C=Q(()=>Array.from({length:12},(g,B)=>({value:B+1,label:"Tháng "+(B+1)})).filter(g=>b.value!==m.value.year||g.value>=m.value.month)),f=Q(()=>Array.from({length:Math.max(0,2100-m.value.year+1)},(g,B)=>({value:m.value.year+B,label:String(m.value.year+B)})));re(b,g=>{g===m.value.year&&(p.value==null||p.value<m.value.month)&&(p.value=m.value.month)});function I(){c.disabled||u.value||(m.value=Gn(),p.value=m.value.month,b.value=m.value.year,v.value=!0)}async function h(){if(!(u.value||c.disabled)){u.value=!0,l("busy",!0);try{const g=await vs(p.value,b.value);t.success(g),v.value=!1,l("saved",{month:p.value,year:b.value})}catch(g){t.error(g)}finally{u.value=!1,l("busy",!1)}}}return(g,B)=>(o(),s(H,null,[W(ue,{label:"Phân ca hành chính",icon:"pi pi-calendar-plus",disabled:n.disabled||u.value,onClick:I},null,8,["disabled"]),W(O(Ve),{class:"schedule-dialog",visible:v.value,modal:"",header:"Phân ca hành chính",closable:!u.value,"close-on-escape":!u.value,style:{width:"440px",maxWidth:"95vw"},"onUpdate:visible":B[3]||(B[3]=z=>!u.value&&(v.value=z))},{default:ie(()=>[e("form",{class:"period-form",onSubmit:ot(h,["prevent"])},[e("div",hs,[e("label",null,[B[4]||(B[4]=P("Tháng",-1)),W(O(cn),{modelValue:p.value,"onUpdate:modelValue":B[0]||(B[0]=z=>p.value=z),options:C.value,"option-label":"label","option-value":"value",disabled:u.value,placeholder:"Chọn tháng"},null,8,["modelValue","options","disabled"])]),e("label",null,[B[5]||(B[5]=P("Năm",-1)),W(O(cn),{modelValue:b.value,"onUpdate:modelValue":B[1]||(B[1]=z=>b.value=z),options:f.value,"option-label":"label","option-value":"value",filter:"",disabled:u.value,placeholder:"Chọn năm"},null,8,["modelValue","options","disabled"])])]),e("footer",null,[W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:u.value,onClick:B[2]||(B[2]=z=>v.value=!1)},null,8,["disabled"]),W(ue,{type:"submit",label:"Xác nhận",icon:"pi pi-check",loading:u.value,disabled:p.value==null||b.value==null||b.value<m.value.year},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"])],64))}}),ps=en(ms,[["__scopeId","data-v-993bb40c"]]),fs={class:"assignment-calendar"},gs={class:"calendar-toolbar"},ys={class:"calendar-navigation"},bs=["aria-label","disabled"],qs=["value","disabled"],ks=["value","disabled"],ws=["aria-label","disabled"],Cs={key:2},Ts={class:"view-toggle",role:"group","aria-label":"Phạm vi lịch phân công"},$s=["aria-pressed"],Ds=["aria-pressed"],Is={class:"employee-calendar-wrap"},Ss={class:"employee-calendar"},Ns={class:"employee-column"},xs={class:"department-column"},Es=["title"],Vs={key:0,class:"assigned-shift-stack"},As=["disabled","title","onClick"],Ms=["disabled","aria-label","onClick"],Ls={key:0},Os={key:1},Ps={key:0},Bs=["colspan"],Us=["disabled"],Fs={class:"schedule-dialog-summary"},Rs={class:"full-time"},Hs={key:0},zs={key:0,class:"full-time"},Gs={key:1},Ks={key:2},js={key:3,role:"alert"},Xs={key:0},Ws={key:2,class:"schedule-dialog-message error",role:"alert"},Ys={class:"schedule-dialog-actions"},Js={class:"schedule-dialog-body"},Qs={class:"schedule-dialog-summary"},Zs={class:"schedule-dialog-details"},_s=Ne({__name:"AssignmentCalendar",props:{employees:{},shifts:{},existingAssignments:{},canEdit:{type:Boolean},scheduledDates:{},shiftsLoading:{type:Boolean},shiftsError:{},modelValue:{},createAssignment:{type:Function},initialDate:{},viewMode:{},anchorDate:{},fixedDate:{},disabled:{type:Boolean},administrative:{type:Boolean},administrativeShiftId:{}},emits:["edit","request-shifts","update:modelValue","update:viewMode","update:anchorDate"],setup(n,{emit:r}){const c=nn(),l=n,t=r,v=$(!1),u=$(!1),m=$(),p=$(!1),b=$(""),C=$(""),f=$(!0),I=$(""),h=$(""),g=$(""),B=$("12:00");re(()=>l.disabled,V=>{V&&!v.value&&(p.value=!1,u.value=!1)});const z=Q(()=>l.shifts.find(V=>V.id===C.value)),k=Q(()=>{var V;return!l.administrative&&!!((V=z.value)!=null&&V.code.endsWith("XX"))}),S=Q(()=>{if(l.administrative&&!f.value)return B.value;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(g.value))return"";const[V,x]=g.value.split(":").map(Number);return`${String((V+(f.value?8:4))%24).padStart(2,"0")}:${String(x).padStart(2,"0")}`}),w=Q(()=>!!S.value&&S.value<=g.value);re([C,z],()=>{var V,x,T,A;if(l.administrative){g.value="08:00";return}g.value=((V=se(b.value))==null?void 0:V.shiftId)===C.value?((x=se(b.value))==null?void 0:x.startTime)||((T=z.value)==null?void 0:T.startTime)||"":((A=z.value)==null?void 0:A.startTime)||""});const M=$(Xe());let _;un(()=>{_=setInterval(()=>{M.value=Xe()},3e4)}),_e(()=>clearInterval(_));const Y=["T2","T3","T4","T5","T6","T7","CN"],y=$(""),K=Q(()=>l.employees.find(V=>V.code===y.value)),ee=Q(()=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(l.anchorDate))return[];const V=new Date(l.anchorDate+"T12:00:00");if(Number.isNaN(V.getTime()))return[];l.viewMode==="week"?V.setDate(V.getDate()-(V.getDay()+6)%7):V.setDate(1);const x=l.viewMode==="week"?7:new Date(V.getFullYear(),V.getMonth()+1,0).getDate();return Array.from({length:x},(T,A)=>{const L=new Date(V);return L.setDate(L.getDate()+A),`${L.getFullYear()}-${String(L.getMonth()+1).padStart(2,"0")}-${String(L.getDate()).padStart(2,"0")}`})});function te(V){const x=new Date(l.anchorDate+"T12:00:00");l.viewMode==="month"?(x.setDate(1),x.setMonth(x.getMonth()+V)):x.setDate(x.getDate()+V*7),ke(x)}function ke(V){t("update:anchorDate",`${V.getFullYear()}-${String(V.getMonth()+1).padStart(2,"0")}-${String(V.getDate()).padStart(2,"0")}`)}function De(V){/^\d{4}-\d{2}$/.test(V)&&ke(new Date(`${V}-01T12:00:00`))}function le(V){return new Date(`${V}T12:00:00`).toLocaleDateString("vi-VN")}function se(V,x=y.value){return l.modelValue.find(T=>T.date===V&&T.employeeId===x)}const de=Q(()=>{const V=new Map;for(const x of l.existingAssignments||[]){const T=`${x.employeeId}/${x.date}`;V.set(T,[...V.get(T)||[],x])}return V});function ve(V,x){return de.value.get(`${x}/${V}`)||[]}function pe(V,x){var T,A;return l.fixedDate===V?!1:((T=l.scheduledDates)==null?void 0:T.some(L=>L.employeeId===x&&L.dates.includes(V)))||((A=l.existingAssignments)==null?void 0:A.some(L=>L.employeeId===x&&L.date===V))}function xe(V,x){var T,A;return((A=(T=l.existingAssignments)==null?void 0:T.find(L=>L.employeeId===x&&L.date===V))==null?void 0:A.assignmentSource)==="S"}function Ee(V){return l.administrative&&new Date(`${V}T12:00:00`).getDay()===0}function Ae(V,x){var L,E;if(v.value||u.value)return;const T=(L=l.existingAssignments)==null?void 0:L.find(G=>G.employeeId===x&&G.date===V);if(T&&l.canEdit&&!l.disabled&&!Ue(V)){t("edit",T);return}if(l.administrative||l.disabled||Ee(V)||Ue(V)||pe(V,x))return;y.value=x;const A=se(V);b.value=V,C.value=l.administrative?l.administrativeShiftId||"":(A==null?void 0:A.shiftId)||"",f.value=l.createAssignment?!0:(A==null?void 0:A.fullTime)??!0,I.value=(A==null?void 0:A.note)||"",h.value="",g.value=l.administrative?"08:00":(A==null?void 0:A.startTime)||((E=z.value)==null?void 0:E.startTime)||"",B.value=(A==null?void 0:A.fullTime)===!1&&A.endTime||"12:00",p.value=!0,l.administrative||t("request-shifts")}function Oe(){var V,x,T;if(!(l.disabled||v.value)){if(l.administrative&&!f.value&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(B.value)||B.value<="08:00"||B.value>"16:00")){h.value="Giờ kết thúc phải sau 08:00 và không quá 16:00.";return}if(Ue(b.value)){h.value="Không được phân công ngày trong quá khứ.";return}if(!(!l.administrative&&(l.shiftsLoading||l.shiftsError))){if(k.value&&!S.value){h.value="Vui lòng nhập giờ bắt đầu hợp lệ.";return}if(!l.administrative&&(!C.value||C.value!=="OFF"&&!l.shifts.some(A=>A.id===C.value))||l.administrative&&!l.administrativeShiftId){h.value="Vui lòng chọn ca đang hoạt động.";return}if(l.createAssignment){const A=z.value;if(!A||!A.active||A.workType==="0"){h.value="Vui lòng chọn ca làm việc đang hoạt động.";return}if(!f.value){h.value="Vui lòng chọn toàn thời gian để tạo phân công ca.";return}m.value={employeeId:y.value,date:b.value,shiftId:A.id,fullTime:!0,note:I.value,startTime:k.value?g.value:A.startTime,endTime:k.value?S.value:A.endTime,crossDay:k.value?w.value:A.crossDay},u.value=!0;return}t("update:modelValue",[...l.modelValue.filter(A=>A.date!==b.value||A.employeeId!==y.value),{employeeId:y.value,date:b.value,shiftId:l.administrative?l.administrativeShiftId:C.value,fullTime:C.value==="OFF"?!0:f.value,note:l.administrative?"":I.value,...l.administrative&&!f.value?{startTime:g.value,endTime:S.value,crossDay:w.value}:{},...!l.administrative&&C.value!=="OFF"?{startTime:k.value?g.value:(V=z.value)==null?void 0:V.startTime,endTime:k.value?S.value:(x=z.value)==null?void 0:x.endTime,crossDay:k.value?w.value:(T=z.value)==null?void 0:T.crossDay}:{}}].sort((A,L)=>A.date.localeCompare(L.date))),p.value=!1}}}async function me(){if(u.value&&!(!u.value||!m.value||!l.createAssignment||v.value||l.disabled)){if(Ue(m.value.date)||pe(m.value.date,m.value.employeeId)){u.value=!1,h.value="Ngày phân công không còn hợp lệ hoặc nhân viên đã được phân ca. Vui lòng tải lại lịch.";return}v.value=!0,h.value="";try{await l.createAssignment({...m.value}),u.value=!1,p.value=!1,m.value=void 0}catch(V){c.error(V),u.value=!1,h.value=Te(V)}finally{v.value=!1}}}function U(){t("update:modelValue",l.modelValue.filter(V=>V.date!==b.value||V.employeeId!==y.value)),p.value=!1}function D(V,x=y.value){var L,E,G,j,Z;const T=(L=l.existingAssignments)==null?void 0:L.find(he=>he.employeeId===x&&he.date===V);if(T)return((E=T.shiftSymbol)==null?void 0:E.trim())||((G=l.shifts.find(he=>he.id===T.shiftId))==null?void 0:G.code)||T.shiftId;const A=se(V,x);return A?A.shiftId==="OFF"?"Nghỉ":((j=l.shifts.find(he=>he.id===A.shiftId))==null?void 0:j.code)||A.shiftId:pe(V,x)?l.administrative&&(((Z=l.shifts.find(he=>he.id===l.administrativeShiftId))==null?void 0:Z.code)||l.administrativeShiftId)||"Đã xếp":Ee(V)?"Không xếp":""}function we(V,x){var fe,Ye;const T=(fe=l.existingAssignments)==null?void 0:fe.find(je=>je.employeeId===x&&je.date===V),A=se(V,x);if(!T&&!A)return;const L=l.shifts.find(je=>je.id===((T==null?void 0:T.shiftId)||(A==null?void 0:A.shiftId))),E=((Ye=l.employees.find(je=>je.code===x))==null?void 0:Ye.name)||(T==null?void 0:T.employeeName)||x,G=(T==null?void 0:T.shiftName)||(L==null?void 0:L.name)||D(V,x),j=(T==null?void 0:T.startTime)||(A==null?void 0:A.startTime)||(L==null?void 0:L.startTime),Z=(T==null?void 0:T.endTime)||(A==null?void 0:A.endTime)||(L==null?void 0:L.endTime),he=(T==null?void 0:T.crossDay)??(A==null?void 0:A.crossDay)??(L==null?void 0:L.crossDay);return[`Họ tên: ${E} (${x})`,`Ngày làm việc: ${le(V)}`,`Ca làm việc: ${G}`,`Thời gian làm việc: ${j||"—"}–${Z||"—"}${he?" (+1 ngày)":""}`].join(`
`)}return(V,x)=>(o(),s("section",fs,[e("div",gs,[e("div",null,[x[17]||(x[17]=e("h3",null,"Lịch phân công theo nhân viên",-1)),e("p",null,a(n.administrative?"Lịch hành chính được sắp xếp sẵn.":"Bấm ô ngày của nhân viên để chọn ca.")+" "+a(n.employees.length)+" nhân viên · "+a(n.modelValue.length)+" phân công đã chọn. ",1)]),e("div",ys,[e("button",{type:"button","aria-label":n.viewMode==="week"?"Tuần trước":"Tháng trước",disabled:!!n.fixedDate,onClick:x[0]||(x[0]=T=>te(-1))}," ‹",8,bs),n.viewMode==="week"?(o(),s("input",{key:0,value:n.anchorDate,type:"date","aria-label":"Ngày trong tuần phân công",disabled:!!n.fixedDate,onInput:x[1]||(x[1]=T=>ke(new Date(T.target.value+"T12:00:00")))},null,40,qs)):(o(),s("input",{key:1,value:n.anchorDate.slice(0,7),type:"month","aria-label":"Tháng phân công",disabled:!!n.fixedDate,onInput:x[2]||(x[2]=T=>De(T.target.value))},null,40,ks)),e("button",{type:"button","aria-label":n.viewMode==="week"?"Tuần sau":"Tháng sau",disabled:!!n.fixedDate,onClick:x[3]||(x[3]=T=>te(1))}," › ",8,ws),ee.value.length?(o(),s("strong",Cs,a(le(ee.value[0]))+" – "+a(le(ee.value[ee.value.length-1])),1)):N("",!0),e("div",Ts,[e("button",{type:"button",class:ne({active:n.viewMode==="week"}),"aria-pressed":n.viewMode==="week",onClick:x[4]||(x[4]=T=>t("update:viewMode","week"))}," Tuần ",10,$s),e("button",{type:"button",class:ne({active:n.viewMode==="month"}),"aria-pressed":n.viewMode==="month",onClick:x[5]||(x[5]=T=>t("update:viewMode","month"))}," Tháng ",10,Ds)])])]),e("div",Is,[e("table",Ss,[e("thead",null,[e("tr",null,[x[18]||(x[18]=e("th",{class:"employee-column"},"Nhân viên",-1)),x[19]||(x[19]=e("th",{class:"department-column"},"Bộ phận",-1)),(o(!0),s(H,null,X(ee.value,T=>(o(),s("th",{key:T,class:ne({weekend:[0,6].includes(new Date(T+"T12:00:00").getDay())})},[P(a(Y[(new Date(T+"T12:00:00").getDay()+6)%7]),1),e("small",null,a(Number(T.slice(-2)))+"/"+a(Number(T.slice(5,7))),1)],2))),128))])]),e("tbody",null,[(o(!0),s(H,null,X(n.employees,T=>(o(),s("tr",{key:T.code},[e("th",Ns,[e("strong",null,a(T.name),1),e("small",null,a(T.code),1)]),e("td",xs,a(T.department||"Chưa có bộ phận"),1),(o(!0),s(H,null,X(ee.value,A=>{var L,E;return o(),s("td",{key:A,title:we(A,T.code),class:ne({weekend:[0,6].includes(new Date(A+"T12:00:00").getDay())})},[ve(A,T.code).length>1?(o(),s("div",Vs,[(o(!0),s(H,null,X(ve(A,T.code),G=>(o(),s("button",{key:G.id,type:"button",class:"assigned",disabled:n.disabled||!n.canEdit||A<M.value,title:`${G.shiftName||G.shiftId} · ${G.startTime||"—"}–${G.endTime||"—"}`,onClick:j=>t("edit",G)},[e("strong",null,a(G.shiftSymbol||G.shiftId),1),e("small",null,a(G.startTime||"—")+"–"+a(G.endTime||"—")+a(G.crossDay?" (+1)":""),1)],8,As))),128))])):(o(),s("button",{key:1,type:"button",class:ne({picked:!!se(A,T.code),assigned:pe(A,T.code),"source-s":xe(A,T.code)}),disabled:n.administrative&&!(n.canEdit&&pe(A,T.code))||n.disabled||A<M.value||!!n.fixedDate&&A!==n.fixedDate||Ee(A)||pe(A,T.code)&&!n.canEdit,"aria-label":T.name+" · "+A+" · "+D(A,T.code),onClick:G=>Ae(A,T.code)},[e("strong",null,a(D(A,T.code)||"+ Chọn ca"),1),ve(A,T.code)[0]?(o(),s("small",Ls,a(ve(A,T.code)[0].startTime||"—")+"–"+a(ve(A,T.code)[0].endTime||"—")+a(ve(A,T.code)[0].crossDay?" (+1)":""),1)):se(A,T.code)&&((L=se(A,T.code))==null?void 0:L.shiftId)!=="OFF"?(o(),s("small",Os,a((E=se(A,T.code))!=null&&E.fullTime?"Cả ca":"1/2 ca"),1)):N("",!0)],10,Ms))],10,Es)}),128))]))),128)),n.employees.length?N("",!0):(o(),s("tr",Ps,[e("td",{colspan:ee.value.length+2,class:"empty-state"}," Không tìm thấy nhân viên thuộc bộ phận hoặc từ khóa đã chọn. ",8,Bs)]))])])]),W(O(Ve),{class:"schedule-dialog",visible:p.value,"onUpdate:visible":x[14]||(x[14]=T=>p.value=T),modal:"",closable:!v.value,"close-on-escape":!v.value,header:n.createAssignment?"Tạo phân công ca":"Chọn ca",style:{width:"520px",maxWidth:"95vw"}},{default:ie(()=>{var T,A,L;return[e("fieldset",{class:"day-shift-dialog",disabled:v.value||u.value},[e("p",Fs,[e("strong",null,a((T=K.value)==null?void 0:T.name),1),P(" · "+a((A=K.value)==null?void 0:A.code),1),x[20]||(x[20]=e("br",null,null,-1)),P(a(le(b.value))+" · "+a((L=K.value)==null?void 0:L.department),1)]),n.administrative?(o(),s(H,{key:0},[e("label",Rs,[ae(e("input",{"onUpdate:modelValue":x[6]||(x[6]=E=>f.value=E),type:"checkbox"},null,512),[[et,f.value]]),x[21]||(x[21]=P("Toàn ca",-1))]),f.value?N("",!0):(o(),s("label",Hs,[x[22]||(x[22]=P("Giờ kết thúc",-1)),W(O(Hn),{modelValue:B.value,"onUpdate:modelValue":x[7]||(x[7]=E=>B.value=E),type:"time",min:"08:01",max:"16:00",required:""},null,8,["modelValue"])]))],64)):(o(),s(H,{key:1},[e("label",null,[x[23]||(x[23]=P("Ca làm việc *",-1)),W(O(cn),{modelValue:C.value,"onUpdate:modelValue":x[8]||(x[8]=E=>C.value=E),options:[...n.shifts.map(E=>({value:E.id,label:E.code+" · "+E.name+(E.startTime&&E.endTime?" · "+E.startTime+"–"+E.endTime:"")+(E.crossDay?" (+1 ngày)":"")})),...n.createAssignment?[]:[{value:"OFF",label:"Nghỉ"}]],"option-label":"label","option-value":"value",placeholder:"Chọn ca làm việc",disabled:v.value||u.value||n.shiftsLoading||!!n.shiftsError},null,8,["modelValue","options","disabled"])]),!n.createAssignment&&C.value&&C.value!=="OFF"?(o(),s("label",zs,[ae(e("input",{"onUpdate:modelValue":x[9]||(x[9]=E=>f.value=E),type:"checkbox"},null,512),[[et,f.value]]),x[24]||(x[24]=P("Toàn thời gian",-1))])):N("",!0),C.value&&C.value!=="OFF"?(o(),s("p",Gs,[P(a(f.value?"Làm cả ca đã chọn.":"Làm 1/2 ca đã chọn.")+" ",1),f.value?N("",!0):(o(),s(H,{key:0},[P("Khung giờ cụ thể của nửa ca chưa được xác định.")],64))])):N("",!0),n.shiftsLoading?(o(),s("p",Ks,"Đang tải danh sách ca...")):N("",!0),n.shiftsError?(o(),s("p",js,[P(a(n.shiftsError)+" ",1),W(ue,{type:"button",label:"Thử lại",text:"",size:"small",onClick:x[10]||(x[10]=E=>t("request-shifts"))})])):N("",!0),k.value?(o(),s(H,{key:4},[e("label",null,[x[25]||(x[25]=P("Giờ bắt đầu *",-1)),W(O(Hn),{modelValue:g.value,"onUpdate:modelValue":x[11]||(x[11]=E=>g.value=E),type:"time",required:""},null,8,["modelValue"])]),e("label",null,[x[26]||(x[26]=P("Giờ kết thúc",-1)),W(O(Hn),{"model-value":S.value,type:"time",readonly:""},null,8,["model-value"])]),w.value?(o(),s("p",Xs,"Giờ kết thúc thuộc ngày hôm sau.")):N("",!0)],64)):N("",!0),e("label",null,[x[27]||(x[27]=P("Ghi chú",-1)),W(O(hl),{modelValue:I.value,"onUpdate:modelValue":x[12]||(x[12]=E=>I.value=E),rows:"3","auto-resize":"",placeholder:"Nhập ghi chú (nếu có)"},null,8,["modelValue"])])],64)),h.value?(o(),s("p",Ws,a(h.value),1)):N("",!0),e("div",Ys,[se(b.value)?(o(),$e(ue,{key:0,type:"button",label:"Bỏ ngày này",severity:"danger",text:"",onClick:U})):N("",!0),W(ue,{type:"button",label:"Hủy",severity:"secondary",outlined:"",onClick:x[13]||(x[13]=E=>p.value=!1)}),W(ue,{type:"button",label:n.createAssignment?"Tạo ca":"Chọn ca",icon:"pi pi-check",disabled:!n.administrative&&(n.shiftsLoading||!!n.shiftsError),onClick:Oe},null,8,["label","disabled"])])],8,Us)]}),_:1},8,["visible","closable","close-on-escape","header"]),W(O(Ve),{class:"schedule-dialog",visible:u.value,modal:"",header:"Xác nhận tạo phân công ca",closable:!v.value,"close-on-escape":!v.value,style:{width:"520px",maxWidth:"95vw"},"onUpdate:visible":x[16]||(x[16]=T=>!v.value&&(u.value=T))},{footer:ie(()=>[W(ue,{type:"button",label:"Quay lại",severity:"secondary",outlined:"",disabled:v.value,onClick:x[15]||(x[15]=T=>u.value=!1)},null,8,["disabled"]),W(ue,{type:"button",label:"Xác nhận tạo ca",icon:"pi pi-check",loading:v.value,disabled:v.value,onClick:me},null,8,["loading","disabled"])]),default:ie(()=>{var T,A,L,E,G,j,Z,he,fe,Ye;return[e("div",Js,[e("p",Qs,[x[28]||(x[28]=P(" Xác nhận tạo ca cho ",-1)),e("strong",null,a((T=K.value)==null?void 0:T.name)+" ("+a((A=m.value)==null?void 0:A.employeeId)+")",1),x[29]||(x[29]=P(". ",-1))]),e("dl",Zs,[x[31]||(x[31]=e("dt",null,"Ngày làm việc",-1)),e("dd",null,a((L=m.value)!=null&&L.date?le(m.value.date):""),1),x[32]||(x[32]=e("dt",null,"Bộ phận",-1)),e("dd",null,a(((E=K.value)==null?void 0:E.department)||"—"),1),x[33]||(x[33]=e("dt",null,"Ca làm việc",-1)),e("dd",null,a((G=z.value)==null?void 0:G.code)+" · "+a((j=z.value)==null?void 0:j.name),1),x[34]||(x[34]=e("dt",null,"Giờ làm",-1)),e("dd",null,a(((Z=m.value)==null?void 0:Z.startTime)||"Theo cấu hình ca")+" – "+a(((he=m.value)==null?void 0:he.endTime)||"Theo cấu hình ca")+a((fe=m.value)!=null&&fe.crossDay?" (+1 ngày)":""),1),(Ye=m.value)!=null&&Ye.note?(o(),s(H,{key:0},[x[30]||(x[30]=e("dt",null,"Ghi chú",-1)),e("dd",null,a(m.value.note),1)],64)):N("",!0)])])]}),_:1},8,["visible","closable","close-on-escape"])]))}}),er=en(_s,[["__scopeId","data-v-6f36546d"]]),nr={class:"panel form"},tr={class:"toolbar"},lr={key:0,class:"actions"},ar={key:0},or={key:1,class:"assignment-workspace"},ir={class:"department-tree-panel"},sr={key:0,role:"status"},rr={key:1,role:"alert"},ur={key:2,"aria-label":"Cây bộ phận theo loại lịch"},dr=["aria-pressed","disabled","onClick"],cr={key:0,class:"tree-hint"},vr={key:3,class:"tree-unavailable"},hr={class:"assignment-schedule-panel"},mr={key:0,class:"assignment-lock"},pr={key:1,role:"status"},fr={key:2,role:"alert",class:"error"},gr={key:3,class:"department-schedule-type"},yr={key:4,class:"employee-picker"},br={key:0},qr=["checked"],kr=["value"],wr=["checked","disabled","onChange"],Cr={key:1},Tr={class:"actions schedule-actions"},$r=["disabled"],Dr=Ne({__name:"ScheduleAssignmentTab",props:Le({editing:{},busy:{type:Boolean},canCreate:{type:Boolean},canEdit:{type:Boolean},canUpdate:{type:Boolean},canBulk:{type:Boolean},canManual:{type:Boolean},departments:{},treeLoading:{type:Boolean},treeError:{},departmentGroups:{},unclassifiedDepartments:{},loadDepartmentTree:{type:Function},shiftsLoading:{type:Boolean},shiftsError:{},loadManualShifts:{type:Function},eligible:{},name:{type:Function},manualShifts:{},data:{},scheduledDates:{},start:{},administrativeShiftId:{},makePreview:{type:Function},createAssignment:{type:Function}},{bulk:{type:Boolean,required:!0},bulkModifiers:{},selected:{required:!0},selectedModifiers:{},formDepartment:{required:!0},formDepartmentModifiers:{},formSearch:{required:!0},formSearchModifiers:{},scheduleType:{required:!0},scheduleTypeModifiers:{},method:{required:!0},methodModifiers:{},dayPlans:{required:!0},dayPlansModifiers:{},calendarMode:{required:!0},calendarModeModifiers:{},calendarAnchor:{required:!0},calendarAnchorModifiers:{}}),emits:Le(["edit","reload","administrative-created","administrative-busy"],["update:bulk","update:selected","update:formDepartment","update:formSearch","update:scheduleType","update:method","update:dayPlans","update:calendarMode","update:calendarAnchor"]),setup(n,{emit:r}){const c=$(),l=ce(n,"bulk"),t=ce(n,"selected"),v=ce(n,"formDepartment"),u=ce(n,"formSearch"),m=ce(n,"scheduleType"),p=ce(n,"method"),b=ce(n,"dayPlans"),C=ce(n,"calendarMode"),f=ce(n,"calendarAnchor"),I=r,h=n,g=Q(()=>{var z;return((z=h.departmentGroups.flatMap(k=>k.departments).find(k=>k.name===v.value))==null?void 0:z.code)||""}),B=Q(()=>h.manualShifts.some(z=>{var k;return z.active&&((k=z.workType)==null?void 0:k.trim().toUpperCase())==="C"}));return(z,k)=>{var w,M,_,Y;const S=Kn("RouterLink");return o(),s("section",nr,[e("div",tr,[e("h2",null,a(n.editing?"Sửa phân công":"Tạo phân công"),1),n.editing?N("",!0):(o(),s("div",lr,[n.canManual?(o(),$e(ai,{key:0,departments:n.departments,"department-code":((w=n.departments.find(y=>y.name===v.value))==null?void 0:w.code)||"",anchor:f.value,disabled:n.busy,onBusy:k[0]||(k[0]=y=>I("administrative-busy",y)),onSaved:k[1]||(k[1]=y=>{C.value="week",f.value=y,b.value=[],I("reload")})},null,8,["departments","department-code","anchor","disabled"])):N("",!0),n.canUpdate?(o(),$e(S,{key:1,class:"schedule-action-link",to:"/schedules/exchange"},{default:ie(()=>[...k[21]||(k[21]=[P("Đổi ca",-1)])]),_:1})):N("",!0),n.canCreate?(o(),$e(ps,{key:2,disabled:n.busy,onSaved:k[2]||(k[2]=y=>{C.value="month",f.value=`${y.year}-${String(y.month).padStart(2,"0")}-01`,b.value=[],I("administrative-created")}),onBusy:k[3]||(k[3]=y=>I("administrative-busy",y))},null,8,["disabled"])):N("",!0),e("button",{class:ne({chosen:!l.value}),onClick:k[4]||(k[4]=y=>{l.value=!1,t.value=[],p.value="calendar"})}," Cá nhân ",2),n.canBulk?(o(),s("button",{key:3,class:ne({chosen:l.value}),onClick:k[5]||(k[5]=y=>{l.value=!0,t.value=[]})}," Hàng loạt ",2)):N("",!0)]))]),!n.canEdit&&!n.canManual?(o(),s("p",ar,"Bạn không có quyền phân công ca.")):N("",!0),n.canEdit?(o(),s("div",or,[e("aside",ir,[k[24]||(k[24]=e("h3",null,"Bộ phận",-1)),k[25]||(k[25]=e("p",{class:"tree-hint"},"Chọn bộ phận để phân công ca",-1)),n.treeLoading?(o(),s("p",sr,"Đang phân loại bộ phận…")):N("",!0),n.treeError?(o(),s("p",rr,a(n.treeError),1)):N("",!0),n.treeLoading?N("",!0):(o(),s("nav",ur,[(o(!0),s(H,null,X(n.departmentGroups,y=>(o(),s("details",{key:y.type,open:"",class:"department-tree-group"},[e("summary",null,[P(a(y.label)+" ",1),e("span",null,a(y.departments.length),1)]),(o(!0),s(H,null,X(y.departments,K=>(o(),s("button",{key:K.code,type:"button",class:ne({selected:v.value===K.name}),"aria-pressed":v.value===K.name,disabled:n.busy||!!n.editing,onClick:ee=>v.value=K.name},[k[22]||(k[22]=e("i",{class:"pi pi-building","aria-hidden":"true"},null,-1)),e("span",null,[P(a(K.name),1),e("small",null,a(K.code),1)])],10,dr))),128)),y.departments.length?N("",!0):(o(),s("p",cr,"Chưa có bộ phận"))]))),128))])),!n.treeLoading&&n.unclassifiedDepartments.length?(o(),s("div",vr,[k[23]||(k[23]=e("p",null,"Chưa xác định loại lịch hoặc chưa có ca hoạt động:",-1)),(o(!0),s(H,null,X(n.unclassifiedDepartments,y=>(o(),s("small",{key:y.code},a(y.name),1))),128)),e("button",{type:"button",onClick:k[6]||(k[6]=(...y)=>n.loadDepartmentTree&&n.loadDepartmentTree(...y))},"Tải lại")])):N("",!0)]),e("div",hr,[v.value?N("",!0):(o(),s("p",mr,[...k[26]||(k[26]=[e("i",{class:"pi pi-lock","aria-hidden":"true"},null,-1),P(" Chọn bộ phận ở bên trái để mở chức năng chọn ca. ",-1)])])),n.shiftsLoading?(o(),s("p",pr,"Đang tải ca và xác định loại lịch…")):N("",!0),n.shiftsError?(o(),s("p",fr,[P(a(n.shiftsError)+" ",1),e("button",{onClick:k[7]||(k[7]=(...y)=>n.loadManualShifts&&n.loadManualShifts(...y))},"Thử lại")])):N("",!0),v.value&&!n.shiftsLoading&&!n.shiftsError&&n.manualShifts.length?(o(),s("p",gr," Loại lịch của bộ phận: "+a(m.value==="ADMINISTRATIVE"?"Hành chính":"Làm theo ca"),1)):N("",!0),e("h3",null,a(p.value==="calendar"?"Tìm nhân viên trong lịch":"1. Chọn nhân viên · "+t.value.length+" đã chọn"),1),ae(e("input",{"onUpdate:modelValue":k[8]||(k[8]=y=>u.value=y),placeholder:"Tìm mã NV hoặc họ tên","aria-label":"Tìm nhân viên"},null,512),[[Fe,u.value]]),p.value!=="calendar"?(o(),s("div",yr,[l.value?(o(),s("label",br,[e("input",{type:"checkbox",checked:!!n.eligible.length&&n.eligible.every(y=>t.value.includes(y.code)),onChange:k[9]||(k[9]=y=>t.value=n.eligible.every(K=>t.value.includes(K.code))?[]:n.eligible.map(K=>K.code))},null,40,qr),k[27]||(k[27]=P("Chọn tất cả kết quả ",-1))])):N("",!0),(o(!0),s(H,null,X(n.eligible,y=>(o(),s("label",{key:y.code},[l.value?ae((o(),s("input",{key:0,"onUpdate:modelValue":k[10]||(k[10]=K=>t.value=K),type:"checkbox",value:y.code},null,8,kr)),[[et,t.value]]):(o(),s("input",{key:1,type:"radio",name:"employee",checked:t.value.includes(y.code),disabled:!!n.editing,onChange:K=>t.value=[y.code]},null,40,wr)),P(a(n.name(y.code)),1)]))),128)),n.eligible.length?N("",!0):(o(),s("p",Cr,"Không tìm thấy nhân viên."))])):N("",!0),p.value==="calendar"?(o(),$e(er,{key:((M=n.editing)==null?void 0:M.id)||n.start,modelValue:b.value,"onUpdate:modelValue":k[11]||(k[11]=y=>b.value=y),employees:(n.editing?n.eligible.filter(y=>{var K;return y.code===((K=n.editing)==null?void 0:K.employeeId)}):n.eligible).map(y=>({code:y.code,name:y.name,department:String(y.department||"")})),shifts:n.manualShifts,"existing-assignments":n.data.assignments,"create-assignment":n.createAssignment,"can-edit":n.canUpdate&&!n.editing,onEdit:k[12]||(k[12]=y=>c.value=y),"scheduled-dates":n.scheduledDates,"shifts-loading":n.shiftsLoading,"shifts-error":n.shiftsError,onRequestShifts:n.loadManualShifts,"view-mode":C.value,"anchor-date":f.value,"onUpdate:viewMode":k[13]||(k[13]=y=>C.value=y),"onUpdate:anchorDate":k[14]||(k[14]=y=>f.value=y),administrative:m.value==="ADMINISTRATIVE","administrative-shift-id":n.administrativeShiftId,"initial-date":n.start,"fixed-date":(_=n.editing)==null?void 0:_.date,disabled:n.busy||!v.value||m.value==="ADMINISTRATIVE"&&(n.shiftsLoading||!!n.shiftsError||!n.administrativeShiftId)},null,8,["modelValue","employees","shifts","existing-assignments","create-assignment","can-edit","scheduled-dates","shifts-loading","shifts-error","onRequestShifts","view-mode","anchor-date","administrative","administrative-shift-id","initial-date","fixed-date","disabled"])):N("",!0),!n.editing&&n.canCreate?(o(),$e(mi,{key:6,eligible:B.value,"department-code":g.value,anchor:f.value,week:C.value==="week",disabled:n.busy||n.shiftsLoading||!!n.shiftsError,onBusy:k[15]||(k[15]=y=>I("administrative-busy",y)),onSaved:k[16]||(k[16]=y=>{b.value=[],I("reload")})},null,8,["eligible","department-code","anchor","week","disabled"])):N("",!0),e("div",Tr,[e("button",{class:"primary",disabled:n.busy||!v.value||n.shiftsLoading||!!n.shiftsError||!n.manualShifts.length||(p.value==="calendar"?!b.value.length:!t.value.length),onClick:k[17]||(k[17]=(...y)=>n.makePreview&&n.makePreview(...y))}," Xem trước phân công ",8,$r),k[28]||(k[28]=e("span",null,"Không ghi đè lịch âm thầm.",-1))])])])):N("",!0),W(us,{onBusy:k[18]||(k[18]=y=>I("administrative-busy",y)),assignment:c.value,"department-code":((Y=[...n.departmentGroups.flatMap(y=>y.departments),...n.unclassifiedDepartments].find(y=>y.name===v.value))==null?void 0:Y.code)||null,"employee-name":c.value?n.name(c.value.employeeId):"",onClose:k[19]||(k[19]=y=>c.value=void 0),onConfirmed:k[20]||(k[20]=y=>I("reload"))},null,8,["assignment","department-code","employee-name"])])}}}),Ir=en(Dr,[["__scopeId","data-v-6dc663b2"]]),Sr={class:"toolbar"},Nr={class:"actions"},xr={class:"actions"},Er=["onClick"],Vr={key:0,class:"panel empty-state"},Ar={key:0,class:"demo"},Mr={key:0},Lr={key:1,class:"panel month-calendar"},Or={class:"month-heading"},Pr={class:"calendar-employee"},Br={class:"month-shifts"},Ur=["title","onClick"],Fr={class:"assignment-date"},Rr={key:0,class:"unassigned-note"},Hr={key:2,class:"day-calendar"},zr={class:"calendar-employee"},Gr={class:"day-shifts"},Kr=["title","onClick"],jr={class:"shift-symbol"},Xr={key:0,class:"day-unassigned"},Wr=["onClick"],Yr={key:3,class:"panel grid-wrap"},Jr=["title","onClick"],Qr=["title","disabled","onClick"],Zr={key:2},_r={key:4,class:"agenda"},eu=["onClick"],nu=Ne({__name:"ScheduleCalendarTab",props:Le({employees:{},visibleEmployees:{},groupByDepartment:{type:Boolean},dates:{},today:{},shifts:{},canCreate:{type:Boolean},employeeAssignments:{type:Function},cell:{type:Function},matches:{type:Function},fmt:{type:Function},name:{type:Function},shiftName:{type:Function},symbol:{type:Function},label:{type:Function},pending:{type:Function}},{view:{required:!0},viewModifiers:{},anchor:{required:!0},anchorModifiers:{}}),emits:Le(["move","open"],["update:view","update:anchor"]),setup(n,{emit:r}){const c=ce(n,"view"),l=ce(n,"anchor"),t=n,v=r,u=["T2","T3","T4","T5","T6","T7","CN"];function m(C){return C?C.status==="OFF"?"OFF":C.status==="LEAVE"?C.shiftSymbol||C.shiftId||"NP":t.symbol(C)||"—":"—"}const p=Q(()=>{if(!t.groupByDepartment)return[{department:"",employees:t.visibleEmployees}];const C=new Map;for(const f of t.visibleEmployees){const I=f.department||"Chưa có bộ phận",h=C.get(I)||[];h.push(f),C.set(I,h)}return[...C.entries()].sort(([f],[I])=>f.localeCompare(I,"vi")).map(([f,I])=>({department:f,employees:I.sort((h,g)=>h.name.localeCompare(g.name,"vi"))}))});function b(C){if(!C)return"unassigned";const f="employeeId"in C?C:void 0;if((f==null?void 0:f.status)==="OFF"||(f==null?void 0:f.shiftId)==="OFF"||C.id==="OFF")return"off";if((f==null?void 0:f.status)==="LEAVE")return"leave";const I="employeeId"in C?t.shifts.find(k=>k.id===C.shiftId):C,h=String((I==null?void 0:I.code)||(f==null?void 0:f.shiftSymbol)||(f==null?void 0:f.shiftId)||"").toUpperCase(),g=String((I==null?void 0:I.name)||(f==null?void 0:f.shiftName)||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();if((f==null?void 0:f.scheduleType)==="ADMINISTRATIVE"||(I==null?void 0:I.scheduleType)==="ADMINISTRATIVE"||["D","HC","ADMINISTRATIVE"].includes(h)||g.includes("hanh chinh"))return"administrative";if(h.endsWith("XX")||g.includes("tuy chon")||g.includes("linh hoat")||g.includes("flex"))return"flexible";if(h==="M"||g.includes("sang")||g.includes("morning"))return"morning";if(h==="E"||g.includes("chieu")||g.includes("afternoon"))return"afternoon";if(h==="N"||g.includes("toi")||g.includes("dem")||g.includes("night"))return"night";const B=(f==null?void 0:f.startTime)||(I==null?void 0:I.startTime)||"",z=Number(B.slice(0,2));return B&&Number.isFinite(z)?z<5||z>=18?"night":z<11?"morning":"afternoon":"unassigned"}return(C,f)=>(o(),s(H,null,[e("div",Sr,[e("div",Nr,[e("button",{"aria-label":"Kỳ trước",onClick:f[0]||(f[0]=I=>v("move",-1))},"‹"),e("button",{onClick:f[1]||(f[1]=I=>l.value=n.today)},"Hôm nay"),e("button",{"aria-label":"Kỳ sau",onClick:f[2]||(f[2]=I=>v("move",1))},"›"),e("strong",null,a(n.fmt(n.dates[0]))+" – "+a(n.fmt(n.dates[n.dates.length-1])),1)]),e("div",xr,[(o(),s(H,null,X([{id:"day",name:"Ngày"},{id:"week",name:"Tuần"},{id:"month",name:"Tháng"}],I=>e("button",{key:I.id,class:ne({chosen:c.value===I.id}),onClick:h=>c.value=I.id},a(I.name),11,Er)),64))])]),f[7]||(f[7]=ll('<div class="legend"><span class="shift-legend-item shift-tone--morning"><i></i>Ca sáng</span><span class="shift-legend-item shift-tone--afternoon"><i></i>Ca chiều</span><span class="shift-legend-item shift-tone--flexible"><i></i>Ca tùy chọn</span><span class="shift-legend-item shift-tone--night"><i></i>Ca tối</span><span class="shift-legend-item shift-tone--off"><i></i>OFF</span><span class="shift-legend-item shift-tone--administrative"><i></i>Hành chính</span><span class="shift-legend-item shift-tone--leave"><i></i>Nghỉ phép</span><span>↔ Chờ đổi ca</span></div>',1)),n.visibleEmployees.length?(o(),s(H,{key:1},[n.visibleEmployees.some(I=>n.dates.some(h=>n.cell(I.code,h)))?N("",!0):(o(),s("p",Ar," Chưa có lịch làm việc trong khoảng thời gian này. Chọn Phân công ca để lập lịch. ")),(o(!0),s(H,null,X(p.value,I=>(o(),$e(al(n.groupByDepartment?"details":"div"),{key:I.department||"selected-department",class:"department-calendar-group",open:n.groupByDepartment?!0:void 0},{default:ie(()=>[n.groupByDepartment?(o(),s("summary",Mr,[e("strong",null,a(I.department),1),e("small",null,a(I.employees.length)+" nhân viên",1)])):N("",!0),c.value==="month"?(o(),s("section",Lr,[e("div",Or,[f[3]||(f[3]=e("strong",null,"Nhân viên / Bộ phận",-1)),e("strong",null,"Ca được phân công trong tháng · "+a(l.value.slice(0,7)),1)]),(o(!0),s(H,null,X(I.employees,h=>(o(),s("article",{key:h.code,class:"month-row"},[e("div",Pr,[e("strong",null,a(h.name),1),e("small",null,a(h.code),1),e("small",null,a(h.department||"Chưa có bộ phận"),1)]),e("div",Br,[(o(!0),s(H,null,X(n.employeeAssignments(h.code),g=>(o(),s("button",{key:g.id,class:ne(["assignment-chip",`shift-tone--${b(g)}`]),title:n.label(g),onClick:B=>v("open",h.code,g.date)},[e("span",Fr,a(n.fmt(g.date)),1),e("strong",null,a(n.symbol(g)),1)],10,Ur))),128)),n.employeeAssignments(h.code).length?N("",!0):(o(),s("p",Rr," Chưa phân công ca trong tháng "))])]))),128))])):c.value==="day"?(o(),s("section",Hr,[(o(!0),s(H,null,X(I.employees,h=>(o(),s("article",{key:h.code,class:"panel day-employee"},[e("div",zr,[e("strong",null,a(h.name),1),e("small",null,a(h.code)+" · "+a(h.department||"Chưa có bộ phận"),1)]),e("div",Gr,[(o(!0),s(H,null,X(n.employeeAssignments(h.code),g=>(o(),s("button",{key:g.id,title:n.label(g),class:ne(["day-assignment",`shift-tone--${b(g)}`]),onClick:B=>v("open",h.code,g.date)},[e("strong",jr,a(n.symbol(g)),1)],10,Kr))),128)),n.employeeAssignments(h.code).length?N("",!0):(o(),s("div",Xr,[f[4]||(f[4]=e("span",null,"Chưa phân công",-1)),n.canCreate?(o(),s("button",{key:0,onClick:g=>v("open",h.code,n.dates[0])}," + Phân công ca ",8,Wr)):N("",!0)]))])]))),128))])):(o(),s("section",Yr,[e("table",{class:"schedule-grid",style:It({minWidth:240+n.dates.length*88+"px"})},[e("colgroup",null,[f[5]||(f[5]=e("col",{class:"employee-col"},null,-1)),(o(!0),s(H,null,X(n.dates,h=>(o(),s("col",{key:h}))),128))]),e("thead",null,[e("tr",null,[e("th",null,[f[6]||(f[6]=P(" NHÂN VIÊN",-1)),e("small",null,a(I.employees.length)+" nhân viên",1)]),(o(!0),s(H,null,X(n.dates,h=>(o(),s("th",{key:h,class:ne({today:h===n.today,weekend:[0,6].includes(new Date(h+"T12:00:00").getDay())})},[P(a(u[(new Date(h+"T12:00:00").getDay()+6)%7])+" ",1),e("small",null,a(n.fmt(h)),1)],2))),128))])]),e("tbody",null,[(o(!0),s(H,null,X(I.employees,h=>(o(),s("tr",{key:h.code},[e("th",null,[e("strong",null,a(h.name),1),e("small",null,a(h.code)+" · "+a(h.department),1)]),(o(!0),s(H,null,X(n.dates,g=>(o(),s("td",{key:g,class:ne({today:g===n.today,weekend:[0,6].includes(new Date(g+"T12:00:00").getDay())})},[n.employeeAssignments(h.code).some(B=>B.date===g)?(o(!0),s(H,{key:0},X(n.employeeAssignments(h.code).filter(B=>B.date===g),B=>(o(),s("button",{key:B.id,class:ne(["shift-cell",`shift-tone--${b(B)}`]),title:n.label(B),onClick:z=>v("open",h.code,g)},[e("strong",null,a(m(B)),1)],10,Jr))),128)):n.matches(n.cell(h.code,g))?(o(),s("button",{key:1,class:ne(["shift-cell",`shift-tone--${b(n.cell(h.code,g))}`]),title:n.label(n.cell(h.code,g)),disabled:!n.cell(h.code,g)&&!n.canCreate,onClick:B=>v("open",h.code,g)},[e("strong",null,a(m(n.cell(h.code,g))),1)],10,Qr)):(o(),s("span",Zr,"—"))],2))),128))]))),128))])],4)])),c.value==="week"?(o(),s("section",_r,[(o(!0),s(H,null,X(n.dates,h=>(o(),s("article",{key:h,class:"panel"},[e("h3",null,a(n.fmt(h))+" "+a(h===n.today?"· Hôm nay":""),1),(o(!0),s(H,null,X(I.employees.filter(g=>n.matches(n.cell(g.code,h))),g=>(o(),s("button",{key:g.code,class:ne(["agenda-assignment",`shift-tone--${b(n.cell(g.code,h))}`]),onClick:B=>v("open",g.code,h)},[e("strong",null,a(n.name(g.code)),1),e("small",null,a(n.label(n.cell(g.code,h)))+" "+a(n.pending(n.cell(g.code,h))?"↔ Chờ đổi ca":""),1)],10,eu))),128))]))),128))])):N("",!0)]),_:2},1032,["open"]))),128))],64)):(o(),s("div",Vr," Không tìm thấy nhân viên theo bộ lọc. "))],64))}}),tu={class:"tabs","aria-label":"Xếp ca"},lu=Ne({__name:"ScheduleModuleNavigation",props:{items:{},activeKey:{}},setup(n){return(r,c)=>{const l=Kn("RouterLink");return o(),s("nav",tu,[(o(!0),s(H,null,X(n.items,t=>(o(),$e(l,{key:t.key,to:t.key==="calendar"?"/schedules":"/schedules/"+t.key,class:ne({active:n.activeKey===t.key})},{default:ie(()=>[P(a(t.label),1)]),_:2},1032,["to","class"]))),128))])}}}),au=He`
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
`;async function ou(n,r){if(!Number.isInteger(n)||n<2e3||n>2100||!Number.isInteger(r)||r<1||r>12)throw new Error("Tháng/năm báo cáo không hợp lệ.");const{data:c}=await ze.query({query:au,variables:{nam:n,thang:r},fetchPolicy:"no-cache",errorPolicy:"none"}),l=c==null?void 0:c.baoCaoCaLamViecThang;if(!(l!=null&&l.isResults)||!l.data)throw new Error((l==null?void 0:l.message)||"Không thể tải báo cáo ca làm việc.");return{...l.data,cotNgay:[...l.data.cotNgay||[]].sort((t,v)=>t.ngayTrongThang-v.ngayTrongThang),nhanVien:l.data.nhanVien||[]}}const iu={class:"monthly-report"},su={class:"report-toolbar"},ru={class:"report-controls"},uu={key:0,class:"report-status",role:"status"},du={key:1,class:"report-status error",role:"alert"},cu={class:"report-summary"},vu={key:0,class:"outline-controls","aria-label":"Hiển thị nhóm bộ phận"},hu=["disabled"],mu=["disabled"],pu={class:"print-heading"},fu={class:"schedule-sheet"},gu=["title"],yu={class:"department-heading"},bu={colspan:"3",scope:"rowgroup",class:"frozen department-label"},qu=["aria-expanded","aria-label","onClick"],ku={class:"outline-icon","aria-hidden":"true"},wu={class:"department-title"},Cu={class:"department-count"},Tu=["colspan"],$u={class:"frozen ordinal"},Du={class:"frozen employee-code"},Iu={class:"frozen employee-name name"},Su={class:"department"},Nu={class:"position"},xu=["title","onMouseenter"],Eu={key:0},Vu=["colspan"],Au=Ne({__name:"ScheduleReportsTab",setup(n){const r=Gn(),c=$(r.month),l=$(r.year),t=Array.from({length:12},(Y,y)=>({value:y+1,label:"Tháng "+(y+1)})),v=Array.from({length:101},(Y,y)=>({value:2e3+y,label:String(2e3+y)})),u=$(),m=$(!1),p=$(""),b=$(null),C=$(),f=$(new Set);let I=0;async function h(){const Y=++I;m.value=!0,p.value="",u.value=void 0,f.value=new Set;try{const y=await ou(l.value,c.value);Y===I&&(u.value=y)}catch(y){Y===I&&(p.value=Te(y))}finally{Y===I&&(m.value=!1)}}re([c,l],h,{immediate:!0}),_e(()=>++I);const g=Q(()=>{var Y;return(((Y=u.value)==null?void 0:Y.nhanVien)||[]).map(y=>({...y,days:new Map((y.cacNgay||[]).map(K=>[K.ngayTrongThang,K.giaTri]))}))}),B=Q(()=>{var y,K;const Y=new Map;for(const ee of g.value){const te=(y=ee.maBoPhan)==null?void 0:y.trim(),ke=(K=ee.boPhan)==null?void 0:K.trim(),De=te?`code:${te}`:ke?`name:${ke}`:"unassigned";let le=Y.get(De);le||(le={key:De,label:ke||te||"Chưa có bộ phận",employees:[]},Y.set(De,le)),le.employees.push(ee)}return[...Y.values()]});function z(Y){const y=new Set(f.value);y.has(Y)?y.delete(Y):y.add(Y),f.value=y,b.value=null}function k(){f.value=new Set}function S(){f.value=new Set(B.value.map(Y=>Y.key)),b.value=null}const w=[{key:"al",label:"AL"},{key:"do",label:"DO"},{key:"ph",label:"PH"},{key:"cl",label:"CL"},{key:"ul",label:"UL"},{key:"soNgayCongThucTe",label:"Số ngày công thực tế"},{key:"soNgayCongTieuChuan",label:"Số ngày công tiêu chuẩn"},{key:"soNgayPhep",label:"Số ngày phép"},{key:"soNgayCongHuongLuong",label:"Số ngày công hưởng lương"}];function M(Y){return[0,6].includes(new Date(u.value.nam,u.value.thang-1,Y).getDay())}function _(){if(!C.value||!u.value||m.value)return;const Y=document.createElement("iframe");Y.title="In báo cáo ca làm việc",Y.style.cssText="position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;",Y.onload=()=>{const y=Y.contentWindow;if(!y){Y.remove();return}y.addEventListener("afterprint",()=>Y.remove(),{once:!0}),y.focus(),y.print(),setTimeout(()=>Y.remove(),6e4)},Y.srcdoc='<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Báo cáo ca làm việc</title><style>@page{size:A3 landscape;margin:10mm}body{font-family:Arial,sans-serif;color:#111}h2{font-size:16px}p{font-size:10px}col{width:auto!important}table{width:100%;border-collapse:collapse;table-layout:auto;font-size:7px}th,td{border:1px solid #777;padding:4px 2px;text-align:center}th{background:#eee}thead{display:table-header-group}tr{break-inside:avoid}.name,.department,.position{text-align:left}small{display:block}.employee-name{min-width:90px}.department-heading th{background:#e2efda;text-align:left}.department-toggle{border:0;background:transparent;font:inherit;color:inherit;text-align:left}.outline-icon{display:none}.department-count{margin-left:8px;font-weight:normal}.employee-row{display:table-row!important}</style></head><body>'+C.value.innerHTML+"</body></html>",document.body.appendChild(Y)}return(Y,y)=>(o(),s("section",iu,[e("div",su,[y[5]||(y[5]=e("div",null,[e("h2",null,"Báo cáo ca làm việc tháng"),e("p",null,"Chọn tháng và năm để xem lịch và tổng công.")],-1)),e("div",ru,[e("label",null,[y[3]||(y[3]=P("Tháng",-1)),W(O(cn),{modelValue:c.value,"onUpdate:modelValue":y[0]||(y[0]=K=>c.value=K),options:O(t),"option-label":"label","option-value":"value"},null,8,["modelValue","options"])]),e("label",null,[y[4]||(y[4]=P("Năm",-1)),W(O(cn),{modelValue:l.value,"onUpdate:modelValue":y[1]||(y[1]=K=>l.value=K),options:O(v),"option-label":"label","option-value":"value",filter:""},null,8,["modelValue","options"])]),W(ue,{label:"In báo cáo",icon:"pi pi-print",outlined:"",disabled:m.value||!u.value||!g.value.length,onClick:_},null,8,["disabled"])])]),m.value?(o(),s("div",uu,[y[6]||(y[6]=e("i",{class:"pi pi-spin pi-spinner"},null,-1)),P(" Đang tải báo cáo tháng "+a(c.value)+"/"+a(l.value)+"... ",1)])):p.value?(o(),s("div",du,[P(a(p.value)+" ",1),W(ue,{label:"Thử lại",text:"",onClick:h})])):u.value?(o(),s(H,{key:2},[e("div",cu,[e("span",null," Tháng "+a(u.value.thang)+"/"+a(u.value.nam)+" · "+a(u.value.soNgayTrongThang)+" ngày · "+a(g.value.length)+" nhân viên · "+a(B.value.length)+" bộ phận ",1),g.value.length?(o(),s("div",vu,[e("button",{type:"button",disabled:!f.value.size,onClick:k},[...y[7]||(y[7]=[e("i",{class:"pi pi-plus","aria-hidden":"true"},null,-1),P(" Mở tất cả ",-1)])],8,hu),e("button",{type:"button",disabled:f.value.size===B.value.length,onClick:S},[...y[8]||(y[8]=[e("i",{class:"pi pi-minus","aria-hidden":"true"},null,-1),P(" Thu gọn tất cả ",-1)])],8,mu)])):N("",!0)]),e("div",{class:"sheet-scroll",onMouseleave:y[2]||(y[2]=K=>b.value=null)},[e("div",{ref_key:"printable",ref:C},[e("div",pu,[e("h2",null,"Báo cáo ca làm việc tháng "+a(u.value.thang)+"/"+a(u.value.nam),1),e("p",null,a(g.value.length)+" nhân viên",1)]),e("table",fu,[e("colgroup",null,[y[9]||(y[9]=e("col",{style:{width:"44px"}},null,-1)),y[10]||(y[10]=e("col",{style:{width:"90px"}},null,-1)),y[11]||(y[11]=e("col",{style:{width:"180px"}},null,-1)),y[12]||(y[12]=e("col",{style:{width:"140px"}},null,-1)),y[13]||(y[13]=e("col",{style:{width:"140px"}},null,-1)),(o(!0),s(H,null,X(u.value.cotNgay,K=>(o(),s("col",{key:K.ngayTrongThang,style:{width:"44px"}}))),128)),(o(),s(H,null,X(w,K=>e("col",{key:K.key,style:It({width:K.key.startsWith("soNgay")?"110px":"56px"})},null,4)),64))]),e("thead",null,[e("tr",null,[y[14]||(y[14]=e("th",{class:"frozen ordinal"},"TT",-1)),y[15]||(y[15]=e("th",{class:"frozen employee-code"},"Mã NV",-1)),y[16]||(y[16]=e("th",{class:"frozen employee-name"},"Họ và tên",-1)),y[17]||(y[17]=e("th",null,"Bộ phận",-1)),y[18]||(y[18]=e("th",null,"Chức vụ",-1)),(o(!0),s(H,null,X(u.value.cotNgay,K=>(o(),s("th",{key:K.ngayTrongThang,title:K.ngay,class:ne({weekend:M(K.ngayTrongThang),highlight:b.value===K.ngayTrongThang})},a(String(K.ngayTrongThang).padStart(2,"0")),11,gu))),128)),(o(),s(H,null,X(w,K=>e("th",{key:K.key,class:"total"},a(K.label),1)),64))])]),(o(!0),s(H,null,X(B.value,K=>(o(),s("tbody",{key:K.key},[e("tr",yu,[e("th",bu,[e("button",{type:"button",class:"department-toggle","aria-expanded":!f.value.has(K.key),"aria-label":`${f.value.has(K.key)?"Mở":"Thu gọn"} bộ phận ${K.label}`,onClick:ee=>z(K.key)},[e("span",ku,a(f.value.has(K.key)?"+":"−"),1),e("span",wu,a(K.label),1),e("span",Cu,a(K.employees.length)+" NV",1)],8,qu)]),e("th",{colspan:2+u.value.cotNgay.length+w.length,class:"department-fill"},null,8,Tu)]),(o(!0),s(H,null,X(K.employees,ee=>ae((o(),s("tr",{key:ee.maNhanVien,class:"employee-row"},[e("td",$u,a(ee.tt),1),e("td",Du,a(ee.maNhanVien),1),e("td",Iu,a(ee.hoVaTen),1),e("td",Su,a(ee.boPhan||ee.maBoPhan||"—"),1),e("td",Nu,a(ee.chucVu||ee.maChucVu||"—"),1),(o(!0),s(H,null,X(u.value.cotNgay,te=>(o(),s("td",{key:te.ngayTrongThang,class:ne({weekend:M(te.ngayTrongThang),highlight:b.value===te.ngayTrongThang}),title:ee.hoVaTen+" · "+te.ngay+" · "+(ee.days.get(te.ngayTrongThang)||"Chưa phân công"),onMouseenter:ke=>b.value=te.ngayTrongThang},a(ee.days.get(te.ngayTrongThang)||""),43,xu))),128)),(o(),s(H,null,X(w,te=>e("td",{key:te.key,class:"total"},a(ee[te.key]??0),1)),64))])),[[ol,!f.value.has(K.key)]])),128))]))),128)),g.value.length?N("",!0):(o(),s("tbody",Eu,[e("tr",null,[e("td",{colspan:5+u.value.cotNgay.length+w.length,class:"empty"}," Chưa có dữ liệu báo cáo trong tháng này. ",8,Vu)])]))])],512)],32)],64)):N("",!0)]))}}),Mu=en(Au,[["__scopeId","data-v-4fb17054"]]),Lu={class:"panel form"},Ou={class:"toolbar"},Pu={class:"actions"},Bu={class:"table-scroll"},Uu={class:"report"},Fu=["onClick"],Ru={key:0},Hu=Ne({__name:"ScheduleSwapsTab",props:Le({rows:{},canApprove:{type:Boolean},canCreate:{type:Boolean},assignmentLabel:{type:Function},shiftName:{type:Function}},{tab:{required:!0},tabModifiers:{}}),emits:Le(["create","detail"],["update:tab"]),setup(n,{emit:r}){const c=ce(n,"tab"),l=r,t={PENDING:"Chờ duyệt",APPROVED:"Đã duyệt",REJECTED:"Từ chối",CANCELLED:"Đã hủy"};return(v,u)=>(o(),s("section",Lu,[e("div",Ou,[e("div",Pu,[e("button",{class:ne({chosen:c.value==="ALL"}),onClick:u[0]||(u[0]=m=>c.value="ALL")},"Yêu cầu",2),n.canApprove?(o(),s("button",{key:0,class:ne({chosen:c.value==="PENDING"}),onClick:u[1]||(u[1]=m=>c.value="PENDING")}," Chờ tôi duyệt ",2)):N("",!0),e("button",{class:ne({chosen:c.value==="DONE"}),onClick:u[2]||(u[2]=m=>c.value="DONE")},"Đã xử lý",2)]),n.canCreate?(o(),s("button",{key:0,class:"primary",onClick:u[3]||(u[3]=m=>l("create"))},"+ Tạo yêu cầu")):N("",!0)]),e("div",Bu,[e("table",Uu,[u[5]||(u[5]=e("thead",null,[e("tr",null,[e("th",null,"Mã yêu cầu"),e("th",null,"Ca hiện tại"),e("th",null,"Đổi với / ca sau đổi"),e("th",null,"Lý do"),e("th",null,"Ngày gửi"),e("th",null,"Trạng thái"),e("th",null,"Thao tác")])],-1)),e("tbody",null,[(o(!0),s(H,null,X(n.rows,m=>(o(),s("tr",{key:m.id},[e("td",null,a(m.code),1),e("td",null,a(n.assignmentLabel(m.assignmentId)),1),e("td",null,a(m.targetAssignmentId?n.assignmentLabel(m.targetAssignmentId):n.shiftName(m.shiftId)),1),e("td",null,a(m.reason),1),e("td",null,a(new Date(m.createdAt).toLocaleString("vi-VN")),1),e("td",null,a(t[m.status]),1),e("td",null,[e("button",{onClick:p=>l("detail",m)},"Xem",8,Fu)])]))),128)),n.rows.length?N("",!0):(o(),s("tr",Ru,[...u[4]||(u[4]=[e("td",{colspan:"7",class:"empty-state"},"Không có yêu cầu trong trạng thái này.",-1)])]))])])])]))}}),zu={class:"panel form"},Gu={class:"toolbar"},Ku={key:0,class:"empty-state"},ju={class:"toolbar"},Xu={class:"pattern"},Wu={class:"actions"},Yu=["onClick"],Ju=["onClick"],Qu=["onClick"],Zu=["disabled","onClick"],_u=["onClick"],ed=Ne({__name:"ScheduleTemplatesTab",props:{templates:{},shifts:{},departments:{},busy:{type:Boolean},canCreate:{type:Boolean},canEdit:{type:Boolean},canBulk:{type:Boolean}},emits:["create","open","toggle","apply"],setup(n,{emit:r}){const c=r;return(l,t)=>(o(),s("section",zu,[e("div",Gu,[t[1]||(t[1]=e("div",null,[e("h2",null,"Mẫu lịch tái sử dụng"),e("p",null,"Mẫu chỉ trở thành lịch thực tế khi được áp dụng.")],-1)),n.canCreate?(o(),s("button",{key:0,class:"primary",onClick:t[0]||(t[0]=v=>c("create"))},"+ Tạo mẫu")):N("",!0)]),n.templates.length?N("",!0):(o(),s("p",Ku," Chưa có mẫu lịch. Tạo mẫu để tái sử dụng khi phân công. ")),(o(!0),s(H,null,X(n.templates,v=>(o(),s("article",{key:v.id,class:"template-card"},[e("div",ju,[e("h3",null,a(v.name),1),e("span",null,a(v.active?"Hoạt động":"Ngừng sử dụng"),1)]),e("p",null,a(v.scheduleType==="ADMINISTRATIVE"?"Hành chính":"Xoay ca")+" · "+a(v.department||"Tất cả bộ phận")+" · "+a(v.kind==="WEEK"?"Tuần":"Chu kỳ "+v.days.length+" ngày"),1),e("div",Xu,[(o(!0),s(H,null,X(v.days,(u,m)=>{var p;return o(),s("span",{key:m},[e("small",null,a(v.kind==="WEEK"?["T2","T3","T4","T5","T6","T7","CN"][m]:m+1),1),P(" "+a(u==="OFF"?"Nghỉ":(p=n.shifts.find(b=>b.id===u))==null?void 0:p.name),1)])}),128))]),e("div",Wu,[e("button",{onClick:u=>c("open",v,!1,!0)},"Xem",8,Yu),n.canEdit?(o(),s("button",{key:0,onClick:u=>c("open",v,!1,!1)},"Sửa",8,Ju)):N("",!0),n.canCreate?(o(),s("button",{key:1,onClick:u=>c("open",v,!0,!1)},"Nhân bản",8,Qu)):N("",!0),n.canEdit?(o(),s("button",{key:2,disabled:n.busy,onClick:u=>c("toggle",v)},a(v.active?"Ngừng sử dụng":"Kích hoạt"),9,Zu)):N("",!0),v.active&&n.canBulk?(o(),s("button",{key:3,onClick:u=>c("apply",v)}," Áp dụng mẫu ",8,_u)):N("",!0)])]))),128))]))}}),Tt=[{id:"HC",code:"D",name:"Ca D · Hành chính",scheduleType:"ADMINISTRATIVE",startTime:"08:00",endTime:"17:00",crossDay:!1,displayColor:"#2563eb",active:!0},{id:"M",code:"M",name:"Ca sáng",scheduleType:"ROTATING",startTime:"06:00",endTime:"14:00",crossDay:!1,displayColor:"#059669",active:!0},{id:"E",code:"E",name:"Ca chiều",scheduleType:"ROTATING",startTime:"14:00",endTime:"22:00",crossDay:!1,displayColor:"#d97706",active:!0},{id:"N",code:"N",name:"Ca đêm",scheduleType:"ROTATING",startTime:"22:00",endTime:"06:00",crossDay:!0,displayColor:"#7c3aed",active:!0}],Vt="hotel-shift-scheduling-v2";let We;function $n(n){if(!it().can("schedules",n))throw new Error("Bạn không có quyền thực hiện thao tác này.")}async function Dn(){if(We)return We;const n=localStorage.getItem(Vt);if(n){We=JSON.parse(n);const c=We.shifts.find(l=>l.id==="HC"||l.code==="HC");return c&&(c.code="D",c.name="Ca D · Hành chính"),We}const r=await pl.list("schedules",{page:1,pageSize:1e3,search:"",filters:{},sortField:"date",sortOrder:1});return We={shifts:structuredClone(Tt),templates:[],swaps:[],history:[],assignments:r.all.map(c=>{const l=Tt.find(t=>`${t.startTime}–${t.endTime}`===c.shift||t.code===c.shift);return{id:c.id,employeeId:String(c.employeeId),date:String(c.date),shiftId:(l==null?void 0:l.id)||"",scheduleType:(l==null?void 0:l.scheduleType)||"ROTATING",status:c.shift==="OFF"?"OFF":["AL","SL"].includes(String(c.shift))?"LEAVE":"SCHEDULED",note:String(c.note||""),revision:1}})},We}function Rn(n){return localStorage.setItem(Vt,JSON.stringify(n)),We=n,structuredClone(n)}function at(n,r){const c=[],l=t=>{const v=n.shifts.find(u=>u.id===t.shiftId);if(!(!v||t.status!=="SCHEDULED"))return[Date.parse(`${t.date}T${t.startTime||v.startTime}:00`),Date.parse(`${t.date}T${t.endTime||v.endTime}:00`)+(t.crossDay??v.crossDay?864e5:0)]};return r.forEach((t,v)=>{for(const u of[...n.assignments.filter(m=>m.id!==t.id),...r.slice(0,v)]){if(t.employeeId!==u.employeeId)continue;const m=l(t),p=l(u);(t.date===u.date||m&&p&&m[0]<p[1]&&p[0]<m[1])&&c.push({row:t,existing:u,reason:u.status==="LEAVE"?"Nhân viên đang nghỉ phép":t.date===u.date?"Đã có phân công trong ngày":"Ca chồng lấn thời gian, có thể qua đêm"})}}),c}const In={load:()=>Tn(async()=>($n("view"),structuredClone(await Dn()))),assign:(n,r=[])=>Tn(async()=>{var v;if($n(n.length>1?"bulk":(v=n[0])!=null&&v.id?"edit":"create"),n.some(u=>Ue(u.date)))throw new Error("Không được phân công ngày trong quá khứ.");const c=await Dn(),l={...c,shifts:[...c.shifts.filter(u=>!r.some(m=>m.id===u.id)),...r]};if(!n.length)throw new Error("Chưa có phân công để lưu.");if(at(l,n).length)throw new Error("Lịch có xung đột. Hãy kiểm tra nhân viên, ngày và ca hiện có.");const t=structuredClone(l);for(const u of n){const m=l.assignments.find(b=>b.id===u.id);if(u.id&&(!m||m.revision!==u.revision))throw new Error("Lịch gốc đã thay đổi. Vui lòng tải lại.");if(u.status==="SCHEDULED"&&!l.shifts.some(b=>b.id===u.shiftId&&b.active&&b.scheduleType===u.scheduleType))throw new Error("Ca không hoạt động hoặc không phù hợp loại lịch.");const p={...u,id:u.id||crypto.randomUUID(),revision:((m==null?void 0:m.revision)||0)+1};t.assignments=[...t.assignments.filter(b=>b.id!==p.id),p],t.history.push({assignmentId:p.id,date:new Date().toISOString(),action:m?"Sửa phân công":"Tạo phân công"})}return Rn(t)}),template:n=>Tn(async()=>{$n(n.id?"edit":"create");const r=structuredClone(await Dn());if(!n.name.trim()||!n.days.length||n.kind==="WEEK"&&n.days.length!==7)throw new Error("Nhập tên mẫu và cấu hình đầy đủ các ngày.");if(n.days.some(l=>l!=="OFF"&&!r.shifts.some(t=>t.id===l&&t.active&&t.scheduleType===n.scheduleType)))throw new Error("Mẫu có ca không hợp lệ.");const c={...n,id:n.id||crypto.randomUUID()};return r.templates=[...r.templates.filter(l=>l.id!==c.id),c],Rn(r)}),request:n=>Tn(async()=>{$n("create");const r=structuredClone(await Dn()),c=r.assignments.find(t=>t.id===n.assignmentId),l=r.assignments.find(t=>t.id===n.targetAssignmentId);if(!c||c.status!=="SCHEDULED"||!n.reason.trim())throw new Error("Chọn ca đã phân công và nhập lý do.");if(n.targetAssignmentId&&(!l||l.employeeId===c.employeeId||l.status!=="SCHEDULED"))throw new Error("Chọn ca của nhân viên khác.");if(!l&&!r.shifts.some(t=>t.id===n.shiftId&&t.active))throw new Error("Chọn ca muốn đổi.");if(r.swaps.some(t=>t.status==="PENDING"&&[t.assignmentId,t.targetAssignmentId].some(v=>v&&[c.id,l==null?void 0:l.id].includes(v))))throw new Error("Ca đã có yêu cầu chờ duyệt.");return r.swaps.push({...n,id:crypto.randomUUID(),code:"DC"+String(r.swaps.length+1).padStart(5,"0"),status:"PENDING",createdAt:new Date().toISOString(),sourceSnapshot:{...c},targetSnapshot:l?{...l}:void 0,sourceRevision:c.revision,targetRevision:(l==null?void 0:l.revision)||0,decision:""}),Rn(r)}),decide:(n,r,c)=>Tn(async()=>{$n(r?"approve":"reject");const l=structuredClone(await Dn()),t=l.swaps.find(v=>v.id===n);if(!t||t.status!=="PENDING")throw new Error("Yêu cầu đã xử lý hoặc không tồn tại.");if(!r&&!c.trim())throw new Error("Nhập lý do từ chối.");if(r){const v=l.assignments.find(C=>C.id===t.assignmentId),u=l.assignments.find(C=>C.id===t.targetAssignmentId);if(!v||v.revision!==t.sourceRevision||t.targetAssignmentId&&(!u||u.revision!==t.targetRevision))throw new Error("Lịch gốc đã thay đổi; yêu cầu không còn hợp lệ.");const m=[{...v,shiftId:(u==null?void 0:u.shiftId)||t.shiftId,revision:v.revision+1}];u&&m.push({...u,shiftId:v.shiftId,revision:u.revision+1}),m.forEach(C=>{const f=l.shifts.find(I=>I.id===C.shiftId&&I.active);if(!f)throw new Error("Ca không còn hoạt động.");C.scheduleType=f.scheduleType});const p={...l,assignments:l.assignments.filter(C=>!m.some(f=>f.id===C.id))},b=at(p,m);if(b.length)throw new Error(b.map(C=>`${C.row.employeeId} · ${C.row.date}: ${C.row.shiftId} xung đột ${C.existing.shiftId} (${C.reason})`).join(`
`));l.assignments=[...p.assignments,...m],m.forEach(C=>l.history.push({assignmentId:C.id,date:new Date().toISOString(),action:"Duyệt đổi ca "+t.code}))}return t.status=r?"APPROVED":"REJECTED",t.decision=c,Rn(l)})};function nd(n,r,c,l,t){const v=p=>c.scheduleType==="ADMINISTRATIVE"&&new Date(`${p}T12:00:00`).getDay()===0,u=t.filter(p=>!v(p.date)),m=new Set([...l,...u].map(p=>`${p.employeeId}:${p.date}`));for(const p of n)for(const b of r)v(b)||Ue(b)||m.has(`${p.code}:${b}`)||(u.push({employeeId:p.code,date:b,shiftId:c.id,fullTime:!0,note:""}),m.add(`${p.code}:${b}`));return u.sort((p,b)=>p.date.localeCompare(b.date))}function $t(n,r,c){const l=new Map(n.map(t=>[t.code,{...t}]));for(const t of r)c&&t.departmentCode!==c||l.has(t.employeeId)||l.set(t.employeeId,{code:t.employeeId,name:t.employeeName||t.employeeId,department:t.departmentName||"",departmentCode:t.departmentCode||""});return[...l.values()]}const td={class:"shift-module"},ld={class:"page-heading"},ad={key:0,class:"demo"},od={key:1,class:"error",role:"alert"},id={key:2,role:"status"},sd={key:0,class:"panel filters"},rd=["value"],ud=["value"],dd={class:"schedule-filter-fields"},cd=["value"],vd=["value"],hd={class:"schedule-filter-search"},md={class:"schedule-filter-actions"},pd={key:2,class:"schedule-calendar-layout"},fd={class:"department-filter-tree","aria-labelledby":"department-filter-title"},gd={key:0,role:"status"},yd={key:1,role:"alert",class:"error"},bd=["aria-pressed"],qd={"aria-label":"Cây bộ phận theo loại lịch"},kd=["aria-pressed","onClick"],wd={key:0,open:""},Cd=["aria-pressed","onClick"],Td={class:"schedule-calendar-pane"},$d={class:"schedule-filter-toolbar"},Dd=["aria-label"],Id={key:0,class:"schedule-filter-count"},Hd=Ne({__name:"ScheduleListView",setup(n){const r=sl(),c=ul(),l=it(),t=nn(),v={all:$([]),loading:$(!1),error:$(""),async load(){v.loading.value=!0,v.error.value="";try{v.all.value=(await Nt.list(null)).map(d=>({id:d.maNhanVien,code:d.maNhanVien,name:String(d.hoTen||[d.ho,d.tenDem,d.ten].filter(Boolean).join(" ")),department:String(d.tenBoPhan||""),departmentCode:String(d.maBoPhan||""),position:String(d.tenChucVu||""),positionCode:d.maChucVu==null?"":String(d.maChucVu),status:String(d.trangThaiNhanVien??"")}))}catch(d){v.error.value=Te(d)}finally{v.loading.value=!1}}};un(()=>v.load());const u={all:$([]),loading:$(!1),error:$(""),async load(){u.loading.value=!0,u.error.value="";try{u.all.value=await dl()}catch(d){u.error.value=Te(d)}finally{u.loading.value=!1}}};un(()=>u.load());const m=$([]),p=$([]),b=$(!1),C=$("");let f=0;async function I(){const d=++f;b.value=!0,C.value="";try{const i=await cl(u.all.value);if(d!==f)return;m.value=i.groups,p.value=i.unavailable}catch(i){d===f&&(C.value=Te(i))}finally{d===f&&(b.value=!1)}}re(()=>u.all.value,()=>{I()});const h=$({shifts:[],assignments:[],templates:[],swaps:[],history:[]}),g=$([]),B=$(!1),z=$(!1),k=$(""),S=$(!1),w=[{key:"assign",label:"Phân công ca"},{key:"reports",label:"Báo cáo lịch làm việc"}],M=Q(()=>String(r.meta.schedulePage||"assign")),_=Q(()=>{var d;return M.value==="exchange"?"Đổi ca":(d=w.find(i=>i.key===M.value))==null?void 0:d.label});function Y(d){return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}const y=Y(new Date),K=$(y),ee=$("week");function te(d,i){const F=[],R=new Date(d+"T12:00:00");for(;Y(R)<=i&&F.length<367;)F.push(Y(R)),R.setDate(R.getDate()+1);return F}const ke=Q(()=>xn(K.value,ee.value)),De=Q(()=>te(ke.value.from,ke.value.to));function le(d){const i=new Date(K.value+"T12:00:00");ee.value==="month"?(i.setDate(1),i.setMonth(i.getMonth()+d)):i.setDate(i.getDate()+d*(ee.value==="week"?7:1)),K.value=Y(i)}function se(d){return new Date(d+"T12:00:00").toLocaleDateString("vi-VN")}const de=$(""),ve=$(""),pe=$(""),xe=$(""),Ee=$(""),Ae=$(""),Oe=$(!1),me=rl({employee:"",type:"",shiftFilter:"",status:"",search:""}),U=Q(()=>[de.value,ve.value,pe.value,xe.value,Ee.value,Ae.value].filter(d=>d.trim()).length);function D(){Object.assign(me,{employee:ve.value,type:pe.value,shiftFilter:xe.value,status:Ee.value,search:Ae.value}),Oe.value=!0}function we(){ve.value=me.employee,pe.value=me.type,xe.value=me.shiftFilter,Ee.value=me.status,Ae.value=me.search.trim(),Oe.value=!1}function V(){de.value="",ve.value="",pe.value="",xe.value="",Ee.value="",Ae.value="",Object.assign(me,{employee:"",type:"",shiftFilter:"",status:"",search:""}),Oe.value=!1}const x=Q(()=>u.all.value.map(d=>d.name)),T=Q(()=>$t(v.all.value.map(d=>({code:d.code,name:d.name,department:String(d.department||""),departmentCode:String(d.departmentCode||"")})),h.value.assignments).filter(d=>(!de.value||d.department===de.value)&&(!ve.value||d.code===ve.value)&&`${d.code} ${d.name}`.toLocaleLowerCase().includes(Ae.value.toLocaleLowerCase())));function A(d){const i=v.all.value.find(F=>F.code===d);return i?`${i.code} · ${i.name}`:d}function L(d){var i;return((i=v.all.value.find(F=>F.code===d))==null?void 0:i.name)||d}function E(d){if(d==="OFF")return"Nghỉ";const i=h.value.shifts.find(F=>F.id===d);return i?`${i.name} · ${i.startTime}–${i.endTime}${i.crossDay?" (+1 ngày)":""}`:"⚠ Ca chưa có trong danh mục"}function G(d){return h.value.assignments.filter(i=>i.employeeId===d&&De.value.includes(i.date)&&fe(i)).sort((i,F)=>i.date.localeCompare(F.date)||(i.startTime||"").localeCompare(F.startTime||""))}function j(d){var i;return d.shiftSymbol||((i=h.value.shifts.find(F=>F.id===d.shiftId))==null?void 0:i.code)||d.shiftId}function Z(d,i){return h.value.assignments.find(F=>F.employeeId===d&&F.date===i)}function he(d){var i;return d?d.status==="OFF"?"Nghỉ":d.status==="LEAVE"?"Nghỉ phép":(d.startTime&&d.endTime?`${d.shiftName||((i=h.value.shifts.find(F=>F.id===d.shiftId))==null?void 0:i.name)||d.shiftId} · ${d.startTime}–${d.endTime}${d.crossDay?" (+1 ngày)":""}`:E(d.shiftId))+(d.fullTime===!1?" · 1/2 ca":" · Cả ca"):"Chưa phân công"}function fe(d){return(!pe.value||(d==null?void 0:d.scheduleType)===pe.value)&&(!xe.value||(d==null?void 0:d.shiftId)===xe.value)&&(!Ee.value||((d==null?void 0:d.status)||"UNASSIGNED")===Ee.value)}const Ye=Q(()=>T.value.filter(d=>De.value.some(i=>fe(Z(d.code,i))))),je=d=>!!d&&h.value.swaps.some(i=>i.status==="PENDING"&&[i.assignmentId,i.targetAssignmentId].includes(d.id));let tn=0;async function ln(){const d=++tn;if(M.value==="exchange"){B.value=!1,k.value="";return}B.value=!0,k.value="";try{if(M.value==="calendar"){const i=await Sn(ke.value.from,ke.value.to);if(d!==tn)return;h.value={...h.value,...i}}else if(M.value==="assign"){const i=await Sn(Ze.value.start,Ze.value.end);if(d!==tn)return;h.value={...h.value,...i}}else{const i=await In.load();if(d!==tn)return;h.value=i}}catch(i){d===tn&&(k.value=Te(i))}finally{d===tn&&(B.value=!1)}}un(ln);let jn=0;async function Xn(){if(M.value!=="assign")return;const d=++jn,{start:i,end:F}=Zn.value;try{const R=await kl(i,F);d===jn&&M.value==="assign"&&(g.value=R)}catch(R){d===jn&&(k.value=Te(R))}}un(Xn),re([M,()=>ke.value.from,()=>ke.value.to],([d])=>{d==="calendar"&&ln()}),re(M,()=>{M.value!=="calendar"&&ln()});async function En(d){if(z.value)return!1;z.value=!0,k.value="";try{return h.value=await d(),S.value=!1,t.success("success"),!0}catch(i){return k.value=Te(i),!1}finally{z.value=!1}}Dt(()=>!S.value||window.confirm("Có thay đổi chưa lưu. Bạn muốn rời màn hình?")),il(()=>!S.value||window.confirm("Có thay đổi chưa lưu. Bạn muốn rời màn hình?"));const rt=d=>{S.value&&d.preventDefault()};window.addEventListener("beforeunload",rt),_e(()=>window.removeEventListener("beforeunload",rt));const an=$();function ut(d){z.value||!l.can("schedules","edit")||(an.value={...d,scheduleType:ye.value})}async function At(){an.value=void 0,await on()}const Vn=$(),Wn=$(!1),dt=$(!1);function Mt(d,i){Z(d,i)||l.can("schedules","create")&&c.push({path:"/schedules/assign",query:{employee:d,date:i}})}const Je=$(!1),ge=$(""),Pe=$([]),Yn=$(""),ye=$("ROTATING"),Re=$(y),Qe=$(y),vn=$(""),Me=$("calendar"),hn=$(Array(7).fill("OFF")),mn=$(""),Jn=$(""),be=$(),Be=$([]),pn=$(!1),Ce=$([]),Ge=$([]),fn=$(!1),An=$("");let gn=0;async function Qn(){var F,R;const d=++gn;fn.value=!0,An.value="",Ge.value=[];const i=((F=u.all.value.find(J=>J.name===ge.value))==null?void 0:F.code)||null;if(!i){fn.value=!1;return}try{const[J,q]=await Promise.all([st(i,ye.value),Sn(Ze.value.start,Ze.value.end)]);if(d!==gn)return;h.value.assignments=q.assignments,Ge.value=J.filter(Ie=>Ie.workType!=="0"),be.value||(ye.value=((R=J[0])==null?void 0:R.scheduleType)||"ROTATING"),h.value.shifts=[...h.value.shifts.filter(Ie=>!J.some(qe=>qe.id===Ie.id)),...J],!be.value&&ye.value==="ADMINISTRATIVE"&&bn()}catch(J){d===gn&&(An.value=Te(J))}finally{d===gn&&(fn.value=!1)}}async function Lt(d){var Ie;if(z.value||!l.can("schedules","create"))throw new Error("Bạn không có quyền tạo phân công ca hoặc hệ thống đang bận.");if(Ue(d.date))throw new Error("Không được phân công ngày trong quá khứ.");const i=(Ie=u.all.value.find(qe=>qe.name===ge.value))==null?void 0:Ie.code,F=g.value.find(qe=>qe.maNhanVien===d.employeeId),R=v.all.value.find(qe=>qe.code===d.employeeId),J=Ge.value.find(qe=>qe.id===d.shiftId&&qe.active&&qe.workType!=="0");if(!i||!Mn.value.some(qe=>qe.code===d.employeeId)||!J)throw new Error("Nhân viên, bộ phận hoặc ca làm việc không hợp lệ.");if(h.value.assignments.some(qe=>qe.employeeId===d.employeeId&&qe.date===d.date))throw new Error("Nhân viên đã có phân công trong ngày này. Vui lòng tải lại lịch.");const q={maBoPhan:i,maChucVu:(F==null?void 0:F.maChucVu)||(R!=null&&R.positionCode?String(R.positionCode):null),maNhanVien:d.employeeId,ngayLamViec:d.date+"T00:00:00+07:00",maCa:d.shiftId,gioBatDau:d.startTime?zn(d.startTime):null,gioKetThuc:d.endTime?zn(d.endTime):null,ghiChu:d.note.trim()||null};z.value=!0;try{const qe=await wl(q);Ce.value=Ce.value.filter(Cn=>Cn.employeeId!==d.employeeId||Cn.date!==d.date),t.success(qe.message||"Tạo phân công ca thành công."),await on()}finally{z.value=!1}}async function on(){await ln(),await Qn(),await Xn()}re(ge,()=>{++gn,Ge.value=[],fn.value=!1,An.value="",be.value||(Ce.value=[])}),re(Ce,()=>{S.value=!0,Be.value=[]},{deep:!0});const Mn=Q(()=>{var F;const d=((F=u.all.value.find(R=>R.name===ge.value))==null?void 0:F.code)||"",i=g.value.filter(R=>!ge.value||R.maBoPhan===d||R.tenBoPhan===ge.value).map(R=>({code:R.maNhanVien,name:R.hoTen,department:R.tenBoPhan||""}));for(const R of v.all.value.filter(J=>J.department===ge.value))i.some(J=>J.code===R.code)||i.push({code:R.code,name:R.name,department:String(R.department||"")});return $t(i,h.value.assignments,d)}),Ot=Q(()=>(be.value?v.all.value.filter(i=>{var F;return i.code===((F=be.value)==null?void 0:F.employeeId)}).map(i=>({code:i.code,name:i.name,department:String(i.department||"")})):Mn.value).filter(i=>`${i.code} ${i.name}`.toLowerCase().includes(Yn.value.toLowerCase())));function ct(){var d;return((d=Ge.value[0])==null?void 0:d.scheduleType)||"ROTATING"}const vt=Q(()=>Ge.value.filter(d=>d.active&&d.scheduleType===ye.value)),sn=$("week"),yn=$(y),Ze=Q(()=>{const d=new Date(yn.value+"T12:00:00");sn.value==="week"?d.setDate(d.getDate()-(d.getDay()+6)%7):d.setDate(1);const i=new Date(d);return sn.value==="week"?i.setDate(i.getDate()+6):i.setMonth(i.getMonth()+1,0),{start:Y(d),end:Y(i)}}),Zn=Q(()=>Ze.value);re([M,()=>Zn.value.start,()=>Zn.value.end],([d])=>{d==="assign"&&Xn()});function bn(d=!1){const i=Ge.value.find(R=>R.active&&R.scheduleType==="ADMINISTRATIVE");if(!ge.value||!i){d&&(Ce.value=[]);return}const F=Mn.value;Ce.value=nd(F,te(Ze.value.start,Ze.value.end),i,h.value.assignments,d?[]:Ce.value).filter(R=>!g.value.some(J=>J.maNhanVien===R.employeeId&&J.danhSachNgayXepCa.includes(R.date)))}re([Pe,ye,Re,Qe,vn,Me,hn,mn,Jn,Je],()=>{S.value=!0,Be.value=[]},{deep:!0}),re(ye,()=>{vn.value="",mn.value="",hn.value=Array(7).fill("OFF"),be.value||(ye.value==="ADMINISTRATIVE"?bn(!0):Ce.value=[])}),re(ge,()=>{be.value||(Pe.value=[]),mn.value="",be.value||(ye.value=ct()),!be.value&&ye.value==="ADMINISTRATIVE"&&bn(!0)}),re([ge,sn,yn,()=>u.all.value],()=>{M.value==="assign"&&(ge.value?Qn():ln())}),re(()=>g.value,()=>{!be.value&&ye.value==="ADMINISTRATIVE"&&bn()});const Pt=Q(()=>g.value.map(d=>({employeeId:d.maNhanVien,dates:d.danhSachNgayXepCa})));function _n(){var i,F;be.value=void 0,Ce.value=[],Me.value="calendar",Je.value=!1,ge.value="",ye.value="ROTATING",Pe.value=r.query.employee?[String(r.query.employee)]:[],Re.value=String(r.query.date||y),Qe.value=Re.value,sn.value="week",yn.value=Re.value;const d=h.value.assignments.find(R=>R.id===r.query.edit);if(d)be.value=d,Pe.value=[d.employeeId],ge.value=String(((i=v.all.value.find(R=>R.code===d.employeeId))==null?void 0:i.department)||""),ye.value=d.scheduleType,Re.value=Qe.value=d.date,Jn.value=d.note,setTimeout(()=>{vn.value=d.status==="OFF"?"OFF":d.shiftId,Ce.value=[{employeeId:d.employeeId,date:d.date,shiftId:vn.value,fullTime:d.fullTime!==!1,note:d.note,startTime:d.startTime,endTime:d.endTime,crossDay:d.crossDay}],S.value=!1},0);else if(Pe.value.length){const R=Pe.value[0];ge.value=String(((F=v.all.value.find(J=>J.code===R))==null?void 0:F.department)||""),ye.value=ct(),setTimeout(()=>{Pe.value=[R],S.value=!1},0)}!d&&ye.value==="ADMINISTRATIVE"&&ge.value&&bn(),setTimeout(()=>{S.value=!1},0)}re(()=>r.fullPath,_n),re(()=>h.value.assignments.length,()=>{r.query.edit&&!be.value&&_n()}),un(_n);function Bt(){if(be.value){ut(be.value);return}if(k.value="",Me.value==="calendar"?Ce.value.some(F=>Ue(F.date)):Ue(Re.value)){k.value="Không được phân công ngày trong quá khứ.";return}if(Me.value==="calendar"&&ye.value==="ADMINISTRATIVE"&&Ce.value.some(F=>new Date(`${F.date}T12:00:00`).getDay()===0)){k.value="Không phân công ca hành chính vào Chủ nhật.";return}if(!ge.value){k.value="Chọn bộ phận để xác định loại lịch phân công.";return}if(Me.value!=="calendar"&&(!Pe.value.length||!Je.value&&Pe.value.length!==1)){k.value="Chọn nhân viên cần phân công.";return}if(!Re.value||!Qe.value||Re.value>Qe.value||te(Re.value,Qe.value).length>366){k.value="Khoảng ngày không hợp lệ (tối đa 366 ngày mỗi lần).";return}if(Me.value==="calendar"){if(!Ce.value.length){k.value="Chọn ít nhất một ngày trên lịch và ca cho ngày đó.";return}if(Ce.value.some(R=>!Mn.value.some(J=>J.code===R.employeeId))){k.value="Nhân viên trong phân công không còn tồn tại.";return}const F=Ce.value.map(R=>{var J,q;return{id:((J=be.value)==null?void 0:J.id)||"",employeeId:R.employeeId,date:R.date,shiftId:R.shiftId==="OFF"?"":R.shiftId,scheduleType:ye.value,status:R.shiftId==="OFF"?"OFF":"SCHEDULED",note:R.note,fullTime:R.fullTime,startTime:R.startTime,endTime:R.endTime,crossDay:R.crossDay,revision:((q=be.value)==null?void 0:q.revision)||0}});if(F.some(R=>R.status==="SCHEDULED"&&!vt.value.some(J=>J.id===R.shiftId))){k.value="Ca đã chọn không còn hoạt động hoặc không phù hợp loại lịch. Chọn lại ca.";return}mt(F);return}const d=h.value.templates.find(F=>F.id===mn.value&&F.active);if(Me.value==="template"&&!d){k.value="Chọn mẫu đang hoạt động.";return}const i=[];for(const F of Pe.value)te(Re.value,Qe.value).forEach((R,J)=>{var qe,Cn;const q=(new Date(R+"T12:00:00").getDay()+6)%7;if(ye.value==="ADMINISTRATIVE"&&q===6)return;const Ie=Me.value==="template"&&d?d.days[d.kind==="WEEK"?q:J%d.days.length]:Me.value==="weekly"?hn.value[q]:Me.value==="cycle"?hn.value[J%hn.value.length]:vn.value;i.push({id:((qe=be.value)==null?void 0:qe.id)||"",employeeId:F,date:R,shiftId:Ie==="OFF"?"":Ie,scheduleType:ye.value,status:Ie==="OFF"?"OFF":"SCHEDULED",note:Jn.value,revision:((Cn=be.value)==null?void 0:Cn.revision)||0})});if(!i.length||i.some(F=>F.status==="SCHEDULED"&&!vt.value.some(R=>R.id===F.shiftId))){k.value="Chọn ca hợp lệ và ít nhất một ngày áp dụng.";return}mt(i)}const ht=Q(()=>at(h.value,Be.value));function mt(d){Be.value=d.map(i=>{const F=Ge.value.find(J=>J.id===i.shiftId);if(!F)return i;const R=new Date(`${i.date}T12:00:00Z`);return F.crossDay&&R.setUTCDate(R.getUTCDate()+1),{...i,startTime:i.startTime||F.startTime,endTime:i.endTime||F.endTime,startDate:i.date,endDate:R.toISOString().slice(0,10),crossDay:F.crossDay}}),pn.value=!0}async function Ut(){if(!(z.value||ht.value.length||!Be.value.length)){if(!l.can("schedules",Be.value.length>1?"bulk":"create")){k.value="Bạn không có quyền tạo phân công này.";return}if(Be.value.some(d=>Ue(d.date))){k.value="Không được phân công ngày trong quá khứ.";return}z.value=!0,k.value="";try{const d=u.all.value.find(R=>R.name===ge.value),i=gl(Be.value,Ge.value,(d==null?void 0:d.code)||"",g.value.filter(R=>R.maBoPhan===(d==null?void 0:d.code)||R.tenBoPhan===ge.value).map(R=>({code:R.maNhanVien,positionCode:R.maChucVu})));console.log("Saving assignments:",i);const F=await yl(i);if(F.thatBai>0){k.value=`Đã lưu ${F.thanhCong}/${F.tongSo}. ${F.thatBai} phân công thất bại. `+F.loi.map(J=>`${J.maNhanVien} · ${dn(J.ngayLamViec)}: ${Te(J)}`).join(`
`),t.error(k.value);const R=new Set(F.loi.map(J=>`${J.maNhanVien}:${dn(J.ngayLamViec)}`));Be.value=Be.value.filter(J=>R.has(`${J.employeeId}:${J.date}`)),Ce.value=Ce.value.filter(J=>R.has(`${J.employeeId}:${J.date}`)),await on();return}Ce.value=[],S.value=!1,pn.value=!1,t.success(`Đã lưu ${F.thanhCong} phân công ca.`),await on()}catch(d){t.error(d),k.value=Te(d)}finally{z.value=!1}}}function Ft(){Vn.value&&(Wn.value=!1,c.push({path:"/schedules/assign",query:{edit:Vn.value.id}}))}const qn=$(!1),Ln=$(!1),rn=$({id:"",name:"",scheduleType:"ROTATING",department:"",active:!0,kind:"WEEK",days:Array(7).fill("OFF"),note:""});function pt(d,i=!1,F=!1){rn.value=d?{...d,id:i?"":d.id,name:d.name+(i?" (bản sao)":""),days:[...d.days]}:{id:"",name:"",scheduleType:"ROTATING",department:"",active:!0,kind:"WEEK",days:Array(7).fill("OFF"),note:""},Ln.value=F,qn.value=!0}async function Rt(){await En(()=>In.template({...rn.value,days:[...rn.value.days]}))&&(qn.value=!1)}async function Ht(d){await c.push("/schedules/assign"),Je.value=!0,ye.value=d.scheduleType,ge.value=d.department,Me.value="template",setTimeout(()=>{mn.value=d.id},0)}const kn=$(!1),On=$("ALL"),wn=$({assignmentId:"",targetAssignmentId:"",shiftId:"",reason:""}),ft=$("employee"),Pn=$(),Bn=$(!1),Un=$(""),zt=Q(()=>h.value.swaps.filter(d=>On.value==="ALL"||(On.value==="DONE"?d.status!=="PENDING":d.status==="PENDING"))),Gt=Q(()=>h.value.assignments.filter(d=>d.status==="SCHEDULED"));function gt(d){const i=h.value.assignments.find(F=>F.id===d);return i?`${A(i.employeeId)} · ${se(i.date)} · ${he(i)}`:"Lịch không còn tồn tại"}const Kt=$([]),yt=$(!1);function Fn(d,i=!1){return(i?d.targetSnapshot:d.sourceSnapshot)||h.value.assignments.find(F=>F.id===(i?d.targetAssignmentId:d.assignmentId))}function jt(d,i=!1){const F=Fn(d,i);return F?`${A(F.employeeId)} · ${se(F.date)} · ${he(F)}`:"Lịch không còn tồn tại"}re(rn,()=>{qn.value&&!Ln.value&&(S.value=!0)},{deep:!0}),re(wn,()=>{kn.value&&(S.value=!0)},{deep:!0});function Xt(d,i=!1){var J,q;const F=Fn(d,i),R=i?(J=Fn(d))==null?void 0:J.shiftId:d.targetAssignmentId?(q=Fn(d,!0))==null?void 0:q.shiftId:d.shiftId;return F?`${A(F.employeeId)} · ${se(F.date)} · ${E(R||"")}`:"Lịch không còn tồn tại"}async function Wt(){await En(()=>In.request({...wn.value}))&&(kn.value=!1)}async function Yt(d){const i=Pn.value;i&&await En(()=>In.decide(i.id,d,Un.value))&&(Bn.value=!1)}return(d,i)=>{var R,J;const F=Kn("RouterLink");return o(),s("div",td,[e("div",ld,[e("div",null,[i[50]||(i[50]=e("div",{class:"eyebrow"},"VẬN HÀNH KHÁCH SẠN / XẾP CA",-1)),e("h1",null,a(_.value),1),i[51]||(i[51]=e("p",null,"Quản lý lịch hành chính và ca xoay của đội ngũ khách sạn",-1))]),M.value==="calendar"&&O(l).can("schedules","create")?(o(),$e(F,{key:0,class:"primary",to:"/schedules/assign"},{default:ie(()=>[...i[52]||(i[52]=[P(" + Phân công ca ",-1)])]),_:1})):N("",!0)]),W(lu,{items:w,"active-key":M.value==="exchange"?"assign":M.value},null,8,["active-key"]),M.value==="templates"||M.value==="swaps"?(o(),s("p",ad," ⓘ Chế độ demo · Dữ liệu lưu trên trình duyệt. API xếp ca thật chưa được cung cấp. ")):N("",!0),k.value||v.error.value||u.error.value?(o(),s("p",od,[P(a(k.value||v.error.value||u.error.value)+" ",1),e("button",{onClick:i[0]||(i[0]=q=>{ln(),v.load(),u.load()})}," Tải lại dữ liệu ")])):N("",!0),B.value||v.loading.value||u.loading.value?(o(),s("p",id," Đang tải dữ liệu xếp ca… ")):(o(),s(H,{key:3},[M.value==="reports"?(o(),s("section",sd,[e("label",null,[i[54]||(i[54]=P("Bộ phận",-1)),ae(e("select",{"onUpdate:modelValue":i[1]||(i[1]=q=>de.value=q)},[i[53]||(i[53]=e("option",{value:""},"Tất cả bộ phận",-1)),(o(!0),s(H,null,X(x.value,q=>(o(),s("option",{key:q},a(q),1))),128))],512),[[Se,de.value]])]),e("label",null,[i[56]||(i[56]=P("Nhân viên",-1)),ae(e("select",{"onUpdate:modelValue":i[2]||(i[2]=q=>ve.value=q)},[i[55]||(i[55]=e("option",{value:""},"Tất cả nhân viên",-1)),(o(!0),s(H,null,X(v.all.value,q=>(o(),s("option",{key:q.code,value:q.code},a(A(q.code)),9,rd))),128))],512),[[Se,ve.value]])]),e("label",null,[i[58]||(i[58]=P("Loại lịch",-1)),ae(e("select",{"onUpdate:modelValue":i[3]||(i[3]=q=>pe.value=q)},[...i[57]||(i[57]=[e("option",{value:""},"Tất cả",-1),e("option",{value:"ADMINISTRATIVE"},"Hành chính",-1),e("option",{value:"ROTATING"},"Xoay ca",-1)])],512),[[Se,pe.value]])]),e("label",null,[i[60]||(i[60]=P("Ca",-1)),ae(e("select",{"onUpdate:modelValue":i[4]||(i[4]=q=>xe.value=q)},[i[59]||(i[59]=e("option",{value:""},"Tất cả ca",-1)),(o(!0),s(H,null,X(h.value.shifts,q=>(o(),s("option",{key:q.id,value:q.id},a(q.name),9,ud))),128))],512),[[Se,xe.value]])]),e("label",null,[i[61]||(i[61]=P("Tìm kiếm",-1)),ae(e("input",{"onUpdate:modelValue":i[5]||(i[5]=q=>Ae.value=q),placeholder:"Mã NV hoặc họ tên"},null,512),[[Fe,Ae.value]])])])):N("",!0),M.value==="calendar"?(o(),$e(ml,{key:1,visible:Oe.value,"onUpdate:visible":i[12]||(i[12]=q=>Oe.value=q),modal:"",header:"Bộ lọc lịch phân công",style:{width:"min(680px, 94vw)"},class:"schedule-filter-dialog"},{footer:ie(()=>[e("button",{type:"button",class:"schedule-filter-clear",onClick:V},[...i[71]||(i[71]=[e("i",{class:"pi pi-filter-slash","aria-hidden":"true"},null,-1),P(" Xóa bộ lọc ",-1)])]),e("div",md,[e("button",{type:"button",onClick:i[11]||(i[11]=q=>Oe.value=!1)},"Hủy"),e("button",{type:"button",class:"schedule-filter-apply",onClick:we}," Áp dụng ")])]),default:ie(()=>[e("div",dd,[e("label",null,[i[63]||(i[63]=P("Nhân viên",-1)),ae(e("select",{"onUpdate:modelValue":i[6]||(i[6]=q=>me.employee=q)},[i[62]||(i[62]=e("option",{value:""},"Tất cả nhân viên",-1)),(o(!0),s(H,null,X(v.all.value,q=>(o(),s("option",{key:q.code,value:q.code},a(A(q.code)),9,cd))),128))],512),[[Se,me.employee]])]),e("label",null,[i[65]||(i[65]=P("Loại lịch",-1)),ae(e("select",{"onUpdate:modelValue":i[7]||(i[7]=q=>me.type=q)},[...i[64]||(i[64]=[e("option",{value:""},"Tất cả loại lịch",-1),e("option",{value:"ADMINISTRATIVE"},"Hành chính",-1),e("option",{value:"ROTATING"},"Xoay ca",-1)])],512),[[Se,me.type]])]),e("label",null,[i[67]||(i[67]=P("Ca",-1)),ae(e("select",{"onUpdate:modelValue":i[8]||(i[8]=q=>me.shiftFilter=q)},[i[66]||(i[66]=e("option",{value:""},"Tất cả ca",-1)),(o(!0),s(H,null,X(h.value.shifts,q=>(o(),s("option",{key:q.id,value:q.id},a(q.name),9,vd))),128))],512),[[Se,me.shiftFilter]])]),e("label",null,[i[69]||(i[69]=P("Trạng thái",-1)),ae(e("select",{"onUpdate:modelValue":i[9]||(i[9]=q=>me.status=q)},[...i[68]||(i[68]=[e("option",{value:""},"Tất cả trạng thái",-1),e("option",{value:"SCHEDULED"},"Đã xếp",-1),e("option",{value:"UNASSIGNED"},"Chưa xếp",-1),e("option",{value:"OFF"},"Nghỉ",-1),e("option",{value:"LEAVE"},"Nghỉ phép",-1)])],512),[[Se,me.status]])]),e("label",hd,[i[70]||(i[70]=P("Tìm kiếm",-1)),ae(e("input",{"onUpdate:modelValue":i[10]||(i[10]=q=>me.search=q),placeholder:"Mã NV hoặc họ tên",type:"search"},null,512),[[Fe,me.search]])])])]),_:1},8,["visible"])):N("",!0),M.value==="calendar"?(o(),s("div",pd,[e("aside",fd,[i[73]||(i[73]=e("h2",{id:"department-filter-title"},"Bộ phận",-1)),b.value?(o(),s("p",gd,"Đang tải cây bộ phận…")):N("",!0),C.value?(o(),s("p",yd,[P(a(C.value)+" ",1),e("button",{type:"button",onClick:I},"Tải lại")])):N("",!0),e("button",{type:"button",class:ne(["department-filter-all",{selected:!de.value}]),"aria-pressed":!de.value,onClick:i[13]||(i[13]=q=>de.value="")}," Tất cả bộ phận ",10,bd),e("nav",qd,[(o(!0),s(H,null,X(m.value,q=>(o(),s("details",{key:q.type,open:""},[e("summary",null,[P(a(q.label)+" ",1),e("small",null,a(q.departments.length),1)]),(o(!0),s(H,null,X(q.departments,Ie=>(o(),s("button",{key:Ie.code,type:"button",class:ne({selected:de.value===Ie.name}),"aria-pressed":de.value===Ie.name,onClick:qe=>de.value=Ie.name},[e("span",null,a(Ie.name),1),e("small",null,a(Ie.code),1)],10,kd))),128))]))),128)),p.value.length?(o(),s("details",wd,[e("summary",null,[i[72]||(i[72]=P(" Chưa phân loại ",-1)),e("small",null,a(p.value.length),1)]),(o(!0),s(H,null,X(p.value,q=>(o(),s("button",{key:q.code,type:"button",class:ne({selected:de.value===q.name}),"aria-pressed":de.value===q.name,onClick:Ie=>de.value=q.name},[e("span",null,a(q.name),1),e("small",null,a(q.code),1)],10,Cd))),128))])):N("",!0)])]),e("div",Td,[e("div",$d,[e("button",{type:"button",class:"schedule-filter-launcher","aria-label":`Mở bộ lọc lịch${U.value?`, ${U.value} mục đang áp dụng`:""}`,onClick:D},[i[74]||(i[74]=e("i",{class:"pi pi-filter","aria-hidden":"true"},null,-1)),i[75]||(i[75]=e("span",null,"Bộ lọc",-1)),U.value?(o(),s("span",Id,a(U.value),1)):N("",!0)],8,Dd)]),W(nu,{view:ee.value,"onUpdate:view":i[14]||(i[14]=q=>ee.value=q),anchor:K.value,"onUpdate:anchor":i[15]||(i[15]=q=>K.value=q),employees:v.all.value.map(q=>({code:q.code,name:q.name,department:String(q.department||"")})),"visible-employees":Ye.value.map(q=>({code:q.code,name:q.name,department:String(q.department||"")})),"group-by-department":!de.value,dates:De.value,today:O(y),shifts:h.value.shifts,"can-create":O(l).can("schedules","create"),"employee-assignments":G,cell:Z,matches:fe,fmt:se,name:A,"shift-name":E,symbol:j,label:he,pending:je,onMove:le,onOpen:Mt},null,8,["view","anchor","employees","visible-employees","group-by-department","dates","today","shifts","can-create"])])])):N("",!0),M.value==="exchange"?(o(),$e(ra,{key:3,employees:v.all.value,departments:u.all.value,"can-edit":O(l).can("schedules","edit")},null,8,["employees","departments","can-edit"])):N("",!0),M.value==="assign"?(o(),$e(Ir,{key:4,onReload:on,bulk:Je.value,"onUpdate:bulk":i[16]||(i[16]=q=>Je.value=q),selected:Pe.value,"onUpdate:selected":i[17]||(i[17]=q=>Pe.value=q),"form-department":ge.value,"onUpdate:formDepartment":i[18]||(i[18]=q=>ge.value=q),"form-search":Yn.value,"onUpdate:formSearch":i[19]||(i[19]=q=>Yn.value=q),"schedule-type":ye.value,"onUpdate:scheduleType":i[20]||(i[20]=q=>ye.value=q),method:Me.value,"onUpdate:method":i[21]||(i[21]=q=>Me.value=q),"day-plans":Ce.value,"onUpdate:dayPlans":i[22]||(i[22]=q=>Ce.value=q),"calendar-mode":sn.value,"onUpdate:calendarMode":i[23]||(i[23]=q=>sn.value=q),"calendar-anchor":yn.value,"onUpdate:calendarAnchor":i[24]||(i[24]=q=>yn.value=q),editing:be.value,busy:z.value,"can-create":O(l).can("schedules","create"),"can-edit":O(l).can("schedules",be.value?"edit":Je.value?"bulk":"create"),"can-update":O(l).can("schedules","edit"),"can-bulk":O(l).can("schedules","bulk"),"can-manual":O(l).can("schedules","manual"),departments:u.all.value,"tree-loading":b.value,"tree-error":C.value,"department-groups":m.value,"unclassified-departments":p.value,"load-department-tree":I,"shifts-loading":fn.value,"shifts-error":An.value,"load-manual-shifts":Qn,eligible:Ot.value,name:A,"manual-shifts":Ge.value,data:h.value,"scheduled-dates":Pt.value,start:Re.value,"administrative-shift-id":(R=h.value.shifts.find(q=>q.active&&q.code==="D"))==null?void 0:R.id,"make-preview":Bt,"create-assignment":be.value?void 0:Lt,onEdit:ut,onAdministrativeBusy:i[25]||(i[25]=q=>z.value=q),onAdministrativeCreated:on,onInput:i[26]||(i[26]=q=>S.value=!0),onChange:i[27]||(i[27]=q=>S.value=!0)},null,8,["bulk","selected","form-department","form-search","schedule-type","method","day-plans","calendar-mode","calendar-anchor","editing","busy","can-create","can-edit","can-update","can-bulk","can-manual","departments","tree-loading","tree-error","department-groups","unclassified-departments","shifts-loading","shifts-error","eligible","manual-shifts","data","scheduled-dates","start","administrative-shift-id","create-assignment"])):N("",!0),M.value==="templates"?(o(),$e(ed,{key:5,templates:h.value.templates,shifts:h.value.shifts,departments:x.value,busy:z.value,"can-create":O(l).can("schedules","create"),"can-edit":O(l).can("schedules","edit"),"can-bulk":O(l).can("schedules","bulk"),onCreate:i[28]||(i[28]=q=>pt()),onOpen:pt,onToggle:i[29]||(i[29]=q=>En(()=>O(In).template({...q,days:[...q.days],active:!q.active}))),onApply:Ht},null,8,["templates","shifts","departments","busy","can-create","can-edit","can-bulk"])):N("",!0),M.value==="swaps"?(o(),$e(Hu,{key:6,tab:On.value,"onUpdate:tab":i[30]||(i[30]=q=>On.value=q),rows:zt.value,"can-approve":O(l).can("schedules","approve"),"can-create":O(l).can("schedules","create"),"assignment-label":gt,"shift-name":E,onCreate:i[31]||(i[31]=q=>{wn.value={assignmentId:"",targetAssignmentId:"",shiftId:"",reason:""},kn.value=!0}),onDetail:i[32]||(i[32]=q=>{Pn.value=q,Un.value="",Bn.value=!0})},null,8,["tab","rows","can-approve","can-create"])):N("",!0),M.value==="reports"?(o(),$e(Mu,{key:7})):N("",!0)],64)),W(fa,{assignment:an.value,"department-code":((J=u.all.value.find(q=>q.name===ge.value))==null?void 0:J.code)||"","employee-name":an.value?A(an.value.employeeId):"",onClose:i[33]||(i[33]=q=>an.value=void 0),onSaved:At},null,8,["assignment","department-code","employee-name"]),W(Ba,{detail:Vn.value,"onUpdate:detail":i[34]||(i[34]=q=>Vn.value=q),"detail-open":Wn.value,"onUpdate:detailOpen":i[35]||(i[35]=q=>Wn.value=q),"history-open":dt.value,"onUpdate:historyOpen":i[36]||(i[36]=q=>dt.value=q),preview:Be.value,"onUpdate:preview":i[37]||(i[37]=q=>Be.value=q),"preview-open":pn.value,"onUpdate:previewOpen":i[38]||(i[38]=q=>pn.value=q),history:h.value.history,issues:ht.value,error:k.value,busy:z.value,today:O(y),"can-edit":O(l).can("schedules","edit"),name:A,"employee-name":L,fmt:se,label:he,symbol:j,pending:je,"save-assignments":Ut,"edit-assignment":Ft,onClosePreview:i[39]||(i[39]=q=>pn.value=!1)},null,8,["detail","detail-open","history-open","preview","preview-open","history","issues","error","busy","today","can-edit"]),W(mo,{open:qn.value,"onUpdate:open":i[40]||(i[40]=q=>qn.value=q),read:Ln.value,"onUpdate:read":i[41]||(i[41]=q=>Ln.value=q),template:rn.value,"onUpdate:template":i[42]||(i[42]=q=>rn.value=q),departments:x.value,shifts:h.value.shifts,busy:z.value,error:k.value,onSave:Rt},null,8,["open","read","template","departments","shifts","busy","error"]),W(ao,{open:kn.value,"onUpdate:open":i[43]||(i[43]=q=>kn.value=q),"detail-open":Bn.value,"onUpdate:detailOpen":i[44]||(i[44]=q=>Bn.value=q),swap:wn.value,"onUpdate:swap":i[45]||(i[45]=q=>wn.value=q),mode:ft.value,"onUpdate:mode":i[46]||(i[46]=q=>ft.value=q),detail:Pn.value,"onUpdate:detail":i[47]||(i[47]=q=>Pn.value=q),decision:Un.value,"onUpdate:decision":i[48]||(i[48]=q=>Un.value=q),scheduled:Gt.value,assignments:h.value.assignments,shifts:h.value.shifts,busy:z.value,error:k.value,"can-approve":O(l).can("schedules","approve"),"assignment-label":gt,"shift-name":E,"swap-before":jt,"swap-after":Xt,onSend:Wt,onDecide:Yt},null,8,["open","detail-open","swap","mode","detail","decision","scheduled","assignments","shifts","busy","error","can-approve"]),W(Ha,{open:yt.value,"onUpdate:open":i[49]||(i[49]=q=>yt.value=q),assignments:Kt.value,name:A,fmt:se,label:he},null,8,["open","assignments"])])}}});export{Hd as default};
