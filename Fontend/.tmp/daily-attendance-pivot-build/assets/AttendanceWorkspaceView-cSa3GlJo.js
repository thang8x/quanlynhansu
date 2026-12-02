import{ap as le,an as Yn,d as zn,a as je,p as ce,c as ve,r as x,E as ye,K as be,o as l,e as o,f as n,x as Dn,_ as W,j as D,F as _,g as $,t as e,k as E,B as Y,C as Fn,H as kn,v as z,h as N,w as Qn,n as on,s as an,M as Jn,l as B,P as Zn,O as vn,A as Pn,J as ie,ar as Ge,R as Xe,L as Je,as as We,at as pe,au as se,q as Qe}from"./index-tbce43OQ.js";import{a as Ze}from"./attendance-BLj2zPj1.js";import{s as Ye}from"./index-47NBeS0F.js";import{s as $e}from"./index-xconu2gv.js";import{e as Mn,p as Pe,l as fe,g as nt,u as et,P as tt,c as lt}from"./PeriodStatusTag-DOLPYb_2.js";import{g as Ve,s as at}from"./schedule-shift.service-DQPe1gUb.js";import{_ as xe}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as ot,a as it,b as st,c as ge,d as rt}from"./index-ojfRbQaH.js";import{s as ut}from"./index-DYCjcGJo.js";import{e as dt}from"./employee.service-CYoLMvV7.js";import{u as ct}from"./useToast-xmN0M4RJ.js";import{p as ht}from"./privateApi-Dbp_DJ6g.js";import{_ as Se,n as Wn,r as Xn,a as pt,b as gt,m as mt}from"./reports-Bce18AaK.js";import{d as vt,s as yt}from"./report-download-CdVLk8M8.js";import"./index-Bl4E1lev.js";import"./index-Bzf14fyL.js";import"./index-CU1U07X0.js";import"./index-BcJepxjb.js";import"./employee.documents-BAQbANO1.js";async function re(t,d){var C;const r={batch:"tinhChamCongHangLoat",month:"chamCongThang",day:"tinhChamCongNgayTheoNhanVien"}[d.kind],i=d.kind==="day"?", ngayChamCong: "+JSON.stringify(d.date):"",m=d.kind==="month"?`, nam: ${JSON.stringify(d.year??null)}, thang: ${JSON.stringify(d.month??null)}, giaTriDaDuyet: null, maNhanVien: ${JSON.stringify(d.employeeCode??null)}`:"",{data:b}=await le.mutate({mutation:Yn(`mutation RunAttendanceCalculation {
      ${r}(input: { kyChamCongId: ${Mn(t)}${i}${m} }) {
        isResults message data { result msg }
      }
    }`),errorPolicy:"none"}),w=b==null?void 0:b[r];if(!w)throw new Error("Không nhận được kết quả chấm công.");return{...w,message:((C=w.data)==null?void 0:C.msg)||w.message||"Máy chủ đã trả kết quả chấm công."}}Yn`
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
`;function bt(t,d){if(!(t!=null&&t.isResults)||t.data==null)throw new Error((t==null?void 0:t.message)||d);return t.data}async function ft(t,d,r,i){const m=t.periodId?Mn(t.periodId):null,b={kyChamCongId:m===null?null:Number(m),maBoPhan:t.department.trim()||null,tuNgay:t.fromDate||null,denNgay:t.toDate||null,trangThaiCong:t.status.trim()||null,pageIndex:d,pageSize:r};if(!Number.isSafeInteger(d)||d<1||!Number.isSafeInteger(r)||r<1)throw new Error("Thông tin phân trang không hợp lệ.");const w=m!==null&&!Number.isSafeInteger(b.kyChamCongId),C=w?"{"+Object.entries(b).map(([T,S])=>T+":"+(T==="kyChamCongId"?m:JSON.stringify(S))).join(",")+"}":"$input",R=Yn`
    query DanhSachChamCongNgay ${w?"":"($input: ChamCongNgayFilterInput!)"} {
      danhSachChamCongNgay(input: ${C}) {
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
  `,{data:g}=await le.query({query:R,variables:w?void 0:{input:b},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:i},queryDeduplication:!1}});return bt(g==null?void 0:g.danhSachChamCongNgay,"Không thể tải bảng chấm công ngày.")}const Hn={NORMAL:{label:"Đủ ca",bg:"#ECFDF5",text:"#065F46",border:"#A7F3D0",abnormal:!1},LEAVE_VACATION:{label:"Nghỉ lễ",bg:"#EFF6FF",text:"#1E40AF",border:"#BFDBFE",abnormal:!1},LEAVE_NORMAL:{label:"Nghỉ phép",bg:"#F5F3FF",text:"#5B21B6",border:"#DDD6FE",abnormal:!1},WORK_IN_VACATION:{label:"Làm việc trong lễ",bg:"#ECFEFF",text:"#155E75",border:"#A5F3FC",abnormal:!1},HALF_WORK:{label:"Nửa công",bg:"#FFFBEB",text:"#92400E",border:"#FDE68A",abnormal:!1},LEAVE_ABNORMAL:{label:"Nghỉ bất thường",bg:"#FFF1F2",text:"#9F1239",border:"#FECDD3",abnormal:!0},ATTENDANCE_ABNORMAL:{label:"Công bất thường",bg:"#FEF2F2",text:"#991B1B",border:"#FECACA",abnormal:!0},CHECK_YOUR_LOG_WORK:{label:"Cần kiểm tra log công",bg:"#FFF7ED",text:"#9A3412",border:"#FED7AA",abnormal:!0}},xt={label:"Chưa có dữ liệu",bg:"#F8FAFC",text:"#475569",border:"#E2E8F0",abnormal:!1},bn=t=>t?Hn[t.trangThaiCong||""]||Hn.ATTENDANCE_ABNORMAL:xt,ue=t=>t?[t.ho,t.tenDem,t.ten].filter(Boolean).join(" ").trim()||t.hoTen||t.maNhanVien:"";function Kn(t){const d=t.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d+"T12:00:00Z"))||new Date(d+"T12:00:00Z").toISOString().slice(0,10)!==d)throw new Error("Ngày chấm công không hợp lệ: "+t);return d}const un=t=>t?Kn(t).split("-").reverse().join("/"):"—";function De(t,d){const r=new Date(Date.UTC(t,d-1,1));r.setUTCFullYear(t);const i=(r.getUTCDay()+6)%7,m=new Date(r);return m.setUTCMonth(m.getUTCMonth()+1),m.setUTCDate(0),Array.from({length:Math.ceil((i+m.getUTCDate())/7)*7},(b,w)=>{const C=w-i+1;return C<1||C>m.getUTCDate()?null:String(t).padStart(4,"0")+"-"+String(d).padStart(2,"0")+"-"+String(C).padStart(2,"0")})}function kt(t,d){const r=new Map;for(const i of t){const m=Kn(i.ngayChamCong);if(r.has(m))throw new Error("Có nhiều bản ghi công cùng ngày "+un(m)+".");r.set(m,i)}return r}const de=(t,d=!1)=>typeof t=="number"&&Number.isFinite(t)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2}).format(d?t/60:t):"—",Ct=[{key:"soNgayCongChuan",label:"Công chuẩn",visible:!0},{key:"soNgayCongThucTe",label:"Công thực tế",visible:!0},{key:"soNgayNghiHuongLuong",label:"Nghỉ có lương",visible:!0},{key:"soNgayNghiKhongHuongLuong",label:"Nghỉ không lương",visible:!0},{key:"tongSoNgayHuongLuong",label:"Công hưởng lương",visible:!0},{key:"soNgayDiMuon",label:"Ngày đi muộn",visible:!1},{key:"soPhutDiMuon",label:"Phút đi muộn",visible:!1},{key:"soNgayVeSom",label:"Ngày về sớm",visible:!1},{key:"soPhutVeSom",label:"Phút về sớm",visible:!1},{key:"soPhutTangCa",label:"Giờ tăng ca",visible:!1,hours:!0},{key:"soNgayTangCa",label:"Ngày tăng ca",visible:!1},{key:"soPhutQuaDem",label:"Phút qua đêm",visible:!1},{key:"soNgayNghi",label:"Tổng ngày nghỉ",visible:!1},{key:"soNgayNghiChinhSach",label:"Ngày nghỉ chính sách",visible:!1},{key:"soNgayNghiBu",label:"Ngày nghỉ bù",visible:!1}],Be=(t,d)=>JSON.stringify([t,Kn(d)]);function wt(t,d){const r=new Map;for(const i of t){if(d&&i.maNhanVien!==d)throw new Error("API trả dữ liệu của nhân viên khác.");const m=Be(i.maNhanVien,i.ngayChamCong);if(r.has(m))throw new Error("Có nhiều bản ghi công của nhân viên "+i.maNhanVien+" trong ngày "+un(i.ngayChamCong)+".");r.set(m,i)}return r}const Nt=(t,d)=>De(t,d).filter(r=>!!r),Tt=["CN","T2","T3","T4","T5","T6","T7"];function Ce(t){const[d,r]=t.split("-").map(Number);return Nt(d,r).map(i=>{const m=Tt[new Date(i+"T12:00:00Z").getUTCDay()];return{date:i,day:Number(i.slice(-2)),weekday:m,weekend:m==="T7"||m==="CN"}})}function $t(t,d){var m;const r=new Set(d.map(b=>b.date)),i=new Map;for(const b of t){const w=(m=b.ngayChamCong)==null?void 0:m.slice(0,10);if(!w||!r.has(w))continue;const C=b.maNhanVien?"employee:"+b.maNhanVien:"record:"+b.id;let R=i.get(C);R||(R={key:C,person:b,cells:new Map},i.set(C,R));const g=R.cells.get(w)??[];g.push(b),R.cells.set(w,g)}return[...i.values()].sort((b,w)=>(b.person.maNhanVien||"").localeCompare(w.person.maNhanVien||"","vi",{numeric:!0}))}const we={"+":"Có log cuối tuần","?":"Cần kiểm tra",1:"Log bình thường",0:"Ngày nghỉ"};function Pt(t,d){if(!(t!=null&&t.length))return;if(d&&t.some(i=>(i.soLanQuet??0)>0||i.ngayGioVaoThucTe||i.ngayGioRaThucTe))return"+";const r=i=>/^LEAVE(?:_|$)/.test(i.trangThaiCong??"");return t.every(r)?"0":t.every(i=>r(i)||i.trangThaiCong==="NORMAL")?"1":"?"}async function Vt(t,d,r){const i=new Map;for(let m=1,b=1;m<=b;m++){r.throwIfAborted();const w=await t(d,m,100,r);if(r.throwIfAborted(),m!==w.pageIndex&&w.items.length)throw new Error("Máy chủ trả về trang công ngày không đúng yêu cầu.");for(const C of w.items)i.set(String(C.id),C);b=w.totalPages}return[...i.values()]}const St={class:"daily-attendance","aria-labelledby":"daily-attendance-heading"},Dt={class:"daily-heading"},Bt={key:0,class:"daily-notice",role:"status"},_t={key:0,class:"daily-notice daily-error",role:"alert"},Et=["disabled"],Lt=["value"],Rt=["value"],At=["value"],It={key:1,class:"daily-notice daily-error",role:"alert"},Ot=["role"],Ft={key:0},Kt=["aria-busy"],zt={class:"daily-heading daily-results-header"},Ut={key:0},qt={class:"daily-legend","aria-label":"Chú thích ký hiệu công"},Mt={key:0,class:"daily-state",role:"status"},Ht={key:1,class:"daily-notice daily-error",role:"alert"},jt={key:2,class:"daily-state"},Gt={key:3},Xt={class:"daily-table-scroll",role:"region","aria-label":"Bảng công theo ngày trong tháng, cuộn để xem đầy đủ",tabindex:"0"},Jt={class:"daily-table"},Wt=["datetime"],Qt={scope:"row",class:"daily-person"},Zt=["aria-label","title","onClick"],Yt={key:1,class:"daily-no-data","aria-label":"Chưa có dữ liệu"},nl=["checked","disabled"],el=["checked","disabled"],tl=["disabled"],ll=["value"],al={key:0,role:"status"},ol={class:"daily-dialog-actions"},il={key:0,class:"daily-dialog"},sl={key:0},rl=["value"],ul={class:"daily-detail-fields"},dl={key:0},cl={key:0},hl=zn({__name:"AttendanceListView",setup(t){const d=je(),r=ce(),i=ve(),m=B(()=>(d.role==="Admin"||d.role==="HR Staff")&&r.can("attendance")),b=B(()=>m.value&&r.can("attendance","edit")),w=x(20),C=x(J().slice(0,7)),R=x(C.value),g=Zn({periodId:"",fromDate:"",toDate:"",department:"",status:""}),T=x(),S=x([]),A=x([]),q=x(!1),O=x(""),G=x([]),K=x(1),sn=B(()=>Ce(R.value)),yn=B(()=>$t(G.value,sn.value)),dn=B(()=>yn.value.slice((K.value-1)*w.value,K.value*w.value).map(h=>({...h,days:sn.value.map(a=>{const v=h.cells.get(a.date);return{...a,records:v,symbol:Pt(v,a.weekend)}})}))),j=x(!1),Z=x(""),X=x("");let P,tn=!1;const mn=x(!1),nn=x("day"),en=x(""),cn=x(J()),Q=x(!1),hn=x(),fn=x(!1),xn=x([]),Cn=x(0),u=B(()=>xn.value[Cn.value]),c=h=>[h.ho,h.tenDem,h.ten].filter(Boolean).join(" ")||h.maNhanVien||"Chưa rõ nhân viên",k=[{symbol:"1",label:"Log bình thường"},{symbol:"?",label:"Cần kiểm tra"},{symbol:"0",label:"Ngày nghỉ"},{symbol:"+",label:"Tăng ca cuối tuần"}],F=h=>({1:"normal","?":"check",0:"leave","+":"overtime"})[h],U=B(()=>new Map(A.value.map(({code:h,name:a})=>[h,a]))),V=B(()=>S.value.find(h=>String(h.id)===g.periodId)),y=B(()=>S.value.filter(h=>(h.trangThai==="O"||h.trangThai==="R")&&(nn.value==="batch"||wn(h,cn.value)))),I=B(()=>y.value.find(h=>String(h.id)===en.value));function Bn(h){var a;return h?((a=Hn[h])==null?void 0:a.label)||h:"—"}const L=B(()=>{const h=T.value;if(!h)return"";const a=S.value.find(M=>String(M.id)===h.periodId),v=h.fromDate&&h.toDate?h.fromDate===h.toDate?rn(h.fromDate):rn(h.fromDate)+" – "+rn(h.toDate):h.fromDate?"Từ "+rn(h.fromDate):h.toDate?"Đến "+rn(h.toDate):"";return[a?En(a):h.periodId||"Tất cả kỳ",v,h.department?Nn(h.department):"",h.status?Bn(h.status):""].filter(Boolean).join(" · ")});function J(){const h=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date);return["year","month","day"].map(a=>{var v;return(v=h.find(M=>M.type===a))==null?void 0:v.value}).join("-")}function rn(h){return h?h.slice(0,10).split("-").reverse().join("/"):"—"}function _n(h,a){if(!h)return"—";const v=h.slice(11,16);return h.slice(0,10)===(a==null?void 0:a.slice(0,10))?v:rn(h)+" "+v}function wn(h,a){return h.tuNgay.slice(0,10)<=a&&a<=h.denNgay.slice(0,10)}function En(h){return h.maKy||String(h.thang).padStart(2,"0")+"/"+h.nam}function Ln(h){return En(h)+" · "+rn(h.tuNgay)+" – "+rn(h.denNgay)}function Nn(h){return h?U.value.get(h)||h:"—"}async function Rn(){if(!T.value||tn)return;const h=T.value;P==null||P.abort();const a=new AbortController;P=a,j.value=!0,Z.value="";try{const v=await Vt(ft,h,a.signal);if(a.signal.aborted)return;G.value=v,K.value=1}catch(v){a.signal.aborted||(Z.value=vn(v))}finally{a.signal.aborted||(j.value=!1)}}function Vn(){if(X.value="",g.fromDate&&g.toDate&&g.toDate<g.fromDate){X.value="Đến ngày phải từ ngày bắt đầu trở đi.";return}const h=V.value;if(h&&[g.fromDate,g.toDate].some(ae=>ae&&!wn(h,ae))){X.value="Khoảng ngày chấm công nằm ngoài kỳ đã chọn.";return}const a=/^\d{4}-(0[1-9]|1[0-2])$/.test(C.value)?Ce(C.value):[];if(!a.length){X.value="Chọn tháng hiển thị hợp lệ.";return}const v=a[0].date,M=a[a.length-1].date,pn=g.fromDate||v,ln=g.toDate||M;if(pn<v||pn>M||ln<v||ln>M){X.value="Từ ngày và đến ngày phải nằm trong tháng hiển thị.";return}if(h&&(pn>h.denNgay.slice(0,10)||ln<h.tuNgay.slice(0,10))){X.value="Kỳ đã chọn không có ngày nào trong tháng hiển thị.";return}R.value=C.value,T.value={...g,fromDate:pn,toDate:ln},G.value=[],K.value=1,Rn()}async function jn(){q.value=!0,O.value="";try{const h=await fe({nam:null,thang:null,trangThai:null});tn||(S.value=h)}catch(h){tn||(O.value=vn(h))}finally{tn||(q.value=!1)}}ye(async()=>{if(!m.value||(Ve().then(pn=>{tn||(A.value=pn)}).catch(()=>{}),await jn(),tn||T.value))return;const h=i.query.date,a=typeof h=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(h)?h:"",v=a?S.value.filter(pn=>wn(pn,a)):[],M=v.length===1?v[0]:void 0;g.periodId=M?String(M.id):"",a&&(C.value=a.slice(0,7)),g.fromDate=a,g.toDate=a,Vn()});function An(){const h=V.value;if(!h)return;const a=h.tuNgay.slice(0,7),v=h.denNgay.slice(0,7);(C.value<a||C.value>v)&&(C.value=a),g.fromDate&&!wn(h,g.fromDate)&&(g.fromDate=""),g.toDate&&!wn(h,g.toDate)&&(g.toDate="")}function Sn(h){nn.value=h;const v=y.value.find(M=>{var pn;return String(M.id)===((pn=T.value)==null?void 0:pn.periodId)})??(y.value.length===1?y.value[0]:void 0);en.value=v?String(v.id):""}function Gn(){cn.value=J(),Sn("day"),mn.value=!0}async function Un(){var pn;const h=I.value;if(!b.value||!h||Q.value)return;const a=String(h.id),v=nn.value==="day"?{kind:"day",date:cn.value}:{kind:"batch"},M=v.kind==="day"?rn(v.date):En(h);Q.value=!0,hn.value=void 0;try{const ln=await re(a,v);if(tn)return;hn.value={success:ln.isResults,scope:M,message:ln.isResults?ln.message:vn(ln.message),code:(pn=ln.data)==null?void 0:pn.result}}catch(ln){if(tn)return;hn.value={success:!1,scope:M,message:vn(ln)}}finally{if(!tn){Q.value=!1,mn.value=!1;const ln=v.kind==="day"?v.date:"";Object.assign(g,{periodId:a,fromDate:ln,toDate:ln,department:"",status:""}),C.value=ln?ln.slice(0,7):h.tuNgay.slice(0,7),Vn()}}}function In(h){h.length&&(xn.value=h,Cn.value=0,fn.value=!0)}function qn(){fn.value=!1,xn.value=[]}return be(()=>{tn=!0,P==null||P.abort()}),(h,a)=>(l(),o("section",St,[n("header",Dt,[a[15]||(a[15]=n("h1",{id:"daily-attendance-heading"},"Bảng chấm công ngày",-1)),b.value?(l(),Dn(W,{key:0,label:"Chấm công ngày",icon:"pi pi-calculator",loading:Q.value,disabled:q.value||Q.value,onClick:Gn},null,8,["loading","disabled"])):D("",!0)]),m.value?(l(),o(_,{key:1},[O.value?(l(),o("p",_t,[$(" Không thể tải danh sách kỳ. "+e(O.value)+" ",1),E(W,{label:"Tải lại kỳ",text:"",disabled:q.value,onClick:jn},null,8,["disabled"])])):D("",!0),n("form",{class:"daily-filters",onSubmit:Qn(Vn,["prevent"])},[n("label",null,[a[16]||(a[16]=n("span",null,"Tháng hiển thị",-1)),Y(n("input",{"onUpdate:modelValue":a[0]||(a[0]=v=>C.value=v),type:"month",required:"",onChange:a[1]||(a[1]=v=>{g.fromDate="",g.toDate=""})},null,544),[[Fn,C.value]])]),n("label",null,[a[18]||(a[18]=n("span",null,"Kỳ công",-1)),Y(n("select",{"onUpdate:modelValue":a[2]||(a[2]=v=>g.periodId=v),disabled:q.value,onChange:An},[a[17]||(a[17]=n("option",{value:""},"Tất cả kỳ",-1)),(l(!0),o(_,null,z(S.value,v=>(l(),o("option",{key:v.id,value:String(v.id)},e(Ln(v)),9,Lt))),128))],40,Et),[[kn,g.periodId]])]),n("label",null,[a[19]||(a[19]=n("span",null,"Từ ngày",-1)),Y(n("input",{"onUpdate:modelValue":a[3]||(a[3]=v=>g.fromDate=v),type:"date"},null,512),[[Fn,g.fromDate]])]),n("label",null,[a[20]||(a[20]=n("span",null,"Đến ngày",-1)),Y(n("input",{"onUpdate:modelValue":a[4]||(a[4]=v=>g.toDate=v),type:"date"},null,512),[[Fn,g.toDate]])]),n("label",null,[a[22]||(a[22]=n("span",null,"Bộ phận",-1)),Y(n("select",{"onUpdate:modelValue":a[5]||(a[5]=v=>g.department=v)},[a[21]||(a[21]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),o(_,null,z(A.value,v=>(l(),o("option",{key:v.code,value:v.code},e(v.name),9,Rt))),128))],512),[[kn,g.department]])]),n("label",null,[a[24]||(a[24]=n("span",null,"Trạng thái công",-1)),Y(n("select",{"onUpdate:modelValue":a[6]||(a[6]=v=>g.status=v)},[a[23]||(a[23]=n("option",{value:""},"Tất cả trạng thái",-1)),(l(!0),o(_,null,z(N(Hn),(v,M)=>(l(),o("option",{key:M,value:M},e(v.label),9,At))),128))],512),[[kn,g.status]])]),E(W,{type:"submit",label:"Xem dữ liệu",icon:"pi pi-filter",outlined:""})],32),X.value?(l(),o("p",It,e(X.value),1)):D("",!0),hn.value?(l(),o("div",{key:2,class:on(["daily-notice",hn.value.success?"daily-success":"daily-error"]),role:hn.value.success?"status":"alert"},[n("strong",null,e(hn.value.scope),1),n("span",null,e(hn.value.message),1),hn.value.code!==void 0?(l(),o("small",Ft,"Mã kết quả "+e(hn.value.code),1)):D("",!0)],10,Ot)):D("",!0),n("section",{class:"daily-results","aria-label":"Kết quả chấm công ngày","aria-busy":j.value||Q.value},[n("header",zt,[n("div",null,[a[25]||(a[25]=n("h2",null,"Kết quả chấm công",-1)),L.value?(l(),o("p",Ut,[$(e(L.value)+" ",1),!j.value&&!Z.value?(l(),o(_,{key:0},[$(" · "+e(yn.value.length.toLocaleString("vi-VN"))+" nhân viên · "+e(G.value.length.toLocaleString("vi-VN"))+" bản ghi",1)],64)):D("",!0)])):D("",!0)]),T.value?(l(),Dn(W,{key:0,label:"Tải lại",icon:"pi pi-refresh",text:"",disabled:j.value||Q.value,onClick:a[7]||(a[7]=v=>Rn())},null,8,["disabled"])):D("",!0)]),n("div",qt,[(l(),o(_,null,z(k,v=>n("span",{key:v.symbol},[n("strong",{class:on(["daily-symbol",F(v.symbol)])},e(v.symbol),3),$(" "+e(v.label),1)])),64)),a[26]||(a[26]=n("span",null,[n("strong",{class:"daily-no-data"},"—"),$(" Chưa có dữ liệu")],-1)),a[27]||(a[27]=n("span",null,[n("i",{class:"daily-weekend-swatch","aria-hidden":"true"}),$(" Thứ Bảy / Chủ Nhật")],-1))]),j.value||q.value&&!T.value?(l(),o("p",Mt," Đang tải bảng chấm công… ")):Z.value?(l(),o("p",Ht,e(Z.value),1)):G.value.length?(l(),o("div",Gt,[n("div",Xt,[n("table",Jt,[n("thead",null,[n("tr",null,[a[28]||(a[28]=n("th",{scope:"col",class:"daily-person"},"Thông tin nhân viên",-1)),(l(!0),o(_,null,z(sn.value,v=>(l(),o("th",{key:v.date,scope:"col",class:on({"daily-weekend":v.weekend})},[n("time",{datetime:v.date},e(v.day),9,Wt),n("small",null,e(v.weekday),1)],2))),128))])]),n("tbody",null,[(l(!0),o(_,null,z(dn.value,v=>(l(),o("tr",{key:v.key},[n("th",Qt,[n("strong",null,e(c(v.person)),1),n("small",null,e(v.person.maNhanVien||"—")+" · "+e(v.person.tenBoPhan||Nn(v.person.maBoPhan)),1)]),(l(!0),o(_,null,z(v.days,M=>(l(),o("td",{key:M.date,class:on({"daily-weekend":M.weekend})},[M.symbol&&M.records?(l(),o("button",{key:0,type:"button",class:on(["daily-symbol daily-cell-button",F(M.symbol)]),"aria-label":c(v.person)+" · "+rn(M.date)+" · "+N(we)[M.symbol],title:N(we)[M.symbol],onClick:pn=>In(M.records)},e(M.symbol),11,Zt)):(l(),o("span",Yt,"—"))],2))),128))]))),128))])])]),yn.value.length>20?(l(),Dn(N($e),{key:0,first:(K.value-1)*w.value,rows:w.value,"rows-per-page-options":[20,50,100],"total-records":yn.value.length,template:"PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown","current-page-report-template":"{first}–{last} / {totalRecords} nhân viên",onPage:a[8]||(a[8]=v=>{w.value=v.rows,K.value=v.page+1})},null,8,["first","rows","total-records"])):D("",!0)])):(l(),o("p",jt,"Chưa có bản ghi cho phạm vi đã chọn."))],8,Kt)],64)):(l(),o("p",Bt," Quyền xem bảng chấm công ngày dành cho Admin và HR Staff. ")),E(N(Jn),{visible:mn.value,"onUpdate:visible":a[13]||(a[13]=v=>mn.value=v),header:"Xác nhận chấm công",modal:"",draggable:!1,closable:!Q.value,"close-on-escape":!Q.value,style:{width:"min(580px, calc(100vw - 28px))"}},{default:an(()=>[n("form",{class:"daily-dialog",onSubmit:Qn(Un,["prevent"])},[n("fieldset",null,[a[31]||(a[31]=n("legend",null,"Phạm vi chấm công",-1)),n("label",{class:on(["daily-choice",{selected:nn.value==="day"}])},[n("input",{type:"radio",name:"calculation-kind",checked:nn.value==="day",disabled:Q.value,onChange:a[9]||(a[9]=v=>Sn("day"))},null,40,nl),n("span",null,[a[29]||(a[29]=n("strong",null,"Ngày hiện tại",-1)),n("small",null,e(rn(cn.value))+" · Toàn bộ nhân viên",1)])],2),n("label",{class:on(["daily-choice",{selected:nn.value==="batch"}])},[n("input",{type:"radio",name:"calculation-kind",checked:nn.value==="batch",disabled:Q.value,onChange:a[10]||(a[10]=v=>Sn("batch"))},null,40,el),a[30]||(a[30]=n("span",null,[n("strong",null,"Theo kỳ (tháng)"),n("small",null,"Tất cả ngày và bộ phận trong kỳ được chọn")],-1))],2)]),n("label",null,[a[33]||(a[33]=n("span",null,"Kỳ chấm công",-1)),Y(n("select",{"onUpdate:modelValue":a[11]||(a[11]=v=>en.value=v),disabled:Q.value||!y.value.length},[a[32]||(a[32]=n("option",{value:""},"Chọn kỳ chấm công",-1)),(l(!0),o(_,null,z(y.value,v=>(l(),o("option",{key:v.id,value:String(v.id)},e(Ln(v))+" · "+e(N(Pe)[v.trangThai]),9,ll))),128))],8,tl),[[kn,en.value]])]),y.value.length?D("",!0):(l(),o("p",al,e(nn.value==="day"?"Không có kỳ khả dụng cho ngày hiện tại.":"Không có kỳ khả dụng để chấm công."),1)),n("div",ol,[E(W,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:Q.value,onClick:a[12]||(a[12]=v=>mn.value=!1)},null,8,["disabled"]),E(W,{type:"submit",label:"Xác nhận chấm công",icon:"pi pi-check",loading:Q.value,disabled:!I.value||Q.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),E(N(Ye),{visible:fn.value,position:"right",header:"Chi tiết chấm công ngày",style:{width:"min(660px, 100vw)"},"onUpdate:visible":qn},{default:an(()=>[u.value?(l(),o("section",il,[n("div",null,[n("h2",null,e(c(u.value)),1),n("p",null,e(u.value.maNhanVien||"—")+" · "+e(rn(u.value.ngayChamCong)),1)]),xn.value.length>1?(l(),o("label",sl,[a[34]||(a[34]=$(" Bản ghi trong ngày ",-1)),Y(n("select",{"onUpdate:modelValue":a[14]||(a[14]=v=>Cn.value=v)},[(l(!0),o(_,null,z(xn.value,(v,M)=>(l(),o("option",{key:v.id,value:M},e(M+1)+" · "+e([v.kyHieuCa,v.tenCa||v.maCa,Bn(v.trangThaiCong)].filter(Boolean).join(" · ")),9,rl))),128))],512),[[kn,Cn.value,void 0,{number:!0}]])])):D("",!0),n("dl",ul,[n("div",null,[a[35]||(a[35]=n("dt",null,"Bộ phận",-1)),n("dd",null,[$(e(u.value.tenBoPhan||Nn(u.value.maBoPhan))+" ",1),u.value.tenBoPhan?(l(),o("small",dl,e(u.value.maBoPhan),1)):D("",!0)])]),n("div",null,[a[36]||(a[36]=n("dt",null,"Chức vụ",-1)),n("dd",null,[$(e(u.value.tenChucVu||u.value.maChucVu||"—")+" ",1),u.value.tenChucVu?(l(),o("small",cl,e(u.value.maChucVu),1)):D("",!0)])]),n("div",null,[a[37]||(a[37]=n("dt",null,"Ca làm việc",-1)),n("dd",null,[$(e(u.value.tenCa||u.value.maCa||"—")+" ",1),n("small",null,e([u.value.maCa,u.value.kyHieuCa].filter(Boolean).join(" · ")),1)])]),n("div",null,[a[38]||(a[38]=n("dt",null,"Giờ theo ca",-1)),n("dd",null,e(u.value.gioBatDau??"—")+" – "+e(u.value.gioKetThuc??"—"),1)]),n("div",null,[a[39]||(a[39]=n("dt",null,"Giờ vào thực tế",-1)),n("dd",null,e(_n(u.value.ngayGioVaoThucTe,u.value.ngayChamCong)),1)]),n("div",null,[a[40]||(a[40]=n("dt",null,"Giờ ra thực tế",-1)),n("dd",null,e(_n(u.value.ngayGioRaThucTe,u.value.ngayChamCong)),1)]),n("div",null,[a[41]||(a[41]=n("dt",null,"Số lượt quét",-1)),n("dd",null,e(u.value.soLanQuet??"—"),1)]),n("div",null,[a[42]||(a[42]=n("dt",null,"Phút làm việc",-1)),n("dd",null,e(u.value.soPhutLamViec??"—"),1)]),n("div",null,[a[43]||(a[43]=n("dt",null,"Phút đi trễ / về sớm",-1)),n("dd",null,e(u.value.soPhutVaoTre??"—")+" / "+e(u.value.soPhutVeSom??"—"),1)]),n("div",null,[a[44]||(a[44]=n("dt",null,"Trạng thái công",-1)),n("dd",null,e(Bn(u.value.trangThaiCong)),1)]),n("div",null,[a[45]||(a[45]=n("dt",null,"Khóa",-1)),n("dd",null,e(u.value.locked==null?"—":u.value.locked?"Đã khóa":"Chưa khóa"),1)]),n("div",null,[a[46]||(a[46]=n("dt",null,"ID kỳ / bản ghi",-1)),n("dd",null,e(u.value.kyChamCongId??"—")+" / "+e(u.value.id),1)])])])):D("",!0)]),_:1},8,["visible"])]))}}),pl=xe(hl,[["__scopeId","data-v-1e15e83c"]]),gl={class:"monthly-toolbar"},ml={class:"monthly-subtitle"},vl={class:"monthly-workflow"},yl={class:"monthly-metrics"},bl={key:0,class:"monthly-check-filter"},fl=["value"],xl={key:1,class:"monthly-empty",role:"status"},kl={key:2,class:"monthly-empty",role:"status"},Cl={key:3,class:"monthly-empty",role:"status"},wl={key:4,class:"monthly-table-scroll",role:"region","aria-label":"Danh sách bản ghi công cần kiểm tra",tabindex:"0"},Nl={class:"monthly-check-table"},Tl={scope:"row"},me=20,$l=zn({__name:"AttendanceCheckTab",props:{rows:{},month:{},scope:{},busy:{type:Boolean}},emits:["refresh"],setup(t){const d=t,r=x(""),i=x(0),m=B(()=>d.rows.filter(g=>bn(g).abnormal)),b=B(()=>new Set(m.value.map(g=>g.maNhanVien)).size),w=Object.entries(Hn).filter(([,g])=>g.abnormal),C=B(()=>m.value.filter(g=>!r.value||bn(g)===Hn[r.value]).sort((g,T)=>g.ngayChamCong.localeCompare(T.ngayChamCong)||g.maNhanVien.localeCompare(T.maNhanVien,"vi"))),R=B(()=>C.value.slice(i.value,i.value+me));return Pn([()=>d.rows,r],()=>{i.value=0}),(g,T)=>(l(),o(_,null,[n("div",gl,[n("div",null,[n("h2",null,"Kiểm tra công tháng "+e(t.month),1),n("p",ml,e(t.scope)+" · Dựa trên trạng thái công ngày đã tính",1)]),E(W,{label:"Tải lại",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:t.busy,onClick:T[0]||(T[0]=S=>g.$emit("refresh"))},null,8,["disabled"])]),n("div",vl,[n("dl",yl,[n("div",null,[T[3]||(T[3]=n("dt",null,"Bản ghi đã kiểm tra",-1)),n("dd",null,e(N(de)(t.rows.length)),1)]),n("div",null,[T[4]||(T[4]=n("dt",null,"Bản ghi cần kiểm tra",-1)),n("dd",null,e(N(de)(m.value.length)),1)]),n("div",null,[T[5]||(T[5]=n("dt",null,"Nhân viên liên quan",-1)),n("dd",null,e(N(de)(b.value)),1)])]),m.value.length?(l(),o("label",bl,[T[7]||(T[7]=$(" Trạng thái công ",-1)),Y(n("select",{"onUpdate:modelValue":T[1]||(T[1]=S=>r.value=S)},[T[6]||(T[6]=n("option",{value:""},"Tất cả bất thường",-1)),(l(!0),o(_,null,z(N(w),([S,A])=>(l(),o("option",{key:S,value:S},e(A.label),9,fl))),128))],512),[[kn,r.value]])])):D("",!0),t.rows.length?m.value.length?C.value.length?(l(),o("div",wl,[n("table",Nl,[T[8]||(T[8]=n("thead",null,[n("tr",null,[n("th",{scope:"col"},"Ngày công"),n("th",{scope:"col"},"Nhân viên"),n("th",{scope:"col"},"Bộ phận"),n("th",{scope:"col"},"Ca"),n("th",{scope:"col"},"Giờ vào"),n("th",{scope:"col"},"Giờ ra"),n("th",{scope:"col"},"Trạng thái")])],-1)),n("tbody",null,[(l(!0),o(_,null,z(R.value,S=>(l(),o("tr",{key:N(Be)(S.maNhanVien,S.ngayChamCong)},[n("td",null,e(N(un)(S.ngayChamCong)),1),n("th",Tl,[$(e(N(ue)(S))+" ",1),n("small",null,e(S.maNhanVien),1)]),n("td",null,e(S.tenBoPhan||S.maBoPhan||"—"),1),n("td",null,e(S.hienThiCa||S.kyHieuCa||S.maCa||"—"),1),n("td",null,e(S.gioVao||"—"),1),n("td",null,e(S.gioRa||"—"),1),n("td",null,[n("span",{class:"monthly-check-status",style:ie({background:N(bn)(S).bg,color:N(bn)(S).text})},e(N(bn)(S).label),5)])]))),128))])])])):(l(),o("p",Cl," Không có bản ghi theo trạng thái đã chọn. ")):(l(),o("p",kl," Không có bản ghi công đã tính nào cần kiểm tra trong phạm vi đang xem. ")):(l(),o("p",xl," Chưa có dữ liệu công ngày theo bộ lọc để kiểm tra. ")),C.value.length>me?(l(),Dn(N($e),{key:5,first:i.value,"onUpdate:first":T[2]||(T[2]=S=>i.value=S),rows:me,"total-records":C.value.length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","total-records"])):D("",!0)])],64))}}),Pl={class:"attendance-calendar"},Vl={class:"monthly-table-scroll"},Sl={class:"month-grid","aria-label":"Lịch chấm công tháng"},Dl=["onContextmenu"],Bl={class:"day-top"},_l=["datetime"],El=["aria-label","onClick"],Ll=["aria-label","onClick"],Rl={key:1,class:"day-body"},Al={key:0,class:"outside-days"},Il={class:"outside-grid"},Ol=["onContextmenu"],Fl={class:"day-top"},Kl=["datetime"],zl=["aria-label","onClick"],Ul=["onClick"],ql={key:1,class:"day-body"},Ml={class:"monthly-legend","aria-label":"Chú giải trạng thái"},Hl=zn({__name:"AttendanceCalendar",props:{rows:{},year:{},month:{},readonly:{type:Boolean,default:!1}},emits:["menu","detail"],setup(t,{emit:d}){const r=t,i=d,m=B(()=>kt(r.rows)),b=B(()=>De(r.year,r.month)),w=B(()=>Array.from({length:b.value.length/7},(A,q)=>b.value.slice(q*7,q*7+7))),C=B(()=>String(r.year).padStart(4,"0")+"-"+String(r.month).padStart(2,"0")),R=B(()=>r.rows.filter(A=>!Kn(A.ngayChamCong).startsWith(C.value)).sort((A,q)=>A.ngayChamCong.localeCompare(q.ngayChamCong)));function g(A,q){r.readonly||!A||!bn(A).abnormal||(q.preventDefault(),i("menu",A,q))}function T(A){!r.readonly&&A&&!bn(A).abnormal&&i("detail",A)}function S(A){const q=bn(A);return{background:q.bg,color:q.text,borderColor:q.border}}return(A,q)=>(l(),o("div",Pl,[n("div",Vl,[n("table",Sl,[n("thead",null,[n("tr",null,[(l(),o(_,null,z(["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"],O=>n("th",{key:O,scope:"col"},e(O),1)),64))])]),n("tbody",null,[(l(!0),o(_,null,z(w.value,(O,G)=>(l(),o("tr",{key:G},[(l(!0),o(_,null,z(O,(K,sn)=>{var yn,dn;return l(),o("td",{key:K||sn,class:on({"empty-calendar-cell":!K})},[K?(l(),o("div",{key:0,class:"calendar-day",style:ie(S(m.value.get(K))),onContextmenu:j=>g(m.value.get(K),j)},[n("div",Bl,[n("time",{datetime:K,class:on({weekend:sn>4})},e(Number(K.slice(-2))),11,_l),!t.readonly&&m.value.has(K)&&N(bn)(m.value.get(K)).abnormal?(l(),o("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+N(un)(K),onClick:Qn(j=>i("menu",m.value.get(K),j),["stop"])}," ••• ",8,El)):D("",!0)]),!t.readonly&&m.value.has(K)&&!N(bn)(m.value.get(K)).abnormal?(l(),o("button",{key:0,type:"button",class:"day-body","aria-label":"Xem công ngày "+N(un)(K),onClick:j=>T(m.value.get(K))},[n("strong",null,e(((yn=m.value.get(K))==null?void 0:yn.hienThiCa)||"—"),1),n("span",null,e(N(bn)(m.value.get(K)).label),1)],8,Ll)):(l(),o("div",Rl,[n("strong",null,e(((dn=m.value.get(K))==null?void 0:dn.hienThiCa)||"—"),1),n("span",null,e(N(bn)(m.value.get(K)).label),1)]))],44,Dl)):D("",!0)],2)}),128))]))),128))])])]),R.value.length?(l(),o("section",Al,[q[0]||(q[0]=n("h3",null,"Ngày ngoài tháng thuộc kỳ công",-1)),n("div",Il,[(l(!0),o(_,null,z(R.value,O=>(l(),o("div",{key:O.ngayChamCong,class:"calendar-day",style:ie(S(O)),onContextmenu:G=>g(O,G)},[n("div",Fl,[n("time",{datetime:N(Kn)(O.ngayChamCong)},e(N(un)(O.ngayChamCong)),9,Kl),!t.readonly&&N(bn)(O).abnormal?(l(),o("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+N(un)(O.ngayChamCong),onClick:G=>i("menu",O,G)}," ••• ",8,zl)):D("",!0)]),!t.readonly&&!N(bn)(O).abnormal?(l(),o("button",{key:0,class:"day-body",type:"button",onClick:G=>T(O)},[n("strong",null,e(O.hienThiCa||"—"),1),n("span",null,e(N(bn)(O).label),1)],8,Ul)):(l(),o("div",ql,[n("strong",null,e(O.hienThiCa||"—"),1),n("span",null,e(N(bn)(O).label),1)]))],44,Ol))),128))])])):D("",!0),n("div",Ml,[(l(!0),o(_,null,z(N(Hn),(O,G)=>(l(),o("span",{key:G},[n("i",{style:ie({background:O.bg,borderColor:O.border}),"aria-hidden":"true"},null,4),$(e(O.label),1)]))),128)),q[1]||(q[1]=n("span",null,[n("i",{"aria-hidden":"true"}),$("Chưa có dữ liệu")],-1))])]))}});function _e(t){if((t==null?void 0:t.isResults)!==!0||t.data==null)throw new Error((t==null?void 0:t.message)||"Không nhận được dữ liệu chấm công hợp lệ.");return t.data}const Ee="maNhanVien ho tenDem ten maBoPhan tenBoPhan",Le="thang nam tuNgay denNgay trangThai ngayChot",jl=Ee+" "+Le+" id kyChamCongId email soDienThoai ngaySinh gioiTinh maChucVu tenChucVu ngayKhoa nguoiKhoa nguoiChot soNgayCongChuan soNgayCongThucTe soNgayDiMuon soNgayVeSom soPhutDiMuon soPhutVeSom soPhutQuaDem soNgayNghi soPhutTangCa soNgayTangCa soNgayNghiHuongLuong soNgayNghiKhongHuongLuong soNgayNghiChinhSach soNgayNghiBu tongSoNgayHuongLuong",Gl=Ee+" "+Le+" maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong";function he(t){if(!Number.isInteger(t.thang)||t.thang<1||t.thang>12||!Number.isInteger(t.nam)||t.nam<100||t.nam>9998)throw new Error("Tháng hoặc năm không hợp lệ.")}async function Xl(t){he(t);const d=new URL("/api/bang-cham-cong/export-excel",new URL("https://hrmsapi-crc3crfdegesbper.westus3-01.azurewebsites.net/graphql",window.location.origin));d.searchParams.set("thang",String(t.thang)),d.searchParams.set("nam",String(t.nam)),t.maNhanVien&&d.searchParams.set("manhanvien",t.maNhanVien),t.maBoPhan&&d.searchParams.set("mabophan",t.maBoPhan);const r=`BangChamCong_${t.nam}_${String(t.thang).padStart(2,"0")}.xlsx`;return ht(async()=>{var T,S;const i=await fetch(d,{method:"GET",credentials:"include",headers:{Authorization:`Bearer ${Ge.get()}`,Accept:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});if(i.status===401)throw new Xe(401);const m=i.headers.get("content-type")||"";if(!i.ok||m.toLowerCase().includes("json")){const A=await i.json().catch(()=>null);throw new Error((A==null?void 0:A.message)||(A==null?void 0:A.detail)||(A==null?void 0:A.title)||`Không thể xuất Excel (HTTP ${i.status}).`)}const b=await i.blob();if(!b.size)throw new Error("Máy chủ trả về tệp Excel trống.");const w=i.headers.get("content-disposition")||"",C=(T=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec(w))==null?void 0:T[1],R=/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(w);let g=(R==null?void 0:R[1])||((S=R==null?void 0:R[2])==null?void 0:S.trim())||r;if(C)try{g=decodeURIComponent(C.trim())}catch{}return g=g.replace(/[/\\]/g,"_"),{blob:b,filename:g}})}function Re(t){return he(t),"thang:"+t.thang+",nam:"+t.nam+",maBoPhan:"+JSON.stringify(t.maBoPhan||null)}async function Jl(t,d){const{data:r}=await le.query({query:Yn("query BangCongThang { bangCongThang("+Re(t)+",kyChamCongId:"+(d===void 0?"null":Mn(d))+",maNhanVien:"+JSON.stringify(t.maNhanVien)+"){isResults message data{"+jl+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),i=_e(r==null?void 0:r.bangCongThang);if(!Array.isArray(i))throw new Error("Báo cáo tháng không đúng định dạng.");return i.filter(Boolean)}async function Ne(t){const{data:d}=await le.query({query:Yn("query BangTongHopNgay { bangTongHopNgay("+Re(t)+",maNhanVien:"+JSON.stringify(t.maNhanVien)+"){isResults message data{"+Gl+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),r=_e(d==null?void 0:d.bangTongHopNgay);if(!Array.isArray(r))throw new Error("Công ngày không đúng định dạng.");const i=r.filter(Boolean);return wt(i,t.maNhanVien),i}async function Ae(t,d){let r;if(d===void 0){const i=await fe({nam:t.nam,thang:t.thang,trangThai:null});if(i.length!==1)throw new Error("Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.");[r]=i}else if(r=await nt(d),Mn(r.id)!==Mn(d)||r.nam!==t.nam||r.thang!==t.thang)throw new Error("Kỳ chấm công không khớp với tháng đã chọn.");if(r.ngayChot!=null)throw new Error("Kỳ đã chốt công, không thể tính lại.");if(r.trangThai!=="O")throw new Error("Chỉ tính công khi kỳ đang mở.");return r}async function Wl(t,d){if(!ce().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const r={...d.filter};if(he(r),r.maBoPhan&&!r.maNhanVien)throw new Error("Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.");const i=await Ae(r,d.periodId),m=t==="day"&&d.day?Kn(d.day.ngayChamCong):void 0;return{kind:t,context:{filter:r,periodId:d.periodId},periodId:Mn(i.id),date:m,scope:["Kỳ: "+(i.maKy||r.thang+"/"+r.nam),m?"Ngày: "+un(m):"Phạm vi: toàn kỳ đã chọn","Nhân viên: "+(r.maNhanVien?r.maNhanVien:"tất cả"),...r.maNhanVien?[]:["Bộ phận: tất cả"]]}}async function Ql(t){if(!ce().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const d=await Ae(t.context.filter,t.context.periodId);if(Mn(d.id)!==t.periodId)throw new Error("Kỳ công đã thay đổi.");if(t.kind==="day"){const r=t.date;if(!r||r<Kn(d.tuNgay)||r>Kn(d.denNgay))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return re(t.periodId,{kind:"day",date:r})}return t.kind==="month"?re(t.periodId,{kind:"month",year:t.context.filter.nam,month:t.context.filter.thang,employeeCode:t.context.filter.maNhanVien}):re(t.periodId,{kind:"batch"})}const Zl=`.monthly-page {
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
`,Yl=["aria-busy"],na={class:"monthly-heading"},ea={key:0,class:"monthly-actions"},ta=["disabled"],la=["value"],aa=["disabled"],oa={key:0},ia=["disabled"],sa=["value"],ra={key:1,class:"employee-filter"},ua={key:0,class:"monthly-error",role:"alert"},da={key:1,class:"monthly-error",role:"alert"},ca={key:2,class:"monthly-error",role:"alert"},ha={key:3,class:"monthly-period-choice"},pa=["value","disabled"],ga=["value"],ma={key:4,class:"monthly-notice",role:"status"},va=["disabled"],ya={key:5,class:"monthly-notice",role:"status"},ba={key:0,class:"monthly-loading",role:"status"},fa={key:1,class:"monthly-empty"},xa={class:"monthly-error",role:"alert"},ka={key:2},Ca={class:"monthly-toolbar"},wa={class:"monthly-subtitle"},Na={class:"monthly-columns"},Ta={class:"monthly-column-options"},$a=["onUpdate:modelValue"],Pa={class:"monthly-table-scroll monthly-summary-scroll",role:"region","aria-label":"Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},Va={class:"monthly-summary"},Sa=["onClick"],Da={key:0,class:"monthly-excel-empty"},Ba=["colspan"],_a={key:3,class:"monthly-empty"},Ea={key:0,class:"monthly-empty",role:"status"},La={key:1,class:"monthly-empty"},Ra={class:"monthly-error",role:"alert"},Aa={class:"monthly-toolbar"},Ia={class:"monthly-workflow"},Oa={key:0,class:"monthly-error",role:"alert"},Fa={key:1,class:"monthly-empty",role:"status"},Ka={key:2,class:"monthly-error",role:"alert"},za={class:"monthly-metrics"},Ua={key:0},qa={key:1},Ma={class:"monthly-close-actions"},Ha={key:0,role:"status"},ja={key:1,role:"status"},Ga={key:2,role:"status"},Xa={key:3,role:"status"},Ja={key:4,class:"monthly-empty"},Wa={key:0},Qa=["disabled"],Za={key:0,class:"monthly-empty",role:"status"},Ya={key:1,class:"monthly-error",role:"alert"},no={key:0},eo={key:0,role:"status"},to={key:1,class:"monthly-error",role:"alert"},lo=["disabled"],ao=zn({__name:"MonthlyAttendancePage",setup(t){const d=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),r=Zn({thang:Number(d.find(f=>f.type==="month").value),nam:Number(d.find(f=>f.type==="year").value),maBoPhan:null,maNhanVien:null}),i=x({...r}),m=x(!1),b=x(""),w=ve(),C=[{value:"attendance",label:"Bảng chấm công tháng",icon:"pi pi-table"},{value:"check",label:"Kiểm tra công",icon:"pi pi-search"},{value:"close",label:"Chốt công",icon:"pi pi-lock"}],R=()=>w.query.tab==="check"||w.query.tab==="close"?w.query.tab:"attendance",g=x(R()),T=B(()=>g.value==="close"?null:g.value==="check"?"daily":"summary");Pn(()=>w.query.tab,()=>{g.value=R()});const S=ce(),A=ct(),q=B(()=>S.can("attendance","update")),O=x([]),G=x(""),K=x(!1),sn=B(()=>[...new Map(O.value.filter(f=>f.maBoPhan).map(f=>[f.maBoPhan,{code:f.maBoPhan,label:f.tenBoPhan||f.maBoPhan}])).values()].sort((f,s)=>f.label.localeCompare(s.label,"vi"))),yn=B(()=>O.value.filter(f=>!r.maBoPhan||f.maBoPhan===r.maBoPhan).map(f=>({...f,label:f.maNhanVien+" · "+ue(f)}))),dn=x([]),j=x([]),Z=x(!1),X=x(""),P=x(null),tn=x([]),mn=x(""),nn=x(!1),en=x(""),cn=x(""),Q=B(()=>dn.value.filter(f=>!i.value.maNhanVien||f.maNhanVien===i.value.maNhanVien)),hn=Zn(Ct.map(f=>({...f}))),fn=B(()=>hn.filter(f=>f.visible)),xn=B(()=>String(i.value.thang).padStart(2,"0")+"/"+i.value.nam),Cn=et(),u=x(!1),c=x(!1),k=x(!1),F=x(""),U=x(""),V=B(()=>r.nam!==i.value.nam||r.thang!==i.value.thang),y=B(()=>{var f;return Cn.canClose.value&&!V.value&&!nn.value&&((f=P.value)==null?void 0:f.trangThai)==="O"}),I=B(()=>{var f;return[i.value.maBoPhan?((f=sn.value.find(({code:s})=>s===i.value.maBoPhan))==null?void 0:f.label)||i.value.maBoPhan:"Tất cả bộ phận",i.value.maNhanVien?"Nhân viên "+i.value.maNhanVien:"Tất cả nhân viên"].join(" · ")}),Bn=f=>f?new Date(f).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"}):"—",L=x(!1),J=x(!1),rn=x(""),_n=B(()=>q.value?V.value||r.maNhanVien!==i.value.maNhanVien||r.maBoPhan!==i.value.maBoPhan?"Áp dụng bộ lọc trước khi chấm công.":nn.value?"Đang tải kỳ chấm công…":P.value?P.value.ngayChot!=null||["C","L"].includes(P.value.trangThai)?"Kỳ đã chốt hoặc khóa, không thể tính lại.":P.value.trangThai!=="O"?"Chỉ tính công khi kỳ đang mở.":i.value.maBoPhan&&!i.value.maNhanVien?"Chọn một nhân viên hoặc bỏ bộ lọc bộ phận để chấm công toàn kỳ.":"":"Cần có kỳ chấm công cho tháng đã chọn.":"Bạn không có quyền chấm công tháng."),wn=x(!1),En=x(!1),Ln=x(""),Nn=x([]),Rn=x(),Vn=x({...i.value}),jn=x(),An=x(!1),Sn=x(),Gn=x(""),Un=x(!1);let In=0,qn=0,h=0,a=!1;const v=new Set,M=f=>JSON.stringify(f);async function pn(){K.value=!0,G.value="";try{const f=await dt.list(null);a||(O.value=f.map(s=>({maNhanVien:s.maNhanVien,ho:s.ho,tenDem:s.tenDem,ten:s.ten,hoTen:s.hoTen,maBoPhan:s.maBoPhan,tenBoPhan:s.tenBoPhan})))}catch(f){a||(G.value=vn(f))}finally{a||(K.value=!1)}}async function ln(){const f=++qn,s=P.value&&P.value.nam===i.value.nam&&P.value.thang===i.value.thang?String(P.value.id):null;P.value=null,tn.value=[],mn.value="",nn.value=!0;try{const p=await fe({nam:i.value.nam,thang:i.value.thang,trangThai:null});if(f!==qn||a)return;tn.value=p,P.value=p.find(H=>String(H.id)===s)??(p.length===1?p[0]:null),p.length||(mn.value="Chưa có kỳ chấm công cho tháng này.")}catch(p){f===qn&&!a&&(mn.value=vn(p))}finally{f===qn&&!a&&(nn.value=!1)}}function ae(){!y.value||L.value||J.value||u.value||(F.value="",k.value=!1,c.value=!0)}async function Oe(){const f=P.value;if(!(!f||!y.value||!c.value||!k.value||L.value||J.value||u.value)){u.value=!0,F.value="";try{const s=await lt(f.id,"close","O");if(a)return;P.value=s,c.value=!1,rn.value="Đã chốt kỳ chấm công "+f.maKy+".",en.value="",cn.value=""}catch(s){if(a)return;c.value=!1,F.value=vn(s),k.value=!1,en.value="",cn.value="",await ln()}finally{a||(u.value=!1)}}}Je(()=>!u.value&&!L.value),We(()=>!u.value&&!L.value);async function ne(){const f=ln();T.value==="summary"&&await Tn(),await f,!a&&!nn.value&&T.value==="summary"&&await Tn()}function Fe(f){if(L.value||J.value||u.value||V.value)return;const s=f.target.value;P.value=tn.value.find(p=>String(p.id)===s)??null,rn.value="",F.value="",T.value==="summary"&&Tn()}async function Tn(f=!1){var ee;const s=++In,p={...i.value},H=T.value;if(X.value="",!H){Z.value=!1;return}const $n=(ee=P.value)==null?void 0:ee.id;if(H==="summary"&&$n===void 0){dn.value=[],en.value="",Z.value=!1;return}const On=H==="summary"?JSON.stringify([p,$n]):M(p);if(!f&&(H==="summary"?en.value:cn.value)===On){Z.value=!1;return}Z.value=!0;try{if(H==="summary"){const te=await Jl(p,$n);s===In&&!a&&(dn.value=te,en.value=On)}else{const te=await Ne(p);s===In&&!a&&(j.value=te,cn.value=On)}}catch(te){s===In&&!a&&(X.value=vn(te),H==="summary"?(dn.value=[],en.value=""):(j.value=[],cn.value=""))}finally{s===In&&!a&&(Z.value=!1)}}function Ke(){if(!(L.value||J.value||u.value)){U.value="";try{const f=g.value==="close",s=f?{...i.value,nam:r.nam,thang:r.thang}:{...r};if(he(s),!f&&s.maNhanVien&&!yn.value.some(p=>p.maNhanVien===s.maNhanVien))throw new Error("Nhân viên không thuộc bộ phận đã chọn.");i.value=s,F.value="",b.value="",en.value="",cn.value="",wn.value=!1,rn.value="",ne(),T.value==="daily"&&Tn(!0)}catch(f){U.value=vn(f)}}}async function ze(){if(!(m.value||L.value||J.value)){m.value=!0,b.value="";try{const{blob:f,filename:s}=await Xl({...i.value});if(a)return;const p=URL.createObjectURL(f),H=document.createElement("a");H.href=p,H.download=s,document.body.append(H);try{H.click()}finally{H.remove(),setTimeout(()=>URL.revokeObjectURL(p),1e3)}}catch(f){a||(b.value=vn(f))}finally{a||(m.value=!1)}}}Pn(()=>r.maBoPhan,()=>{r.maNhanVien&&!yn.value.some(f=>f.maNhanVien===r.maNhanVien)&&(r.maNhanVien=null)}),Pn(T,()=>{Tn()}),Pn(g,()=>{U.value=""});async function Ue(f){const s=++h;Rn.value=f,Vn.value={...i.value,maNhanVien:f.maNhanVien},wn.value=!0,En.value=!0,Ln.value="",Nn.value=[];try{const p=await Ne({...Vn.value});s===h&&!a&&(Nn.value=p)}catch(p){s===h&&!a&&(Ln.value=vn(p))}finally{s===h&&!a&&(En.value=!1)}}Pn(wn,f=>{f||++h});async function qe(){if(!jn.value||En.value||Ln.value||!Nn.value.length)return;const f=document.createElement("iframe");f.title="Bản in phiếu chấm công",f.style.cssText="position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;",document.body.append(f),v.add(f);const s=f.contentDocument,p=f.contentWindow;if(!s||!p){f.remove(),v.delete(f);return}s.open(),s.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>'),s.close();const H=s.createElement("style");H.textContent=Zl,s.head.append(H),s.body.append(s.importNode(jn.value,!0));const $n=()=>{f.remove(),v.delete(f)};p.addEventListener("afterprint",$n,{once:!0});try{if(await s.fonts.ready,a){$n();return}p.focus(),p.print()}catch(On){rn.value="Không mở được hộp thoại in: "+vn(On),$n()}setTimeout($n,6e4)}async function Me(){const f=P.value;if(!(!f||_n.value||L.value||J.value||u.value)){Sn.value=void 0,Un.value=!1,Gn.value="",An.value=!0,J.value=!0;try{const s=await Wl("month",{filter:{...i.value},periodId:f.id});a||(Sn.value=s)}catch(s){a||(Gn.value=vn(s),ne())}finally{a||(J.value=!1)}}}async function He(){var p;const f=P.value,s=Sn.value;if(!(!An.value||!s||!f||String(f.id)!==s.periodId||_n.value||u.value||L.value||J.value||!Un.value)){L.value=!0;try{const H=await Ql(s);if(a)return;H.isResults?A.success(H.message):A.error(H.message)}catch(H){a||A.error(H)}finally{a||(An.value=!1,en.value="",cn.value="",await Tn(!0),await ln(),!a&&String((p=P.value)==null?void 0:p.id)!==s.periodId&&await Tn(),L.value=!1)}}}return ye(()=>{pn(),ne(),T.value==="daily"&&Tn()}),be(()=>{a=!0,++In,++h,++qn,v.forEach(f=>f.remove())}),(f,s)=>(l(),o("section",{class:"monthly-page","aria-busy":L.value||u.value},[n("header",na,[n("div",null,[s[16]||(s[16]=n("h1",null,"Bảng chấm công tháng",-1)),n("p",null,[$(" Tháng "+e(xn.value),1),P.value?(l(),o(_,{key:0},[$(" · "+e(N(Pe)[P.value.trangThai]||P.value.trangThai)+" · "+e(N(un)(P.value.tuNgay))+" – "+e(N(un)(P.value.denNgay)),1),P.value.ngayChot?(l(),o(_,{key:0},[$(" · Chốt: "+e(N(un)(P.value.ngayChot)),1)],64)):D("",!0)],64)):D("",!0)])]),g.value==="attendance"?(l(),o("div",ea,[E(W,{label:"Xuất Excel",icon:"pi pi-file-excel",severity:"success",outlined:"",loading:m.value,disabled:m.value||L.value||J.value,onClick:ze},null,8,["loading","disabled"]),E(W,{label:"Tổng hợp công tháng",icon:"pi pi-calculator",disabled:!!_n.value||L.value||J.value,loading:L.value,onClick:Me},null,8,["disabled","loading"])])):D("",!0)]),n("form",{class:on(["monthly-filters",{"monthly-period-filters":g.value==="close"}]),onSubmit:Qn(Ke,["prevent"])},[n("label",null,[s[17]||(s[17]=$("Tháng",-1)),Y(n("select",{"onUpdate:modelValue":s[0]||(s[0]=p=>r.thang=p),disabled:L.value||J.value||u.value},[(l(),o(_,null,z(12,p=>n("option",{key:p,value:p},"Tháng "+e(p),9,la)),64))],8,ta),[[kn,r.thang,void 0,{number:!0}]])]),n("label",null,[s[18]||(s[18]=$("Năm",-1)),Y(n("input",{"onUpdate:modelValue":s[1]||(s[1]=p=>r.nam=p),type:"number",min:"100",max:"9998",required:"",disabled:L.value||J.value||u.value},null,8,aa),[[Fn,r.nam,void 0,{number:!0}]])]),g.value!=="close"?(l(),o("label",oa,[s[20]||(s[20]=$("Bộ phận",-1)),Y(n("select",{"onUpdate:modelValue":s[2]||(s[2]=p=>r.maBoPhan=p),disabled:L.value||J.value||K.value},[s[19]||(s[19]=n("option",{value:null},"Tất cả bộ phận",-1)),(l(!0),o(_,null,z(sn.value,p=>(l(),o("option",{key:p.code,value:p.code},e(p.label),9,sa))),128))],8,ia),[[kn,r.maBoPhan]])])):D("",!0),g.value!=="close"?(l(),o("label",ra,[s[21]||(s[21]=$("Nhân viên",-1)),E(N(ut),{modelValue:r.maNhanVien,"onUpdate:modelValue":s[3]||(s[3]=p=>r.maNhanVien=p),options:yn.value,"option-label":"label","option-value":"maNhanVien",filter:"","show-clear":"",placeholder:"Tất cả / tìm mã hoặc họ tên",disabled:L.value||J.value||K.value,loading:K.value,"aria-label":"Chọn nhân viên"},null,8,["modelValue","options","disabled","loading"])])):D("",!0),E(W,{type:"submit",label:"Áp dụng",icon:"pi pi-filter",disabled:L.value||J.value||u.value},null,8,["disabled"])],34),U.value?(l(),o("p",ua,e(U.value),1)):D("",!0),g.value==="attendance"&&b.value?(l(),o("p",da,e(b.value),1)):D("",!0),g.value!=="close"&&G.value?(l(),o("p",ca,[$(" Không tải được danh mục: "+e(G.value)+" ",1),n("button",{type:"button",onClick:pn},"Thử lại")])):D("",!0),tn.value.length>1&&g.value!=="check"?(l(),o("div",ha,[s[23]||(s[23]=n("label",{for:"monthly-period-selection"},"Kỳ chấm công",-1)),n("select",{id:"monthly-period-selection",value:P.value?String(P.value.id):"",disabled:L.value||J.value||u.value||V.value,onChange:Fe},[s[22]||(s[22]=n("option",{value:""},"Chọn kỳ",-1)),(l(!0),o(_,null,z(tn.value,p=>(l(),o("option",{key:p.id,value:String(p.id)},e(p.maKy)+" · "+e(N(un)(p.tuNgay))+" – "+e(N(un)(p.denNgay)),9,ga))),128))],40,pa)])):D("",!0),g.value==="attendance"&&_n.value?(l(),o("p",ma,[$(e(mn.value||_n.value)+" ",1),mn.value?(l(),o("button",{key:0,type:"button",disabled:L.value||J.value,onClick:ne}," Tải lại kỳ ",8,va)):D("",!0)])):D("",!0),rn.value?(l(),o("p",ya,e(rn.value),1)):D("",!0),E(N(rt),{value:g.value,"onUpdate:value":s[7]||(s[7]=p=>g.value=p),class:"monthly-sheet monthly-workflow-tabs",scrollable:""},{default:an(()=>[E(N(ot),{"aria-label":"Nghiệp vụ chấm công tháng"},{default:an(()=>[(l(),o(_,null,z(C,p=>E(N(it),{key:p.value,value:p.value,disabled:(L.value||J.value)&&p.value!=="attendance"||u.value&&p.value!=="close"},{default:an(()=>[n("i",{class:on(p.icon),"aria-hidden":"true"},null,2),$(" "+e(p.label),1)]),_:2},1032,["value","disabled"])),64))]),_:1}),E(N(st),null,{default:an(()=>[E(N(ge),{value:"attendance"},{default:an(()=>[nn.value||Z.value?(l(),o("div",ba,[(l(),o(_,null,z(4,p=>n("span",{key:p})),64)),s[24]||(s[24]=n("p",null,"Đang tải dữ liệu công tháng…",-1))])):X.value?(l(),o("div",fa,[n("p",xa,e(X.value),1),E(W,{label:"Thử lại",onClick:s[4]||(s[4]=p=>Tn(!0))})])):P.value?(l(),o("section",ka,[n("div",Ca,[n("div",null,[n("h2",null,"Bảng tổng hợp tháng "+e(xn.value),1),n("p",wa," Kỳ "+e(P.value.maKy)+" · "+e(Q.value.length)+" nhân viên · Nhấn họ tên để xem và in phiếu ",1)]),n("details",Na,[s[25]||(s[25]=n("summary",null,"Chọn cột hiển thị",-1)),n("div",Ta,[(l(!0),o(_,null,z(hn,p=>(l(),o("label",{key:p.key},[Y(n("input",{"onUpdate:modelValue":H=>p.visible=H,type:"checkbox"},null,8,$a),[[pe,p.visible]]),$(e(p.label),1)]))),128))])])]),n("div",Pa,[n("table",Va,[n("colgroup",null,[s[26]||(s[26]=n("col",{class:"summary-code-col"},null,-1)),s[27]||(s[27]=n("col",{class:"summary-name-col"},null,-1)),s[28]||(s[28]=n("col",{class:"summary-dept-col"},null,-1)),(l(!0),o(_,null,z(fn.value,p=>(l(),o("col",{key:p.key,class:"summary-data-col"}))),128))]),n("thead",null,[n("tr",null,[s[29]||(s[29]=n("th",{scope:"col"},"Mã nhân viên",-1)),s[30]||(s[30]=n("th",{scope:"col"},"Họ và tên",-1)),s[31]||(s[31]=n("th",{scope:"col"},"Bộ phận",-1)),(l(!0),o(_,null,z(fn.value,p=>(l(),o("th",{key:p.key,scope:"col",class:on({"monthly-excel-total":p.key==="tongSoNgayHuongLuong"})},e(p.label),3))),128))])]),n("tbody",null,[(l(!0),o(_,null,z(Q.value,p=>(l(),o("tr",{key:String(p.id??p.maNhanVien)},[n("td",null,e(p.maNhanVien),1),n("td",null,[n("button",{type:"button",class:"monthly-name",onClick:H=>Ue(p)},e(N(ue)(p)),9,Sa)]),n("td",null,e(p.tenBoPhan||p.maBoPhan||"—"),1),(l(!0),o(_,null,z(fn.value,H=>(l(),o("td",{key:H.key,class:on({"monthly-excel-total":H.key==="tongSoNgayHuongLuong"})},e(N(de)(p[H.key],H.hours)),3))),128))]))),128)),Q.value.length?D("",!0):(l(),o("tr",Da,[n("td",{colspan:fn.value.length+3},[...s[32]||(s[32]=[n("div",{class:"monthly-empty"}," Chưa có kết quả chấm công tháng cho kỳ và bộ lọc đã chọn. ",-1)])],8,Ba)]))])])])])):(l(),o("p",_a,"Chọn kỳ chấm công để xem kết quả."))]),_:1}),E(N(ge),{value:"check"},{default:an(()=>[g.value==="check"&&Z.value?(l(),o("p",Ea," Đang tải dữ liệu công ngày… ")):g.value==="check"&&X.value?(l(),o("div",La,[n("p",Ra,e(X.value),1),E(W,{label:"Thử lại",onClick:s[5]||(s[5]=p=>Tn(!0))})])):g.value==="check"?(l(),Dn($l,{key:2,rows:j.value,month:xn.value,scope:I.value,busy:L.value||J.value,onRefresh:s[6]||(s[6]=p=>Tn(!0))},null,8,["rows","month","scope","busy"])):D("",!0)]),_:1}),E(N(ge),{value:"close"},{default:an(()=>[n("div",Aa,[n("div",null,[n("h2",null,"Chốt công tháng "+e(xn.value),1),s[33]||(s[33]=n("p",{class:"monthly-subtitle"},"Phạm vi: tất cả bộ phận và nhân viên trong kỳ.",-1))]),E(W,{label:"Tải lại kỳ",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:nn.value||u.value,onClick:ne},null,8,["disabled"])]),n("div",Ia,[F.value?(l(),o("p",Oa,e(F.value),1)):D("",!0),nn.value?(l(),o("p",Fa,"Đang tải kỳ chấm công…")):mn.value?(l(),o("p",Ka,e(mn.value),1)):P.value?(l(),o(_,{key:3},[n("dl",za,[n("div",null,[s[34]||(s[34]=n("dt",null,"Mã kỳ",-1)),n("dd",null,e(P.value.maKy),1)]),n("div",null,[s[35]||(s[35]=n("dt",null,"Khoảng ngày",-1)),n("dd",null,e(N(un)(P.value.tuNgay))+" – "+e(N(un)(P.value.denNgay)),1)]),n("div",null,[s[36]||(s[36]=n("dt",null,"Trạng thái",-1)),n("dd",null,[E(tt,{status:P.value.trangThai},null,8,["status"])])]),P.value.ngayChot?(l(),o("div",Ua,[s[37]||(s[37]=n("dt",null,"Đã chốt lúc",-1)),n("dd",null,e(Bn(P.value.ngayChot)),1)])):D("",!0),P.value.nguoiChot?(l(),o("div",qa,[s[38]||(s[38]=n("dt",null,"Người chốt",-1)),n("dd",null,e(P.value.nguoiChot),1)])):D("",!0)]),n("div",Ma,[P.value.trangThai==="C"||P.value.trangThai==="L"?(l(),o("p",Ha," Kỳ này đã hoàn tất chốt công. ")):P.value.trangThai!=="O"?(l(),o("p",ja," Chỉ có thể chốt khi kỳ đang mở. ")):N(Cn).canClose.value?V.value?(l(),o("p",Xa," Áp dụng tháng và năm đã chọn trước khi chốt công. ")):(l(),o(_,{key:4},[s[39]||(s[39]=n("p",null," Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính lại công. ",-1)),E(W,{label:"Chốt kỳ chấm công",icon:"pi pi-lock",disabled:L.value||J.value||u.value,onClick:ae},null,8,["disabled"])],64)):(l(),o("p",Ga," Bạn không có quyền chốt kỳ chấm công. "))])],64)):(l(),o("p",Ja,"Chọn kỳ chấm công để xem trạng thái."))])]),_:1})]),_:1})]),_:1},8,["value"]),E(N(Jn),{visible:c.value,"onUpdate:visible":s[10]||(s[10]=p=>c.value=p),header:"Xác nhận chốt kỳ chấm công",modal:"",draggable:!1,closable:!u.value,"close-on-escape":!u.value,style:{width:"min(510px, calc(100vw - 28px))"}},{footer:an(()=>[E(W,{label:"Hủy",severity:"secondary",outlined:"",disabled:u.value,onClick:s[9]||(s[9]=p=>c.value=!1)},null,8,["disabled"]),E(W,{label:"Xác nhận chốt công",icon:"pi pi-lock",loading:u.value,disabled:!y.value||!k.value||u.value,onClick:Oe},null,8,["loading","disabled"])]),default:an(()=>[P.value?(l(),o("p",Wa,[s[40]||(s[40]=$(" Bạn sắp chốt kỳ ",-1)),n("strong",null,e(P.value.maKy),1),$(" ("+e(N(un)(P.value.tuNgay))+" – "+e(N(un)(P.value.denNgay))+") cho tất cả bộ phận và nhân viên. ",1)])):D("",!0),n("label",null,[Y(n("input",{"onUpdate:modelValue":s[8]||(s[8]=p=>k.value=p),type:"checkbox",disabled:u.value},null,8,Qa),[[pe,k.value]]),s[41]||(s[41]=$(" Tôi xác nhận chốt công cho toàn kỳ.",-1))])]),_:1},8,["visible","closable","close-on-escape"]),E(N(Jn),{visible:wn.value,"onUpdate:visible":s[12]||(s[12]=p=>wn.value=p),modal:"",header:"Phiếu chấm công tháng",style:{width:"1080px",maxWidth:"96vw"}},{footer:an(()=>[E(W,{label:"Đóng",severity:"secondary",outlined:"",onClick:s[11]||(s[11]=p=>wn.value=!1)}),E(W,{label:"In phiếu",icon:"pi pi-print",disabled:En.value||!!Ln.value||!Nn.value.length,onClick:qe},null,8,["disabled"])]),default:an(()=>{var p,H,$n,On,ee;return[En.value?(l(),o("div",Za,"Đang tải phiếu chấm công…")):Ln.value?(l(),o("p",Ya,e(Ln.value),1)):(l(),o("div",{key:2,ref_key:"reportElement",ref:jn,class:"monthly-report"},[n("h2",null," PHIẾU CHẤM CÔNG THÁNG "+e(String(Vn.value.thang).padStart(2,"0"))+"/"+e(Vn.value.nam),1),n("p",null,[n("strong",null,e(N(ue)(Rn.value)),1),$(" · "+e((p=Rn.value)==null?void 0:p.maNhanVien)+" · "+e(((H=Rn.value)==null?void 0:H.tenBoPhan)||(($n=Rn.value)==null?void 0:$n.maBoPhan)||"—"),1)]),n("p",null," Kỳ công: "+e(N(un)((On=Nn.value[0])==null?void 0:On.tuNgay))+" – "+e(N(un)((ee=Nn.value[0])==null?void 0:ee.denNgay)),1),Nn.value.length?D("",!0):(l(),o("p",no,"Chưa có dữ liệu chấm công.")),E(Hl,{rows:Nn.value,year:Vn.value.nam,month:Vn.value.thang,readonly:""},null,8,["rows","year","month"])],512))]}),_:1},8,["visible"]),E(N(Jn),{visible:An.value,"onUpdate:visible":s[15]||(s[15]=p=>An.value=p),modal:"",header:"Xác nhận chấm công tháng",draggable:!1,closable:!L.value&&!J.value,"close-on-escape":!L.value&&!J.value,style:{width:"min(520px, 96vw)"}},{footer:an(()=>[E(W,{label:"Hủy",severity:"secondary",outlined:"",disabled:L.value||J.value,onClick:s[14]||(s[14]=p=>An.value=!1)},null,8,["disabled"]),E(W,{label:"Xác nhận chấm công",icon:"pi pi-calculator",loading:L.value,disabled:!Sn.value||!Un.value||J.value||L.value||!!_n.value,onClick:He},null,8,["loading","disabled"])]),default:an(()=>[J.value?(l(),o("p",eo,"Đang kiểm tra kỳ chấm công…")):D("",!0),Gn.value?(l(),o("p",to,e(Gn.value),1)):D("",!0),Sn.value?(l(),o(_,{key:2},[n("ul",null,[(l(!0),o(_,null,z(Sn.value.scope,p=>(l(),o("li",{key:p},e(p),1))),128))]),s[43]||(s[43]=n("p",{class:"monthly-subtitle"},"Tổng hợp số liệu tháng từ công ngày của kỳ đã chọn.",-1)),n("label",null,[Y(n("input",{"onUpdate:modelValue":s[13]||(s[13]=p=>Un.value=p),type:"checkbox",disabled:L.value},null,8,lo),[[pe,Un.value]]),s[42]||(s[42]=$(" Tôi xác nhận phạm vi tính công. ",-1))])],64)):D("",!0)]),_:1},8,["visible","closable","close-on-escape"])],8,Yl))}}),oo={class:"report-export-buttons",role:"group","aria-label":"Xuất báo cáo đang chọn"},io=zn({__name:"ReportExportButtons",props:{formats:{default:()=>[]},busy:{default:null},disabled:{type:Boolean,default:!1}},emits:["export"],setup(t,{emit:d}){const r=d;return(i,m)=>(l(),o("div",oo,[(l(),o(_,null,z(["excel","pdf"],b=>E(W,{key:b,type:"button",label:b==="excel"?"Xuất Excel":"Xuất PDF",icon:b==="excel"?"pi pi-file-excel":"pi pi-file-pdf",severity:"secondary",outlined:"",loading:t.busy===b,disabled:t.disabled||!!t.busy||!t.formats.includes(b),title:t.formats.includes(b)?"Xuất toàn bộ kết quả theo bộ lọc đã áp dụng":"Chức năng xuất chưa khả dụng cho báo cáo này",onClick:w=>r("export",b)},null,8,["label","icon","loading","disabled","title","onClick"])),64))]))}}),Ie=xe(io,[["__scopeId","data-v-c24745f8"]]),so=Yn`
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
`;function ke(t){var i,m;if(!Number.isInteger(t.thang)||t.thang<1||t.thang>12||!Number.isInteger(t.nam)||t.nam<1753||t.nam>9998)throw new Error("Tháng hoặc năm báo cáo không hợp lệ.");const d=((i=t.ten)==null?void 0:i.trim())||null,r=((m=t.maBoPhan)==null?void 0:m.trim())||null;if(d&&(d.length>100||[...d].some(b=>b.charCodeAt(0)<32||b.charCodeAt(0)===127)))throw new Error("Tên tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.");return{thang:t.thang,nam:t.nam,ten:d,maBoPhan:r}}async function ro(t,d=1,r=20){const i={...ke(t),pageIndex:d,pageSize:r};if(!Number.isInteger(d)||d<1||!Number.isInteger(r)||r<1||r>200)throw new Error("Thông tin phân trang báo cáo không hợp lệ.");const{data:m}=await le.query({query:so,variables:{input:i},fetchPolicy:"no-cache",errorPolicy:"none"}),b=m==null?void 0:m.diMuonVeSom;if((b==null?void 0:b.isResults)!==!0||!b.data)throw new Error((b==null?void 0:b.message)||"Không thể tải báo cáo đi muộn / về sớm.");const w=b.data;if(!Array.isArray(w.items)||!Number.isInteger(w.pageIndex)||w.pageIndex<1||!Number.isInteger(w.pageSize)||w.pageSize<1||!Number.isSafeInteger(w.totalRecords)||w.totalRecords<0||!Number.isSafeInteger(w.totalPages)||w.totalPages<0)throw new Error("Dữ liệu phân trang báo cáo không hợp lệ.");return{...w,items:w.items.filter(C=>C!==null)}}function uo(t,d){const r=ke(t);if(d!=="excel"&&d!=="pdf")throw new Error("Định dạng xuất báo cáo không hợp lệ.");return vt("/api/di-muon-ve-som/export-"+d,{...r},d,`DiMuonVeSom_${r.nam}_${String(r.thang).padStart(2,"0")}.${d==="pdf"?"pdf":"xlsx"}`)}function co(t){const d=t==null?void 0:t.trim().toUpperCase();if(!d)return se.global.t("common.attendanceStatus.EMPTY");const r=`common.attendanceStatus.${d}`;return se.global.t(se.global.te(r)?r:"common.attendanceStatus.UNKNOWN")}function ho(){return se.global.t("common.attendanceStatus.label")}const gn=(t,d,r,i=120,m=!1)=>({key:t,label:d,group:r,width:i,numeric:m,total:m}),po=[gn("code","Mã nhân viên","Nhân sự",108),gn("name","Họ và tên","Nhân sự",190),gn("departmentCode","Mã bộ phận","Đơn vị"),gn("department","Bộ phận","Đơn vị",175),gn("birthDate","Ngày sinh","Thông tin cá nhân"),gn("gender","Giới tính","Thông tin cá nhân",90),gn("period","Tháng / Năm","Chấm công"),gn("date","Ngày chấm công","Chấm công",140),gn("shiftCode","Mã ca","Ca làm việc",90),gn("shift","Tên ca","Ca làm việc",150),gn("scheduledIn","Giờ bắt đầu","Ca làm việc"),gn("scheduledOut","Giờ kết thúc","Ca làm việc"),gn("night","Ca đêm","Ca làm việc",90),gn("checkIn","Giờ vào","Thực tế"),gn("checkOut","Giờ ra","Thực tế"),gn("late","Đi trễ (phút)","Chênh lệch",120,!0),gn("early","Về sớm (phút)","Chênh lệch",120,!0),gn("status","Tình trạng","Đánh giá",150)];function go(){return po.map(t=>t.key==="status"?{...t,label:ho()}:t)}function Te(t){return t?/^\d{4}-\d{2}-\d{2}/.test(t)?t.slice(0,10).split("-").reverse().join("/"):t:"—"}const oe=t=>at(t)||t||"—";function mo(t,d,r){return t.map((i,m)=>({id:`${d}:${r}:${m}:${i.maNhanVien}:${i.ngayChamCong}:${i.maCa}`,code:i.maNhanVien,name:i.hoVaTen||i.maNhanVien,departmentCode:i.maBoPhan||"—",department:i.tenBoPhan||"—",birthDate:Te(i.ngaySinh),gender:i.gioiTinh||"—",period:i.thang!==null&&i.nam!==null?`${i.thang}/${i.nam}`:"—",date:Te(i.ngayChamCong),shiftCode:i.maCa||"—",shift:i.tenCa||"—",scheduledIn:oe(i.gioBatDau),scheduledOut:oe(i.gioKetThuc),night:i.tinhCaDem===null?"—":i.tinhCaDem?"Có":"Không",checkIn:oe(i.gioVao),checkOut:oe(i.gioRa),late:i.diTre,early:i.veSom,status:co(i.tinhTrang),statusCode:i.tinhTrang||""}))}const vo={class:"late-early-report"},yo=["disabled"],bo=["value"],fo={class:"report-filter-actions"},xo={key:0,class:"report-error",role:"alert"},ko={key:1,class:"report-error",role:"alert"},Co={class:"report-metrics"},wo=["aria-busy"],No={class:"report-panel-heading"},To={key:0,class:"report-feedback",role:"status"},$o={key:1,class:"report-error",role:"alert"},Po={key:2,class:"report-loading",role:"status"},Vo={key:3,class:"report-error",role:"alert"},So={class:"report-pagination"},Do=["disabled"],Bo=["value"],_o=["disabled"],Eo={class:"report-page-current"},Lo=["disabled"],Ro={key:0,class:"report-detail"},Ao={class:"report-detail-values"},Io=zn({__name:"LateEarlyReport",setup(t){function d(){const V=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date);return V.find(y=>y.type==="year").value+"-"+V.find(y=>y.type==="month").value}const r=d(),i=Zn({period:r,department:"",name:""}),m=x({...i}),b=x(1),w=x(20),C=Zn({pageIndex:1,pageSize:20,totalRecords:0,totalPages:0}),R=x([]),g=x(!1),T=x(""),S=x(""),A=x([]),q=x(!1),O=x(""),G=x(null),K=x(""),sn=x(""),yn=x(null),dn=x(!1);let j=0,Z=0,X=!1;function P(V){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(V.period))throw new Error("Vui lòng chọn tháng báo cáo hợp lệ.");const[y,I]=V.period.split("-").map(Number);return ke({thang:I,nam:y,ten:V.name,maBoPhan:V.department})}const tn=B(()=>P(m.value)),mn=B(()=>m.value.period.split("-").reverse().join("/")),nn=B(()=>{var V;return((V=A.value.find(y=>y.code===m.value.department))==null?void 0:V.name)||m.value.department||"Tất cả bộ phận"}),en=B(()=>mo(R.value,C.pageIndex,C.pageSize)),cn=B(()=>go()),Q=B(()=>en.value.find(V=>V.id===yn.value)||null),hn=B(()=>Math.max(1,C.totalPages)),fn=B(()=>(C.pageIndex-1)*C.pageSize),xn=B(()=>[["Tổng bản ghi",g.value?"—":Wn(C.totalRecords),"pi-list","Toàn bộ kết quả theo bộ lọc"],["Nhân viên / trang",g.value?"—":String(new Set(R.value.map(V=>V.maNhanVien)).size),"pi-users","Trong trang đang xem"],["Đi trễ (phút)",g.value?"—":Wn(R.value.reduce((V,y)=>V+y.diTre,0)),"pi-sign-in","Tổng trên trang đang xem"],["Về sớm (phút)",g.value?"—":Wn(R.value.reduce((V,y)=>V+y.veSom,0)),"pi-sign-out","Tổng trên trang đang xem"]]);async function Cn(){const V=++j,y=b.value,I=w.value,Bn={...tn.value};g.value=!0,T.value="",R.value=[],Object.assign(C,{pageIndex:y,pageSize:I,totalRecords:0,totalPages:0}),dn.value=!1;try{const L=await ro(Bn,y,I);if(V!==j||X)return;if(L.totalRecords>0&&L.totalPages>0&&y>L.totalPages){b.value=L.totalPages;return}R.value=L.items,Object.assign(C,{pageIndex:L.pageIndex,pageSize:L.pageSize,totalRecords:L.totalRecords,totalPages:L.totalPages})}catch(L){V===j&&!X&&(T.value=vn(L))}finally{V===j&&!X&&(g.value=!1)}}async function u(){const V=++Z;q.value=!0,O.value="";try{const y=await Ve();V===Z&&!X&&(A.value=y)}catch(y){V===Z&&!X&&(O.value=vn(y))}finally{V===Z&&!X&&(q.value=!1)}}function c(){try{const V=P(i);m.value={period:i.period,department:V.maBoPhan||"",name:V.ten||""},b.value=1,S.value="",K.value="",sn.value=""}catch(V){S.value=vn(V)}}function k(){Object.assign(i,{period:r,department:"",name:""}),c()}async function F(V){if(G.value||g.value||T.value||!C.totalRecords)return;const y={...tn.value};G.value=V,K.value="",sn.value="";try{const I=await uo(y,V);if(X)return;yt(I),sn.value=`Đã xuất ${V==="pdf"?"PDF":"Excel"} theo bộ lọc tháng ${String(y.thang).padStart(2,"0")}/${y.nam}.`}catch(I){X||(K.value=vn(I))}finally{X||(G.value=null)}}function U(V){yn.value=V.id,dn.value=!0}return Pn(w,()=>{b.value=1},{flush:"sync"}),Pn([m,b,w],Cn,{immediate:!0}),ye(u),be(()=>{X=!0,++j,++Z}),(V,y)=>(l(),o("div",vo,[n("form",{class:"report-filters report-live-filters",onSubmit:Qn(c,["prevent"])},[n("label",null,[y[8]||(y[8]=n("span",null,[$("Kỳ báo cáo "),n("b",null,"*")],-1)),Y(n("input",{"onUpdate:modelValue":y[0]||(y[0]=I=>i.period=I),type:"month",min:"1753-01",max:"9998-12",required:""},null,512),[[Fn,i.period]])]),n("label",null,[y[10]||(y[10]=n("span",null,"Bộ phận",-1)),Y(n("select",{"onUpdate:modelValue":y[1]||(y[1]=I=>i.department=I),disabled:q.value},[y[9]||(y[9]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),o(_,null,z(A.value,I=>(l(),o("option",{key:I.code,value:I.code},e(I.name)+" · "+e(I.code),9,bo))),128))],8,yo),[[kn,i.department]])]),n("label",null,[y[11]||(y[11]=n("span",null,"Tên nhân viên",-1)),Y(n("input",{"onUpdate:modelValue":y[2]||(y[2]=I=>i.name=I),type:"search",maxlength:"100",placeholder:"Nhập tên nhân viên…","aria-label":"Tên nhân viên báo cáo đi muộn về sớm"},null,512),[[Fn,i.name]])]),n("div",fo,[E(W,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",onClick:k},[...y[12]||(y[12]=[n("i",{class:"pi pi-refresh"},null,-1),$("Đặt lại ",-1)])])])],32),S.value?(l(),o("p",xo,e(S.value),1)):D("",!0),O.value?(l(),o("p",ko,[$(" Không tải được danh mục bộ phận: "+e(O.value),1),E(W,{type:"button",label:"Tải lại danh mục",text:"",loading:q.value,onClick:u},null,8,["loading"])])):D("",!0),n("div",Co,[(l(!0),o(_,null,z(xn.value,(I,Bn)=>(l(),o("article",{key:I[0],class:on("report-metric-"+Bn)},[n("div",null,[n("span",null,e(I[0]),1),n("strong",null,e(I[1]),1),n("small",null,e(I[3]),1)]),n("i",{class:on(["pi",I[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":"report-tab-late","aria-busy":g.value},[n("div",No,[n("div",null,[y[16]||(y[16]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),$(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[y[13]||(y[13]=$(" Đi muộn / Về sớm ",-1)),n("span",null,"/ "+e(mn.value),1)]),n("p",null,[$(e(nn.value),1),y[14]||(y[14]=n("span",null,"·",-1)),$(e(m.value.name||"Tất cả tên nhân viên"),1),y[15]||(y[15]=n("span",null,"·",-1)),$(e(C.totalRecords)+" bản ghi ",1)])]),E(Ie,{formats:["excel","pdf"],busy:G.value,disabled:g.value||!!T.value||!C.totalRecords,onExport:F},null,8,["busy","disabled"])]),sn.value?(l(),o("p",To,[y[17]||(y[17]=n("i",{class:"pi pi-check-circle"},null,-1)),$(" "+e(sn.value),1)])):D("",!0),K.value?(l(),o("p",$o,e(K.value),1)):D("",!0),g.value?(l(),o("p",Po,[...y[18]||(y[18]=[n("i",{class:"pi pi-spin pi-spinner"},null,-1),$(" Đang tải báo cáo đi muộn / về sớm... ",-1)])])):T.value?(l(),o("p",Vo,[$(e(T.value),1),E(W,{type:"button",label:"Tải lại báo cáo",text:"",onClick:Cn})])):(l(),Dn(Se,{key:4,columns:cn.value,rows:en.value,"all-rows":en.value,offset:fn.value,"sort-key":"","sort-direction":1,sortable:!1,"total-label":"TỔNG TRANG","record-count":C.totalRecords,onOpen:U},null,8,["columns","rows","all-rows","offset","record-count"])),n("div",So,[n("span",null,[y[19]||(y[19]=$("Hiển thị ",-1)),n("strong",null,e(en.value.length?fn.value+1:0)+"–"+e(en.value.length?fn.value+en.value.length:0),1),$(" / "+e(C.totalRecords)+" bản ghi",1)]),n("div",null,[n("label",null,[y[20]||(y[20]=$("Số dòng",-1)),Y(n("select",{"onUpdate:modelValue":y[3]||(y[3]=I=>w.value=I),disabled:g.value},[(l(),o(_,null,z([10,20,50,100],I=>n("option",{key:I,value:I},e(I),9,Bo)),64))],8,Do),[[kn,w.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:g.value||b.value<=1,onClick:y[4]||(y[4]=I=>b.value--)},[...y[21]||(y[21]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,_o),n("span",Eo,e(C.pageIndex),1),n("span",null,"/ "+e(hn.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:g.value||b.value>=hn.value,onClick:y[5]||(y[5]=I=>b.value++)},[...y[22]||(y[22]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,Lo)])]),y[23]||(y[23]=n("div",{class:"report-sheet-footer"},[n("span",null,"Tổng phút tính trên trang đang xem."),n("span",null,"Excel/PDF xuất toàn bộ kết quả theo bộ lọc đã áp dụng.")],-1))],8,wo),E(N(Jn),{visible:dn.value,"onUpdate:visible":y[7]||(y[7]=I=>dn.value=I),modal:"",header:"Chi tiết đi muộn / về sớm",style:{width:"780px",maxWidth:"95vw"}},{footer:an(()=>[E(W,{label:"Đóng",severity:"secondary",outlined:"",onClick:y[6]||(y[6]=I=>dn.value=!1)})]),default:an(()=>[Q.value?(l(),o("div",Ro,[n("h3",null,e(Q.value.code)+" · "+e(Q.value.name),1),n("dl",Ao,[(l(!0),o(_,null,z(cn.value,I=>(l(),o("div",{key:I.key},[n("dt",null,e(I.label),1),n("dd",null,e(Q.value[I.key]),1)]))),128))])])):D("",!0)]),_:1},8,["visible"])]))}}),Oo={class:"attendance-reports"},Fo={class:"reports-heading"},Ko={key:0,class:"reports-prototype"},zo={class:"report-tabs",role:"tablist","aria-label":"Loại báo cáo chấm công"},Uo=["id","tabindex","aria-selected","onClick","onKeydown"],qo={class:"report-tab-icon"},Mo={class:"report-tab-number"},Ho={class:"report-filter-actions"},jo={class:"report-period-note"},Go={key:0,class:"report-error",role:"alert"},Xo={class:"report-metrics"},Jo=["aria-labelledby"],Wo={class:"report-panel-heading"},Qo={class:"report-heading-exports"},Zo={class:"report-table-tools"},Yo={class:"report-search"},ni=["value"],ei={key:0,class:"report-feedback",role:"status"},ti={class:"report-pagination"},li=["disabled"],ai={class:"report-page-current"},oi=["disabled"],ii={class:"report-sheet-footer"},si={key:1,class:"report-legend"},ri={key:2,class:"report-explanation"},ui={key:3,class:"report-explanation"},di={key:0,class:"report-detail"},ci={class:"report-detail-person"},hi={class:"report-detail-values"},pi={class:"report-detail-caption"},gi={class:"report-detail-scroll"},mi={class:"report-detail-table"},vi=zn({__name:"AttendanceReportsPage",setup(t){const d=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),r=d.find(u=>u.type==="year").value+"-"+d.find(u=>u.type==="month").value,i=Zn({period:r,department:""}),m=x({...i}),b=x("monthly"),w=x(""),C=x(""),R=x(1),g=x(20),T=x({key:"",direction:1}),S=x(null),A=x(!1),q=x(""),O=x(""),G=B(()=>gt(b.value,m.value.period)),K=B(()=>Xn.find(u=>u.key===b.value)),sn=B(()=>m.value.period.split("-").reverse().join("/")),yn=B(()=>({monthly:[{value:"issues",label:"Có bất thường"}],late:[{value:"late",label:"Đi muộn"},{value:"early",label:"Về sớm"}],overtime:[{value:"pendingOt",label:"Có giờ chờ duyệt"},{value:"approved",label:"Đã duyệt toàn bộ"}],anomaly:[{value:"Chờ xử lý",label:"Chờ xử lý"},{value:"Đã giải trình",label:"Đã giải trình"}],payroll:[{value:"Cần đối soát",label:"Cần đối soát"},{value:"Đã đối soát",label:"Đã đối soát"}]})[b.value]),dn=u=>u.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLocaleLowerCase("vi"),j=B(()=>G.value.rows.filter(u=>m.value.department&&u.department!==m.value.department||w.value&&!dn(u.name+" "+u.code).includes(dn(w.value.trim()))?!1:C.value?["issues","late","early","pendingOt"].includes(C.value)?Number(u[C.value])>0:C.value==="approved"?u.pendingOt===0:u.status===C.value:!0)),Z=B(()=>[...j.value].sort((u,c)=>{if(!T.value.key)return 0;const k=u[T.value.key],F=c[T.value.key];return(typeof k=="number"&&typeof F=="number"?k-F:String(k).localeCompare(String(F),"vi"))*T.value.direction})),X=B(()=>Math.max(1,Math.ceil(Z.value.length/g.value))),P=B(()=>(R.value-1)*g.value),tn=B(()=>Z.value.slice(P.value,P.value+g.value)),mn=B(()=>{const u=j.value,c=U=>Wn(u.reduce((V,y)=>V+Number(y[U]||0),0)),k=new Set(u.map(U=>U.code)).size;return{monthly:[["Nhân viên",String(k),"pi-users","Theo phạm vi báo cáo"],["Công thực tế",c("work"),"pi-calendar-plus","Ngày công đã xác minh"],["Giờ tăng ca",c("ot"),"pi-moon","Tổng OT trong tháng"],["Bất thường",c("issues"),"pi-exclamation-triangle","Dòng cần kiểm tra"]],late:[["Lượt vi phạm",String(u.length),"pi-clock",`${k} nhân viên có phát sinh`],["Đi muộn",c("late"),"pi-sign-in","Tổng số phút"],["Về sớm",c("early"),"pi-sign-out","Tổng số phút"],["Bình quân / lượt",u.length?Wn(u.reduce((U,V)=>U+Number(V.late)+Number(V.early),0)/u.length):"0","pi-chart-bar","Phút chênh lệch"]],overtime:[["Nhân viên có OT",String(k),"pi-users","Có phát sinh trong tháng"],["Tổng giờ tăng ca",c("ot"),"pi-moon","Ngày thường + ngày nghỉ"],["Đã phê duyệt",c("approvedOt"),"pi-check-circle","Giờ OT đã duyệt"],["Chờ phê duyệt",c("pendingOt"),"pi-hourglass","Giờ OT cần xác nhận"]],anomaly:[["Bản ghi bất thường",String(u.length),"pi-exclamation-triangle",`${k} nhân viên liên quan`],["Thiếu giờ vào",String(u.filter(U=>U.anomaly==="Thiếu giờ vào").length),"pi-sign-in","Chưa có log vào"],["Thiếu giờ ra",String(u.filter(U=>U.anomaly==="Thiếu giờ ra").length),"pi-sign-out","Chưa có log ra"],["Chờ xử lý",String(u.filter(U=>U.status==="Chờ xử lý").length),"pi-hourglass","Cần bổ sung / giải trình"]],payroll:[["Công hưởng lương",c("paid"),"pi-wallet","Công thực tế + phép có lương"],["Phép đã sử dụng",c("usedLeave"),"pi-calendar-minus","Ngày phép trong kỳ"],["Quỹ phép còn lại",c("closingLeave"),"pi-calendar","Tổng ngày phép cuối kỳ"],["Cần đối soát",String(u.filter(U=>U.status==="Cần đối soát").length),"pi-exclamation-circle","Nhân viên còn log bất thường"]]}[b.value]}),nn=B(()=>G.value.records.filter(u=>{var c,k;return u.code===((c=S.value)==null?void 0:c.code)&&(!((k=S.value)!=null&&k.date)||u.date.split("-").reverse().join("/")===S.value.date)})),en=B(()=>G.value.columns.filter(u=>!["code","name","department"].includes(u.key)&&!/^d\d+$/.test(u.key)));function cn(){if(!mt(i.period).length){q.value="Vui lòng chọn tháng từ năm 2000 đến 2100.";return}m.value={...i},q.value="",O.value=""}function Q(){Object.assign(i,{period:r,department:""}),w.value="",C.value="",T.value={key:"",direction:1},cn()}function hn(u){T.value={key:u,direction:T.value.key===u?-T.value.direction:1}}function fn(u){S.value=u,A.value=!0}function xn(u,c){var U;const k=u.key==="ArrowRight"?1:u.key==="ArrowLeft"?-1:0;if(!k&&u.key!=="Home"&&u.key!=="End")return;u.preventDefault();const F=u.key==="Home"?0:u.key==="End"?Xn.length-1:(c+k+Xn.length)%Xn.length;b.value=Xn[F].key,(U=document.getElementById(`report-tab-${b.value}`))==null||U.focus()}function Cn(){const u=V=>{let y=String(V??"");return/^[=+@\-\t\r]/.test(y)&&(y="'"+y),'"'+y.replaceAll('"','""')+'"'},c=G.value.columns,k="\uFEFF"+[c.map(V=>V.label),...Z.value.map(V=>c.map(y=>V[y.key]))].map(V=>V.map(u).join(",")).join(`\r
`),F=URL.createObjectURL(new Blob([k],{type:"text/csv;charset=utf-8;"})),U=document.createElement("a");U.href=F,U.download=`BaoCao_${b.value}_${m.value.period}_mau.csv`,document.body.append(U),U.click(),U.remove(),setTimeout(()=>URL.revokeObjectURL(F),1e3),O.value=`Đã xuất ${Z.value.length} bản ghi minh họa ra CSV.`}return Pn([b,m,w,C,g],()=>{R.value=1,A.value=!1}),Pn(b,()=>{C.value="",T.value={key:"",direction:1},O.value=""}),Pn(X,u=>{R.value>u&&(R.value=u)}),(u,c)=>(l(),o("section",Oo,[n("header",Fo,[c[10]||(c[10]=n("div",null,[n("div",{class:"reports-eyebrow"},[n("span"),$(" ATTENDANCE REPORTS")]),n("h1",null,"Báo cáo chấm công"),n("p",null,"Theo dõi ngày công, kiểm soát biến động và đối soát dữ liệu tính lương.")],-1)),b.value!=="late"?(l(),o("span",Ko,[...c[9]||(c[9]=[n("i",{class:"pi pi-sparkles"},null,-1),$(" Prototype · Dữ liệu minh họa",-1)])])):D("",!0)]),n("div",zo,[(l(!0),o(_,null,z(N(Xn),(k,F)=>(l(),o("button",{id:`report-tab-${k.key}`,key:k.key,type:"button",role:"tab",tabindex:b.value===k.key?0:-1,"aria-selected":b.value===k.key,"aria-controls":"report-panel",class:on({active:b.value===k.key}),onClick:U=>b.value=k.key,onKeydown:U=>xn(U,F)},[n("span",qo,[n("i",{class:on(["pi",k.icon])},null,2)]),n("span",null,[n("strong",null,e(k.title),1),n("small",null,e(k.subtitle),1)]),n("span",Mo,"0"+e(F+1),1)],42,Uo))),128))]),b.value==="late"?(l(),Dn(Io,{key:0})):(l(),o(_,{key:1},[n("form",{class:"report-filters",onSubmit:Qn(cn,["prevent"])},[n("label",null,[c[11]||(c[11]=n("span",null,[$("Kỳ báo cáo "),n("b",null,"*")],-1)),Y(n("input",{"onUpdate:modelValue":c[0]||(c[0]=k=>i.period=k),type:"month",min:"2000-01",max:"2100-12",required:""},null,512),[[Fn,i.period]])]),n("label",null,[c[13]||(c[13]=n("span",null,"Bộ phận",-1)),Y(n("select",{"onUpdate:modelValue":c[1]||(c[1]=k=>i.department=k)},[c[12]||(c[12]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),o(_,null,z(N(pt),k=>(l(),o("option",{key:k},e(k),1))),128))],512),[[kn,i.department]])]),n("div",Ho,[E(W,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",title:"Đặt lại bộ lọc",onClick:Q},[...c[14]||(c[14]=[n("i",{class:"pi pi-refresh"},null,-1),n("span",null,"Đặt lại",-1)])])]),n("div",jo,[c[16]||(c[16]=n("i",{class:"pi pi-calendar"},null,-1)),n("span",null,[c[15]||(c[15]=$("Kỳ đang xem",-1)),n("strong",null,"Tháng "+e(sn.value),1)])])],32),q.value?(l(),o("p",Go,e(q.value),1)):D("",!0),n("div",Xo,[(l(!0),o(_,null,z(mn.value,(k,F)=>(l(),o("article",{key:k[0],class:on("report-metric-"+F)},[n("div",null,[n("span",null,e(k[0]),1),n("strong",null,e(k[1]),1),n("small",null,e(k[3]),1)]),n("i",{class:on(["pi",k[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":`report-tab-${b.value}`},[n("div",Wo,[n("div",null,[c[19]||(c[19]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),$(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[$(e(K.value.title)+" ",1),n("span",null,"/ "+e(sn.value),1)]),n("p",null,[$(e(m.value.department||"Tất cả bộ phận"),1),c[17]||(c[17]=n("span",null,"·",-1)),$(e(new Set(j.value.map(k=>k.code)).size)+" nhân viên",1),c[18]||(c[18]=n("span",null,"·",-1)),$(e(j.value.length)+" bản ghi ",1)])]),n("div",Qo,[E(Ie),E(W,{label:"Xuất CSV mẫu",icon:"pi pi-download",severity:"secondary",outlined:"",disabled:!j.value.length,onClick:Cn},null,8,["disabled"])])]),n("div",Zo,[n("label",Yo,[c[20]||(c[20]=n("i",{class:"pi pi-search"},null,-1)),Y(n("input",{"onUpdate:modelValue":c[2]||(c[2]=k=>w.value=k),type:"search",placeholder:"Tìm mã hoặc tên nhân viên…","aria-label":"Tìm nhân viên"},null,512),[[Fn,w.value]])]),Y(n("select",{"onUpdate:modelValue":c[3]||(c[3]=k=>C.value=k),"aria-label":"Lọc trạng thái báo cáo"},[c[21]||(c[21]=n("option",{value:""},"Tất cả trạng thái",-1)),(l(!0),o(_,null,z(yn.value,k=>(l(),o("option",{key:k.value,value:k.value},e(k.label),9,ni))),128))],512),[[kn,C.value]]),c[22]||(c[22]=n("span",{class:"report-freeze-note"},[n("i",{class:"pi pi-lock"}),$(" Cố định 2 cột nhân viên")],-1))]),O.value?(l(),o("p",ei,[c[23]||(c[23]=n("i",{class:"pi pi-check-circle"},null,-1)),$(" "+e(O.value),1)])):D("",!0),E(Se,{columns:G.value.columns,rows:tn.value,"all-rows":j.value,offset:P.value,"sort-key":T.value.key,"sort-direction":T.value.direction,onSort:hn,onOpen:fn},null,8,["columns","rows","all-rows","offset","sort-key","sort-direction"]),n("div",ti,[n("span",null,[c[24]||(c[24]=$("Hiển thị ",-1)),n("strong",null,e(j.value.length?P.value+1:0)+"–"+e(Math.min(P.value+g.value,j.value.length)),1),$(" / "+e(j.value.length)+" bản ghi",1)]),n("div",null,[n("label",null,[c[26]||(c[26]=$("Số dòng ",-1)),Y(n("select",{"onUpdate:modelValue":c[4]||(c[4]=k=>g.value=k)},[...c[25]||(c[25]=[n("option",{value:10},"10",-1),n("option",{value:20},"20",-1),n("option",{value:50},"50",-1),n("option",{value:100},"100",-1)])],512),[[kn,g.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:R.value===1,onClick:c[5]||(c[5]=k=>R.value--)},[...c[27]||(c[27]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,li),n("span",ai,e(R.value),1),n("span",null,"/ "+e(X.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:R.value>=X.value,onClick:c[6]||(c[6]=k=>R.value++)},[...c[28]||(c[28]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,oi)])]),n("div",ii,[n("span",null,[c[29]||(c[29]=n("i",{class:"pi pi-check-circle"},null,-1)),$(" "+e(K.value.subtitle),1)]),c[30]||(c[30]=n("span",null,"Σ Tổng cộng tính trên toàn bộ kết quả đã lọc",-1))])],8,Jo),b.value==="monthly"?(l(),o("div",si,[c[31]||(c[31]=n("strong",null,"Ký hiệu công",-1)),(l(),o(_,null,z([["X","Đủ công","work"],["M","Đi muộn","warn"],["S","Về sớm","warn"],["P","Phép năm","leave"],["OFF","Ngày nghỉ","off"],["V","Vắng không lương","danger"],["?","Thiếu / lỗi log","danger"]],([k,F,U])=>n("span",{key:k},[n("b",{class:on("cell-"+U)},e(k),3),$(e(F),1)])),64))])):D("",!0),b.value==="overtime"?(l(),o("p",ri,[...c[32]||(c[32]=[n("i",{class:"pi pi-info-circle"},null,-1),$(" OT đêm là phần nằm trong tổng OT; không cộng thêm lần nữa. ",-1)])])):D("",!0),b.value==="payroll"?(l(),o("p",ui,[...c[33]||(c[33]=[n("i",{class:"pi pi-info-circle"},null,-1),$(" Mô phỏng: công hưởng lương = công thực tế + phép có lương. Phép còn lại = đầu kỳ + phát sinh − đã dùng. Công chưa xác minh được tách riêng để đối soát. ",-1)])])):D("",!0),c[35]||(c[35]=n("p",{class:"report-demo-note"}," Dữ liệu mẫu phục vụ duyệt giao diện · Chưa kết nối API báo cáo. ",-1)),E(N(Jn),{visible:A.value,"onUpdate:visible":c[8]||(c[8]=k=>A.value=k),modal:"",header:"Chi tiết chấm công",style:{width:"780px",maxWidth:"95vw"}},{footer:an(()=>[E(W,{label:"Đóng",severity:"secondary",outlined:"",onClick:c[7]||(c[7]=k=>A.value=!1)})]),default:an(()=>{var k;return[S.value?(l(),o("div",di,[n("div",ci,[n("span",null,e((k=S.value.name.split(" ").at(-1))==null?void 0:k.slice(0,1)),1),n("div",null,[n("h3",null,e(S.value.name),1),n("p",null,e(S.value.code)+" · "+e(S.value.department),1)]),n("b",null,e(sn.value),1)]),n("dl",hi,[(l(!0),o(_,null,z(en.value,F=>(l(),o("div",{key:F.key},[n("dt",null,e(F.label),1),n("dd",null,e(S.value[F.key]),1)]))),128))]),n("p",pi," Dữ liệu quẹt thẻ minh họa · "+e(nn.value.length)+" ngày ",1),n("div",gi,[n("table",mi,[c[34]||(c[34]=n("thead",null,[n("tr",null,[n("th",null,"Ngày"),n("th",null,"Ca"),n("th",null,"Giờ vào"),n("th",null,"Giờ ra"),n("th",null,"Ký hiệu"),n("th",null,"OT (giờ)"),n("th",null,"Ghi chú")])],-1)),n("tbody",null,[(l(!0),o(_,null,z(nn.value,F=>(l(),o("tr",{key:F.date},[n("td",null,e(F.date.split("-").reverse().join("/")),1),n("td",null,e(F.shift),1),n("td",null,e(F.checkIn),1),n("td",null,e(F.checkOut),1),n("td",null,e(F.symbol),1),n("td",null,e(N(Wn)(F.ot)),1),n("td",null,e(F.anomaly||"—"),1)]))),128))])])])])):D("",!0)]}),_:1},8,["visible"])],64))]))}}),yi={class:"attendance-workspace"},bi={"aria-label":"Đường dẫn"},fi={class:"workspace-empty"},xi=zn({__name:"AttendanceWorkspaceView",setup(t){const d=ve(),r=B(()=>Ze.find(i=>i.path===d.path));return(i,m)=>{var w,C,R,g;const b=Qe("RouterLink");return l(),o("section",yi,[n("nav",bi,[E(b,{to:"/attendance/overview"},{default:an(()=>[...m[0]||(m[0]=[$("Chấm công",-1)])]),_:1}),n("span",null," / "+e((w=r.value)==null?void 0:w.label),1)]),N(d).meta.attendancePage==="daily"?(l(),Dn(pl,{key:0})):N(d).meta.attendancePage==="monthly"?(l(),Dn(ao,{key:1})):N(d).meta.attendancePage==="reports"?(l(),Dn(vi,{key:2})):(l(),o(_,{key:3},[n("h1",null,e((C=r.value)==null?void 0:C.label),1),n("div",fi,[n("i",{class:on(["pi",(R=r.value)==null?void 0:R.icon])},null,2),n("h2",null,"Chưa có dữ liệu "+e((g=r.value)==null?void 0:g.label.toLocaleLowerCase()),1),m[2]||(m[2]=n("p",null," Chức năng đã được tách riêng trong module Chấm công. Chưa kết nối nguồn dữ liệu cho màn hình này. ",-1)),E(b,{to:"/attendance/overview"},{default:an(()=>[...m[1]||(m[1]=[$("← Về tổng quan chấm công",-1)])]),_:1})])],64))])}}}),Ki=xe(xi,[["__scopeId","data-v-75378769"]]);export{Ki as default};
