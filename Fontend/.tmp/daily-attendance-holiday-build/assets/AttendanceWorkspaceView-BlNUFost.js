import{ap as Zn,an as Mn,d as Hn,a as Ze,p as ye,c as Ve,r as b,A as Vn,E as De,K as Be,o as i,e as s,f as n,x as Nn,_ as G,j as D,F as A,g as $,t as a,k as R,B as W,C as Ln,H as Tn,v as U,h as C,w as Wn,n as tn,J as ue,s as nn,M as Un,l as B,P as Qn,O as cn,ar as Ye,R as nt,L as et,as as tt,at as we,au as he,q as lt}from"./index-DF0JqLfP.js";import{a as at}from"./attendance-BLj2zPj1.js";import{s as ot}from"./index-o9LHY0PR.js";import{s as Ue}from"./index-7VLBkVlf.js";import{e as qn,p as Pe,l as Le,g as it,u as st,P as rt,c as ut}from"./PeriodStatusTag-CwYFiTTV.js";import{g as dt,a as qe,s as ct}from"./schedule-shift.service-C2D-sUap.js";import{L as ht}from"./LeaveRequestForm-CJsMj2yM.js";import{s as Ie}from"./schedule-date-C26Sytjz.js";import{_ as Ee}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as pt,a as gt,b as mt,c as Ne,d as vt}from"./index-CgOvs-1-.js";import{s as yt}from"./index-DFrRiVLP.js";import{e as bt}from"./employee.service-DlWxlIX_.js";import{u as ft}from"./useToast-DGoPu07s.js";import{p as xt}from"./privateApi-T6Zn3mg3.js";import{_ as ze,n as le,r as te,a as kt,b as Ct,m as wt}from"./reports-B9Uv_MuD.js";import{d as Nt,s as Tt}from"./report-download-8HHltWxL.js";import"./index-DkAqvZBQ.js";import"./index-DicI8XJl.js";import"./index-9GodLsVY.js";import"./index-BKkVIDhk.js";import"./index-DPXcAlwM.js";import"./employee.documents-DcTh6fMa.js";async function pe(l,h){var k;const d={batch:"tinhChamCongHangLoat",month:"chamCongThang",day:"tinhChamCongNgayTheoNhanVien"}[h.kind],r=h.kind==="day"?", ngayChamCong: "+JSON.stringify(h.date):"",g=h.kind==="month"?`, nam: ${JSON.stringify(h.year??null)}, thang: ${JSON.stringify(h.month??null)}, giaTriDaDuyet: null, maNhanVien: ${JSON.stringify(h.employeeCode??null)}`:"",{data:v}=await Zn.mutate({mutation:Mn(`mutation RunAttendanceCalculation {
      ${d}(input: { kyChamCongId: ${qn(l)}${r}${g} }) {
        isResults message data { result msg }
      }
    }`),errorPolicy:"none"}),N=v==null?void 0:v[d];if(!N)throw new Error("Không nhận được kết quả chấm công.");return{...N,message:((k=N.data)==null?void 0:k.msg)||N.message||"Máy chủ đã trả kết quả chấm công."}}Mn`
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
`;function Re(l,h){if(!(l!=null&&l.isResults)||l.data==null)throw new Error((l==null?void 0:l.message)||h);return l.data}async function $t(l,h,d,r){const g=l.periodId?qn(l.periodId):null,v={kyChamCongId:g===null?null:Number(g),maBoPhan:l.department.trim()||null,tuNgay:l.fromDate||null,denNgay:l.toDate||null,trangThaiCong:l.status.trim()||null,pageIndex:h,pageSize:d};if(!Number.isSafeInteger(h)||h<1||!Number.isSafeInteger(d)||d<1)throw new Error("Thông tin phân trang không hợp lệ.");const N=g!==null&&!Number.isSafeInteger(v.kyChamCongId),k=N?"{"+Object.entries(v).map(([T,L])=>T+":"+(T==="kyChamCongId"?g:JSON.stringify(L))).join(",")+"}":"$input",F=Mn`
    query DanhSachChamCongNgay ${N?"":"($input: ChamCongNgayFilterInput!)"} {
      danhSachChamCongNgay(input: ${k}) {
        isResults message
        data {
          pageIndex pageSize totalRecords totalPages
          items {
            id kyChamCongId ngayChamCong maNhanVien ho tenDem ten maBoPhan tenBoPhan
            maChucVu tenChucVu bangPhanCaId toanCa maLoaiNghiPhep maCa tenCa kyHieuCa loaiHinhLamViec gioBatDau gioKetThuc
            ngayGioVaoThucTe ngayGioRaThucTe soLanQuet soPhutLamViec soPhutVaoTre
            soPhutVeSom trangThaiCong locked chinhSuaCongLan denNgay email gioiTinh nam
            ngayCapNhatLaiCong ngayCuoiTuan ngayLe ngaySinh nghiPhepBu nghiPhepHuongLuong
            nghiPhepKhongLuong soPhutQuaDem soPhutTieuChuan thang tinhCaDem trangThai tuNgay
          }
        }
      }
    }
  `,{data:m}=await Zn.query({query:F,variables:N?void 0:{input:v},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:r},queryDeduplication:!1}});return Re(m==null?void 0:m.danhSachChamCongNgay,"Không thể tải bảng chấm công ngày.")}async function Pt(l,h){const{data:d}=await Zn.query({query:Mn`
      query AttendanceHolidays($nam: Short!) {
        danhSachNgayLe(nam: $nam, trangThai: true) {
          isResults
          message
          data {
            tenNgayLe
            tuNgay
            denNgay
          }
        }
      }
    `,variables:{nam:l},fetchPolicy:"no-cache",context:{fetchOptions:{signal:h},queryDeduplication:!1}});return Re(d==null?void 0:d.danhSachNgayLe,"Không thể tải lịch nghỉ lễ.")}async function St(l,h,d){const{data:r}=await Zn.mutate({mutation:Mn`
      mutation UpdateAttendanceLogs($input: BangChamCongNgayUpdateInput!) {
        updateBangChamCongNgay(id: ${qn(l)}, input: $input) {
          isResults message data { id }
        }
      }
    `,variables:{input:{ngayGioVaoThucTe:h,ngayGioRaThucTe:d}}});return Re(r==null?void 0:r.updateBangChamCongNgay,"Không thể điều chỉnh công.")}const On={NORMAL:{label:"Đủ ca",bg:"#ECFDF5",text:"#065F46",border:"#A7F3D0",abnormal:!1},LEAVE_VACATION:{label:"Nghỉ lễ",bg:"#EFF6FF",text:"#1E40AF",border:"#BFDBFE",abnormal:!1},LEAVE_NORMAL:{label:"Nghỉ phép",bg:"#F5F3FF",text:"#5B21B6",border:"#DDD6FE",abnormal:!1},WORK_IN_VACATION:{label:"Làm việc trong lễ",bg:"#ECFEFF",text:"#155E75",border:"#A5F3FC",abnormal:!1},HALF_WORK:{label:"Nửa công",bg:"#FFFBEB",text:"#92400E",border:"#FDE68A",abnormal:!1},LEAVE_ABNORMAL:{label:"Nghỉ bất thường",bg:"#FFF1F2",text:"#9F1239",border:"#FECDD3",abnormal:!0},ATTENDANCE_ABNORMAL:{label:"Công bất thường",bg:"#FEF2F2",text:"#991B1B",border:"#FECACA",abnormal:!0},CHECK_YOUR_LOG_WORK:{label:"Cần kiểm tra log công",bg:"#FFF7ED",text:"#9A3412",border:"#FED7AA",abnormal:!0}},Vt={label:"Chưa có dữ liệu",bg:"#F8FAFC",text:"#475569",border:"#E2E8F0",abnormal:!1},yn=l=>l?On[l.trangThaiCong||""]||On.ATTENDANCE_ABNORMAL:Vt,ge=l=>l?[l.ho,l.tenDem,l.ten].filter(Boolean).join(" ").trim()||l.hoTen||l.maNhanVien:"";function zn(l){const h=l.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(h)||!Number.isFinite(Date.parse(h+"T12:00:00Z"))||new Date(h+"T12:00:00Z").toISOString().slice(0,10)!==h)throw new Error("Ngày chấm công không hợp lệ: "+l);return h}const dn=l=>l?zn(l).split("-").reverse().join("/"):"—";function Me(l,h){const d=new Date(Date.UTC(l,h-1,1));d.setUTCFullYear(l);const r=(d.getUTCDay()+6)%7,g=new Date(d);return g.setUTCMonth(g.getUTCMonth()+1),g.setUTCDate(0),Array.from({length:Math.ceil((r+g.getUTCDate())/7)*7},(v,N)=>{const k=N-r+1;return k<1||k>g.getUTCDate()?null:String(l).padStart(4,"0")+"-"+String(h).padStart(2,"0")+"-"+String(k).padStart(2,"0")})}function Dt(l,h){const d=new Map;for(const r of l){const g=zn(r.ngayChamCong);if(d.has(g))throw new Error("Có nhiều bản ghi công cùng ngày "+dn(g)+".");d.set(g,r)}return d}const me=(l,h=!1)=>typeof l=="number"&&Number.isFinite(l)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2}).format(h?l/60:l):"—",Bt=[{key:"soNgayCongChuan",label:"Công chuẩn",visible:!0},{key:"soNgayCongThucTe",label:"Công thực tế",visible:!0},{key:"soNgayNghiHuongLuong",label:"Nghỉ có lương",visible:!0},{key:"soNgayNghiKhongHuongLuong",label:"Nghỉ không lương",visible:!0},{key:"tongSoNgayHuongLuong",label:"Công hưởng lương",visible:!0},{key:"soNgayDiMuon",label:"Ngày đi muộn",visible:!1},{key:"soPhutDiMuon",label:"Phút đi muộn",visible:!1},{key:"soNgayVeSom",label:"Ngày về sớm",visible:!1},{key:"soPhutVeSom",label:"Phút về sớm",visible:!1},{key:"soPhutTangCa",label:"Giờ tăng ca",visible:!1,hours:!0},{key:"soNgayTangCa",label:"Ngày tăng ca",visible:!1},{key:"soPhutQuaDem",label:"Phút qua đêm",visible:!1},{key:"soNgayNghi",label:"Tổng ngày nghỉ",visible:!1},{key:"soNgayNghiChinhSach",label:"Ngày nghỉ chính sách",visible:!1},{key:"soNgayNghiBu",label:"Ngày nghỉ bù",visible:!1}],He=(l,h)=>JSON.stringify([l,zn(h)]);function Lt(l,h){const d=new Map;for(const r of l){if(h&&r.maNhanVien!==h)throw new Error("API trả dữ liệu của nhân viên khác.");const g=He(r.maNhanVien,r.ngayChamCong);if(d.has(g))throw new Error("Có nhiều bản ghi công của nhân viên "+r.maNhanVien+" trong ngày "+dn(r.ngayChamCong)+".");d.set(g,r)}return d}const Et=(l,h)=>Me(l,h).filter(d=>!!d),Rt=["CN","T2","T3","T4","T5","T6","T7"];function Fe(l){const[h,d]=l.split("-").map(Number);return Et(h,d).map(r=>{const g=Rt[new Date(r+"T12:00:00Z").getUTCDay()];return{date:r,day:Number(r.slice(-2)),weekday:g,weekend:g==="T7"||g==="CN"}})}function At(l,h){var g;const d=new Set(h.map(v=>v.date)),r=new Map;for(const v of l){const N=(g=v.ngayChamCong)==null?void 0:g.slice(0,10);if(!N||!d.has(N))continue;const k=v.maNhanVien?"employee:"+v.maNhanVien:"record:"+v.id;let F=r.get(k);F||(F={key:k,person:v,cells:new Map},r.set(k,F));const m=F.cells.get(N)??[];m.push(v),F.cells.set(N,m)}return[...r.values()].sort((v,N)=>(v.person.maNhanVien||"").localeCompare(N.person.maNhanVien||"","vi",{numeric:!0}))}const de={A:"Ca chiều",M:"Ca sáng",N:"Ca đêm",D:"Ca hành chính"},ve=l=>String((l==null?void 0:l.loaiHinhLamViec)??"").trim().toUpperCase(),Te=l=>{var h;return((h=l==null?void 0:l.kyHieuCa)==null?void 0:h.trim().toUpperCase())??""},Se=l=>(l.soLanQuet??0)>0||!!(l.ngayGioVaoThucTe||l.ngayGioRaThucTe),Oe={"+":"Có log ngày lễ hoặc cuối tuần",OFF:"Nghỉ ngày lễ hoặc cuối tuần",PH:"Ngày lễ chưa có loại nghỉ phép","0.5":"Làm nửa ca","?":"Cần kiểm tra",1:"Log bình thường",0:"Ngày nghỉ"};function It(l,h,d=!1,r){const g=(l==null?void 0:l.map(ve).find(Boolean))||ve(r);if(g==="1"&&(h||d))return l!=null&&l.some(Se)?"+":"OFF";if(!(l!=null&&l.length))return;if(g==="C"&&d&&l.every(k=>k.maLoaiNghiPhep==null))return"PH";if(!g&&h&&l.some(Se))return"+";const v=k=>/^LEAVE(?:_|$)/.test(k.trangThaiCong??"");if(l.every(v))return"0";const N=l.reduce((k,F)=>k+(F.soPhutLamViec??0),0);return N>0&&N<=240?"0.5":l.every(k=>v(k)||k.trangThaiCong==="NORMAL")?"1":"?"}async function Ft(l,h,d){const r=new Map;for(let g=1,v=1;g<=v;g++){d.throwIfAborted();const N=await l(h,g,100,d);if(d.throwIfAborted(),g!==N.pageIndex&&N.items.length)throw new Error("Máy chủ trả về trang công ngày không đúng yêu cầu.");for(const k of N.items)r.set(String(k.id),k);v=N.totalPages}return[...r.values()]}const Ot={class:"daily-attendance","aria-labelledby":"daily-attendance-heading"},_t={class:"daily-heading"},Kt={key:0,class:"daily-notice",role:"status"},Ut={key:0,class:"daily-notice daily-error",role:"alert"},qt=["disabled"],zt=["value"],Mt=["value"],Ht=["value"],Gt={key:1,class:"daily-notice daily-error",role:"alert"},jt=["role"],Xt={key:0},Jt=["aria-busy"],Wt={class:"daily-heading daily-results-header"},Qt={key:0},Zt={class:"daily-legend","aria-label":"Chú thích ký hiệu công"},Yt=["data-shift"],nl={key:0,class:"daily-state",role:"status"},el={key:1,class:"daily-state",role:"status"},tl={key:2,class:"daily-notice daily-error",role:"alert"},ll={key:3,class:"daily-state"},al={key:4},ol={class:"daily-table-scroll",role:"region","aria-label":"Bảng công theo ngày trong tháng, cuộn để xem đầy đủ",tabindex:"0"},il={class:"daily-table"},sl=["datetime"],rl=["title"],ul={scope:"row",class:"daily-person"},dl=["data-shift","aria-label","title","onClick"],cl={key:2,class:"daily-no-data","aria-label":"Chưa có dữ liệu"},hl=["checked","disabled"],pl=["checked","disabled"],gl=["disabled"],ml=["value"],vl={key:0,role:"status"},yl={class:"daily-dialog-actions"},bl={key:0,class:"daily-dialog"},fl={key:0},xl=["value"],kl={class:"daily-detail-fields"},Cl={key:0},wl={key:1,class:"daily-dialog-actions daily-detail-actions"},Nl=["disabled"],Tl=["disabled"],$l={key:0,class:"daily-notice daily-error",role:"alert"},Pl={class:"daily-dialog-actions"},Sl=Hn({__name:"AttendanceListView",setup(l){const h=Ze(),d=ye(),r=Ve(),g=B(()=>(h.role==="Admin"||h.role==="HR Staff")&&d.can("attendance")),v=B(()=>g.value&&d.can("attendance","edit")),N=b(20),k=b(Fn().slice(0,7)),F=b(k.value),m=Qn({periodId:"",fromDate:"",toDate:"",department:"",status:""}),T=b(),L=b([]),O=b([]),z=b(!1),_=b(""),j=b([]),K=b(1),sn=b([]),mn=b(""),hn=B(()=>new Set(j.value.filter(c=>c.ngayLe&&c.ngayChamCong).map(c=>{var t;return(t=c.ngayChamCong)==null?void 0:t.slice(0,10)}))),X=B(()=>Fe(F.value).map(c=>{var t;return{...c,holiday:((t=sn.value.find(e=>c.date>=Ie(e.tuNgay)&&c.date<=Ie(e.denNgay)))==null?void 0:t.tenNgayLe)||(hn.value.has(c.date)?"Ngày lễ":"")}})),Z=B(()=>At(j.value,X.value)),Y=B(()=>Z.value.slice((K.value-1)*N.value,K.value*N.value).map(c=>({...c,days:X.value.map(t=>{var kn;const e=c.cells.get(t.date),u=T.value&&t.date>=T.value.fromDate&&t.date<=T.value.toDate&&!((kn=T.value)!=null&&kn.status),V=!!(t.holiday||e!=null&&e.some(Sn=>Sn.ngayLe)),an=[...new Set(e==null?void 0:e.map(Te).filter(Sn=>de[Sn]))];return{...t,records:e,holiday:V,shift:an.length===1?an[0]:"",symbol:It(e,t.weekend,V,u?c.person:void 0)}})}))),P=b(!1),vn=b(""),on=b("");let ln,J=!1;const rn=b(!1),un=b("day"),$n=b(""),bn=b(Fn()),Q=b(!1),pn=b(),x=b(!1),p=b([]),w=b(0),y=B(()=>p.value[w.value]),q=B(()=>({1:"Hành chính",C:"Làm việc theo ca"})[ve(y.value)]||"—"),S=b("");Vn(y,async(c,t,e)=>{var u;if(S.value="",!(c!=null&&c.maLoaiNghiPhep))return;let o=!0;e(()=>{o=!1});try{const V=await dt(c.maBoPhan,ve(c)==="1"?"ADMINISTRATIVE":"ROTATING");o&&(S.value=((u=V.find(an=>an.workType==="0"&&an.id===c.maLoaiNghiPhep))==null?void 0:u.name)||"")}catch{}});const f=b(!1),I=b(!1),En=b(!1),E=b(!1),M=b(""),fn=Qn({start:"",end:""}),Pn=B(()=>{var c;return!!((c=y.value)!=null&&c.bangPhanCaId&&(!y.value.ngayGioVaoThucTe||!y.value.ngayGioRaThucTe))}),Rn=B(()=>!!(y.value&&!y.value.bangPhanCaId&&Se(y.value)));function Gn(){var t,e;const c=y.value;!c||c.locked||!Pn.value||!v.value||(fn.start=((t=c.ngayGioVaoThucTe)==null?void 0:t.slice(0,19))||"",fn.end=((e=c.ngayGioRaThucTe)==null?void 0:e.slice(0,19))||"",M.value="",f.value=!0)}async function _n(){const c=y.value;if(!c||c.locked||!Pn.value||!v.value||E.value)return;const t=u=>u.length===16?u+":00":u,e=t(fn.start),o=t(fn.end);if(!Number.isFinite(Date.parse(e))||!Number.isFinite(Date.parse(o))||e>=o){M.value="Nhập giờ vào và giờ ra hợp lệ. Giờ ra phải sau giờ vào.";return}E.value=!0,M.value="";try{await St(c.id,e,o),f.value=!1,se(),await ee()}catch(u){M.value=cn(u)}finally{E.value=!1}}const wn=c=>[c.ho,c.tenDem,c.ten].filter(Boolean).join(" ")||"Chưa rõ họ tên",jn=[{symbol:"1",label:"Log bình thường"},{symbol:"?",label:"Cần kiểm tra"},{symbol:"0",label:"Ngày nghỉ"},{symbol:"+",label:"Log ngày nghỉ"},{symbol:"OFF",label:"Nghỉ lễ / cuối tuần"},{symbol:"PH",label:"Lễ thiếu loại phép"},{symbol:"0.5",label:"Nửa ca"}],Dn=c=>({1:"normal","?":"check",0:"leave","+":"overtime",OFF:"leave",PH:"check","0.5":"half"})[c],Yn=B(()=>new Map(O.value.map(({code:c,name:t})=>[c,t]))),An=B(()=>L.value.find(c=>String(c.id)===m.periodId)),Cn=B(()=>L.value.filter(c=>(c.trangThai==="O"||c.trangThai==="R")&&(un.value==="batch"||Bn(c,bn.value)))),Xn=B(()=>Cn.value.find(c=>String(c.id)===$n.value));function Jn(c){var t;return c?((t=On[c])==null?void 0:t.label)||c:"—"}const In=B(()=>{const c=T.value;if(!c)return"";const t=L.value.find(o=>String(o.id)===c.periodId),e=c.fromDate&&c.toDate?c.fromDate===c.toDate?en(c.fromDate):en(c.fromDate)+" – "+en(c.toDate):c.fromDate?"Từ "+en(c.fromDate):c.toDate?"Đến "+en(c.toDate):"";return[t?ae(t):c.periodId||"Tất cả kỳ",e,c.department?ne(c.department):"",c.status?Jn(c.status):""].filter(Boolean).join(" · ")});function Fn(){const c=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date);return["year","month","day"].map(t=>{var e;return(e=c.find(o=>o.type===t))==null?void 0:e.value}).join("-")}function en(c){return c?c.slice(0,10).split("-").reverse().join("/"):"—"}function H(c,t){if(!c)return"—";const e=c.slice(11,16);return c.slice(0,10)===(t==null?void 0:t.slice(0,10))?e:en(c)+" "+e}function Bn(c,t){return c.tuNgay.slice(0,10)<=t&&t<=c.denNgay.slice(0,10)}function ae(c){return c.maKy||String(c.thang).padStart(2,"0")+"/"+c.nam}function oe(c){return ae(c)+" · "+en(c.tuNgay)+" – "+en(c.denNgay)}function ne(c){return c?Yn.value.get(c)||c:"—"}async function ee(){if(!T.value||J)return;const c=T.value;ln==null||ln.abort();const t=new AbortController;ln=t,P.value=!0,vn.value="",mn.value="",sn.value=[];const e=Number(F.value.slice(0,4)),o=Pt(e,t.signal).then(u=>{t.signal.aborted||(sn.value=u)}).catch(u=>{t.signal.aborted||(mn.value=cn(u))});try{const u=await Ft($t,c,t.signal);if(await o,t.signal.aborted)return;j.value=u,K.value=1}catch(u){t.signal.aborted||(vn.value=cn(u))}finally{t.signal.aborted||(P.value=!1)}}function ie(){if(on.value="",m.fromDate&&m.toDate&&m.toDate<m.fromDate){on.value="Đến ngày phải từ ngày bắt đầu trở đi.";return}const c=An.value;if(c&&[m.fromDate,m.toDate].some(Sn=>Sn&&!Bn(c,Sn))){on.value="Khoảng ngày chấm công nằm ngoài kỳ đã chọn.";return}const t=/^\d{4}-(0[1-9]|1[0-2])$/.test(k.value)?Fe(k.value):[];if(!t.length){on.value="Chọn tháng hiển thị hợp lệ.";return}const e=t[0].date,o=t[t.length-1].date,u=m.fromDate||e,V=m.toDate||o;if(u<e||u>o||V<e||V>o){on.value="Từ ngày và đến ngày phải nằm trong tháng hiển thị.";return}if(c&&(u>c.denNgay.slice(0,10)||V<c.tuNgay.slice(0,10))){on.value="Kỳ đã chọn không có ngày nào trong tháng hiển thị.";return}const an=c==null?void 0:c.tuNgay.slice(0,10),kn=c==null?void 0:c.denNgay.slice(0,10);F.value=k.value,T.value={...m,fromDate:an&&u<an?an:u,toDate:kn&&V>kn?kn:V},j.value=[],K.value=1,ee()}async function Kn(){z.value=!0,_.value="";try{const c=await Le({nam:null,thang:null,trangThai:null});J||(L.value=c)}catch(c){J||(_.value=cn(c))}finally{J||(z.value=!1)}}De(async()=>{if(!g.value||(qe().then(u=>{J||(O.value=u)}).catch(()=>{}),await Kn(),J||T.value))return;const c=r.query.date,t=typeof c=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(c)?c:"",e=t?L.value.filter(u=>Bn(u,t)):[],o=e.length===1?e[0]:void 0;m.periodId=o?String(o.id):"",t&&(k.value=t.slice(0,7)),m.fromDate=t,m.toDate=t,ie()});function fe(){const c=An.value;if(!c)return;const t=c.tuNgay.slice(0,7),e=c.denNgay.slice(0,7);(k.value<t||k.value>e)&&(k.value=t),m.fromDate&&!Bn(c,m.fromDate)&&(m.fromDate=""),m.toDate&&!Bn(c,m.toDate)&&(m.toDate="")}function xn(c){un.value=c;const e=Cn.value.find(o=>{var u;return String(o.id)===((u=T.value)==null?void 0:u.periodId)})??(Cn.value.length===1?Cn.value[0]:void 0);$n.value=e?String(e.id):""}function xe(){bn.value=Fn(),xn("day"),rn.value=!0}async function ke(){var u;const c=Xn.value;if(!v.value||!c||Q.value)return;const t=String(c.id),e=un.value==="day"?{kind:"day",date:bn.value}:{kind:"batch"},o=e.kind==="day"?en(e.date):ae(c);Q.value=!0,pn.value=void 0;try{const V=await pe(t,e);if(J)return;pn.value={success:V.isResults,scope:o,message:V.isResults?V.message:cn(V.message),code:(u=V.data)==null?void 0:u.result}}catch(V){if(J)return;pn.value={success:!1,scope:o,message:cn(V)}}finally{if(!J){Q.value=!1,rn.value=!1;const V=e.kind==="day"?e.date:"";Object.assign(m,{periodId:t,fromDate:V,toDate:V,department:"",status:""}),k.value=V?V.slice(0,7):c.tuNgay.slice(0,7),ie()}}}function Ce(c){c.length&&(p.value=c,w.value=0,x.value=!0)}function se(){x.value=!1,p.value=[]}return Be(()=>{J=!0,ln==null||ln.abort()}),(c,t)=>(i(),s("section",Ot,[n("header",_t,[t[24]||(t[24]=n("h1",{id:"daily-attendance-heading"},"Bảng chấm công ngày",-1)),v.value?(i(),Nn(G,{key:0,label:"Chấm công ngày",icon:"pi pi-calculator",loading:Q.value,disabled:z.value||Q.value,onClick:xe},null,8,["loading","disabled"])):D("",!0)]),g.value?(i(),s(A,{key:1},[_.value?(i(),s("p",Ut,[$(" Không thể tải danh sách kỳ. "+a(_.value)+" ",1),R(G,{label:"Tải lại kỳ",text:"",disabled:z.value,onClick:Kn},null,8,["disabled"])])):D("",!0),n("form",{class:"daily-filters",onSubmit:Wn(ie,["prevent"])},[n("label",null,[t[25]||(t[25]=n("span",null,"Tháng hiển thị",-1)),W(n("input",{"onUpdate:modelValue":t[0]||(t[0]=e=>k.value=e),type:"month",required:"",onChange:t[1]||(t[1]=e=>{m.fromDate="",m.toDate=""})},null,544),[[Ln,k.value]])]),n("label",null,[t[27]||(t[27]=n("span",null,"Kỳ công",-1)),W(n("select",{"onUpdate:modelValue":t[2]||(t[2]=e=>m.periodId=e),disabled:z.value,onChange:fe},[t[26]||(t[26]=n("option",{value:""},"Tất cả kỳ",-1)),(i(!0),s(A,null,U(L.value,e=>(i(),s("option",{key:e.id,value:String(e.id)},a(oe(e)),9,zt))),128))],40,qt),[[Tn,m.periodId]])]),n("label",null,[t[28]||(t[28]=n("span",null,"Từ ngày",-1)),W(n("input",{"onUpdate:modelValue":t[3]||(t[3]=e=>m.fromDate=e),type:"date"},null,512),[[Ln,m.fromDate]])]),n("label",null,[t[29]||(t[29]=n("span",null,"Đến ngày",-1)),W(n("input",{"onUpdate:modelValue":t[4]||(t[4]=e=>m.toDate=e),type:"date"},null,512),[[Ln,m.toDate]])]),n("label",null,[t[31]||(t[31]=n("span",null,"Bộ phận",-1)),W(n("select",{"onUpdate:modelValue":t[5]||(t[5]=e=>m.department=e)},[t[30]||(t[30]=n("option",{value:""},"Tất cả bộ phận",-1)),(i(!0),s(A,null,U(O.value,e=>(i(),s("option",{key:e.code,value:e.code},a(e.name),9,Mt))),128))],512),[[Tn,m.department]])]),n("label",null,[t[33]||(t[33]=n("span",null,"Trạng thái công",-1)),W(n("select",{"onUpdate:modelValue":t[6]||(t[6]=e=>m.status=e)},[t[32]||(t[32]=n("option",{value:""},"Tất cả trạng thái",-1)),(i(!0),s(A,null,U(C(On),(e,o)=>(i(),s("option",{key:o,value:o},a(e.label),9,Ht))),128))],512),[[Tn,m.status]])]),R(G,{type:"submit",label:"Xem dữ liệu",icon:"pi pi-filter",outlined:""})],32),on.value?(i(),s("p",Gt,a(on.value),1)):D("",!0),pn.value?(i(),s("div",{key:2,class:tn(["daily-notice",pn.value.success?"daily-success":"daily-error"]),role:pn.value.success?"status":"alert"},[n("strong",null,a(pn.value.scope),1),n("span",null,a(pn.value.message),1),pn.value.code!==void 0?(i(),s("small",Xt,"Mã kết quả "+a(pn.value.code),1)):D("",!0)],10,jt)):D("",!0),n("section",{class:"daily-results","aria-label":"Kết quả chấm công ngày","aria-busy":P.value||Q.value},[n("header",Wt,[n("div",null,[t[34]||(t[34]=n("h2",null,"Kết quả chấm công",-1)),In.value?(i(),s("p",Qt,[$(a(In.value)+" ",1),!P.value&&!vn.value?(i(),s(A,{key:0},[$(" · "+a(Z.value.length.toLocaleString("vi-VN"))+" nhân viên · "+a(j.value.length.toLocaleString("vi-VN"))+" bản ghi",1)],64)):D("",!0)])):D("",!0)]),T.value?(i(),Nn(G,{key:0,label:"Tải lại",icon:"pi pi-refresh",text:"",disabled:P.value||Q.value,onClick:t[7]||(t[7]=e=>ee())},null,8,["disabled"])):D("",!0)]),n("div",Zt,[(i(),s(A,null,U(jn,e=>n("span",{key:e.symbol},[n("strong",{class:tn(["daily-symbol",Dn(e.symbol)])},a(e.symbol),3),$(" "+a(e.label),1)])),64)),t[35]||(t[35]=n("span",null,[n("strong",{class:"daily-no-data"},"—"),$(" Chưa có dữ liệu")],-1)),t[36]||(t[36]=n("span",null,[n("i",{class:"daily-weekend-swatch","aria-hidden":"true"}),$(" Thứ Bảy / Chủ Nhật")],-1)),t[37]||(t[37]=n("span",null,[n("i",{class:"daily-holiday-swatch","aria-hidden":"true"}),$(" Ngày lễ")],-1)),(i(!0),s(A,null,U(C(de),(e,o)=>(i(),s("span",{key:o},[n("i",{class:"daily-shift-dot","data-shift":o,"aria-hidden":"true"},null,8,Yt),$(" "+a(e),1)]))),128))]),mn.value?(i(),s("p",nl," Không tải được lịch nghỉ lễ. "+a(mn.value),1)):D("",!0),P.value||z.value&&!T.value?(i(),s("p",el," Đang tải bảng chấm công… ")):vn.value?(i(),s("p",tl,a(vn.value),1)):j.value.length?(i(),s("div",al,[n("div",ol,[n("table",il,[n("thead",null,[n("tr",null,[t[38]||(t[38]=n("th",{scope:"col",class:"daily-person"},"Thông tin nhân viên",-1)),(i(!0),s(A,null,U(X.value,e=>(i(),s("th",{key:e.date,scope:"col",class:tn({"daily-weekend":e.weekend,"daily-holiday":e.holiday})},[n("time",{datetime:e.date},a(e.day),9,sl),n("small",{title:e.holiday||void 0},a(e.holiday?"Lễ":e.weekday),9,rl)],2))),128))])]),n("tbody",null,[(i(!0),s(A,null,U(Y.value,e=>(i(),s("tr",{key:e.key},[n("th",ul,[n("strong",null,a(wn(e.person)),1),n("small",null,a(e.person.maNhanVien||"—")+" · "+a(e.person.tenBoPhan||ne(e.person.maBoPhan)),1)]),(i(!0),s(A,null,U(e.days,o=>(i(),s("td",{key:o.date,class:tn({"daily-weekend":o.weekend,"daily-holiday":o.holiday})},[o.symbol&&o.records?(i(),s("button",{key:0,type:"button",class:tn(["daily-symbol daily-cell-button",Dn(o.symbol)]),"data-shift":o.shift,style:ue({borderBottom:o.shift?"3px solid var(--shift-color)":void 0}),"aria-label":wn(e.person)+" · "+en(o.date)+" · "+C(Oe)[o.symbol],title:C(Oe)[o.symbol],onClick:u=>Ce(o.records)},a(o.symbol),15,dl)):o.symbol?(i(),s("strong",{key:1,class:tn(["daily-symbol",Dn(o.symbol)])},a(o.symbol),3)):(i(),s("span",cl,"—"))],2))),128))]))),128))])])]),Z.value.length>20?(i(),Nn(C(Ue),{key:0,first:(K.value-1)*N.value,rows:N.value,"rows-per-page-options":[20,50,100],"total-records":Z.value.length,template:"PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown","current-page-report-template":"{first}–{last} / {totalRecords} nhân viên",onPage:t[8]||(t[8]=e=>{N.value=e.rows,K.value=e.page+1})},null,8,["first","rows","total-records"])):D("",!0)])):(i(),s("p",ll,"Chưa có bản ghi cho phạm vi đã chọn."))],8,Jt)],64)):(i(),s("p",Kt," Quyền xem bảng chấm công ngày dành cho Admin và HR Staff. ")),R(C(Un),{visible:rn.value,"onUpdate:visible":t[13]||(t[13]=e=>rn.value=e),header:"Xác nhận chấm công",modal:"",draggable:!1,closable:!Q.value,"close-on-escape":!Q.value,style:{width:"min(580px, calc(100vw - 28px))"}},{default:nn(()=>[n("form",{class:"daily-dialog",onSubmit:Wn(ke,["prevent"])},[n("fieldset",null,[t[41]||(t[41]=n("legend",null,"Phạm vi chấm công",-1)),n("label",{class:tn(["daily-choice",{selected:un.value==="day"}])},[n("input",{type:"radio",name:"calculation-kind",checked:un.value==="day",disabled:Q.value,onChange:t[9]||(t[9]=e=>xn("day"))},null,40,hl),n("span",null,[t[39]||(t[39]=n("strong",null,"Ngày hiện tại",-1)),n("small",null,a(en(bn.value))+" · Toàn bộ nhân viên",1)])],2),n("label",{class:tn(["daily-choice",{selected:un.value==="batch"}])},[n("input",{type:"radio",name:"calculation-kind",checked:un.value==="batch",disabled:Q.value,onChange:t[10]||(t[10]=e=>xn("batch"))},null,40,pl),t[40]||(t[40]=n("span",null,[n("strong",null,"Theo kỳ (tháng)"),n("small",null,"Tất cả ngày và bộ phận trong kỳ được chọn")],-1))],2)]),n("label",null,[t[43]||(t[43]=n("span",null,"Kỳ chấm công",-1)),W(n("select",{"onUpdate:modelValue":t[11]||(t[11]=e=>$n.value=e),disabled:Q.value||!Cn.value.length},[t[42]||(t[42]=n("option",{value:""},"Chọn kỳ chấm công",-1)),(i(!0),s(A,null,U(Cn.value,e=>(i(),s("option",{key:e.id,value:String(e.id)},a(oe(e))+" · "+a(C(Pe)[e.trangThai]),9,ml))),128))],8,gl),[[Tn,$n.value]])]),Cn.value.length?D("",!0):(i(),s("p",vl,a(un.value==="day"?"Không có kỳ khả dụng cho ngày hiện tại.":"Không có kỳ khả dụng để chấm công."),1)),n("div",yl,[R(G,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:Q.value,onClick:t[12]||(t[12]=e=>rn.value=!1)},null,8,["disabled"]),R(G,{type:"submit",label:"Xác nhận chấm công",icon:"pi pi-check",loading:Q.value,disabled:!Xn.value||Q.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),R(C(ot),{visible:x.value,position:"right",header:"Chi tiết chấm công ngày",style:{width:"min(660px, 100vw)"},"onUpdate:visible":se},{default:nn(()=>{var e;return[y.value?(i(),s("section",bl,[n("div",null,[n("h2",null,a(wn(y.value)),1),n("p",null,a(en(y.value.ngayChamCong))+" · "+a(y.value.tenBoPhan||"Chưa rõ bộ phận"),1)]),p.value.length>1?(i(),s("label",fl,[t[44]||(t[44]=$(" Bản ghi trong ngày ",-1)),W(n("select",{"onUpdate:modelValue":t[14]||(t[14]=o=>w.value=o)},[(i(!0),s(A,null,U(p.value,(o,u)=>{var V;return i(),s("option",{key:o.id,value:u},a(u+1)+" · "+a([o.tenCa||C(de)[C(Te)(o)],(V=C(On)[o.trangThaiCong||""])==null?void 0:V.label].filter(Boolean).join(" · ")),9,xl)}),128))],512),[[Tn,w.value,void 0,{number:!0}]])])):D("",!0),n("dl",kl,[n("div",null,[t[45]||(t[45]=n("dt",null,"Bộ phận",-1)),n("dd",null,a(y.value.tenBoPhan||Yn.value.get(y.value.maBoPhan||"")||"—"),1)]),n("div",null,[t[46]||(t[46]=n("dt",null,"Chức vụ",-1)),n("dd",null,a(y.value.tenChucVu||"—"),1)]),n("div",null,[t[47]||(t[47]=n("dt",null,"Ca làm việc",-1)),n("dd",null,a(y.value.tenCa||C(de)[C(Te)(y.value)]||"—"),1)]),n("div",null,[t[48]||(t[48]=n("dt",null,"Loại hình làm việc",-1)),n("dd",null,a(q.value),1)]),n("div",null,[t[49]||(t[49]=n("dt",null,"Giờ theo ca",-1)),n("dd",null,a(y.value.gioBatDau??"—")+" – "+a(y.value.gioKetThuc??"—"),1)]),n("div",null,[t[50]||(t[50]=n("dt",null,"Giờ vào thực tế",-1)),n("dd",null,a(H(y.value.ngayGioVaoThucTe,y.value.ngayChamCong)),1)]),n("div",null,[t[51]||(t[51]=n("dt",null,"Giờ ra thực tế",-1)),n("dd",null,a(H(y.value.ngayGioRaThucTe,y.value.ngayChamCong)),1)]),n("div",null,[t[52]||(t[52]=n("dt",null,"Số lượt quét",-1)),n("dd",null,a(y.value.soLanQuet??"—"),1)]),n("div",null,[t[53]||(t[53]=n("dt",null,"Phút làm việc",-1)),n("dd",null,a(y.value.soPhutLamViec??"—"),1)]),n("div",null,[t[54]||(t[54]=n("dt",null,"Phút đi trễ / về sớm",-1)),n("dd",null,a(y.value.soPhutVaoTre??"—")+" / "+a(y.value.soPhutVeSom??"—"),1)]),n("div",null,[t[55]||(t[55]=n("dt",null,"Trạng thái công",-1)),n("dd",null,a(((e=C(On)[y.value.trangThaiCong||""])==null?void 0:e.label)||"Chưa xác định"),1)]),n("div",null,[t[56]||(t[56]=n("dt",null,"Khóa",-1)),n("dd",null,a(y.value.locked==null?"—":y.value.locked?"Đã khóa":"Chưa khóa"),1)]),n("div",null,[t[57]||(t[57]=n("dt",null,"Khoảng kỳ công",-1)),n("dd",null,a(en(y.value.tuNgay??null))+" – "+a(en(y.value.denNgay??null)),1)]),n("div",null,[t[58]||(t[58]=n("dt",null,"Email",-1)),n("dd",null,a(y.value.email||"—"),1)]),n("div",null,[t[59]||(t[59]=n("dt",null,"Giới tính",-1)),n("dd",null,a({M:"Nam",F:"Nữ",true:"Nam",false:"Nữ"}[String(y.value.gioiTinh)]||"—"),1)]),n("div",null,[t[60]||(t[60]=n("dt",null,"Trạng thái kỳ",-1)),n("dd",null,a(C(Pe)[y.value.trangThai]||"—"),1)]),n("div",null,[t[61]||(t[61]=n("dt",null,"Ngày sinh",-1)),n("dd",null,a(en(y.value.ngaySinh??null)),1)]),n("div",null,[t[62]||(t[62]=n("dt",null,"Phân ca",-1)),n("dd",null,a(y.value.bangPhanCaId?"Đã phân ca":"Chưa phân ca"),1)]),n("div",null,[t[63]||(t[63]=n("dt",null,"Phút tiêu chuẩn / qua đêm",-1)),n("dd",null,a(y.value.soPhutTieuChuan??"—")+" / "+a(y.value.soPhutQuaDem??"—"),1)]),n("div",null,[t[64]||(t[64]=n("dt",null,"Nghỉ có lương / không lương / bù",-1)),n("dd",null,a(y.value.nghiPhepHuongLuong??"—")+" / "+a(y.value.nghiPhepKhongLuong??"—")+" / "+a(y.value.nghiPhepBu??"—"),1)]),n("div",null,[t[65]||(t[65]=n("dt",null,"Loại nghỉ phép",-1)),n("dd",null,a(S.value||(y.value.maLoaiNghiPhep?"Đã ghi nhận":"Chưa ghi nhận")),1)]),n("div",null,[t[66]||(t[66]=n("dt",null,"Ngày lễ / cuối tuần",-1)),n("dd",null,a(y.value.ngayLe?"Ngày lễ":y.value.ngayCuoiTuan?"Cuối tuần":"—"),1)]),n("div",null,[t[67]||(t[67]=n("dt",null,"Cách tính ca",-1)),n("dd",null,[$(a(y.value.toanCa==null?"—":y.value.toanCa?"Toàn ca":"Một phần ca"),1),y.value.tinhCaDem?(i(),s("small",Cl,"Tính ca đêm")):D("",!0)])]),n("div",null,[t[68]||(t[68]=n("dt",null,"Số lần chỉnh sửa",-1)),n("dd",null,a(y.value.chinhSuaCongLan??"—"),1)]),n("div",null,[t[69]||(t[69]=n("dt",null,"Cập nhật lần cuối",-1)),n("dd",null,a(H(y.value.ngayCapNhatLaiCong??null,null)),1)])]),Pn.value||Rn.value?(i(),s("div",wl,[Pn.value&&v.value?(i(),Nn(G,{key:0,label:"Điều chỉnh công",icon:"pi pi-pencil",disabled:!!y.value.locked,onClick:Gn},null,8,["disabled"])):D("",!0),Pn.value&&y.value.maNhanVien&&C(d).can("leave","create")?(i(),Nn(G,{key:1,label:"Nghỉ phép",icon:"pi pi-calendar",outlined:"",onClick:t[15]||(t[15]=o=>I.value=!0)})):D("",!0),Rn.value?(i(),s(A,{key:2},[t[70]||(t[70]=n("p",null,"Để lưu tăng ca, cần phân ca cho nhân viên vào ngày này.",-1)),R(G,{label:"Bổ sung tăng ca",icon:"pi pi-clock",disabled:""})],64)):D("",!0)])):D("",!0)])):D("",!0)]}),_:1},8,["visible"]),R(C(Un),{visible:f.value,"onUpdate:visible":t[19]||(t[19]=e=>f.value=e),header:"Điều chỉnh công",modal:"",closable:!E.value,"close-on-escape":!E.value,style:{width:"min(480px, 94vw)"}},{default:nn(()=>[n("form",{class:"daily-dialog",onSubmit:Wn(_n,["prevent"])},[n("label",null,[t[71]||(t[71]=$("Giờ vào thực tế",-1)),W(n("input",{"onUpdate:modelValue":t[16]||(t[16]=e=>fn.start=e),type:"datetime-local",step:"1",required:"",disabled:E.value},null,8,Nl),[[Ln,fn.start]])]),n("label",null,[t[72]||(t[72]=$("Giờ ra thực tế",-1)),W(n("input",{"onUpdate:modelValue":t[17]||(t[17]=e=>fn.end=e),type:"datetime-local",step:"1",required:"",disabled:E.value},null,8,Tl),[[Ln,fn.end]])]),M.value?(i(),s("p",$l,a(M.value),1)):D("",!0),n("div",Pl,[R(G,{type:"button",label:"Hủy",outlined:"",disabled:E.value,onClick:t[18]||(t[18]=e=>f.value=!1)},null,8,["disabled"]),R(G,{type:"submit",label:"Lưu điều chỉnh",loading:E.value,disabled:E.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),R(C(Un),{visible:I.value,"onUpdate:visible":t[23]||(t[23]=e=>I.value=e),header:"Tạo đơn nghỉ phép",modal:"",closable:!En.value,"close-on-escape":!En.value,style:{width:"min(660px, 94vw)"}},{default:nn(()=>{var e,o;return[I.value&&((e=y.value)!=null&&e.maNhanVien)&&C(d).can("leave","create")?(i(),Nn(ht,{key:0,"employee-id":y.value.maNhanVien,"employee-name":wn(y.value),"initial-date":(o=y.value.ngayChamCong)==null?void 0:o.slice(0,10),onBusy:t[20]||(t[20]=u=>En.value=u),onClose:t[21]||(t[21]=u=>I.value=!1),onSaved:t[22]||(t[22]=u=>{I.value=!1,se(),ee()})},null,8,["employee-id","employee-name","initial-date"])):D("",!0)]}),_:1},8,["visible","closable","close-on-escape"])]))}}),Vl=Ee(Sl,[["__scopeId","data-v-c89e0b79"]]),Dl={class:"monthly-toolbar"},Bl={class:"monthly-subtitle"},Ll={class:"monthly-workflow"},El={class:"monthly-metrics"},Rl={key:0,class:"monthly-check-filter"},Al=["value"],Il={key:1,class:"monthly-empty",role:"status"},Fl={key:2,class:"monthly-empty",role:"status"},Ol={key:3,class:"monthly-empty",role:"status"},_l={key:4,class:"monthly-table-scroll",role:"region","aria-label":"Danh sách bản ghi công cần kiểm tra",tabindex:"0"},Kl={class:"monthly-check-table"},Ul={scope:"row"},$e=20,ql=Hn({__name:"AttendanceCheckTab",props:{rows:{},month:{},scope:{},busy:{type:Boolean}},emits:["refresh"],setup(l){const h=l,d=b(""),r=b(0),g=B(()=>h.rows.filter(m=>yn(m).abnormal)),v=B(()=>new Set(g.value.map(m=>m.maNhanVien)).size),N=Object.entries(On).filter(([,m])=>m.abnormal),k=B(()=>g.value.filter(m=>!d.value||yn(m)===On[d.value]).sort((m,T)=>m.ngayChamCong.localeCompare(T.ngayChamCong)||m.maNhanVien.localeCompare(T.maNhanVien,"vi"))),F=B(()=>k.value.slice(r.value,r.value+$e));return Vn([()=>h.rows,d],()=>{r.value=0}),(m,T)=>(i(),s(A,null,[n("div",Dl,[n("div",null,[n("h2",null,"Kiểm tra công tháng "+a(l.month),1),n("p",Bl,a(l.scope)+" · Dựa trên trạng thái công ngày đã tính",1)]),R(G,{label:"Tải lại",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:l.busy,onClick:T[0]||(T[0]=L=>m.$emit("refresh"))},null,8,["disabled"])]),n("div",Ll,[n("dl",El,[n("div",null,[T[3]||(T[3]=n("dt",null,"Bản ghi đã kiểm tra",-1)),n("dd",null,a(C(me)(l.rows.length)),1)]),n("div",null,[T[4]||(T[4]=n("dt",null,"Bản ghi cần kiểm tra",-1)),n("dd",null,a(C(me)(g.value.length)),1)]),n("div",null,[T[5]||(T[5]=n("dt",null,"Nhân viên liên quan",-1)),n("dd",null,a(C(me)(v.value)),1)])]),g.value.length?(i(),s("label",Rl,[T[7]||(T[7]=$(" Trạng thái công ",-1)),W(n("select",{"onUpdate:modelValue":T[1]||(T[1]=L=>d.value=L)},[T[6]||(T[6]=n("option",{value:""},"Tất cả bất thường",-1)),(i(!0),s(A,null,U(C(N),([L,O])=>(i(),s("option",{key:L,value:L},a(O.label),9,Al))),128))],512),[[Tn,d.value]])])):D("",!0),l.rows.length?g.value.length?k.value.length?(i(),s("div",_l,[n("table",Kl,[T[8]||(T[8]=n("thead",null,[n("tr",null,[n("th",{scope:"col"},"Ngày công"),n("th",{scope:"col"},"Nhân viên"),n("th",{scope:"col"},"Bộ phận"),n("th",{scope:"col"},"Ca"),n("th",{scope:"col"},"Giờ vào"),n("th",{scope:"col"},"Giờ ra"),n("th",{scope:"col"},"Trạng thái")])],-1)),n("tbody",null,[(i(!0),s(A,null,U(F.value,L=>(i(),s("tr",{key:C(He)(L.maNhanVien,L.ngayChamCong)},[n("td",null,a(C(dn)(L.ngayChamCong)),1),n("th",Ul,[$(a(C(ge)(L))+" ",1),n("small",null,a(L.maNhanVien),1)]),n("td",null,a(L.tenBoPhan||L.maBoPhan||"—"),1),n("td",null,a(L.hienThiCa||L.kyHieuCa||L.maCa||"—"),1),n("td",null,a(L.gioVao||"—"),1),n("td",null,a(L.gioRa||"—"),1),n("td",null,[n("span",{class:"monthly-check-status",style:ue({background:C(yn)(L).bg,color:C(yn)(L).text})},a(C(yn)(L).label),5)])]))),128))])])])):(i(),s("p",Ol," Không có bản ghi theo trạng thái đã chọn. ")):(i(),s("p",Fl," Không có bản ghi công đã tính nào cần kiểm tra trong phạm vi đang xem. ")):(i(),s("p",Il," Chưa có dữ liệu công ngày theo bộ lọc để kiểm tra. ")),k.value.length>$e?(i(),Nn(C(Ue),{key:5,first:r.value,"onUpdate:first":T[2]||(T[2]=L=>r.value=L),rows:$e,"total-records":k.value.length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","total-records"])):D("",!0)])],64))}}),zl={class:"attendance-calendar"},Ml={class:"monthly-table-scroll"},Hl={class:"month-grid","aria-label":"Lịch chấm công tháng"},Gl=["onContextmenu"],jl={class:"day-top"},Xl=["datetime"],Jl=["aria-label","onClick"],Wl=["aria-label","onClick"],Ql={key:1,class:"day-body"},Zl={key:0,class:"outside-days"},Yl={class:"outside-grid"},na=["onContextmenu"],ea={class:"day-top"},ta=["datetime"],la=["aria-label","onClick"],aa=["onClick"],oa={key:1,class:"day-body"},ia={class:"monthly-legend","aria-label":"Chú giải trạng thái"},sa=Hn({__name:"AttendanceCalendar",props:{rows:{},year:{},month:{},readonly:{type:Boolean,default:!1}},emits:["menu","detail"],setup(l,{emit:h}){const d=l,r=h,g=B(()=>Dt(d.rows)),v=B(()=>Me(d.year,d.month)),N=B(()=>Array.from({length:v.value.length/7},(O,z)=>v.value.slice(z*7,z*7+7))),k=B(()=>String(d.year).padStart(4,"0")+"-"+String(d.month).padStart(2,"0")),F=B(()=>d.rows.filter(O=>!zn(O.ngayChamCong).startsWith(k.value)).sort((O,z)=>O.ngayChamCong.localeCompare(z.ngayChamCong)));function m(O,z){d.readonly||!O||!yn(O).abnormal||(z.preventDefault(),r("menu",O,z))}function T(O){!d.readonly&&O&&!yn(O).abnormal&&r("detail",O)}function L(O){const z=yn(O);return{background:z.bg,color:z.text,borderColor:z.border}}return(O,z)=>(i(),s("div",zl,[n("div",Ml,[n("table",Hl,[n("thead",null,[n("tr",null,[(i(),s(A,null,U(["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"],_=>n("th",{key:_,scope:"col"},a(_),1)),64))])]),n("tbody",null,[(i(!0),s(A,null,U(N.value,(_,j)=>(i(),s("tr",{key:j},[(i(!0),s(A,null,U(_,(K,sn)=>{var mn,hn;return i(),s("td",{key:K||sn,class:tn({"empty-calendar-cell":!K})},[K?(i(),s("div",{key:0,class:"calendar-day",style:ue(L(g.value.get(K))),onContextmenu:X=>m(g.value.get(K),X)},[n("div",jl,[n("time",{datetime:K,class:tn({weekend:sn>4})},a(Number(K.slice(-2))),11,Xl),!l.readonly&&g.value.has(K)&&C(yn)(g.value.get(K)).abnormal?(i(),s("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+C(dn)(K),onClick:Wn(X=>r("menu",g.value.get(K),X),["stop"])}," ••• ",8,Jl)):D("",!0)]),!l.readonly&&g.value.has(K)&&!C(yn)(g.value.get(K)).abnormal?(i(),s("button",{key:0,type:"button",class:"day-body","aria-label":"Xem công ngày "+C(dn)(K),onClick:X=>T(g.value.get(K))},[n("strong",null,a(((mn=g.value.get(K))==null?void 0:mn.hienThiCa)||"—"),1),n("span",null,a(C(yn)(g.value.get(K)).label),1)],8,Wl)):(i(),s("div",Ql,[n("strong",null,a(((hn=g.value.get(K))==null?void 0:hn.hienThiCa)||"—"),1),n("span",null,a(C(yn)(g.value.get(K)).label),1)]))],44,Gl)):D("",!0)],2)}),128))]))),128))])])]),F.value.length?(i(),s("section",Zl,[z[0]||(z[0]=n("h3",null,"Ngày ngoài tháng thuộc kỳ công",-1)),n("div",Yl,[(i(!0),s(A,null,U(F.value,_=>(i(),s("div",{key:_.ngayChamCong,class:"calendar-day",style:ue(L(_)),onContextmenu:j=>m(_,j)},[n("div",ea,[n("time",{datetime:C(zn)(_.ngayChamCong)},a(C(dn)(_.ngayChamCong)),9,ta),!l.readonly&&C(yn)(_).abnormal?(i(),s("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+C(dn)(_.ngayChamCong),onClick:j=>r("menu",_,j)}," ••• ",8,la)):D("",!0)]),!l.readonly&&!C(yn)(_).abnormal?(i(),s("button",{key:0,class:"day-body",type:"button",onClick:j=>T(_)},[n("strong",null,a(_.hienThiCa||"—"),1),n("span",null,a(C(yn)(_).label),1)],8,aa)):(i(),s("div",oa,[n("strong",null,a(_.hienThiCa||"—"),1),n("span",null,a(C(yn)(_).label),1)]))],44,na))),128))])])):D("",!0),n("div",ia,[(i(!0),s(A,null,U(C(On),(_,j)=>(i(),s("span",{key:j},[n("i",{style:ue({background:_.bg,borderColor:_.border}),"aria-hidden":"true"},null,4),$(a(_.label),1)]))),128)),z[1]||(z[1]=n("span",null,[n("i",{"aria-hidden":"true"}),$("Chưa có dữ liệu")],-1))])]))}});function Ge(l){if((l==null?void 0:l.isResults)!==!0||l.data==null)throw new Error((l==null?void 0:l.message)||"Không nhận được dữ liệu chấm công hợp lệ.");return l.data}const je="maNhanVien ho tenDem ten maBoPhan tenBoPhan",Xe="thang nam tuNgay denNgay trangThai ngayChot",ra=je+" "+Xe+" id kyChamCongId email soDienThoai ngaySinh gioiTinh maChucVu tenChucVu ngayKhoa nguoiKhoa nguoiChot soNgayCongChuan soNgayCongThucTe soNgayDiMuon soNgayVeSom soPhutDiMuon soPhutVeSom soPhutQuaDem soNgayNghi soPhutTangCa soNgayTangCa soNgayNghiHuongLuong soNgayNghiKhongHuongLuong soNgayNghiChinhSach soNgayNghiBu tongSoNgayHuongLuong",ua=je+" "+Xe+" maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong";function be(l){if(!Number.isInteger(l.thang)||l.thang<1||l.thang>12||!Number.isInteger(l.nam)||l.nam<100||l.nam>9998)throw new Error("Tháng hoặc năm không hợp lệ.")}async function da(l){be(l);const h=new URL("/api/bang-cham-cong/export-excel",new URL("https://hrmsapi-crc3crfdegesbper.westus3-01.azurewebsites.net/graphql",window.location.origin));h.searchParams.set("thang",String(l.thang)),h.searchParams.set("nam",String(l.nam)),l.maNhanVien&&h.searchParams.set("manhanvien",l.maNhanVien),l.maBoPhan&&h.searchParams.set("mabophan",l.maBoPhan);const d=`BangChamCong_${l.nam}_${String(l.thang).padStart(2,"0")}.xlsx`;return xt(async()=>{var T,L;const r=await fetch(h,{method:"GET",credentials:"include",headers:{Authorization:`Bearer ${Ye.get()}`,Accept:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});if(r.status===401)throw new nt(401);const g=r.headers.get("content-type")||"";if(!r.ok||g.toLowerCase().includes("json")){const O=await r.json().catch(()=>null);throw new Error((O==null?void 0:O.message)||(O==null?void 0:O.detail)||(O==null?void 0:O.title)||`Không thể xuất Excel (HTTP ${r.status}).`)}const v=await r.blob();if(!v.size)throw new Error("Máy chủ trả về tệp Excel trống.");const N=r.headers.get("content-disposition")||"",k=(T=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec(N))==null?void 0:T[1],F=/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(N);let m=(F==null?void 0:F[1])||((L=F==null?void 0:F[2])==null?void 0:L.trim())||d;if(k)try{m=decodeURIComponent(k.trim())}catch{}return m=m.replace(/[/\\]/g,"_"),{blob:v,filename:m}})}function Je(l){return be(l),"thang:"+l.thang+",nam:"+l.nam+",maBoPhan:"+JSON.stringify(l.maBoPhan||null)}async function ca(l,h){const{data:d}=await Zn.query({query:Mn("query BangCongThang { bangCongThang("+Je(l)+",kyChamCongId:"+(h===void 0?"null":qn(h))+",maNhanVien:"+JSON.stringify(l.maNhanVien)+"){isResults message data{"+ra+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),r=Ge(d==null?void 0:d.bangCongThang);if(!Array.isArray(r))throw new Error("Báo cáo tháng không đúng định dạng.");return r.filter(Boolean)}async function _e(l){const{data:h}=await Zn.query({query:Mn("query BangTongHopNgay { bangTongHopNgay("+Je(l)+",maNhanVien:"+JSON.stringify(l.maNhanVien)+"){isResults message data{"+ua+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),d=Ge(h==null?void 0:h.bangTongHopNgay);if(!Array.isArray(d))throw new Error("Công ngày không đúng định dạng.");const r=d.filter(Boolean);return Lt(r,l.maNhanVien),r}async function We(l,h){let d;if(h===void 0){const r=await Le({nam:l.nam,thang:l.thang,trangThai:null});if(r.length!==1)throw new Error("Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.");[d]=r}else if(d=await it(h),qn(d.id)!==qn(h)||d.nam!==l.nam||d.thang!==l.thang)throw new Error("Kỳ chấm công không khớp với tháng đã chọn.");if(d.ngayChot!=null)throw new Error("Kỳ đã chốt công, không thể tính lại.");if(d.trangThai!=="O")throw new Error("Chỉ tính công khi kỳ đang mở.");return d}async function ha(l,h){if(!ye().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const d={...h.filter};if(be(d),d.maBoPhan&&!d.maNhanVien)throw new Error("Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.");const r=await We(d,h.periodId),g=l==="day"&&h.day?zn(h.day.ngayChamCong):void 0;return{kind:l,context:{filter:d,periodId:h.periodId},periodId:qn(r.id),date:g,scope:["Kỳ: "+(r.maKy||d.thang+"/"+d.nam),g?"Ngày: "+dn(g):"Phạm vi: toàn kỳ đã chọn","Nhân viên: "+(d.maNhanVien?d.maNhanVien:"tất cả"),...d.maNhanVien?[]:["Bộ phận: tất cả"]]}}async function pa(l){if(!ye().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const h=await We(l.context.filter,l.context.periodId);if(qn(h.id)!==l.periodId)throw new Error("Kỳ công đã thay đổi.");if(l.kind==="day"){const d=l.date;if(!d||d<zn(h.tuNgay)||d>zn(h.denNgay))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return pe(l.periodId,{kind:"day",date:d})}return l.kind==="month"?pe(l.periodId,{kind:"month",year:l.context.filter.nam,month:l.context.filter.thang,employeeCode:l.context.filter.maNhanVien}):pe(l.periodId,{kind:"batch"})}const ga=`.monthly-page {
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
`,ma=["aria-busy"],va={class:"monthly-heading"},ya={key:0,class:"monthly-actions"},ba=["disabled"],fa=["value"],xa=["disabled"],ka={key:0},Ca=["disabled"],wa=["value"],Na={key:1,class:"employee-filter"},Ta={key:0,class:"monthly-error",role:"alert"},$a={key:1,class:"monthly-error",role:"alert"},Pa={key:2,class:"monthly-error",role:"alert"},Sa={key:3,class:"monthly-period-choice"},Va=["value","disabled"],Da=["value"],Ba={key:4,class:"monthly-notice",role:"status"},La=["disabled"],Ea={key:5,class:"monthly-notice",role:"status"},Ra={key:0,class:"monthly-loading",role:"status"},Aa={key:1,class:"monthly-empty"},Ia={class:"monthly-error",role:"alert"},Fa={key:2},Oa={class:"monthly-toolbar"},_a={class:"monthly-subtitle"},Ka={class:"monthly-columns"},Ua={class:"monthly-column-options"},qa=["onUpdate:modelValue"],za={class:"monthly-table-scroll monthly-summary-scroll",role:"region","aria-label":"Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},Ma={class:"monthly-summary"},Ha=["onClick"],Ga={key:0,class:"monthly-excel-empty"},ja=["colspan"],Xa={key:3,class:"monthly-empty"},Ja={key:0,class:"monthly-empty",role:"status"},Wa={key:1,class:"monthly-empty"},Qa={class:"monthly-error",role:"alert"},Za={class:"monthly-toolbar"},Ya={class:"monthly-workflow"},no={key:0,class:"monthly-error",role:"alert"},eo={key:1,class:"monthly-empty",role:"status"},to={key:2,class:"monthly-error",role:"alert"},lo={class:"monthly-metrics"},ao={key:0},oo={key:1},io={class:"monthly-close-actions"},so={key:0,role:"status"},ro={key:1,role:"status"},uo={key:2,role:"status"},co={key:3,role:"status"},ho={key:4,class:"monthly-empty"},po={key:0},go=["disabled"],mo={key:0,class:"monthly-empty",role:"status"},vo={key:1,class:"monthly-error",role:"alert"},yo={key:0},bo={key:0,role:"status"},fo={key:1,class:"monthly-error",role:"alert"},xo=["disabled"],ko=Hn({__name:"MonthlyAttendancePage",setup(l){const h=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),d=Qn({thang:Number(h.find(e=>e.type==="month").value),nam:Number(h.find(e=>e.type==="year").value),maBoPhan:null,maNhanVien:null}),r=b({...d}),g=b(!1),v=b(""),N=Ve(),k=[{value:"attendance",label:"Bảng chấm công tháng",icon:"pi pi-table"},{value:"check",label:"Kiểm tra công",icon:"pi pi-search"},{value:"close",label:"Chốt công",icon:"pi pi-lock"}],F=()=>N.query.tab==="check"||N.query.tab==="close"?N.query.tab:"attendance",m=b(F()),T=B(()=>m.value==="close"?null:m.value==="check"?"daily":"summary");Vn(()=>N.query.tab,()=>{m.value=F()});const L=ye(),O=ft(),z=B(()=>L.can("attendance","update")),_=b([]),j=b(""),K=b(!1),sn=B(()=>[...new Map(_.value.filter(e=>e.maBoPhan).map(e=>[e.maBoPhan,{code:e.maBoPhan,label:e.tenBoPhan||e.maBoPhan}])).values()].sort((e,o)=>e.label.localeCompare(o.label,"vi"))),mn=B(()=>_.value.filter(e=>!d.maBoPhan||e.maBoPhan===d.maBoPhan).map(e=>({...e,label:e.maNhanVien+" · "+ge(e)}))),hn=b([]),X=b([]),Z=b(!1),Y=b(""),P=b(null),vn=b([]),on=b(""),ln=b(!1),J=b(""),rn=b(""),un=B(()=>hn.value.filter(e=>!r.value.maNhanVien||e.maNhanVien===r.value.maNhanVien)),$n=Qn(Bt.map(e=>({...e}))),bn=B(()=>$n.filter(e=>e.visible)),Q=B(()=>String(r.value.thang).padStart(2,"0")+"/"+r.value.nam),pn=st(),x=b(!1),p=b(!1),w=b(!1),y=b(""),q=b(""),S=B(()=>d.nam!==r.value.nam||d.thang!==r.value.thang),f=B(()=>{var e;return pn.canClose.value&&!S.value&&!ln.value&&((e=P.value)==null?void 0:e.trangThai)==="O"}),I=B(()=>{var e;return[r.value.maBoPhan?((e=sn.value.find(({code:o})=>o===r.value.maBoPhan))==null?void 0:e.label)||r.value.maBoPhan:"Tất cả bộ phận",r.value.maNhanVien?"Nhân viên "+r.value.maNhanVien:"Tất cả nhân viên"].join(" · ")}),En=e=>e?new Date(e).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"}):"—",E=b(!1),M=b(!1),fn=b(""),Pn=B(()=>z.value?S.value||d.maNhanVien!==r.value.maNhanVien||d.maBoPhan!==r.value.maBoPhan?"Áp dụng bộ lọc trước khi chấm công.":ln.value?"Đang tải kỳ chấm công…":P.value?P.value.ngayChot!=null||["C","L"].includes(P.value.trangThai)?"Kỳ đã chốt hoặc khóa, không thể tính lại.":P.value.trangThai!=="O"?"Chỉ tính công khi kỳ đang mở.":r.value.maBoPhan&&!r.value.maNhanVien?"Chọn một nhân viên hoặc bỏ bộ lọc bộ phận để chấm công toàn kỳ.":"":"Cần có kỳ chấm công cho tháng đã chọn.":"Bạn không có quyền chấm công tháng."),Rn=b(!1),Gn=b(!1),_n=b(""),wn=b([]),jn=b(),Dn=b({...r.value}),Yn=b(),An=b(!1),Cn=b(),Xn=b(""),Jn=b(!1);let In=0,Fn=0,en=0,H=!1;const Bn=new Set,ae=e=>JSON.stringify(e);async function oe(){K.value=!0,j.value="";try{const e=await bt.list(null);H||(_.value=e.map(o=>({maNhanVien:o.maNhanVien,ho:o.ho,tenDem:o.tenDem,ten:o.ten,hoTen:o.hoTen,maBoPhan:o.maBoPhan,tenBoPhan:o.tenBoPhan})))}catch(e){H||(j.value=cn(e))}finally{H||(K.value=!1)}}async function ne(){const e=++Fn,o=P.value&&P.value.nam===r.value.nam&&P.value.thang===r.value.thang?String(P.value.id):null;P.value=null,vn.value=[],on.value="",ln.value=!0;try{const u=await Le({nam:r.value.nam,thang:r.value.thang,trangThai:null});if(e!==Fn||H)return;vn.value=u,P.value=u.find(V=>String(V.id)===o)??(u.length===1?u[0]:null),u.length||(on.value="Chưa có kỳ chấm công cho tháng này.")}catch(u){e===Fn&&!H&&(on.value=cn(u))}finally{e===Fn&&!H&&(ln.value=!1)}}function ee(){!f.value||E.value||M.value||x.value||(y.value="",w.value=!1,p.value=!0)}async function ie(){const e=P.value;if(!(!e||!f.value||!p.value||!w.value||E.value||M.value||x.value)){x.value=!0,y.value="";try{const o=await ut(e.id,"close","O");if(H)return;P.value=o,p.value=!1,fn.value="Đã chốt kỳ chấm công "+e.maKy+".",J.value="",rn.value=""}catch(o){if(H)return;p.value=!1,y.value=cn(o),w.value=!1,J.value="",rn.value="",await ne()}finally{H||(x.value=!1)}}}et(()=>!x.value&&!E.value),tt(()=>!x.value&&!E.value);async function Kn(){const e=ne();T.value==="summary"&&await xn(),await e,!H&&!ln.value&&T.value==="summary"&&await xn()}function fe(e){if(E.value||M.value||x.value||S.value)return;const o=e.target.value;P.value=vn.value.find(u=>String(u.id)===o)??null,fn.value="",y.value="",T.value==="summary"&&xn()}async function xn(e=!1){var Sn;const o=++In,u={...r.value},V=T.value;if(Y.value="",!V){Z.value=!1;return}const an=(Sn=P.value)==null?void 0:Sn.id;if(V==="summary"&&an===void 0){hn.value=[],J.value="",Z.value=!1;return}const kn=V==="summary"?JSON.stringify([u,an]):ae(u);if(!e&&(V==="summary"?J.value:rn.value)===kn){Z.value=!1;return}Z.value=!0;try{if(V==="summary"){const re=await ca(u,an);o===In&&!H&&(hn.value=re,J.value=kn)}else{const re=await _e(u);o===In&&!H&&(X.value=re,rn.value=kn)}}catch(re){o===In&&!H&&(Y.value=cn(re),V==="summary"?(hn.value=[],J.value=""):(X.value=[],rn.value=""))}finally{o===In&&!H&&(Z.value=!1)}}function xe(){if(!(E.value||M.value||x.value)){q.value="";try{const e=m.value==="close",o=e?{...r.value,nam:d.nam,thang:d.thang}:{...d};if(be(o),!e&&o.maNhanVien&&!mn.value.some(u=>u.maNhanVien===o.maNhanVien))throw new Error("Nhân viên không thuộc bộ phận đã chọn.");r.value=o,y.value="",v.value="",J.value="",rn.value="",Rn.value=!1,fn.value="",Kn(),T.value==="daily"&&xn(!0)}catch(e){q.value=cn(e)}}}async function ke(){if(!(g.value||E.value||M.value)){g.value=!0,v.value="";try{const{blob:e,filename:o}=await da({...r.value});if(H)return;const u=URL.createObjectURL(e),V=document.createElement("a");V.href=u,V.download=o,document.body.append(V);try{V.click()}finally{V.remove(),setTimeout(()=>URL.revokeObjectURL(u),1e3)}}catch(e){H||(v.value=cn(e))}finally{H||(g.value=!1)}}}Vn(()=>d.maBoPhan,()=>{d.maNhanVien&&!mn.value.some(e=>e.maNhanVien===d.maNhanVien)&&(d.maNhanVien=null)}),Vn(T,()=>{xn()}),Vn(m,()=>{q.value=""});async function Ce(e){const o=++en;jn.value=e,Dn.value={...r.value,maNhanVien:e.maNhanVien},Rn.value=!0,Gn.value=!0,_n.value="",wn.value=[];try{const u=await _e({...Dn.value});o===en&&!H&&(wn.value=u)}catch(u){o===en&&!H&&(_n.value=cn(u))}finally{o===en&&!H&&(Gn.value=!1)}}Vn(Rn,e=>{e||++en});async function se(){if(!Yn.value||Gn.value||_n.value||!wn.value.length)return;const e=document.createElement("iframe");e.title="Bản in phiếu chấm công",e.style.cssText="position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;",document.body.append(e),Bn.add(e);const o=e.contentDocument,u=e.contentWindow;if(!o||!u){e.remove(),Bn.delete(e);return}o.open(),o.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>'),o.close();const V=o.createElement("style");V.textContent=ga,o.head.append(V),o.body.append(o.importNode(Yn.value,!0));const an=()=>{e.remove(),Bn.delete(e)};u.addEventListener("afterprint",an,{once:!0});try{if(await o.fonts.ready,H){an();return}u.focus(),u.print()}catch(kn){fn.value="Không mở được hộp thoại in: "+cn(kn),an()}setTimeout(an,6e4)}async function c(){const e=P.value;if(!(!e||Pn.value||E.value||M.value||x.value)){Cn.value=void 0,Jn.value=!1,Xn.value="",An.value=!0,M.value=!0;try{const o=await ha("month",{filter:{...r.value},periodId:e.id});H||(Cn.value=o)}catch(o){H||(Xn.value=cn(o),Kn())}finally{H||(M.value=!1)}}}async function t(){var u;const e=P.value,o=Cn.value;if(!(!An.value||!o||!e||String(e.id)!==o.periodId||Pn.value||x.value||E.value||M.value||!Jn.value)){E.value=!0;try{const V=await pa(o);if(H)return;V.isResults?O.success(V.message):O.error(V.message)}catch(V){H||O.error(V)}finally{H||(An.value=!1,J.value="",rn.value="",await xn(!0),await ne(),!H&&String((u=P.value)==null?void 0:u.id)!==o.periodId&&await xn(),E.value=!1)}}}return De(()=>{oe(),Kn(),T.value==="daily"&&xn()}),Be(()=>{H=!0,++In,++en,++Fn,Bn.forEach(e=>e.remove())}),(e,o)=>(i(),s("section",{class:"monthly-page","aria-busy":E.value||x.value},[n("header",va,[n("div",null,[o[16]||(o[16]=n("h1",null,"Bảng chấm công tháng",-1)),n("p",null,[$(" Tháng "+a(Q.value),1),P.value?(i(),s(A,{key:0},[$(" · "+a(C(Pe)[P.value.trangThai]||P.value.trangThai)+" · "+a(C(dn)(P.value.tuNgay))+" – "+a(C(dn)(P.value.denNgay)),1),P.value.ngayChot?(i(),s(A,{key:0},[$(" · Chốt: "+a(C(dn)(P.value.ngayChot)),1)],64)):D("",!0)],64)):D("",!0)])]),m.value==="attendance"?(i(),s("div",ya,[R(G,{label:"Xuất Excel",icon:"pi pi-file-excel",severity:"success",outlined:"",loading:g.value,disabled:g.value||E.value||M.value,onClick:ke},null,8,["loading","disabled"]),R(G,{label:"Tổng hợp công tháng",icon:"pi pi-calculator",disabled:!!Pn.value||E.value||M.value,loading:E.value,onClick:c},null,8,["disabled","loading"])])):D("",!0)]),n("form",{class:tn(["monthly-filters",{"monthly-period-filters":m.value==="close"}]),onSubmit:Wn(xe,["prevent"])},[n("label",null,[o[17]||(o[17]=$("Tháng",-1)),W(n("select",{"onUpdate:modelValue":o[0]||(o[0]=u=>d.thang=u),disabled:E.value||M.value||x.value},[(i(),s(A,null,U(12,u=>n("option",{key:u,value:u},"Tháng "+a(u),9,fa)),64))],8,ba),[[Tn,d.thang,void 0,{number:!0}]])]),n("label",null,[o[18]||(o[18]=$("Năm",-1)),W(n("input",{"onUpdate:modelValue":o[1]||(o[1]=u=>d.nam=u),type:"number",min:"100",max:"9998",required:"",disabled:E.value||M.value||x.value},null,8,xa),[[Ln,d.nam,void 0,{number:!0}]])]),m.value!=="close"?(i(),s("label",ka,[o[20]||(o[20]=$("Bộ phận",-1)),W(n("select",{"onUpdate:modelValue":o[2]||(o[2]=u=>d.maBoPhan=u),disabled:E.value||M.value||K.value},[o[19]||(o[19]=n("option",{value:null},"Tất cả bộ phận",-1)),(i(!0),s(A,null,U(sn.value,u=>(i(),s("option",{key:u.code,value:u.code},a(u.label),9,wa))),128))],8,Ca),[[Tn,d.maBoPhan]])])):D("",!0),m.value!=="close"?(i(),s("label",Na,[o[21]||(o[21]=$("Nhân viên",-1)),R(C(yt),{modelValue:d.maNhanVien,"onUpdate:modelValue":o[3]||(o[3]=u=>d.maNhanVien=u),options:mn.value,"option-label":"label","option-value":"maNhanVien",filter:"","show-clear":"",placeholder:"Tất cả / tìm mã hoặc họ tên",disabled:E.value||M.value||K.value,loading:K.value,"aria-label":"Chọn nhân viên"},null,8,["modelValue","options","disabled","loading"])])):D("",!0),R(G,{type:"submit",label:"Áp dụng",icon:"pi pi-filter",disabled:E.value||M.value||x.value},null,8,["disabled"])],34),q.value?(i(),s("p",Ta,a(q.value),1)):D("",!0),m.value==="attendance"&&v.value?(i(),s("p",$a,a(v.value),1)):D("",!0),m.value!=="close"&&j.value?(i(),s("p",Pa,[$(" Không tải được danh mục: "+a(j.value)+" ",1),n("button",{type:"button",onClick:oe},"Thử lại")])):D("",!0),vn.value.length>1&&m.value!=="check"?(i(),s("div",Sa,[o[23]||(o[23]=n("label",{for:"monthly-period-selection"},"Kỳ chấm công",-1)),n("select",{id:"monthly-period-selection",value:P.value?String(P.value.id):"",disabled:E.value||M.value||x.value||S.value,onChange:fe},[o[22]||(o[22]=n("option",{value:""},"Chọn kỳ",-1)),(i(!0),s(A,null,U(vn.value,u=>(i(),s("option",{key:u.id,value:String(u.id)},a(u.maKy)+" · "+a(C(dn)(u.tuNgay))+" – "+a(C(dn)(u.denNgay)),9,Da))),128))],40,Va)])):D("",!0),m.value==="attendance"&&Pn.value?(i(),s("p",Ba,[$(a(on.value||Pn.value)+" ",1),on.value?(i(),s("button",{key:0,type:"button",disabled:E.value||M.value,onClick:Kn}," Tải lại kỳ ",8,La)):D("",!0)])):D("",!0),fn.value?(i(),s("p",Ea,a(fn.value),1)):D("",!0),R(C(vt),{value:m.value,"onUpdate:value":o[7]||(o[7]=u=>m.value=u),class:"monthly-sheet monthly-workflow-tabs",scrollable:""},{default:nn(()=>[R(C(pt),{"aria-label":"Nghiệp vụ chấm công tháng"},{default:nn(()=>[(i(),s(A,null,U(k,u=>R(C(gt),{key:u.value,value:u.value,disabled:(E.value||M.value)&&u.value!=="attendance"||x.value&&u.value!=="close"},{default:nn(()=>[n("i",{class:tn(u.icon),"aria-hidden":"true"},null,2),$(" "+a(u.label),1)]),_:2},1032,["value","disabled"])),64))]),_:1}),R(C(mt),null,{default:nn(()=>[R(C(Ne),{value:"attendance"},{default:nn(()=>[ln.value||Z.value?(i(),s("div",Ra,[(i(),s(A,null,U(4,u=>n("span",{key:u})),64)),o[24]||(o[24]=n("p",null,"Đang tải dữ liệu công tháng…",-1))])):Y.value?(i(),s("div",Aa,[n("p",Ia,a(Y.value),1),R(G,{label:"Thử lại",onClick:o[4]||(o[4]=u=>xn(!0))})])):P.value?(i(),s("section",Fa,[n("div",Oa,[n("div",null,[n("h2",null,"Bảng tổng hợp tháng "+a(Q.value),1),n("p",_a," Kỳ "+a(P.value.maKy)+" · "+a(un.value.length)+" nhân viên · Nhấn họ tên để xem và in phiếu ",1)]),n("details",Ka,[o[25]||(o[25]=n("summary",null,"Chọn cột hiển thị",-1)),n("div",Ua,[(i(!0),s(A,null,U($n,u=>(i(),s("label",{key:u.key},[W(n("input",{"onUpdate:modelValue":V=>u.visible=V,type:"checkbox"},null,8,qa),[[we,u.visible]]),$(a(u.label),1)]))),128))])])]),n("div",za,[n("table",Ma,[n("colgroup",null,[o[26]||(o[26]=n("col",{class:"summary-code-col"},null,-1)),o[27]||(o[27]=n("col",{class:"summary-name-col"},null,-1)),o[28]||(o[28]=n("col",{class:"summary-dept-col"},null,-1)),(i(!0),s(A,null,U(bn.value,u=>(i(),s("col",{key:u.key,class:"summary-data-col"}))),128))]),n("thead",null,[n("tr",null,[o[29]||(o[29]=n("th",{scope:"col"},"Mã nhân viên",-1)),o[30]||(o[30]=n("th",{scope:"col"},"Họ và tên",-1)),o[31]||(o[31]=n("th",{scope:"col"},"Bộ phận",-1)),(i(!0),s(A,null,U(bn.value,u=>(i(),s("th",{key:u.key,scope:"col",class:tn({"monthly-excel-total":u.key==="tongSoNgayHuongLuong"})},a(u.label),3))),128))])]),n("tbody",null,[(i(!0),s(A,null,U(un.value,u=>(i(),s("tr",{key:String(u.id??u.maNhanVien)},[n("td",null,a(u.maNhanVien),1),n("td",null,[n("button",{type:"button",class:"monthly-name",onClick:V=>Ce(u)},a(C(ge)(u)),9,Ha)]),n("td",null,a(u.tenBoPhan||u.maBoPhan||"—"),1),(i(!0),s(A,null,U(bn.value,V=>(i(),s("td",{key:V.key,class:tn({"monthly-excel-total":V.key==="tongSoNgayHuongLuong"})},a(C(me)(u[V.key],V.hours)),3))),128))]))),128)),un.value.length?D("",!0):(i(),s("tr",Ga,[n("td",{colspan:bn.value.length+3},[...o[32]||(o[32]=[n("div",{class:"monthly-empty"}," Chưa có kết quả chấm công tháng cho kỳ và bộ lọc đã chọn. ",-1)])],8,ja)]))])])])])):(i(),s("p",Xa,"Chọn kỳ chấm công để xem kết quả."))]),_:1}),R(C(Ne),{value:"check"},{default:nn(()=>[m.value==="check"&&Z.value?(i(),s("p",Ja," Đang tải dữ liệu công ngày… ")):m.value==="check"&&Y.value?(i(),s("div",Wa,[n("p",Qa,a(Y.value),1),R(G,{label:"Thử lại",onClick:o[5]||(o[5]=u=>xn(!0))})])):m.value==="check"?(i(),Nn(ql,{key:2,rows:X.value,month:Q.value,scope:I.value,busy:E.value||M.value,onRefresh:o[6]||(o[6]=u=>xn(!0))},null,8,["rows","month","scope","busy"])):D("",!0)]),_:1}),R(C(Ne),{value:"close"},{default:nn(()=>[n("div",Za,[n("div",null,[n("h2",null,"Chốt công tháng "+a(Q.value),1),o[33]||(o[33]=n("p",{class:"monthly-subtitle"},"Phạm vi: tất cả bộ phận và nhân viên trong kỳ.",-1))]),R(G,{label:"Tải lại kỳ",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:ln.value||x.value,onClick:Kn},null,8,["disabled"])]),n("div",Ya,[y.value?(i(),s("p",no,a(y.value),1)):D("",!0),ln.value?(i(),s("p",eo,"Đang tải kỳ chấm công…")):on.value?(i(),s("p",to,a(on.value),1)):P.value?(i(),s(A,{key:3},[n("dl",lo,[n("div",null,[o[34]||(o[34]=n("dt",null,"Mã kỳ",-1)),n("dd",null,a(P.value.maKy),1)]),n("div",null,[o[35]||(o[35]=n("dt",null,"Khoảng ngày",-1)),n("dd",null,a(C(dn)(P.value.tuNgay))+" – "+a(C(dn)(P.value.denNgay)),1)]),n("div",null,[o[36]||(o[36]=n("dt",null,"Trạng thái",-1)),n("dd",null,[R(rt,{status:P.value.trangThai},null,8,["status"])])]),P.value.ngayChot?(i(),s("div",ao,[o[37]||(o[37]=n("dt",null,"Đã chốt lúc",-1)),n("dd",null,a(En(P.value.ngayChot)),1)])):D("",!0),P.value.nguoiChot?(i(),s("div",oo,[o[38]||(o[38]=n("dt",null,"Người chốt",-1)),n("dd",null,a(P.value.nguoiChot),1)])):D("",!0)]),n("div",io,[P.value.trangThai==="C"||P.value.trangThai==="L"?(i(),s("p",so," Kỳ này đã hoàn tất chốt công. ")):P.value.trangThai!=="O"?(i(),s("p",ro," Chỉ có thể chốt khi kỳ đang mở. ")):C(pn).canClose.value?S.value?(i(),s("p",co," Áp dụng tháng và năm đã chọn trước khi chốt công. ")):(i(),s(A,{key:4},[o[39]||(o[39]=n("p",null," Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính lại công. ",-1)),R(G,{label:"Chốt kỳ chấm công",icon:"pi pi-lock",disabled:E.value||M.value||x.value,onClick:ee},null,8,["disabled"])],64)):(i(),s("p",uo," Bạn không có quyền chốt kỳ chấm công. "))])],64)):(i(),s("p",ho,"Chọn kỳ chấm công để xem trạng thái."))])]),_:1})]),_:1})]),_:1},8,["value"]),R(C(Un),{visible:p.value,"onUpdate:visible":o[10]||(o[10]=u=>p.value=u),header:"Xác nhận chốt kỳ chấm công",modal:"",draggable:!1,closable:!x.value,"close-on-escape":!x.value,style:{width:"min(510px, calc(100vw - 28px))"}},{footer:nn(()=>[R(G,{label:"Hủy",severity:"secondary",outlined:"",disabled:x.value,onClick:o[9]||(o[9]=u=>p.value=!1)},null,8,["disabled"]),R(G,{label:"Xác nhận chốt công",icon:"pi pi-lock",loading:x.value,disabled:!f.value||!w.value||x.value,onClick:ie},null,8,["loading","disabled"])]),default:nn(()=>[P.value?(i(),s("p",po,[o[40]||(o[40]=$(" Bạn sắp chốt kỳ ",-1)),n("strong",null,a(P.value.maKy),1),$(" ("+a(C(dn)(P.value.tuNgay))+" – "+a(C(dn)(P.value.denNgay))+") cho tất cả bộ phận và nhân viên. ",1)])):D("",!0),n("label",null,[W(n("input",{"onUpdate:modelValue":o[8]||(o[8]=u=>w.value=u),type:"checkbox",disabled:x.value},null,8,go),[[we,w.value]]),o[41]||(o[41]=$(" Tôi xác nhận chốt công cho toàn kỳ.",-1))])]),_:1},8,["visible","closable","close-on-escape"]),R(C(Un),{visible:Rn.value,"onUpdate:visible":o[12]||(o[12]=u=>Rn.value=u),modal:"",header:"Phiếu chấm công tháng",style:{width:"1080px",maxWidth:"96vw"}},{footer:nn(()=>[R(G,{label:"Đóng",severity:"secondary",outlined:"",onClick:o[11]||(o[11]=u=>Rn.value=!1)}),R(G,{label:"In phiếu",icon:"pi pi-print",disabled:Gn.value||!!_n.value||!wn.value.length,onClick:se},null,8,["disabled"])]),default:nn(()=>{var u,V,an,kn,Sn;return[Gn.value?(i(),s("div",mo,"Đang tải phiếu chấm công…")):_n.value?(i(),s("p",vo,a(_n.value),1)):(i(),s("div",{key:2,ref_key:"reportElement",ref:Yn,class:"monthly-report"},[n("h2",null," PHIẾU CHẤM CÔNG THÁNG "+a(String(Dn.value.thang).padStart(2,"0"))+"/"+a(Dn.value.nam),1),n("p",null,[n("strong",null,a(C(ge)(jn.value)),1),$(" · "+a((u=jn.value)==null?void 0:u.maNhanVien)+" · "+a(((V=jn.value)==null?void 0:V.tenBoPhan)||((an=jn.value)==null?void 0:an.maBoPhan)||"—"),1)]),n("p",null," Kỳ công: "+a(C(dn)((kn=wn.value[0])==null?void 0:kn.tuNgay))+" – "+a(C(dn)((Sn=wn.value[0])==null?void 0:Sn.denNgay)),1),wn.value.length?D("",!0):(i(),s("p",yo,"Chưa có dữ liệu chấm công.")),R(sa,{rows:wn.value,year:Dn.value.nam,month:Dn.value.thang,readonly:""},null,8,["rows","year","month"])],512))]}),_:1},8,["visible"]),R(C(Un),{visible:An.value,"onUpdate:visible":o[15]||(o[15]=u=>An.value=u),modal:"",header:"Xác nhận chấm công tháng",draggable:!1,closable:!E.value&&!M.value,"close-on-escape":!E.value&&!M.value,style:{width:"min(520px, 96vw)"}},{footer:nn(()=>[R(G,{label:"Hủy",severity:"secondary",outlined:"",disabled:E.value||M.value,onClick:o[14]||(o[14]=u=>An.value=!1)},null,8,["disabled"]),R(G,{label:"Xác nhận chấm công",icon:"pi pi-calculator",loading:E.value,disabled:!Cn.value||!Jn.value||M.value||E.value||!!Pn.value,onClick:t},null,8,["loading","disabled"])]),default:nn(()=>[M.value?(i(),s("p",bo,"Đang kiểm tra kỳ chấm công…")):D("",!0),Xn.value?(i(),s("p",fo,a(Xn.value),1)):D("",!0),Cn.value?(i(),s(A,{key:2},[n("ul",null,[(i(!0),s(A,null,U(Cn.value.scope,u=>(i(),s("li",{key:u},a(u),1))),128))]),o[43]||(o[43]=n("p",{class:"monthly-subtitle"},"Tổng hợp số liệu tháng từ công ngày của kỳ đã chọn.",-1)),n("label",null,[W(n("input",{"onUpdate:modelValue":o[13]||(o[13]=u=>Jn.value=u),type:"checkbox",disabled:E.value},null,8,xo),[[we,Jn.value]]),o[42]||(o[42]=$(" Tôi xác nhận phạm vi tính công. ",-1))])],64)):D("",!0)]),_:1},8,["visible","closable","close-on-escape"])],8,ma))}}),Co={class:"report-export-buttons",role:"group","aria-label":"Xuất báo cáo đang chọn"},wo=Hn({__name:"ReportExportButtons",props:{formats:{default:()=>[]},busy:{default:null},disabled:{type:Boolean,default:!1}},emits:["export"],setup(l,{emit:h}){const d=h;return(r,g)=>(i(),s("div",Co,[(i(),s(A,null,U(["excel","pdf"],v=>R(G,{key:v,type:"button",label:v==="excel"?"Xuất Excel":"Xuất PDF",icon:v==="excel"?"pi pi-file-excel":"pi pi-file-pdf",severity:"secondary",outlined:"",loading:l.busy===v,disabled:l.disabled||!!l.busy||!l.formats.includes(v),title:l.formats.includes(v)?"Xuất toàn bộ kết quả theo bộ lọc đã áp dụng":"Chức năng xuất chưa khả dụng cho báo cáo này",onClick:N=>d("export",v)},null,8,["label","icon","loading","disabled","title","onClick"])),64))]))}}),Qe=Ee(wo,[["__scopeId","data-v-c24745f8"]]),No=Mn`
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
`;function Ae(l){var r,g;if(!Number.isInteger(l.thang)||l.thang<1||l.thang>12||!Number.isInteger(l.nam)||l.nam<1753||l.nam>9998)throw new Error("Tháng hoặc năm báo cáo không hợp lệ.");const h=((r=l.ten)==null?void 0:r.trim())||null,d=((g=l.maBoPhan)==null?void 0:g.trim())||null;if(h&&(h.length>100||[...h].some(v=>v.charCodeAt(0)<32||v.charCodeAt(0)===127)))throw new Error("Tên tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.");return{thang:l.thang,nam:l.nam,ten:h,maBoPhan:d}}async function To(l,h=1,d=20){const r={...Ae(l),pageIndex:h,pageSize:d};if(!Number.isInteger(h)||h<1||!Number.isInteger(d)||d<1||d>200)throw new Error("Thông tin phân trang báo cáo không hợp lệ.");const{data:g}=await Zn.query({query:No,variables:{input:r},fetchPolicy:"no-cache",errorPolicy:"none"}),v=g==null?void 0:g.diMuonVeSom;if((v==null?void 0:v.isResults)!==!0||!v.data)throw new Error((v==null?void 0:v.message)||"Không thể tải báo cáo đi muộn / về sớm.");const N=v.data;if(!Array.isArray(N.items)||!Number.isInteger(N.pageIndex)||N.pageIndex<1||!Number.isInteger(N.pageSize)||N.pageSize<1||!Number.isSafeInteger(N.totalRecords)||N.totalRecords<0||!Number.isSafeInteger(N.totalPages)||N.totalPages<0)throw new Error("Dữ liệu phân trang báo cáo không hợp lệ.");return{...N,items:N.items.filter(k=>k!==null)}}function $o(l,h){const d=Ae(l);if(h!=="excel"&&h!=="pdf")throw new Error("Định dạng xuất báo cáo không hợp lệ.");return Nt("/api/di-muon-ve-som/export-"+h,{...d},h,`DiMuonVeSom_${d.nam}_${String(d.thang).padStart(2,"0")}.${h==="pdf"?"pdf":"xlsx"}`)}function Po(l){const h=l==null?void 0:l.trim().toUpperCase();if(!h)return he.global.t("common.attendanceStatus.EMPTY");const d=`common.attendanceStatus.${h}`;return he.global.t(he.global.te(d)?d:"common.attendanceStatus.UNKNOWN")}function So(){return he.global.t("common.attendanceStatus.label")}const gn=(l,h,d,r=120,g=!1)=>({key:l,label:h,group:d,width:r,numeric:g,total:g}),Vo=[gn("code","Mã nhân viên","Nhân sự",108),gn("name","Họ và tên","Nhân sự",190),gn("departmentCode","Mã bộ phận","Đơn vị"),gn("department","Bộ phận","Đơn vị",175),gn("birthDate","Ngày sinh","Thông tin cá nhân"),gn("gender","Giới tính","Thông tin cá nhân",90),gn("period","Tháng / Năm","Chấm công"),gn("date","Ngày chấm công","Chấm công",140),gn("shiftCode","Mã ca","Ca làm việc",90),gn("shift","Tên ca","Ca làm việc",150),gn("scheduledIn","Giờ bắt đầu","Ca làm việc"),gn("scheduledOut","Giờ kết thúc","Ca làm việc"),gn("night","Ca đêm","Ca làm việc",90),gn("checkIn","Giờ vào","Thực tế"),gn("checkOut","Giờ ra","Thực tế"),gn("late","Đi trễ (phút)","Chênh lệch",120,!0),gn("early","Về sớm (phút)","Chênh lệch",120,!0),gn("status","Tình trạng","Đánh giá",150)];function Do(){return Vo.map(l=>l.key==="status"?{...l,label:So()}:l)}function Ke(l){return l?/^\d{4}-\d{2}-\d{2}/.test(l)?l.slice(0,10).split("-").reverse().join("/"):l:"—"}const ce=l=>ct(l)||l||"—";function Bo(l,h,d){return l.map((r,g)=>({id:`${h}:${d}:${g}:${r.maNhanVien}:${r.ngayChamCong}:${r.maCa}`,code:r.maNhanVien,name:r.hoVaTen||r.maNhanVien,departmentCode:r.maBoPhan||"—",department:r.tenBoPhan||"—",birthDate:Ke(r.ngaySinh),gender:r.gioiTinh||"—",period:r.thang!==null&&r.nam!==null?`${r.thang}/${r.nam}`:"—",date:Ke(r.ngayChamCong),shiftCode:r.maCa||"—",shift:r.tenCa||"—",scheduledIn:ce(r.gioBatDau),scheduledOut:ce(r.gioKetThuc),night:r.tinhCaDem===null?"—":r.tinhCaDem?"Có":"Không",checkIn:ce(r.gioVao),checkOut:ce(r.gioRa),late:r.diTre,early:r.veSom,status:Po(r.tinhTrang),statusCode:r.tinhTrang||""}))}const Lo={class:"late-early-report"},Eo=["disabled"],Ro=["value"],Ao={class:"report-filter-actions"},Io={key:0,class:"report-error",role:"alert"},Fo={key:1,class:"report-error",role:"alert"},Oo={class:"report-metrics"},_o=["aria-busy"],Ko={class:"report-panel-heading"},Uo={key:0,class:"report-feedback",role:"status"},qo={key:1,class:"report-error",role:"alert"},zo={key:2,class:"report-loading",role:"status"},Mo={key:3,class:"report-error",role:"alert"},Ho={class:"report-pagination"},Go=["disabled"],jo=["value"],Xo=["disabled"],Jo={class:"report-page-current"},Wo=["disabled"],Qo={key:0,class:"report-detail"},Zo={class:"report-detail-values"},Yo=Hn({__name:"LateEarlyReport",setup(l){function h(){const S=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date);return S.find(f=>f.type==="year").value+"-"+S.find(f=>f.type==="month").value}const d=h(),r=Qn({period:d,department:"",name:""}),g=b({...r}),v=b(1),N=b(20),k=Qn({pageIndex:1,pageSize:20,totalRecords:0,totalPages:0}),F=b([]),m=b(!1),T=b(""),L=b(""),O=b([]),z=b(!1),_=b(""),j=b(null),K=b(""),sn=b(""),mn=b(null),hn=b(!1);let X=0,Z=0,Y=!1;function P(S){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(S.period))throw new Error("Vui lòng chọn tháng báo cáo hợp lệ.");const[f,I]=S.period.split("-").map(Number);return Ae({thang:I,nam:f,ten:S.name,maBoPhan:S.department})}const vn=B(()=>P(g.value)),on=B(()=>g.value.period.split("-").reverse().join("/")),ln=B(()=>{var S;return((S=O.value.find(f=>f.code===g.value.department))==null?void 0:S.name)||g.value.department||"Tất cả bộ phận"}),J=B(()=>Bo(F.value,k.pageIndex,k.pageSize)),rn=B(()=>Do()),un=B(()=>J.value.find(S=>S.id===mn.value)||null),$n=B(()=>Math.max(1,k.totalPages)),bn=B(()=>(k.pageIndex-1)*k.pageSize),Q=B(()=>[["Tổng bản ghi",m.value?"—":le(k.totalRecords),"pi-list","Toàn bộ kết quả theo bộ lọc"],["Nhân viên / trang",m.value?"—":String(new Set(F.value.map(S=>S.maNhanVien)).size),"pi-users","Trong trang đang xem"],["Đi trễ (phút)",m.value?"—":le(F.value.reduce((S,f)=>S+f.diTre,0)),"pi-sign-in","Tổng trên trang đang xem"],["Về sớm (phút)",m.value?"—":le(F.value.reduce((S,f)=>S+f.veSom,0)),"pi-sign-out","Tổng trên trang đang xem"]]);async function pn(){const S=++X,f=v.value,I=N.value,En={...vn.value};m.value=!0,T.value="",F.value=[],Object.assign(k,{pageIndex:f,pageSize:I,totalRecords:0,totalPages:0}),hn.value=!1;try{const E=await To(En,f,I);if(S!==X||Y)return;if(E.totalRecords>0&&E.totalPages>0&&f>E.totalPages){v.value=E.totalPages;return}F.value=E.items,Object.assign(k,{pageIndex:E.pageIndex,pageSize:E.pageSize,totalRecords:E.totalRecords,totalPages:E.totalPages})}catch(E){S===X&&!Y&&(T.value=cn(E))}finally{S===X&&!Y&&(m.value=!1)}}async function x(){const S=++Z;z.value=!0,_.value="";try{const f=await qe();S===Z&&!Y&&(O.value=f)}catch(f){S===Z&&!Y&&(_.value=cn(f))}finally{S===Z&&!Y&&(z.value=!1)}}function p(){try{const S=P(r);g.value={period:r.period,department:S.maBoPhan||"",name:S.ten||""},v.value=1,L.value="",K.value="",sn.value=""}catch(S){L.value=cn(S)}}function w(){Object.assign(r,{period:d,department:"",name:""}),p()}async function y(S){if(j.value||m.value||T.value||!k.totalRecords)return;const f={...vn.value};j.value=S,K.value="",sn.value="";try{const I=await $o(f,S);if(Y)return;Tt(I),sn.value=`Đã xuất ${S==="pdf"?"PDF":"Excel"} theo bộ lọc tháng ${String(f.thang).padStart(2,"0")}/${f.nam}.`}catch(I){Y||(K.value=cn(I))}finally{Y||(j.value=null)}}function q(S){mn.value=S.id,hn.value=!0}return Vn(N,()=>{v.value=1},{flush:"sync"}),Vn([g,v,N],pn,{immediate:!0}),De(x),Be(()=>{Y=!0,++X,++Z}),(S,f)=>(i(),s("div",Lo,[n("form",{class:"report-filters report-live-filters",onSubmit:Wn(p,["prevent"])},[n("label",null,[f[8]||(f[8]=n("span",null,[$("Kỳ báo cáo "),n("b",null,"*")],-1)),W(n("input",{"onUpdate:modelValue":f[0]||(f[0]=I=>r.period=I),type:"month",min:"1753-01",max:"9998-12",required:""},null,512),[[Ln,r.period]])]),n("label",null,[f[10]||(f[10]=n("span",null,"Bộ phận",-1)),W(n("select",{"onUpdate:modelValue":f[1]||(f[1]=I=>r.department=I),disabled:z.value},[f[9]||(f[9]=n("option",{value:""},"Tất cả bộ phận",-1)),(i(!0),s(A,null,U(O.value,I=>(i(),s("option",{key:I.code,value:I.code},a(I.name)+" · "+a(I.code),9,Ro))),128))],8,Eo),[[Tn,r.department]])]),n("label",null,[f[11]||(f[11]=n("span",null,"Tên nhân viên",-1)),W(n("input",{"onUpdate:modelValue":f[2]||(f[2]=I=>r.name=I),type:"search",maxlength:"100",placeholder:"Nhập tên nhân viên…","aria-label":"Tên nhân viên báo cáo đi muộn về sớm"},null,512),[[Ln,r.name]])]),n("div",Ao,[R(G,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",onClick:w},[...f[12]||(f[12]=[n("i",{class:"pi pi-refresh"},null,-1),$("Đặt lại ",-1)])])])],32),L.value?(i(),s("p",Io,a(L.value),1)):D("",!0),_.value?(i(),s("p",Fo,[$(" Không tải được danh mục bộ phận: "+a(_.value),1),R(G,{type:"button",label:"Tải lại danh mục",text:"",loading:z.value,onClick:x},null,8,["loading"])])):D("",!0),n("div",Oo,[(i(!0),s(A,null,U(Q.value,(I,En)=>(i(),s("article",{key:I[0],class:tn("report-metric-"+En)},[n("div",null,[n("span",null,a(I[0]),1),n("strong",null,a(I[1]),1),n("small",null,a(I[3]),1)]),n("i",{class:tn(["pi",I[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":"report-tab-late","aria-busy":m.value},[n("div",Ko,[n("div",null,[f[16]||(f[16]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),$(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[f[13]||(f[13]=$(" Đi muộn / Về sớm ",-1)),n("span",null,"/ "+a(on.value),1)]),n("p",null,[$(a(ln.value),1),f[14]||(f[14]=n("span",null,"·",-1)),$(a(g.value.name||"Tất cả tên nhân viên"),1),f[15]||(f[15]=n("span",null,"·",-1)),$(a(k.totalRecords)+" bản ghi ",1)])]),R(Qe,{formats:["excel","pdf"],busy:j.value,disabled:m.value||!!T.value||!k.totalRecords,onExport:y},null,8,["busy","disabled"])]),sn.value?(i(),s("p",Uo,[f[17]||(f[17]=n("i",{class:"pi pi-check-circle"},null,-1)),$(" "+a(sn.value),1)])):D("",!0),K.value?(i(),s("p",qo,a(K.value),1)):D("",!0),m.value?(i(),s("p",zo,[...f[18]||(f[18]=[n("i",{class:"pi pi-spin pi-spinner"},null,-1),$(" Đang tải báo cáo đi muộn / về sớm... ",-1)])])):T.value?(i(),s("p",Mo,[$(a(T.value),1),R(G,{type:"button",label:"Tải lại báo cáo",text:"",onClick:pn})])):(i(),Nn(ze,{key:4,columns:rn.value,rows:J.value,"all-rows":J.value,offset:bn.value,"sort-key":"","sort-direction":1,sortable:!1,"total-label":"TỔNG TRANG","record-count":k.totalRecords,onOpen:q},null,8,["columns","rows","all-rows","offset","record-count"])),n("div",Ho,[n("span",null,[f[19]||(f[19]=$("Hiển thị ",-1)),n("strong",null,a(J.value.length?bn.value+1:0)+"–"+a(J.value.length?bn.value+J.value.length:0),1),$(" / "+a(k.totalRecords)+" bản ghi",1)]),n("div",null,[n("label",null,[f[20]||(f[20]=$("Số dòng",-1)),W(n("select",{"onUpdate:modelValue":f[3]||(f[3]=I=>N.value=I),disabled:m.value},[(i(),s(A,null,U([10,20,50,100],I=>n("option",{key:I,value:I},a(I),9,jo)),64))],8,Go),[[Tn,N.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:m.value||v.value<=1,onClick:f[4]||(f[4]=I=>v.value--)},[...f[21]||(f[21]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,Xo),n("span",Jo,a(k.pageIndex),1),n("span",null,"/ "+a($n.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:m.value||v.value>=$n.value,onClick:f[5]||(f[5]=I=>v.value++)},[...f[22]||(f[22]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,Wo)])]),f[23]||(f[23]=n("div",{class:"report-sheet-footer"},[n("span",null,"Tổng phút tính trên trang đang xem."),n("span",null,"Excel/PDF xuất toàn bộ kết quả theo bộ lọc đã áp dụng.")],-1))],8,_o),R(C(Un),{visible:hn.value,"onUpdate:visible":f[7]||(f[7]=I=>hn.value=I),modal:"",header:"Chi tiết đi muộn / về sớm",style:{width:"780px",maxWidth:"95vw"}},{footer:nn(()=>[R(G,{label:"Đóng",severity:"secondary",outlined:"",onClick:f[6]||(f[6]=I=>hn.value=!1)})]),default:nn(()=>[un.value?(i(),s("div",Qo,[n("h3",null,a(un.value.code)+" · "+a(un.value.name),1),n("dl",Zo,[(i(!0),s(A,null,U(rn.value,I=>(i(),s("div",{key:I.key},[n("dt",null,a(I.label),1),n("dd",null,a(un.value[I.key]),1)]))),128))])])):D("",!0)]),_:1},8,["visible"])]))}}),ni={class:"attendance-reports"},ei={class:"reports-heading"},ti={key:0,class:"reports-prototype"},li={class:"report-tabs",role:"tablist","aria-label":"Loại báo cáo chấm công"},ai=["id","tabindex","aria-selected","onClick","onKeydown"],oi={class:"report-tab-icon"},ii={class:"report-tab-number"},si={class:"report-filter-actions"},ri={class:"report-period-note"},ui={key:0,class:"report-error",role:"alert"},di={class:"report-metrics"},ci=["aria-labelledby"],hi={class:"report-panel-heading"},pi={class:"report-heading-exports"},gi={class:"report-table-tools"},mi={class:"report-search"},vi=["value"],yi={key:0,class:"report-feedback",role:"status"},bi={class:"report-pagination"},fi=["disabled"],xi={class:"report-page-current"},ki=["disabled"],Ci={class:"report-sheet-footer"},wi={key:1,class:"report-legend"},Ni={key:2,class:"report-explanation"},Ti={key:3,class:"report-explanation"},$i={key:0,class:"report-detail"},Pi={class:"report-detail-person"},Si={class:"report-detail-values"},Vi={class:"report-detail-caption"},Di={class:"report-detail-scroll"},Bi={class:"report-detail-table"},Li=Hn({__name:"AttendanceReportsPage",setup(l){const h=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),d=h.find(x=>x.type==="year").value+"-"+h.find(x=>x.type==="month").value,r=Qn({period:d,department:""}),g=b({...r}),v=b("monthly"),N=b(""),k=b(""),F=b(1),m=b(20),T=b({key:"",direction:1}),L=b(null),O=b(!1),z=b(""),_=b(""),j=B(()=>Ct(v.value,g.value.period)),K=B(()=>te.find(x=>x.key===v.value)),sn=B(()=>g.value.period.split("-").reverse().join("/")),mn=B(()=>({monthly:[{value:"issues",label:"Có bất thường"}],late:[{value:"late",label:"Đi muộn"},{value:"early",label:"Về sớm"}],overtime:[{value:"pendingOt",label:"Có giờ chờ duyệt"},{value:"approved",label:"Đã duyệt toàn bộ"}],anomaly:[{value:"Chờ xử lý",label:"Chờ xử lý"},{value:"Đã giải trình",label:"Đã giải trình"}],payroll:[{value:"Cần đối soát",label:"Cần đối soát"},{value:"Đã đối soát",label:"Đã đối soát"}]})[v.value]),hn=x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLocaleLowerCase("vi"),X=B(()=>j.value.rows.filter(x=>g.value.department&&x.department!==g.value.department||N.value&&!hn(x.name+" "+x.code).includes(hn(N.value.trim()))?!1:k.value?["issues","late","early","pendingOt"].includes(k.value)?Number(x[k.value])>0:k.value==="approved"?x.pendingOt===0:x.status===k.value:!0)),Z=B(()=>[...X.value].sort((x,p)=>{if(!T.value.key)return 0;const w=x[T.value.key],y=p[T.value.key];return(typeof w=="number"&&typeof y=="number"?w-y:String(w).localeCompare(String(y),"vi"))*T.value.direction})),Y=B(()=>Math.max(1,Math.ceil(Z.value.length/m.value))),P=B(()=>(F.value-1)*m.value),vn=B(()=>Z.value.slice(P.value,P.value+m.value)),on=B(()=>{const x=X.value,p=q=>le(x.reduce((S,f)=>S+Number(f[q]||0),0)),w=new Set(x.map(q=>q.code)).size;return{monthly:[["Nhân viên",String(w),"pi-users","Theo phạm vi báo cáo"],["Công thực tế",p("work"),"pi-calendar-plus","Ngày công đã xác minh"],["Giờ tăng ca",p("ot"),"pi-moon","Tổng OT trong tháng"],["Bất thường",p("issues"),"pi-exclamation-triangle","Dòng cần kiểm tra"]],late:[["Lượt vi phạm",String(x.length),"pi-clock",`${w} nhân viên có phát sinh`],["Đi muộn",p("late"),"pi-sign-in","Tổng số phút"],["Về sớm",p("early"),"pi-sign-out","Tổng số phút"],["Bình quân / lượt",x.length?le(x.reduce((q,S)=>q+Number(S.late)+Number(S.early),0)/x.length):"0","pi-chart-bar","Phút chênh lệch"]],overtime:[["Nhân viên có OT",String(w),"pi-users","Có phát sinh trong tháng"],["Tổng giờ tăng ca",p("ot"),"pi-moon","Ngày thường + ngày nghỉ"],["Đã phê duyệt",p("approvedOt"),"pi-check-circle","Giờ OT đã duyệt"],["Chờ phê duyệt",p("pendingOt"),"pi-hourglass","Giờ OT cần xác nhận"]],anomaly:[["Bản ghi bất thường",String(x.length),"pi-exclamation-triangle",`${w} nhân viên liên quan`],["Thiếu giờ vào",String(x.filter(q=>q.anomaly==="Thiếu giờ vào").length),"pi-sign-in","Chưa có log vào"],["Thiếu giờ ra",String(x.filter(q=>q.anomaly==="Thiếu giờ ra").length),"pi-sign-out","Chưa có log ra"],["Chờ xử lý",String(x.filter(q=>q.status==="Chờ xử lý").length),"pi-hourglass","Cần bổ sung / giải trình"]],payroll:[["Công hưởng lương",p("paid"),"pi-wallet","Công thực tế + phép có lương"],["Phép đã sử dụng",p("usedLeave"),"pi-calendar-minus","Ngày phép trong kỳ"],["Quỹ phép còn lại",p("closingLeave"),"pi-calendar","Tổng ngày phép cuối kỳ"],["Cần đối soát",String(x.filter(q=>q.status==="Cần đối soát").length),"pi-exclamation-circle","Nhân viên còn log bất thường"]]}[v.value]}),ln=B(()=>j.value.records.filter(x=>{var p,w;return x.code===((p=L.value)==null?void 0:p.code)&&(!((w=L.value)!=null&&w.date)||x.date.split("-").reverse().join("/")===L.value.date)})),J=B(()=>j.value.columns.filter(x=>!["code","name","department"].includes(x.key)&&!/^d\d+$/.test(x.key)));function rn(){if(!wt(r.period).length){z.value="Vui lòng chọn tháng từ năm 2000 đến 2100.";return}g.value={...r},z.value="",_.value=""}function un(){Object.assign(r,{period:d,department:""}),N.value="",k.value="",T.value={key:"",direction:1},rn()}function $n(x){T.value={key:x,direction:T.value.key===x?-T.value.direction:1}}function bn(x){L.value=x,O.value=!0}function Q(x,p){var q;const w=x.key==="ArrowRight"?1:x.key==="ArrowLeft"?-1:0;if(!w&&x.key!=="Home"&&x.key!=="End")return;x.preventDefault();const y=x.key==="Home"?0:x.key==="End"?te.length-1:(p+w+te.length)%te.length;v.value=te[y].key,(q=document.getElementById(`report-tab-${v.value}`))==null||q.focus()}function pn(){const x=S=>{let f=String(S??"");return/^[=+@\-\t\r]/.test(f)&&(f="'"+f),'"'+f.replaceAll('"','""')+'"'},p=j.value.columns,w="\uFEFF"+[p.map(S=>S.label),...Z.value.map(S=>p.map(f=>S[f.key]))].map(S=>S.map(x).join(",")).join(`\r
`),y=URL.createObjectURL(new Blob([w],{type:"text/csv;charset=utf-8;"})),q=document.createElement("a");q.href=y,q.download=`BaoCao_${v.value}_${g.value.period}_mau.csv`,document.body.append(q),q.click(),q.remove(),setTimeout(()=>URL.revokeObjectURL(y),1e3),_.value=`Đã xuất ${Z.value.length} bản ghi minh họa ra CSV.`}return Vn([v,g,N,k,m],()=>{F.value=1,O.value=!1}),Vn(v,()=>{k.value="",T.value={key:"",direction:1},_.value=""}),Vn(Y,x=>{F.value>x&&(F.value=x)}),(x,p)=>(i(),s("section",ni,[n("header",ei,[p[10]||(p[10]=n("div",null,[n("div",{class:"reports-eyebrow"},[n("span"),$(" ATTENDANCE REPORTS")]),n("h1",null,"Báo cáo chấm công"),n("p",null,"Theo dõi ngày công, kiểm soát biến động và đối soát dữ liệu tính lương.")],-1)),v.value!=="late"?(i(),s("span",ti,[...p[9]||(p[9]=[n("i",{class:"pi pi-sparkles"},null,-1),$(" Prototype · Dữ liệu minh họa",-1)])])):D("",!0)]),n("div",li,[(i(!0),s(A,null,U(C(te),(w,y)=>(i(),s("button",{id:`report-tab-${w.key}`,key:w.key,type:"button",role:"tab",tabindex:v.value===w.key?0:-1,"aria-selected":v.value===w.key,"aria-controls":"report-panel",class:tn({active:v.value===w.key}),onClick:q=>v.value=w.key,onKeydown:q=>Q(q,y)},[n("span",oi,[n("i",{class:tn(["pi",w.icon])},null,2)]),n("span",null,[n("strong",null,a(w.title),1),n("small",null,a(w.subtitle),1)]),n("span",ii,"0"+a(y+1),1)],42,ai))),128))]),v.value==="late"?(i(),Nn(Yo,{key:0})):(i(),s(A,{key:1},[n("form",{class:"report-filters",onSubmit:Wn(rn,["prevent"])},[n("label",null,[p[11]||(p[11]=n("span",null,[$("Kỳ báo cáo "),n("b",null,"*")],-1)),W(n("input",{"onUpdate:modelValue":p[0]||(p[0]=w=>r.period=w),type:"month",min:"2000-01",max:"2100-12",required:""},null,512),[[Ln,r.period]])]),n("label",null,[p[13]||(p[13]=n("span",null,"Bộ phận",-1)),W(n("select",{"onUpdate:modelValue":p[1]||(p[1]=w=>r.department=w)},[p[12]||(p[12]=n("option",{value:""},"Tất cả bộ phận",-1)),(i(!0),s(A,null,U(C(kt),w=>(i(),s("option",{key:w},a(w),1))),128))],512),[[Tn,r.department]])]),n("div",si,[R(G,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",title:"Đặt lại bộ lọc",onClick:un},[...p[14]||(p[14]=[n("i",{class:"pi pi-refresh"},null,-1),n("span",null,"Đặt lại",-1)])])]),n("div",ri,[p[16]||(p[16]=n("i",{class:"pi pi-calendar"},null,-1)),n("span",null,[p[15]||(p[15]=$("Kỳ đang xem",-1)),n("strong",null,"Tháng "+a(sn.value),1)])])],32),z.value?(i(),s("p",ui,a(z.value),1)):D("",!0),n("div",di,[(i(!0),s(A,null,U(on.value,(w,y)=>(i(),s("article",{key:w[0],class:tn("report-metric-"+y)},[n("div",null,[n("span",null,a(w[0]),1),n("strong",null,a(w[1]),1),n("small",null,a(w[3]),1)]),n("i",{class:tn(["pi",w[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":`report-tab-${v.value}`},[n("div",hi,[n("div",null,[p[19]||(p[19]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),$(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[$(a(K.value.title)+" ",1),n("span",null,"/ "+a(sn.value),1)]),n("p",null,[$(a(g.value.department||"Tất cả bộ phận"),1),p[17]||(p[17]=n("span",null,"·",-1)),$(a(new Set(X.value.map(w=>w.code)).size)+" nhân viên",1),p[18]||(p[18]=n("span",null,"·",-1)),$(a(X.value.length)+" bản ghi ",1)])]),n("div",pi,[R(Qe),R(G,{label:"Xuất CSV mẫu",icon:"pi pi-download",severity:"secondary",outlined:"",disabled:!X.value.length,onClick:pn},null,8,["disabled"])])]),n("div",gi,[n("label",mi,[p[20]||(p[20]=n("i",{class:"pi pi-search"},null,-1)),W(n("input",{"onUpdate:modelValue":p[2]||(p[2]=w=>N.value=w),type:"search",placeholder:"Tìm mã hoặc tên nhân viên…","aria-label":"Tìm nhân viên"},null,512),[[Ln,N.value]])]),W(n("select",{"onUpdate:modelValue":p[3]||(p[3]=w=>k.value=w),"aria-label":"Lọc trạng thái báo cáo"},[p[21]||(p[21]=n("option",{value:""},"Tất cả trạng thái",-1)),(i(!0),s(A,null,U(mn.value,w=>(i(),s("option",{key:w.value,value:w.value},a(w.label),9,vi))),128))],512),[[Tn,k.value]]),p[22]||(p[22]=n("span",{class:"report-freeze-note"},[n("i",{class:"pi pi-lock"}),$(" Cố định 2 cột nhân viên")],-1))]),_.value?(i(),s("p",yi,[p[23]||(p[23]=n("i",{class:"pi pi-check-circle"},null,-1)),$(" "+a(_.value),1)])):D("",!0),R(ze,{columns:j.value.columns,rows:vn.value,"all-rows":X.value,offset:P.value,"sort-key":T.value.key,"sort-direction":T.value.direction,onSort:$n,onOpen:bn},null,8,["columns","rows","all-rows","offset","sort-key","sort-direction"]),n("div",bi,[n("span",null,[p[24]||(p[24]=$("Hiển thị ",-1)),n("strong",null,a(X.value.length?P.value+1:0)+"–"+a(Math.min(P.value+m.value,X.value.length)),1),$(" / "+a(X.value.length)+" bản ghi",1)]),n("div",null,[n("label",null,[p[26]||(p[26]=$("Số dòng ",-1)),W(n("select",{"onUpdate:modelValue":p[4]||(p[4]=w=>m.value=w)},[...p[25]||(p[25]=[n("option",{value:10},"10",-1),n("option",{value:20},"20",-1),n("option",{value:50},"50",-1),n("option",{value:100},"100",-1)])],512),[[Tn,m.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:F.value===1,onClick:p[5]||(p[5]=w=>F.value--)},[...p[27]||(p[27]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,fi),n("span",xi,a(F.value),1),n("span",null,"/ "+a(Y.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:F.value>=Y.value,onClick:p[6]||(p[6]=w=>F.value++)},[...p[28]||(p[28]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,ki)])]),n("div",Ci,[n("span",null,[p[29]||(p[29]=n("i",{class:"pi pi-check-circle"},null,-1)),$(" "+a(K.value.subtitle),1)]),p[30]||(p[30]=n("span",null,"Σ Tổng cộng tính trên toàn bộ kết quả đã lọc",-1))])],8,ci),v.value==="monthly"?(i(),s("div",wi,[p[31]||(p[31]=n("strong",null,"Ký hiệu công",-1)),(i(),s(A,null,U([["X","Đủ công","work"],["M","Đi muộn","warn"],["S","Về sớm","warn"],["P","Phép năm","leave"],["OFF","Ngày nghỉ","off"],["V","Vắng không lương","danger"],["?","Thiếu / lỗi log","danger"]],([w,y,q])=>n("span",{key:w},[n("b",{class:tn("cell-"+q)},a(w),3),$(a(y),1)])),64))])):D("",!0),v.value==="overtime"?(i(),s("p",Ni,[...p[32]||(p[32]=[n("i",{class:"pi pi-info-circle"},null,-1),$(" OT đêm là phần nằm trong tổng OT; không cộng thêm lần nữa. ",-1)])])):D("",!0),v.value==="payroll"?(i(),s("p",Ti,[...p[33]||(p[33]=[n("i",{class:"pi pi-info-circle"},null,-1),$(" Mô phỏng: công hưởng lương = công thực tế + phép có lương. Phép còn lại = đầu kỳ + phát sinh − đã dùng. Công chưa xác minh được tách riêng để đối soát. ",-1)])])):D("",!0),p[35]||(p[35]=n("p",{class:"report-demo-note"}," Dữ liệu mẫu phục vụ duyệt giao diện · Chưa kết nối API báo cáo. ",-1)),R(C(Un),{visible:O.value,"onUpdate:visible":p[8]||(p[8]=w=>O.value=w),modal:"",header:"Chi tiết chấm công",style:{width:"780px",maxWidth:"95vw"}},{footer:nn(()=>[R(G,{label:"Đóng",severity:"secondary",outlined:"",onClick:p[7]||(p[7]=w=>O.value=!1)})]),default:nn(()=>{var w;return[L.value?(i(),s("div",$i,[n("div",Pi,[n("span",null,a((w=L.value.name.split(" ").at(-1))==null?void 0:w.slice(0,1)),1),n("div",null,[n("h3",null,a(L.value.name),1),n("p",null,a(L.value.code)+" · "+a(L.value.department),1)]),n("b",null,a(sn.value),1)]),n("dl",Si,[(i(!0),s(A,null,U(J.value,y=>(i(),s("div",{key:y.key},[n("dt",null,a(y.label),1),n("dd",null,a(L.value[y.key]),1)]))),128))]),n("p",Vi," Dữ liệu quẹt thẻ minh họa · "+a(ln.value.length)+" ngày ",1),n("div",Di,[n("table",Bi,[p[34]||(p[34]=n("thead",null,[n("tr",null,[n("th",null,"Ngày"),n("th",null,"Ca"),n("th",null,"Giờ vào"),n("th",null,"Giờ ra"),n("th",null,"Ký hiệu"),n("th",null,"OT (giờ)"),n("th",null,"Ghi chú")])],-1)),n("tbody",null,[(i(!0),s(A,null,U(ln.value,y=>(i(),s("tr",{key:y.date},[n("td",null,a(y.date.split("-").reverse().join("/")),1),n("td",null,a(y.shift),1),n("td",null,a(y.checkIn),1),n("td",null,a(y.checkOut),1),n("td",null,a(y.symbol),1),n("td",null,a(C(le)(y.ot)),1),n("td",null,a(y.anomaly||"—"),1)]))),128))])])])])):D("",!0)]}),_:1},8,["visible"])],64))]))}}),Ei={class:"attendance-workspace"},Ri={"aria-label":"Đường dẫn"},Ai={class:"workspace-empty"},Ii=Hn({__name:"AttendanceWorkspaceView",setup(l){const h=Ve(),d=B(()=>at.find(r=>r.path===h.path));return(r,g)=>{var N,k,F,m;const v=lt("RouterLink");return i(),s("section",Ei,[n("nav",Ri,[R(v,{to:"/attendance/overview"},{default:nn(()=>[...g[0]||(g[0]=[$("Chấm công",-1)])]),_:1}),n("span",null," / "+a((N=d.value)==null?void 0:N.label),1)]),C(h).meta.attendancePage==="daily"?(i(),Nn(Vl,{key:0})):C(h).meta.attendancePage==="monthly"?(i(),Nn(ko,{key:1})):C(h).meta.attendancePage==="reports"?(i(),Nn(Li,{key:2})):(i(),s(A,{key:3},[n("h1",null,a((k=d.value)==null?void 0:k.label),1),n("div",Ai,[n("i",{class:tn(["pi",(F=d.value)==null?void 0:F.icon])},null,2),n("h2",null,"Chưa có dữ liệu "+a((m=d.value)==null?void 0:m.label.toLocaleLowerCase()),1),g[2]||(g[2]=n("p",null," Chức năng đã được tách riêng trong module Chấm công. Chưa kết nối nguồn dữ liệu cho màn hình này. ",-1)),R(v,{to:"/attendance/overview"},{default:nn(()=>[...g[1]||(g[1]=[$("← Về tổng quan chấm công",-1)])]),_:1})])],64))])}}}),os=Ee(Ii,[["__scopeId","data-v-75378769"]]);export{os as default};
