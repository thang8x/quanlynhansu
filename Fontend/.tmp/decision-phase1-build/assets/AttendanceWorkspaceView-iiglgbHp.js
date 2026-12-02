import{$ as Un,Y as Vn,d as le,a as vt,p as Se,c as ze,r as C,A as Tn,I as _e,O as De,o as a,e as l,f as n,x as $n,_ as Z,j as B,F as E,g as V,t,k as K,B as hn,D as An,L as Pn,v as M,h as v,w as te,n as dn,N as xe,s as nn,Q as Qn,l as I,S as Wn,R as fn,a1 as yt,a2 as bt,W as ft,P as kt,a3 as Ct,a4 as Ae,a5 as we,q as xt}from"./index-DRu-6ds4.js";import{a as wt}from"./attendance-BLj2zPj1.js";import{s as nt}from"./index-tSzEuKGV.js";import{s as Fe}from"./index-B0XVzUz2.js";import{e as Kn,l as He,g as Oe,c as Tt}from"./period.service-BAVufKF4.js";import{p as qe,u as Nt,P as $t}from"./PeriodStatusTag-Bb6hO21L.js";import{g as Pt,a as et,s as St}from"./schedule-shift.service-DCfKdEgo.js";import{L as Dt}from"./LeaveRequestForm-Gd5mr1Vs.js";import{s as Qe}from"./schedule-date-C26Sytjz.js";import{_ as Be}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as tt,a as at,b as Ue,c as lt,d as ve}from"./index-rGnmaGwl.js";import{s as Bt}from"./index-g08DqjEp.js";import{e as Vt}from"./employee.service-YJ4ij_sP.js";import{u as ot}from"./useToast-DQSS79CW.js";import{_ as it,n as he,r as ce,a as Lt,b as Et,m as Rt}from"./reports-D0uPyfjF.js";import{d as It,s as At}from"./report-download-CIIPA53t.js";import"./index-iYw_kEQz.js";import"./index-B2KMYSB_.js";import"./index-DrWi1PJv.js";import"./index-DLpxLY18.js";import"./index-B5uhT2aZ.js";import"./employee.documents-1gF9bOma.js";import"./employee.type-BElnmnfm.js";import"./employee-history-8ZV97E6q.js";async function Te(e,u){var x;const s={batch:"tinhChamCongHangLoat",month:"chamCongThang",day:"tinhChamCongNgayTheoNhanVien"}[u.kind],r=u.kind==="day"?", ngayChamCong: "+JSON.stringify(u.date):"",m=u.kind==="month"?`, nam: ${JSON.stringify(u.year??null)}, thang: ${JSON.stringify(u.month??null)}, giaTriDaDuyet: null, maNhanVien: ${JSON.stringify(u.employeeCode??null)}`:"",{data:p}=await Un.mutate({mutation:Vn(`mutation RunAttendanceCalculation {
      ${s}(input: { kyChamCongId: ${Kn(e)}${r}${m} }) {
        isResults message data { result msg }
      }
    }`),errorPolicy:"none"}),w=p==null?void 0:p[s];if(!w)throw new Error("Không nhận được kết quả chấm công.");return{...w,message:((x=w.data)==null?void 0:x.msg)||w.message||"Máy chủ đã trả kết quả chấm công."}}Vn`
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
`;function Ge(e,u){if(!(e!=null&&e.isResults)||e.data==null)throw new Error((e==null?void 0:e.message)||u);return e.data}async function Kt(e,u,s,r){const m=e.periodId?Kn(e.periodId):null,p={kyChamCongId:m===null?null:Number(m),maBoPhan:e.department.trim()||null,tuNgay:e.fromDate||null,denNgay:e.toDate||null,trangThaiCong:e.status.trim()||null,pageIndex:u,pageSize:s};if(!Number.isSafeInteger(u)||u<1||!Number.isSafeInteger(s)||s<1)throw new Error("Thông tin phân trang không hợp lệ.");const w=m!==null&&!Number.isSafeInteger(p.kyChamCongId),x=w?"{"+Object.entries(p).map(([R,q])=>R+":"+(R==="kyChamCongId"?m:JSON.stringify(q))).join(",")+"}":"$input",$=Vn`
    query DanhSachChamCongNgay ${w?"":"($input: ChamCongNgayFilterInput!)"} {
      danhSachChamCongNgay(input: ${x}) {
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
  `,{data:f}=await Un.query({query:$,variables:w?void 0:{input:p},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:r},queryDeduplication:!1}});return Ge(f==null?void 0:f.danhSachChamCongNgay,"Không thể tải bảng chấm công ngày.")}async function Ft(e,u){const{data:s}=await Un.query({query:Vn`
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
    `,variables:{nam:e},fetchPolicy:"no-cache",context:{fetchOptions:{signal:u},queryDeduplication:!1}});return Ge(s==null?void 0:s.danhSachNgayLe,"Không thể tải lịch nghỉ lễ.")}async function Ot(e,u,s){const{data:r}=await Un.mutate({mutation:Vn`
      mutation UpdateAttendanceLogs($input: BangChamCongNgayUpdateInput!) {
        updateBangChamCongNgay(id: ${Kn(e)}, input: $input) {
          isResults message data { id }
        }
      }
    `,variables:{input:{ngayGioVaoThucTe:u,ngayGioRaThucTe:s}}});return Ge(r==null?void 0:r.updateBangChamCongNgay,"Không thể điều chỉnh công.")}const ue={NORMAL:{label:"Đủ ca",bg:"#ECFDF5",text:"#065F46",border:"#A7F3D0",abnormal:!1},LEAVE_VACATION:{label:"Nghỉ lễ",bg:"#EFF6FF",text:"#1E40AF",border:"#BFDBFE",abnormal:!1},LEAVE_NORMAL:{label:"Nghỉ phép",bg:"#F5F3FF",text:"#5B21B6",border:"#DDD6FE",abnormal:!1},WORK_IN_VACATION:{label:"Làm việc trong lễ",bg:"#ECFEFF",text:"#155E75",border:"#A5F3FC",abnormal:!1},HALF_WORK:{label:"Nửa công",bg:"#FFFBEB",text:"#92400E",border:"#FDE68A",abnormal:!1},LEAVE_ABNORMAL:{label:"Nghỉ bất thường",bg:"#FFF1F2",text:"#9F1239",border:"#FECDD3",abnormal:!0},ATTENDANCE_ABNORMAL:{label:"Công bất thường",bg:"#FEF2F2",text:"#991B1B",border:"#FECACA",abnormal:!0},CHECK_YOUR_LOG_WORK:{label:"Cần kiểm tra log công",bg:"#FFF7ED",text:"#9A3412",border:"#FED7AA",abnormal:!0}},qt={label:"Chưa có dữ liệu",bg:"#F8FAFC",text:"#475569",border:"#E2E8F0",abnormal:!1},In=e=>e?ue[e.trangThaiCong||""]||ue.ATTENDANCE_ABNORMAL:qt,Ke=e=>e?[e.ho,e.tenDem,e.ten].filter(Boolean).join(" ").trim()||e.hoTen||e.maNhanVien:"";function ae(e){const u=e.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(u)||!Number.isFinite(Date.parse(u+"T12:00:00Z"))||new Date(u+"T12:00:00Z").toISOString().slice(0,10)!==u)throw new Error("Ngày chấm công không hợp lệ: "+e);return u}const mn=e=>e?ae(e).split("-").reverse().join("/"):"—";function st(e,u){const s=new Date(Date.UTC(e,u-1,1));s.setUTCFullYear(e);const r=(s.getUTCDay()+6)%7,m=new Date(s);return m.setUTCMonth(m.getUTCMonth()+1),m.setUTCDate(0),Array.from({length:Math.ceil((r+m.getUTCDate())/7)*7},(p,w)=>{const x=w-r+1;return x<1||x>m.getUTCDate()?null:String(e).padStart(4,"0")+"-"+String(u).padStart(2,"0")+"-"+String(x).padStart(2,"0")})}function Ut(e,u){const s=new Map;for(const r of e){const m=ae(r.ngayChamCong);if(s.has(m))throw new Error("Có nhiều bản ghi công cùng ngày "+mn(m)+".");s.set(m,r)}return s}const Bn=(e,u=!1)=>typeof e=="number"&&Number.isFinite(e)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2}).format(u?e/60:e):"—",Mt=[{key:"soNgayCongChuan",label:"Công chuẩn",visible:!0},{key:"soNgayCongThucTe",label:"Công thực tế",visible:!0},{key:"soNgayNghiHuongLuong",label:"Nghỉ có lương",visible:!0},{key:"soNgayNghiKhongHuongLuong",label:"Nghỉ không lương",visible:!0},{key:"tongSoNgayHuongLuong",label:"Công hưởng lương",visible:!0},{key:"soNgayDiMuon",label:"Ngày đi muộn",visible:!1},{key:"soPhutDiMuon",label:"Phút đi muộn",visible:!1},{key:"soNgayVeSom",label:"Ngày về sớm",visible:!1},{key:"soPhutVeSom",label:"Phút về sớm",visible:!1},{key:"soPhutTangCa",label:"Giờ tăng ca",visible:!1,hours:!0},{key:"soNgayTangCa",label:"Ngày tăng ca",visible:!1},{key:"soPhutQuaDem",label:"Phút qua đêm",visible:!1},{key:"soNgayNghi",label:"Tổng ngày nghỉ",visible:!1},{key:"soNgayNghiChinhSach",label:"Ngày nghỉ chính sách",visible:!1},{key:"soNgayNghiBu",label:"Ngày nghỉ bù",visible:!1}],zt=(e,u)=>JSON.stringify([e,ae(u)]);function _t(e,u){const s=new Map;for(const r of e){if(u&&r.maNhanVien!==u)throw new Error("API trả dữ liệu của nhân viên khác.");const m=zt(r.maNhanVien,r.ngayChamCong);if(s.has(m))throw new Error("Có nhiều bản ghi công của nhân viên "+r.maNhanVien+" trong ngày "+mn(r.ngayChamCong)+".");s.set(m,r)}return s}const rt=(e,u)=>st(e,u).filter(s=>!!s),Ht=["CN","T2","T3","T4","T5","T6","T7"];function We(e){const[u,s]=e.split("-").map(Number);return rt(u,s).map(r=>{const m=Ht[new Date(r+"T12:00:00Z").getUTCDay()];return{date:r,day:Number(r.slice(-2)),weekday:m,weekend:m==="T7"||m==="CN"}})}function Gt(e,u){var m;const s=new Set(u.map(p=>p.date)),r=new Map;for(const p of e){const w=(m=p.ngayChamCong)==null?void 0:m.slice(0,10);if(!w||!s.has(w))continue;const x=p.maNhanVien?"employee:"+p.maNhanVien:"record:"+p.id;let $=r.get(x);$||($={key:x,person:p,cells:new Map},r.set(x,$));const f=$.cells.get(w)??[];f.push(p),$.cells.set(w,f)}return[...r.values()].sort((p,w)=>(p.person.maNhanVien||"").localeCompare(w.person.maNhanVien||"","vi",{numeric:!0}))}const Ne={A:"Ca chiều",M:"Ca sáng",N:"Ca đêm",D:"Ca hành chính"},$e=e=>String((e==null?void 0:e.loaiHinhLamViec)??"").trim().toUpperCase(),fe=e=>{var u;return((u=e==null?void 0:e.kyHieuCa)==null?void 0:u.trim().toUpperCase())??""};function ke(e){const u=e.trim().charAt(0).toUpperCase();return Object.hasOwn(Ne,u)?u:""}const Me=e=>(e.soLanQuet??0)>0||!!(e.ngayGioVaoThucTe||e.ngayGioRaThucTe),Je={"+":"Có log ngày lễ hoặc cuối tuần",OFF:"Nghỉ ngày lễ hoặc cuối tuần",PH:"Ngày lễ có ghi nhận nghỉ phép","0.5":"Làm nửa ca","?":"Cần kiểm tra",1:"Log bình thường",0:"Ngày nghỉ"};function jt(e,u,s=!1,r){const m=(e==null?void 0:e.map($e).find(Boolean))||$e(r);if(m==="1"&&(u||s))return e!=null&&e.some(Me)?"+":"OFF";if(!(e!=null&&e.length))return;if(m==="C"&&s&&e.some(x=>x.maLoaiNghiPhep!=null))return"PH";if(!m&&u&&e.some(Me))return"+";const p=x=>/^LEAVE(?:_|$)/.test(x.trangThaiCong??"");if(e.every(p))return"0";const w=e.reduce((x,$)=>x+($.soPhutLamViec??0),0);return w>0&&w<=240?"0.5":e.every(x=>p(x)||x.trangThaiCong==="NORMAL")?"1":"?"}async function Xt(e,u,s){const r=new Map;for(let m=1,p=1;m<=p;m++){s.throwIfAborted();const w=await e(u,m,100,s);if(s.throwIfAborted(),m!==w.pageIndex&&w.items.length)throw new Error("Máy chủ trả về trang công ngày không đúng yêu cầu.");for(const x of w.items)r.set(String(x.id),x);p=w.totalPages}return[...r.values()]}const Qt={class:"daily-attendance","aria-labelledby":"daily-attendance-heading"},Wt={class:"daily-heading"},Jt={key:0,class:"daily-notice",role:"status"},Zt={key:0,class:"daily-notice daily-error",role:"alert"},Yt=["disabled"],na=["value"],ea=["value"],ta=["value"],aa={key:1,class:"daily-notice daily-error",role:"alert"},la=["role"],oa={key:0},ia=["aria-busy"],sa={class:"daily-heading daily-results-header"},ra={key:0},ua={class:"daily-legend","aria-label":"Chú thích ký hiệu công"},da=["data-shift"],ca={key:0,class:"daily-state",role:"status"},ha={key:1,class:"daily-state",role:"status"},ga={key:2,class:"daily-notice daily-error",role:"alert"},pa={key:3,class:"daily-state"},ma={key:4},va={class:"daily-table-scroll",role:"region","aria-label":"Bảng công theo ngày trong tháng, cuộn để xem đầy đủ",tabindex:"0"},ya={class:"daily-table"},ba=["datetime"],fa=["title"],ka={scope:"row",class:"daily-person"},Ca=["data-shift","aria-label","title","onClick"],xa=["data-shift"],wa={key:2,class:"daily-no-data","aria-label":"Chưa có dữ liệu"},Ta=["checked","disabled"],Na=["checked","disabled"],$a=["disabled"],Pa=["value"],Sa={key:0,role:"status"},Da={class:"daily-dialog-actions"},Ba={key:0,class:"daily-dialog"},Va={key:0},La=["value"],Ea={class:"daily-detail-fields"},Ra={key:0},Ia={key:1,class:"daily-dialog-actions daily-detail-actions"},Aa=["disabled"],Ka=["disabled"],Fa={key:0,class:"daily-notice daily-error",role:"alert"},Oa={class:"daily-dialog-actions"},qa=le({__name:"AttendanceListView",setup(e){const u=vt(),s=Se(),r=ze(),m=I(()=>(u.role==="Admin"||u.role==="HR Staff")&&s.can("attendance")),p=I(()=>m.value&&s.can("attendance","edit")),w=C(20),x=C(Gn().slice(0,7)),$=C(x.value),f=Wn({periodId:"",fromDate:"",toDate:"",department:"",status:""}),R=C(),q=C([]),A=C([]),_=C(!1),F=C(""),J=C([]),H=C(1),ln=C([]),X=C(""),en=I(()=>new Set(J.value.filter(h=>h.ngayLe&&h.ngayChamCong).map(h=>{var o;return(o=h.ngayChamCong)==null?void 0:o.slice(0,10)}))),G=I(()=>We($.value).map(h=>{var o;return{...h,holiday:((o=ln.value.find(g=>h.date>=Qe(g.tuNgay)&&h.date<=Qe(g.denNgay)))==null?void 0:o.tenNgayLe)||(en.value.has(h.date)?"Ngày lễ":"")}})),on=I(()=>Gt(J.value,G.value)),D=I(()=>on.value.slice((H.value-1)*w.value,H.value*w.value).map(h=>({...h,days:G.value.map(o=>{var c;const g=h.cells.get(o.date),j=R.value&&o.date>=R.value.fromDate&&o.date<=R.value.toDate&&!((c=R.value)!=null&&c.status),un=!!(o.holiday||g!=null&&g.some(b=>b.ngayLe)),En=[...new Set(g==null?void 0:g.map(b=>ke(fe(b))).filter(Boolean))],qn=jt(g,o.weekend,un,j?h.person:void 0),ee=new Set(g==null?void 0:g.filter(b=>b.trangThaiCong==="NORMAL").map(fe).filter(Boolean)),T=qn==="1"&&ee.size?[...ee].join("/"):qn;return{...o,records:g,holiday:un,shift:En.length===1?En[0]:"",symbol:qn,label:T,normalShifts:qn==="1"?[...ee]:[]}})}))),z=C(!1),sn=C(""),cn=C("");let vn,gn=!1;const wn=C(!1),yn=C("day"),kn=C(""),S=C(Gn()),d=C(!1),Q=C(),P=C(!1),i=C([]),y=C(0),k=I(()=>i.value[y.value]),W=I(()=>({1:"Hành chính",C:"Làm việc theo ca"})[$e(k.value)]||"—"),O=C("");Tn(k,async(h,o,g)=>{var j;if(O.value="",!(h!=null&&h.maLoaiNghiPhep))return;let L=!0;g(()=>{L=!1});try{const un=await Pt(h.maBoPhan,$e(h)==="1"?"ADMINISTRATIVE":"ROTATING");L&&(O.value=((j=un.find(En=>En.workType==="0"&&En.id===h.maLoaiNghiPhep))==null?void 0:j.name)||"")}catch{}});const N=C(!1),U=C(!1),Mn=C(!1),pn=C(!1),zn=C(""),Cn=Wn({start:"",end:""}),Sn=I(()=>{var h;return!!((h=k.value)!=null&&h.bangPhanCaId&&(!k.value.ngayGioVaoThucTe||!k.value.ngayGioRaThucTe))}),ye=I(()=>!!(k.value&&!k.value.bangPhanCaId&&Me(k.value)));function Le(){var o,g;const h=k.value;!h||h.locked||!Sn.value||!p.value||(Cn.start=((o=h.ngayGioVaoThucTe)==null?void 0:o.slice(0,19))||"",Cn.end=((g=h.ngayGioRaThucTe)==null?void 0:g.slice(0,19))||"",zn.value="",N.value=!0)}async function Ee(){const h=k.value;if(!h||h.locked||!Sn.value||!p.value||pn.value)return;const o=j=>j.length===16?j+":00":j,g=o(Cn.start),L=o(Cn.end);if(!Number.isFinite(Date.parse(g))||!Number.isFinite(Date.parse(L))||g>=L){zn.value="Nhập giờ vào và giờ ra hợp lệ. Giờ ra phải sau giờ vào.";return}pn.value=!0,zn.value="";try{await Ot(h.id,g,L),N.value=!1,pe(),await On()}catch(j){zn.value=fn(j)}finally{pn.value=!1}}const de=h=>[h.ho,h.tenDem,h.ten].filter(Boolean).join(" ")||"Chưa rõ họ tên",Y=[{symbol:"1",label:"Log bình thường, thiếu ký hiệu ca"},{symbol:"?",label:"Cần kiểm tra"},{symbol:"0",label:"Ngày nghỉ"},{symbol:"+",label:"Log ngày nghỉ"},{symbol:"OFF",label:"Nghỉ lễ / cuối tuần"},{symbol:"PH",label:"Nghỉ phép ngày lễ"},{symbol:"0.5",label:"Nửa ca"}],rn=h=>({1:"normal","?":"check",0:"leave","+":"overtime",OFF:"leave",PH:"leave","0.5":"half"})[h],_n=I(()=>new Map(A.value.map(({code:h,name:o})=>[h,o]))),Hn=I(()=>q.value.find(h=>String(h.id)===f.periodId)),Nn=I(()=>q.value.filter(h=>(h.trangThai==="O"||h.trangThai==="R")&&(yn.value==="batch"||Dn(h,S.value)))),Jn=I(()=>Nn.value.find(h=>String(h.id)===kn.value));function Zn(h){var o;return h?((o=ue[h])==null?void 0:o.label)||h:"—"}const Ln=I(()=>{const h=R.value;if(!h)return"";const o=q.value.find(L=>String(L.id)===h.periodId),g=h.fromDate&&h.toDate?h.fromDate===h.toDate?bn(h.fromDate):bn(h.fromDate)+" – "+bn(h.toDate):h.fromDate?"Từ "+bn(h.fromDate):h.toDate?"Đến "+bn(h.toDate):"";return[o?Fn(o):h.periodId||"Tất cả kỳ",g,h.department?Yn(h.department):"",h.status?Zn(h.status):""].filter(Boolean).join(" · ")});function Gn(){const h=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date);return["year","month","day"].map(o=>{var g;return(g=h.find(L=>L.type===o))==null?void 0:g.value}).join("-")}function bn(h){return h?h.slice(0,10).split("-").reverse().join("/"):"—"}function oe(h,o){if(!h)return"—";const g=h.slice(11,16);return h.slice(0,10)===(o==null?void 0:o.slice(0,10))?g:bn(h)+" "+g}function Dn(h,o){return h.tuNgay.slice(0,10)<=o&&o<=h.denNgay.slice(0,10)}function Fn(h){return h.maKy||String(h.thang).padStart(2,"0")+"/"+h.nam}function ie(h){return Fn(h)+" · "+bn(h.tuNgay)+" – "+bn(h.denNgay)}function Yn(h){return h?_n.value.get(h)||h:"—"}async function On(){if(!R.value||gn)return;const h=R.value;vn==null||vn.abort();const o=new AbortController;vn=o,z.value=!0,sn.value="",X.value="",ln.value=[];const g=Number($.value.slice(0,4)),L=Ft(g,o.signal).then(j=>{o.signal.aborted||(ln.value=j)}).catch(j=>{o.signal.aborted||(X.value=fn(j))});try{const j=await Xt(Kt,h,o.signal);if(await L,o.signal.aborted)return;J.value=j,H.value=1}catch(j){o.signal.aborted||(sn.value=fn(j))}finally{o.signal.aborted||(z.value=!1)}}function jn(){if(cn.value="",f.fromDate&&f.toDate&&f.toDate<f.fromDate){cn.value="Đến ngày phải từ ngày bắt đầu trở đi.";return}const h=Hn.value;if(h&&[f.fromDate,f.toDate].some(ee=>ee&&!Dn(h,ee))){cn.value="Khoảng ngày chấm công nằm ngoài kỳ đã chọn.";return}const o=/^\d{4}-(0[1-9]|1[0-2])$/.test(x.value)?We(x.value):[];if(!o.length){cn.value="Chọn tháng hiển thị hợp lệ.";return}const g=o[0].date,L=o[o.length-1].date,j=f.fromDate||g,un=f.toDate||L;if(j<g||j>L||un<g||un>L){cn.value="Từ ngày và đến ngày phải nằm trong tháng hiển thị.";return}if(h&&(j>h.denNgay.slice(0,10)||un<h.tuNgay.slice(0,10))){cn.value="Kỳ đã chọn không có ngày nào trong tháng hiển thị.";return}const En=h==null?void 0:h.tuNgay.slice(0,10),qn=h==null?void 0:h.denNgay.slice(0,10);$.value=x.value,R.value={...f,fromDate:En&&j<En?En:j,toDate:qn&&un>qn?qn:un},J.value=[],H.value=1,On()}async function Xn(){_.value=!0,F.value="";try{const h=await He({nam:null,thang:null,trangThai:null});gn||(q.value=h)}catch(h){gn||(F.value=fn(h))}finally{gn||(_.value=!1)}}_e(async()=>{if(!m.value||(et().then(j=>{gn||(A.value=j)}).catch(()=>{}),await Xn(),gn||R.value))return;const h=r.query.date,o=typeof h=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(h)?h:"",g=o?q.value.filter(j=>Dn(j,o)):[],L=g.length===1?g[0]:void 0;f.periodId=L?String(L.id):"",o&&(x.value=o.slice(0,7)),f.fromDate=o,f.toDate=o,jn()});function an(){const h=Hn.value;if(!h)return;const o=h.tuNgay.slice(0,7),g=h.denNgay.slice(0,7);(x.value<o||x.value>g)&&(x.value=o),f.fromDate&&!Dn(h,f.fromDate)&&(f.fromDate=""),f.toDate&&!Dn(h,f.toDate)&&(f.toDate="")}function ne(h){yn.value=h;const g=Nn.value.find(L=>{var j;return String(L.id)===((j=R.value)==null?void 0:j.periodId)})??(Nn.value.length===1?Nn.value[0]:void 0);kn.value=g?String(g.id):""}function be(){S.value=Gn(),ne("day"),wn.value=!0}async function ge(){var j;const h=Jn.value;if(!p.value||!h||d.value)return;const o=String(h.id),g=yn.value==="day"?{kind:"day",date:S.value}:{kind:"batch"},L=g.kind==="day"?bn(g.date):Fn(h);d.value=!0,Q.value=void 0;try{const un=await Te(o,g);if(gn)return;Q.value={success:un.isResults,scope:L,message:un.isResults?un.message:fn(un.message),code:(j=un.data)==null?void 0:j.result}}catch(un){if(gn)return;Q.value={success:!1,scope:L,message:fn(un)}}finally{if(!gn){d.value=!1,wn.value=!1;const un=g.kind==="day"?g.date:"";Object.assign(f,{periodId:o,fromDate:un,toDate:un,department:"",status:""}),x.value=un?un.slice(0,7):h.tuNgay.slice(0,7),jn()}}}function Re(h){h.length&&(i.value=h,y.value=0,P.value=!0)}function pe(){P.value=!1,i.value=[]}return De(()=>{gn=!0,vn==null||vn.abort()}),(h,o)=>(a(),l("section",Qt,[n("header",Wt,[o[24]||(o[24]=n("h1",{id:"daily-attendance-heading"},"Bảng chấm công ngày",-1)),p.value?(a(),$n(Z,{key:0,label:"Chấm công ngày",icon:"pi pi-calculator",loading:d.value,disabled:_.value||d.value,onClick:be},null,8,["loading","disabled"])):B("",!0)]),m.value?(a(),l(E,{key:1},[F.value?(a(),l("p",Zt,[V(" Không thể tải danh sách kỳ. "+t(F.value)+" ",1),K(Z,{label:"Tải lại kỳ",text:"",disabled:_.value,onClick:Xn},null,8,["disabled"])])):B("",!0),n("form",{class:"daily-filters",onSubmit:te(jn,["prevent"])},[n("label",null,[o[25]||(o[25]=n("span",null,"Tháng hiển thị",-1)),hn(n("input",{"onUpdate:modelValue":o[0]||(o[0]=g=>x.value=g),type:"month",required:"",onChange:o[1]||(o[1]=g=>{f.fromDate="",f.toDate=""})},null,544),[[An,x.value]])]),n("label",null,[o[27]||(o[27]=n("span",null,"Kỳ công",-1)),hn(n("select",{"onUpdate:modelValue":o[2]||(o[2]=g=>f.periodId=g),disabled:_.value,onChange:an},[o[26]||(o[26]=n("option",{value:""},"Tất cả kỳ",-1)),(a(!0),l(E,null,M(q.value,g=>(a(),l("option",{key:g.id,value:String(g.id)},t(ie(g)),9,na))),128))],40,Yt),[[Pn,f.periodId]])]),n("label",null,[o[28]||(o[28]=n("span",null,"Từ ngày",-1)),hn(n("input",{"onUpdate:modelValue":o[3]||(o[3]=g=>f.fromDate=g),type:"date"},null,512),[[An,f.fromDate]])]),n("label",null,[o[29]||(o[29]=n("span",null,"Đến ngày",-1)),hn(n("input",{"onUpdate:modelValue":o[4]||(o[4]=g=>f.toDate=g),type:"date"},null,512),[[An,f.toDate]])]),n("label",null,[o[31]||(o[31]=n("span",null,"Bộ phận",-1)),hn(n("select",{"onUpdate:modelValue":o[5]||(o[5]=g=>f.department=g)},[o[30]||(o[30]=n("option",{value:""},"Tất cả bộ phận",-1)),(a(!0),l(E,null,M(A.value,g=>(a(),l("option",{key:g.code,value:g.code},t(g.name),9,ea))),128))],512),[[Pn,f.department]])]),n("label",null,[o[33]||(o[33]=n("span",null,"Trạng thái công",-1)),hn(n("select",{"onUpdate:modelValue":o[6]||(o[6]=g=>f.status=g)},[o[32]||(o[32]=n("option",{value:""},"Tất cả trạng thái",-1)),(a(!0),l(E,null,M(v(ue),(g,L)=>(a(),l("option",{key:L,value:L},t(g.label),9,ta))),128))],512),[[Pn,f.status]])]),K(Z,{type:"submit",label:"Xem dữ liệu",icon:"pi pi-filter",outlined:""})],32),cn.value?(a(),l("p",aa,t(cn.value),1)):B("",!0),Q.value?(a(),l("div",{key:2,class:dn(["daily-notice",Q.value.success?"daily-success":"daily-error"]),role:Q.value.success?"status":"alert"},[n("strong",null,t(Q.value.scope),1),n("span",null,t(Q.value.message),1),Q.value.code!==void 0?(a(),l("small",oa,"Mã kết quả "+t(Q.value.code),1)):B("",!0)],10,la)):B("",!0),n("section",{class:"daily-results","aria-label":"Kết quả chấm công ngày","aria-busy":z.value||d.value},[n("header",sa,[n("div",null,[o[34]||(o[34]=n("h2",null,"Kết quả chấm công",-1)),Ln.value?(a(),l("p",ra,[V(t(Ln.value)+" ",1),!z.value&&!sn.value?(a(),l(E,{key:0},[V(" · "+t(on.value.length.toLocaleString("vi-VN"))+" nhân viên · "+t(J.value.length.toLocaleString("vi-VN"))+" bản ghi",1)],64)):B("",!0)])):B("",!0)]),R.value?(a(),$n(Z,{key:0,label:"Tải lại",icon:"pi pi-refresh",text:"",disabled:z.value||d.value,onClick:o[7]||(o[7]=g=>On())},null,8,["disabled"])):B("",!0)]),n("div",ua,[(a(),l(E,null,M(Y,g=>n("span",{key:g.symbol},[n("strong",{class:dn(["daily-symbol",rn(g.symbol)])},t(g.symbol),3),V(" "+t(g.label),1)])),64)),o[35]||(o[35]=n("span",null,[n("strong",{class:"daily-no-data"},"—"),V(" Chưa có dữ liệu")],-1)),o[36]||(o[36]=n("span",null,[n("i",{class:"daily-weekend-swatch","aria-hidden":"true"}),V(" Thứ Bảy / Chủ Nhật")],-1)),o[37]||(o[37]=n("span",null,[n("i",{class:"daily-holiday-swatch","aria-hidden":"true"}),V(" Ngày lễ")],-1)),(a(!0),l(E,null,M(v(Ne),(g,L)=>(a(),l("span",{key:L},[n("i",{class:"daily-shift-dot","data-shift":L,"aria-hidden":"true"},null,8,da),V(" "+t(L)+" · "+t(g),1)]))),128))]),X.value?(a(),l("p",ca," Không tải được lịch nghỉ lễ. "+t(X.value),1)):B("",!0),z.value||_.value&&!R.value?(a(),l("p",ha," Đang tải bảng chấm công… ")):sn.value?(a(),l("p",ga,t(sn.value),1)):J.value.length?(a(),l("div",ma,[n("div",va,[n("table",ya,[n("thead",null,[n("tr",null,[o[38]||(o[38]=n("th",{scope:"col",class:"daily-person"},"Thông tin nhân viên",-1)),(a(!0),l(E,null,M(G.value,g=>(a(),l("th",{key:g.date,scope:"col",class:dn({"daily-weekend":g.weekend,"daily-holiday":g.holiday})},[n("time",{datetime:g.date},t(g.day),9,ba),n("small",{title:g.holiday||void 0},t(g.holiday?"Lễ":g.weekday),9,fa)],2))),128))])]),n("tbody",null,[(a(!0),l(E,null,M(D.value,g=>(a(),l("tr",{key:g.key},[n("th",ka,[n("strong",null,t(de(g.person)),1),n("small",null,t(g.person.maNhanVien||"—")+" · "+t(g.person.tenBoPhan||Yn(g.person.maBoPhan)),1)]),(a(!0),l(E,null,M(g.days,L=>(a(),l("td",{key:L.date,class:dn({"daily-weekend":L.weekend,"daily-holiday":L.holiday})},[L.symbol&&L.records?(a(),l("button",{key:0,type:"button",class:dn(["daily-symbol daily-cell-button",rn(L.symbol)]),"data-shift":L.shift,style:xe({borderBottom:L.shift?"3px solid var(--shift-color)":void 0}),"aria-label":de(g.person)+" · "+bn(L.date)+" · "+v(Je)[L.symbol]+(L.label!==L.symbol?" · "+L.label:""),title:L.label+" · "+v(Je)[L.symbol],onClick:j=>Re(L.records)},[L.normalShifts.length?(a(!0),l(E,{key:0},M(L.normalShifts,(j,un)=>(a(),l("span",{key:j,class:"daily-shift-code","data-shift":v(ke)(j)},t(un?"/":"")+t(j),9,xa))),128)):(a(),l(E,{key:1},[V(t(L.label),1)],64))],14,Ca)):L.symbol?(a(),l("strong",{key:1,class:dn(["daily-symbol",rn(L.symbol)])},t(L.symbol),3)):(a(),l("span",wa,"—"))],2))),128))]))),128))])])]),on.value.length>20?(a(),$n(v(Fe),{key:0,first:(H.value-1)*w.value,rows:w.value,"rows-per-page-options":[20,50,100],"total-records":on.value.length,template:"PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown","current-page-report-template":"{first}–{last} / {totalRecords} nhân viên",onPage:o[8]||(o[8]=g=>{w.value=g.rows,H.value=g.page+1})},null,8,["first","rows","total-records"])):B("",!0)])):(a(),l("p",pa,"Chưa có bản ghi cho phạm vi đã chọn."))],8,ia)],64)):(a(),l("p",Jt," Quyền xem bảng chấm công ngày dành cho Admin và HR Staff. ")),K(v(Qn),{visible:wn.value,"onUpdate:visible":o[13]||(o[13]=g=>wn.value=g),header:"Xác nhận chấm công",modal:"",draggable:!1,closable:!d.value,"close-on-escape":!d.value,style:{width:"min(580px, calc(100vw - 28px))"}},{default:nn(()=>[n("form",{class:"daily-dialog",onSubmit:te(ge,["prevent"])},[n("fieldset",null,[o[41]||(o[41]=n("legend",null,"Phạm vi chấm công",-1)),n("label",{class:dn(["daily-choice",{selected:yn.value==="day"}])},[n("input",{type:"radio",name:"calculation-kind",checked:yn.value==="day",disabled:d.value,onChange:o[9]||(o[9]=g=>ne("day"))},null,40,Ta),n("span",null,[o[39]||(o[39]=n("strong",null,"Ngày hiện tại",-1)),n("small",null,t(bn(S.value))+" · Toàn bộ nhân viên",1)])],2),n("label",{class:dn(["daily-choice",{selected:yn.value==="batch"}])},[n("input",{type:"radio",name:"calculation-kind",checked:yn.value==="batch",disabled:d.value,onChange:o[10]||(o[10]=g=>ne("batch"))},null,40,Na),o[40]||(o[40]=n("span",null,[n("strong",null,"Theo kỳ (tháng)"),n("small",null,"Tất cả ngày và bộ phận trong kỳ được chọn")],-1))],2)]),n("label",null,[o[43]||(o[43]=n("span",null,"Kỳ chấm công",-1)),hn(n("select",{"onUpdate:modelValue":o[11]||(o[11]=g=>kn.value=g),disabled:d.value||!Nn.value.length},[o[42]||(o[42]=n("option",{value:""},"Chọn kỳ chấm công",-1)),(a(!0),l(E,null,M(Nn.value,g=>(a(),l("option",{key:g.id,value:String(g.id)},t(ie(g))+" · "+t(v(qe)[g.trangThai]),9,Pa))),128))],8,$a),[[Pn,kn.value]])]),Nn.value.length?B("",!0):(a(),l("p",Sa,t(yn.value==="day"?"Không có kỳ khả dụng cho ngày hiện tại.":"Không có kỳ khả dụng để chấm công."),1)),n("div",Da,[K(Z,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:d.value,onClick:o[12]||(o[12]=g=>wn.value=!1)},null,8,["disabled"]),K(Z,{type:"submit",label:"Xác nhận chấm công",icon:"pi pi-check",loading:d.value,disabled:!Jn.value||d.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),K(v(nt),{visible:P.value,position:"right",header:"Chi tiết chấm công ngày",style:{width:"min(660px, 100vw)"},"onUpdate:visible":pe},{default:nn(()=>{var g;return[k.value?(a(),l("section",Ba,[n("div",null,[n("h2",null,t(de(k.value)),1),n("p",null,t(bn(k.value.ngayChamCong))+" · "+t(k.value.tenBoPhan||"Chưa rõ bộ phận"),1)]),i.value.length>1?(a(),l("label",Va,[o[44]||(o[44]=V(" Bản ghi trong ngày ",-1)),hn(n("select",{"onUpdate:modelValue":o[14]||(o[14]=L=>y.value=L)},[(a(!0),l(E,null,M(i.value,(L,j)=>{var un;return a(),l("option",{key:L.id,value:j},t(j+1)+" · "+t([L.tenCa||v(Ne)[v(ke)(v(fe)(L))],(un=v(ue)[L.trangThaiCong||""])==null?void 0:un.label].filter(Boolean).join(" · ")),9,La)}),128))],512),[[Pn,y.value,void 0,{number:!0}]])])):B("",!0),n("dl",Ea,[n("div",null,[o[45]||(o[45]=n("dt",null,"Bộ phận",-1)),n("dd",null,t(k.value.tenBoPhan||_n.value.get(k.value.maBoPhan||"")||"—"),1)]),n("div",null,[o[46]||(o[46]=n("dt",null,"Chức vụ",-1)),n("dd",null,t(k.value.tenChucVu||"—"),1)]),n("div",null,[o[47]||(o[47]=n("dt",null,"Ca làm việc",-1)),n("dd",null,t(k.value.tenCa||v(Ne)[v(ke)(v(fe)(k.value))]||"—"),1)]),n("div",null,[o[48]||(o[48]=n("dt",null,"Loại hình làm việc",-1)),n("dd",null,t(W.value),1)]),n("div",null,[o[49]||(o[49]=n("dt",null,"Giờ theo ca",-1)),n("dd",null,t(k.value.gioBatDau??"—")+" – "+t(k.value.gioKetThuc??"—"),1)]),n("div",null,[o[50]||(o[50]=n("dt",null,"Giờ vào thực tế",-1)),n("dd",null,t(oe(k.value.ngayGioVaoThucTe,k.value.ngayChamCong)),1)]),n("div",null,[o[51]||(o[51]=n("dt",null,"Giờ ra thực tế",-1)),n("dd",null,t(oe(k.value.ngayGioRaThucTe,k.value.ngayChamCong)),1)]),n("div",null,[o[52]||(o[52]=n("dt",null,"Số lượt quét",-1)),n("dd",null,t(k.value.soLanQuet??"—"),1)]),n("div",null,[o[53]||(o[53]=n("dt",null,"Phút làm việc",-1)),n("dd",null,t(k.value.soPhutLamViec??"—"),1)]),n("div",null,[o[54]||(o[54]=n("dt",null,"Phút đi trễ / về sớm",-1)),n("dd",null,t(k.value.soPhutVaoTre??"—")+" / "+t(k.value.soPhutVeSom??"—"),1)]),n("div",null,[o[55]||(o[55]=n("dt",null,"Trạng thái công",-1)),n("dd",null,t(((g=v(ue)[k.value.trangThaiCong||""])==null?void 0:g.label)||"Chưa xác định"),1)]),n("div",null,[o[56]||(o[56]=n("dt",null,"Khóa",-1)),n("dd",null,t(k.value.locked==null?"—":k.value.locked?"Đã khóa":"Chưa khóa"),1)]),n("div",null,[o[57]||(o[57]=n("dt",null,"Khoảng kỳ công",-1)),n("dd",null,t(bn(k.value.tuNgay??null))+" – "+t(bn(k.value.denNgay??null)),1)]),n("div",null,[o[58]||(o[58]=n("dt",null,"Email",-1)),n("dd",null,t(k.value.email||"—"),1)]),n("div",null,[o[59]||(o[59]=n("dt",null,"Giới tính",-1)),n("dd",null,t({M:"Nam",F:"Nữ",true:"Nam",false:"Nữ"}[String(k.value.gioiTinh)]||"—"),1)]),n("div",null,[o[60]||(o[60]=n("dt",null,"Trạng thái kỳ",-1)),n("dd",null,t(v(qe)[k.value.trangThai]||"—"),1)]),n("div",null,[o[61]||(o[61]=n("dt",null,"Ngày sinh",-1)),n("dd",null,t(bn(k.value.ngaySinh??null)),1)]),n("div",null,[o[62]||(o[62]=n("dt",null,"Phân ca",-1)),n("dd",null,t(k.value.bangPhanCaId?"Đã phân ca":"Chưa phân ca"),1)]),n("div",null,[o[63]||(o[63]=n("dt",null,"Phút tiêu chuẩn / qua đêm",-1)),n("dd",null,t(k.value.soPhutTieuChuan??"—")+" / "+t(k.value.soPhutQuaDem??"—"),1)]),n("div",null,[o[64]||(o[64]=n("dt",null,"Nghỉ có lương / không lương / bù",-1)),n("dd",null,t(k.value.nghiPhepHuongLuong??"—")+" / "+t(k.value.nghiPhepKhongLuong??"—")+" / "+t(k.value.nghiPhepBu??"—"),1)]),n("div",null,[o[65]||(o[65]=n("dt",null,"Loại nghỉ phép",-1)),n("dd",null,t(O.value||(k.value.maLoaiNghiPhep?"Đã ghi nhận":"Chưa ghi nhận")),1)]),n("div",null,[o[66]||(o[66]=n("dt",null,"Ngày lễ / cuối tuần",-1)),n("dd",null,t(k.value.ngayLe?"Ngày lễ":k.value.ngayCuoiTuan?"Cuối tuần":"—"),1)]),n("div",null,[o[67]||(o[67]=n("dt",null,"Cách tính ca",-1)),n("dd",null,[V(t(k.value.toanCa==null?"—":k.value.toanCa?"Toàn ca":"Một phần ca"),1),k.value.tinhCaDem?(a(),l("small",Ra,"Tính ca đêm")):B("",!0)])]),n("div",null,[o[68]||(o[68]=n("dt",null,"Số lần chỉnh sửa",-1)),n("dd",null,t(k.value.chinhSuaCongLan??"—"),1)]),n("div",null,[o[69]||(o[69]=n("dt",null,"Cập nhật lần cuối",-1)),n("dd",null,t(oe(k.value.ngayCapNhatLaiCong??null,null)),1)])]),Sn.value||ye.value?(a(),l("div",Ia,[Sn.value&&p.value?(a(),$n(Z,{key:0,label:"Điều chỉnh công",icon:"pi pi-pencil",disabled:!!k.value.locked,onClick:Le},null,8,["disabled"])):B("",!0),Sn.value&&k.value.maNhanVien&&v(s).can("leave","create")?(a(),$n(Z,{key:1,label:"Nghỉ phép",icon:"pi pi-calendar",outlined:"",onClick:o[15]||(o[15]=L=>U.value=!0)})):B("",!0),ye.value?(a(),l(E,{key:2},[o[70]||(o[70]=n("p",null,"Để lưu tăng ca, cần phân ca cho nhân viên vào ngày này.",-1)),K(Z,{label:"Bổ sung tăng ca",icon:"pi pi-clock",disabled:""})],64)):B("",!0)])):B("",!0)])):B("",!0)]}),_:1},8,["visible"]),K(v(Qn),{visible:N.value,"onUpdate:visible":o[19]||(o[19]=g=>N.value=g),header:"Điều chỉnh công",modal:"",closable:!pn.value,"close-on-escape":!pn.value,style:{width:"min(480px, 94vw)"}},{default:nn(()=>[n("form",{class:"daily-dialog",onSubmit:te(Ee,["prevent"])},[n("label",null,[o[71]||(o[71]=V("Giờ vào thực tế",-1)),hn(n("input",{"onUpdate:modelValue":o[16]||(o[16]=g=>Cn.start=g),type:"datetime-local",step:"1",required:"",disabled:pn.value},null,8,Aa),[[An,Cn.start]])]),n("label",null,[o[72]||(o[72]=V("Giờ ra thực tế",-1)),hn(n("input",{"onUpdate:modelValue":o[17]||(o[17]=g=>Cn.end=g),type:"datetime-local",step:"1",required:"",disabled:pn.value},null,8,Ka),[[An,Cn.end]])]),zn.value?(a(),l("p",Fa,t(zn.value),1)):B("",!0),n("div",Oa,[K(Z,{type:"button",label:"Hủy",outlined:"",disabled:pn.value,onClick:o[18]||(o[18]=g=>N.value=!1)},null,8,["disabled"]),K(Z,{type:"submit",label:"Lưu điều chỉnh",loading:pn.value,disabled:pn.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),K(v(Qn),{visible:U.value,"onUpdate:visible":o[23]||(o[23]=g=>U.value=g),header:"Tạo đơn nghỉ phép",modal:"",closable:!Mn.value,"close-on-escape":!Mn.value,style:{width:"min(660px, 94vw)"}},{default:nn(()=>{var g,L;return[U.value&&((g=k.value)!=null&&g.maNhanVien)&&v(s).can("leave","create")?(a(),$n(Dt,{key:0,"employee-id":k.value.maNhanVien,"employee-name":de(k.value),"initial-date":(L=k.value.ngayChamCong)==null?void 0:L.slice(0,10),onBusy:o[20]||(o[20]=j=>Mn.value=j),onClose:o[21]||(o[21]=j=>U.value=!1),onSaved:o[22]||(o[22]=j=>{U.value=!1,pe(),On()})},null,8,["employee-id","employee-name","initial-date"])):B("",!0)]}),_:1},8,["visible","closable","close-on-escape"])]))}}),Ua=Be(qa,[["__scopeId","data-v-3f8432b7"]]),Ma=`
  bangChamCongNgayId boSungCa boSungCong boSungNghiPhepRefId boSungTangCa
  coBiTruLuong congDat gioiTinh hoTen kiemTraKyCongDetailId kiemTraKyCongId
  maBoPhan maCa maCanhBao maLoi maNhanVien ngayChamCong ngayKiemTra ngaySinh
  soPhutTre soPhutVeSom tangCaRefId tenBoPhan noiDungQuyTac chanChotCong loaiHinhLamViec
`,za=`
  chayKiemTraLanThu createdAt createdBy kiemTraKyCongId kyChamCongId
  ngayChotKyChamCong ngayKiemTra ngayKiemTraGanNhat sanSangChotCong
  tongCongDat tongCongKhongDat tongSoCongHanhChinh tongSoCongXoayCa
  tongSoNhanVien updatedAt updatedBy nguonKetQua soCongCanBoSung soCongCanBoSungTangCa soCongCanLogPhep
  kiemTraLanThu ngayKiemTraMotNhat soCongDat soCongKhongDat
`;Vn`
  query ReconciliationEmployeePositions {
    danhSachNhanVien(keyword: null) {
      isResults
      message
      data {
        maNhanVien
        maChucVu
        tenChucVu
      }
    }
  }
`;const _a=200;async function Ze(e,u,s){const r=Vn`
    query AttendanceCheckResult($pageIndex: Int, $pageSize: Int) {
      ketQuaKiemTraCong(
        kyChamCongId: ${Kn(e)}
        input: { pageIndex: $pageIndex, pageSize: $pageSize }
      ) {
        isResults
        message
        data {
          chiTiet {
            pageIndex pageSize totalPages totalRecords
            items { ${Ma} }
          }
          tongHop { ${za} }
        }
      }
    }
  `,{data:m}=await Un.query({query:r,variables:{pageIndex:u,pageSize:_a},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:s},queryDeduplication:!1}}),p=m==null?void 0:m.ketQuaKiemTraCong;if(!(p!=null&&p.isResults)||!p.data)throw new Error((p==null?void 0:p.message)||"Không thể tải kết quả kiểm tra công.");return p.data}async function Ha(e,u){var p,w,x,$,f,R,q,A;const s=await Ze(e,1,u),r=Math.max(1,Number((p=s.chiTiet)==null?void 0:p.totalPages)||1),m=[...((w=s.chiTiet)==null?void 0:w.items)??[]];for(let _=2;_<=r;_+=1){if(u!=null&&u.aborted)throw new DOMException("Request aborted","AbortError");const F=await Ze(e,_,u);if(((x=F.tongHop)==null?void 0:x.kiemTraKyCongId)!==(($=s.tongHop)==null?void 0:$.kiemTraKyCongId)||((f=F.tongHop)==null?void 0:f.chayKiemTraLanThu)!==((R=s.tongHop)==null?void 0:R.chayKiemTraLanThu))throw new Error("Kết quả kiểm tra vừa thay đổi. Vui lòng tải lại.");m.push(...((q=F.chiTiet)==null?void 0:q.items)??[])}return{...s,chiTiet:{...s.chiTiet,items:m,totalRecords:Number((A=s.chiTiet)==null?void 0:A.totalRecords)||m.length}}}async function ut(e,u){const{data:s}=await Un.query({query:Vn`
      query AttendanceCloseCheck {
        kiemTraChotCong(kyChamCongId: ${Kn(e)}) {
          isResults
          message
          data { kyChamCongId trangThaiKy sanSangChotCong lyDo maLyDo danhSachMaChan soDongBiChan soPhanCaThieuCong }
        }
      }
    `,fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:u},queryDeduplication:!1}}),r=s==null?void 0:s.kiemTraChotCong;if(!(r!=null&&r.isResults)||!r.data)throw new Error((r==null?void 0:r.message)||"Không thể kiểm tra điều kiện chốt công.");return r.data}async function Ga(e){const{data:u}=await Un.mutate({mutation:Vn`
      mutation RunNewAttendanceCheck {
        kiemTraCongTheoKy(
          kyChamCongId: ${Kn(e)}
          maTinhTrangNghiPhepDuyet: "A"
          trangThaiKyBiChan: null
          choPhepDuLieuCu: false
        ) {
          isResults
          message
        }
      }
    `,errorPolicy:"none"}),s=u==null?void 0:u.kiemTraCongTheoKy;if(!(s!=null&&s.isResults))throw new Error((s==null?void 0:s.message)||"Không thể kiểm tra công theo kỳ.");return s.message}function ja(e,u,s){const r=ot(),m=C(),p=C(),w=C(),x=C([]),$=C(""),f=C(!1),R=C(!1);let q,A=!1;const _=X=>X.ngayChot==null&&!["C","L"].includes(X.trangThai),F=I(()=>{var X;return!!(e.value&&!f.value&&!R.value&&((X=w.value)==null?void 0:X.sanSangChotCong)===!0&&String(w.value.kyChamCongId)===String(e.value.id)&&Number(w.value.soDongBiChan)===0&&Number(w.value.soPhanCaThieuCong)===0)}),J=I(()=>!!(!f.value&&!R.value&&s()&&m.value&&e.value&&String(m.value.id)===String(e.value.id)&&_(m.value)));async function H(X=u.value==="check"){var D;if(A)return;q==null||q.abort();const en=(D=e.value)==null?void 0:D.id;if(w.value=void 0,$.value="",x.value=[],m.value=void 0,p.value=void 0,f.value=en!=null,en==null)return;q=new AbortController;const{signal:G}=q,on=ut(String(en),G).then(z=>{G.aborted||(w.value=z)}).catch(z=>{G.aborted||($.value=fn(z))});if(X){const z=sn=>{G.aborted||x.value.push(fn(sn))};await Promise.all([Oe(en).then(sn=>{G.aborted||(m.value=sn)}).catch(z),Ha(String(en),G).then(sn=>{G.aborted||(p.value=sn)}).catch(z),on])}else await on;G.aborted||(f.value=!1)}async function ln(){var en,G;const X=(en=e.value)==null?void 0:en.id;if(!(X==null||!J.value)){R.value=!0,w.value=void 0;try{const on=await Oe(X);if(A||String((G=e.value)==null?void 0:G.id)!==String(X)||!s())return;if(String(on.id)!==String(X)||!_(on))throw new Error("Kỳ đã chốt, bị khóa hoặc đã thay đổi.");const D=await Ga(X);A||r.success(D||"Đã kiểm tra công theo kỳ.")}catch(on){A||r.error(on)}finally{await H(!0),R.value=!1}}}return Tn([()=>{var X;return(X=e.value)==null?void 0:X.id},()=>u.value==="check"],([X,en],[G])=>{!R.value&&(en||X!==G)&&H(en)}),De(()=>{A=!0,q==null||q.abort()}),{freshPeriod:m,result:p,readiness:w,errors:x,readinessError:$,loading:f,checking:R,closeReady:F,canRun:J,refresh:H,run:ln}}function Pe(e){var s;const u=(s=e[0])==null?void 0:s.toUpperCase();return u==="E"?"error":u==="W"?"warning":e==="N"?"normal":"neutral"}function je(e){var s,r;const u=[(s=e.maLoi)==null?void 0:s.trim(),(r=e.maCanhBao)==null?void 0:r.trim()];return[...new Set(u.filter(m=>{if(!m)return!1;const p=Pe(m);return p==="error"||p==="warning"}))]}function Xa(e,u=""){const s={normal:new Map,error:new Map,warning:new Map};function r(p,w,x){var _;const $=w.maNhanVien||"record:"+w.kiemTraKyCongDetailId,f=s[p];let R=f.get($);R||(R={key:$,person:w,days:new Map},f.set($,R));const q=((_=w.ngayChamCong)==null?void 0:_.slice(0,10))||"";let A=R.days.get(q);A||(A={date:q,codes:[],details:[]},R.days.set(q,A));for(const F of x)A.codes.includes(F)||A.codes.push(F);p!=="normal"&&A.details.push(w)}for(const p of e){(p.congDat===!0||p.congDat===1)&&r("normal",p,["N"]);const w=je(p).filter(x=>!u||x===u);for(const x of["error","warning"]){const $=w.filter(f=>Pe(f)===x);$.length&&r(x,p,$)}}const m=p=>[...p.values()].sort((w,x)=>{var $;return(($=w.person.hoTen)==null?void 0:$.localeCompare(x.person.hoTen||"","vi"))||w.key.localeCompare(x.key)});return{normal:m(s.normal),error:m(s.error),warning:m(s.warning)}}function Qa(e,{employee:u,date:s,code:r}){var p,w,x;const m=new Map;for(const $ of e){if(!(u.maNhanVien?$.maNhanVien===u.maNhanVien:$.kiemTraKyCongDetailId===u.kiemTraKyCongDetailId)||(((p=$.ngayChamCong)==null?void 0:p.slice(0,10))||"")!==s||!je($).includes(r))continue;const R=JSON.stringify([(w=$.maCa)==null?void 0:w.trim(),(x=$.noiDungQuyTac)==null?void 0:x.trim(),$.congDat==null?null:!!$.congDat,$.soPhutTre,$.soPhutVeSom,...[$.boSungCa,$.boSungCong,$.boSungTangCa,$.coBiTruLuong,$.chanChotCong].map(A=>A==null?null:!!A)]),q=m.get(R);q?q.copies+=1:m.set(R,{row:$,copies:1})}return[...m.values()]}const Wa={class:"monthly-toolbar"},Ja={key:0,class:"monthly-subtitle"},Za={class:"check-actions"},Ya={class:"check-workspace"},nl={"aria-label":"Lọc theo bộ phận",class:"check-departments"},el=["aria-pressed"],tl=["aria-pressed","onClick"],al=["aria-busy"],ll={class:"check-header"},ol={key:0,class:"monthly-subtitle"},il={key:1,class:"monthly-error",role:"alert"},sl={key:2,class:"monthly-error",role:"alert"},rl={key:3,class:"check-empty",role:"status"},ul={key:4,class:"check-empty"},dl={key:0,class:"monthly-metrics"},cl={class:"check-filters"},hl=["value"],gl={key:0,class:"check-empty"},pl={key:1,class:"check-scroll",role:"region","aria-label":"Bảng kết quả kiểm tra công",tabindex:"0"},ml={class:"check-grid"},vl=["datetime","title"],yl={key:1},bl={class:"check-person",scope:"row"},fl={key:0,class:"check-badge normal"},kl={key:1,class:"check-blank"},Cl={key:0,class:"check-empty"},xl={key:1,class:"check-summary"},wl=["onClick"],Tl={scope:"row"},Nl=["aria-expanded","onClick"],$l={key:0},Pl={key:0},Sl={key:0},Dl={colspan:"3",class:"check-strip-cell"},Bl=["aria-label"],Vl=["datetime"],Ll={key:1},El={class:"check-cell"},Rl=["aria-label","onClick"],Il={key:0,class:"check-drawer"},Al={class:"check-drawer-context"},Kl={class:"check-drawer-heading"},Fl={key:0},Ol={key:0,class:"check-detail-picker"},ql=["value"],Ul={class:"check-detail"},Ml={key:0},zl={class:"check-detail"},_l={key:0,class:"monthly-error",role:"alert"},Hl={class:"monthly-metrics"},Gl={key:0},jl={key:0,class:"check-codes","aria-label":"Danh sách mã chặn"},Xl={key:2},re=25,Ql=le({__name:"AttendanceCheckTab",props:{period:{},freshPeriod:{},month:{},result:{},readiness:{},readinessError:{},errors:{},departments:{},loading:{type:Boolean},checking:{type:Boolean},canRun:{type:Boolean},closeReady:{type:Boolean},periodError:{}},emits:["run","refresh"],setup(e){const u=e,s=C(""),r=C(""),m=C(""),p=C(0),w=C("normal"),x=C(!1),$=I(()=>{var S,d;return((d=(S=u.result)==null?void 0:S.chiTiet)==null?void 0:d.items)??[]}),f=I(()=>{var S;return(S=u.result)==null?void 0:S.tongHop}),R=I(()=>{const S=new Map(u.departments.map(d=>[d.code,{...d,count:0}]));for(const d of $.value){const Q=d.maBoPhan||"__unassigned",P=S.get(Q)??{code:Q,label:d.tenBoPhan||d.maBoPhan||"Chưa có bộ phận",count:0};P.count++,S.set(Q,P)}return[...S.values()].sort((d,Q)=>d.label.localeCompare(Q.label,"vi"))}),q=S=>(S||"").trim().toLocaleLowerCase("vi"),A=I(()=>$.value.filter(S=>{const d=q(r.value);return(!s.value||(S.maBoPhan||"__unassigned")===s.value)&&(!d||q(S.hoTen).includes(d)||q(S.maNhanVien).includes(d))})),_=I(()=>[...new Set($.value.flatMap(je))].sort()),F=I(()=>Xa(A.value,m.value)),J=I(()=>F.value.normal.slice(p.value,p.value+re)),H=[{tone:"error",title:"Công bất hợp lệ",symbol:"E"},{tone:"warning",title:"Công cảnh báo",symbol:"W"}],ln=Wn({error:0,warning:0}),X=Wn({error:new Set,warning:new Set}),en=I(()=>({error:F.value.error.slice(ln.error,ln.error+re),warning:F.value.warning.slice(ln.warning,ln.warning+re)}));function G(S,d){X[S].delete(d)||X[S].add(d)}function on(S){return[...S.values()].sort((d,Q)=>(d.date||"9999").localeCompare(Q.date||"9999"))}const D=I(()=>{var P;const[S,d]=u.month.split("/").map(Number),Q=new Set(rt(d,S));for(const i of $.value)Q.add(((P=i.ngayChamCong)==null?void 0:P.slice(0,10))||"");return[...Q].sort((i,y)=>i&&y?i.localeCompare(y):i?-1:y?1:0).map(i=>({date:i,label:i?i.slice(0,7)===d+"-"+String(S).padStart(2,"0")?String(Number(i.slice(8,10))):mn(i):"Chưa rõ ngày",weekend:[0,6].includes(new Date(i+"T12:00:00Z").getUTCDay())}))}),z=C(),sn=C(0),cn=I(()=>{var S;return(S=z.value)==null?void 0:S.groups[sn.value]}),vn=I(()=>{var S;return(S=z.value)!=null&&S.date?mn(z.value.date):"Chưa rõ ngày công"});function gn(S,d,Q,P){const i=Qa(P,{employee:S,date:d,code:Q});i.length&&(sn.value=0,z.value={employee:S,date:d,code:Q,groups:i})}const wn=I(()=>{var S,d;return((d=(S=u.readiness)==null?void 0:S.danhSachMaChan)==null?void 0:d.split(/[,;|\r\n]+/).map(Q=>Q.trim()).filter(Boolean))??[]});Tn([s,r,m,$],()=>{p.value=0,ln.error=0,ln.warning=0,X.error.clear(),X.warning.clear(),z.value=void 0}),Tn(()=>{var S;return(S=u.period)==null?void 0:S.id},()=>{s.value="",r.value="",m.value="",x.value=!1});const yn=[{label:"Ca",value:S=>S.maCa},{label:"Kết quả",value:S=>S.congDat==null?null:S.congDat?"Đạt":"Không đạt"},{label:"Phút đi trễ",value:S=>S.soPhutTre},{label:"Phút về sớm",value:S=>S.soPhutVeSom},{label:"Bổ sung ca",value:S=>kn(S.boSungCa)},{label:"Bổ sung công",value:S=>kn(S.boSungCong)},{label:"Bổ sung tăng ca",value:S=>kn(S.boSungTangCa)},{label:"Trừ lương",value:S=>kn(S.coBiTruLuong)},{label:"Chặn chốt",value:S=>kn(S.chanChotCong)}],kn=S=>S==null?null:S?"Có":"Không";return(S,d)=>{var Q,P;return a(),l(E,null,[n("div",Wa,[n("div",null,[n("h2",null,"Kiểm tra công tháng "+t(e.month),1),e.period?(a(),l("p",Ja,"Kỳ "+t(e.period.maKy),1)):B("",!0)]),n("div",Za,[K(Z,{label:"Tải lại",icon:"pi pi-refresh",severity:"secondary",text:"",disabled:e.loading||e.checking,onClick:d[0]||(d[0]=i=>S.$emit("refresh"))},null,8,["disabled"]),K(Z,{label:"Kiểm tra công",icon:"pi pi-search",loading:e.checking,disabled:!e.canRun,onClick:d[1]||(d[1]=i=>S.$emit("run"))},null,8,["loading","disabled"])])]),n("div",Ya,[n("aside",nl,[d[13]||(d[13]=n("h3",null,"Bộ phận",-1)),n("button",{type:"button","aria-pressed":!s.value,onClick:d[2]||(d[2]=i=>s.value="")},[d[12]||(d[12]=n("span",null,"Tất cả bộ phận",-1)),n("small",null,t(v(Bn)($.value.length)),1)],8,el),(a(!0),l(E,null,M(R.value,i=>(a(),l("button",{key:i.code,type:"button","aria-pressed":s.value===i.code,onClick:y=>s.value=i.code},[n("span",null,t(i.label),1),n("small",null,t(v(Bn)(i.count)),1)],8,tl))),128))]),n("section",{class:"check-results","aria-label":"Kết quả kiểm tra công","aria-busy":e.loading||e.checking},[n("div",ll,[n("p",{role:"status",class:dn(["check-status",{ready:e.closeReady}])},t(e.closeReady?"Sẵn sàng chốt công":e.loading||e.checking?"Đang xác minh điều kiện chốt":((Q=e.readiness)==null?void 0:Q.lyDo)||"Chưa đủ điều kiện chốt công"),3),K(Z,{label:"Điều kiện chốt công",icon:"pi pi-list-check",outlined:"",severity:"secondary",disabled:!e.period||e.loading||e.checking,onClick:d[3]||(d[3]=i=>x.value=!0)},null,8,["disabled"])]),(P=e.freshPeriod)!=null&&P.ngayChot?(a(),l("p",ol," Đã chốt ngày "+t(v(mn)(e.freshPeriod.ngayChot))+". ",1)):B("",!0),e.periodError?(a(),l("p",il,t(e.periodError),1)):B("",!0),(a(!0),l(E,null,M(e.errors,(i,y)=>(a(),l("p",{key:y,class:"monthly-error",role:"alert"},t(i),1))),128)),e.readinessError?(a(),l("p",sl,t(e.readinessError),1)):B("",!0),e.loading||e.checking?(a(),l("p",rl,t(e.checking?"Đang kiểm tra công theo kỳ…":"Đang tải kết quả kiểm tra…"),1)):e.period?(a(),l(E,{key:5},[f.value?(a(),l("dl",dl,[n("div",null,[d[14]||(d[14]=n("dt",null,"Nhân viên",-1)),n("dd",null,t(v(Bn)(f.value.tongSoNhanVien)),1)]),n("div",null,[d[15]||(d[15]=n("dt",null,"Công đạt / Không đạt",-1)),n("dd",null,t(v(Bn)(f.value.soCongDat??f.value.tongCongDat))+" / "+t(v(Bn)(f.value.soCongKhongDat??f.value.tongCongKhongDat)),1)]),n("div",null,[d[16]||(d[16]=n("dt",null,"Cần bổ sung công",-1)),n("dd",null,t(v(Bn)(f.value.soCongCanBoSung)),1)]),n("div",null,[d[17]||(d[17]=n("dt",null,"Cần bổ sung tăng ca",-1)),n("dd",null,t(v(Bn)(f.value.soCongCanBoSungTangCa)),1)]),n("div",null,[d[18]||(d[18]=n("dt",null,"Cần ghi nhận phép",-1)),n("dd",null,t(v(Bn)(f.value.soCongCanLogPhep)),1)])])):B("",!0),n("div",cl,[n("label",null,[d[19]||(d[19]=V("Nhân viên",-1)),hn(n("input",{"onUpdate:modelValue":d[4]||(d[4]=i=>r.value=i),type:"search",placeholder:"Nhập mã hoặc họ tên"},null,512),[[An,r.value]])]),n("label",null,[d[21]||(d[21]=V("Mã lỗi / cảnh báo",-1)),hn(n("select",{"onUpdate:modelValue":d[5]||(d[5]=i=>m.value=i)},[d[20]||(d[20]=n("option",{value:""},"Tất cả mã",-1)),(a(!0),l(E,null,M(_.value,i=>(a(),l("option",{key:i,value:i},t(i),9,hl))),128))],512),[[Pn,m.value]])])]),K(v(tt),{value:w.value,"onUpdate:value":d[7]||(d[7]=i=>w.value=i),class:"check-result-tabs",scrollable:"",lazy:""},{default:nn(()=>[K(v(at),{"aria-label":"Nhóm kết quả kiểm tra công"},{default:nn(()=>[K(v(Ue),{value:"normal"},{default:nn(()=>[...d[22]||(d[22]=[n("span",{class:"check-badge normal"},"N",-1),V(" Công hợp lệ",-1)])]),_:1}),(a(),l(E,null,M(H,i=>K(v(Ue),{key:i.tone,value:i.tone},{default:nn(()=>[n("span",{class:dn(["check-badge",i.tone])},t(i.symbol),3),V(" "+t(i.title),1)]),_:2},1032,["value"])),64))]),_:1}),K(v(lt),null,{default:nn(()=>[K(v(ve),{value:"normal",class:"check-group"},{default:nn(()=>[F.value.normal.length?(a(),l("div",pl,[n("table",ml,[n("thead",null,[n("tr",null,[d[23]||(d[23]=n("th",{class:"check-person",scope:"col"},"Thông tin nhân viên",-1)),(a(!0),l(E,null,M(D.value,i=>(a(),l("th",{key:i.date,scope:"col",class:dn({weekend:i.weekend})},[i.date?(a(),l("time",{key:0,datetime:i.date,title:v(mn)(i.date)},t(i.label),9,vl)):(a(),l("span",yl,t(i.label),1))],2))),128))])]),n("tbody",null,[(a(!0),l(E,null,M(J.value,i=>(a(),l("tr",{key:i.key},[n("th",bl,[n("strong",null,t(i.person.hoTen||i.person.maNhanVien||"Chưa rõ nhân viên"),1),n("small",null,t([i.person.maNhanVien,i.person.tenBoPhan||i.person.maBoPhan].filter(Boolean).join(" · ")),1)]),(a(!0),l(E,null,M(D.value,y=>(a(),l("td",{key:y.date,class:dn({weekend:y.weekend})},[i.days.has(y.date)?(a(),l("span",fl,"N")):(a(),l("span",kl,"—"))],2))),128))]))),128))])])])):(a(),l("p",gl," Không có công hợp lệ theo bộ lọc nhân viên và bộ phận. ")),F.value.normal.length>re?(a(),$n(v(Fe),{key:2,first:p.value,"onUpdate:first":d[6]||(d[6]=i=>p.value=i),rows:re,"total-records":F.value.normal.length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","total-records"])):B("",!0)]),_:1}),(a(),l(E,null,M(H,i=>K(v(ve),{key:i.tone,value:i.tone,class:"check-group"},{default:nn(()=>[F.value[i.tone].length?(a(),l("table",xl,[d[24]||(d[24]=n("thead",null,[n("tr",null,[n("th",{scope:"col"},"Nhân viên"),n("th",{scope:"col"},"Bộ phận"),n("th",{scope:"col"},"Tổng ngày công")])],-1)),n("tbody",null,[(a(!0),l(E,null,M(en.value[i.tone],y=>(a(),l(E,{key:y.key},[n("tr",{class:"check-summary-row",onClick:k=>G(i.tone,y.key)},[n("th",Tl,[n("button",{type:"button",class:"check-expand","aria-expanded":X[i.tone].has(y.key),onClick:te(k=>G(i.tone,y.key),["stop"])},[n("i",{class:dn(X[i.tone].has(y.key)?"pi pi-chevron-down":"pi pi-chevron-right"),"aria-hidden":"true"},null,2),n("span",null,[V(t(y.person.hoTen||y.person.maNhanVien||"Chưa rõ nhân viên")+" ",1),y.person.hoTen&&y.person.maNhanVien?(a(),l("small",$l,t(y.person.maNhanVien),1)):B("",!0)])],8,Nl)]),n("td",null,t(y.person.tenBoPhan||y.person.maBoPhan||"—"),1),n("td",null,[n("strong",null,t(v(Bn)(y.days.size-Number(y.days.has("")))),1),y.days.has("")?(a(),l("small",Pl,"Có bản ghi chưa rõ ngày")):B("",!0)])],8,wl),X[i.tone].has(y.key)?(a(),l("tr",Sl,[n("td",Dl,[n("div",{class:"check-issue-strip",role:"group","aria-label":i.title+" theo ngày"},[(a(!0),l(E,null,M(on(y.days),k=>(a(),l("div",{key:k.date,class:"check-issue-day"},[k.date?(a(),l("time",{key:0,datetime:k.date},t(v(mn)(k.date)),9,Vl)):(a(),l("span",Ll,"Chưa rõ ngày")),n("div",El,[(a(!0),l(E,null,M(k.codes,W=>(a(),l("button",{key:W,type:"button",class:dn(["check-badge check-code-button",i.tone]),"aria-label":W+" · "+(k.date?v(mn)(k.date):"Chưa rõ ngày")+" · "+(y.person.maNhanVien||y.person.hoTen),onClick:O=>gn(y.person,k.date,W,k.details)},t(W),11,Rl))),128))])]))),128))],8,Bl)])])):B("",!0)],64))),128))])])):(a(),l("p",Cl," Không có kết quả theo bộ lọc. ")),F.value[i.tone].length>re?(a(),$n(v(Fe),{key:2,first:ln[i.tone],"onUpdate:first":y=>ln[i.tone]=y,rows:re,"total-records":F.value[i.tone].length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","onUpdate:first","total-records"])):B("",!0)]),_:2},1032,["value"])),64))]),_:1})]),_:1},8,["value"])],64)):(a(),l("p",ul,"Chọn kỳ chấm công để xem kết quả kiểm tra."))],8,al)]),K(v(nt),{visible:!!z.value,modal:"",header:"Chi tiết kiểm tra công",position:"right",style:{width:"min(600px, 100vw)"},"onUpdate:visible":d[9]||(d[9]=i=>z.value=void 0)},{default:nn(()=>{var i;return[z.value&&cn.value?(a(),l("div",Il,[n("header",Al,[n("div",Kl,[n("div",null,[n("h3",null,t(z.value.employee.hoTen||z.value.employee.maNhanVien||"Nhân viên"),1),z.value.employee.tenBoPhan||z.value.employee.maBoPhan?(a(),l("p",Fl,t(z.value.employee.tenBoPhan||z.value.employee.maBoPhan),1)):B("",!0)]),n("span",{class:dn(["check-badge",v(Pe)(z.value.code)])},t(z.value.code),3)]),n("dl",null,[n("div",null,[d[25]||(d[25]=n("dt",null,"Mã nhân viên",-1)),n("dd",null,t(z.value.employee.maNhanVien||"—"),1)]),n("div",null,[d[26]||(d[26]=n("dt",null,"Ngày công",-1)),n("dd",null,t(vn.value),1)]),n("div",null,[d[27]||(d[27]=n("dt",null,"Loại",-1)),n("dd",null,t(v(Pe)(z.value.code)==="error"?"Công bất hợp lệ":"Công cảnh báo"),1)])])]),z.value.groups.length>1?(a(),l("label",Ol,[d[28]||(d[28]=V(" Bản ghi liên quan ",-1)),hn(n("select",{"onUpdate:modelValue":d[8]||(d[8]=y=>sn.value=y)},[(a(!0),l(E,null,M(z.value.groups,(y,k)=>(a(),l("option",{key:k,value:k}," Bản ghi "+t(k+1)+t(y.row.maCa?" · Ca "+y.row.maCa:""),9,ql))),128))],512),[[Pn,sn.value,void 0,{number:!0}]])])):B("",!0),n("section",Ul,[d[29]||(d[29]=n("h4",null,"Nội dung kiểm tra",-1)),n("p",null,t(((i=cn.value.row.noiDungQuyTac)==null?void 0:i.trim())||"Chưa có mô tả cho mã này."),1),cn.value.copies>1?(a(),l("small",Ml,"Đã gộp "+t(cn.value.copies)+" bản ghi có cùng nội dung.",1)):B("",!0)]),n("section",zl,[d[30]||(d[30]=n("h4",null,"Thông tin công",-1)),n("dl",null,[(a(),l(E,null,M(yn,y=>n("div",{key:y.label},[n("dt",null,t(y.label),1),n("dd",null,t(y.value(cn.value.row)??"—"),1)])),64))])])])):B("",!0)]}),_:1},8,["visible"]),K(v(Qn),{visible:x.value,"onUpdate:visible":d[11]||(d[11]=i=>x.value=i),modal:"",header:"Điều kiện chốt công",draggable:!1,style:{width:"min(600px, 94vw)"}},{footer:nn(()=>[K(Z,{label:"Đóng",severity:"secondary",outlined:"",onClick:d[10]||(d[10]=i=>x.value=!1)})]),default:nn(()=>[e.readinessError?(a(),l("p",_l,t(e.readinessError),1)):e.readiness?(a(),l(E,{key:1},[n("p",{class:dn(["check-status",{ready:e.closeReady}])},t(e.readiness.lyDo||(e.closeReady?"Kỳ đủ điều kiện chốt công.":"Kỳ chưa đủ điều kiện chốt công.")),3),n("dl",Hl,[n("div",null,[d[31]||(d[31]=n("dt",null,"Dòng bị chặn",-1)),n("dd",null,t(v(Bn)(e.readiness.soDongBiChan)),1)]),n("div",null,[d[32]||(d[32]=n("dt",null,"Phân ca thiếu công",-1)),n("dd",null,t(v(Bn)(e.readiness.soPhanCaThieuCong)),1)]),e.readiness.maLyDo?(a(),l("div",Gl,[d[33]||(d[33]=n("dt",null,"Mã lý do",-1)),n("dd",null,t(e.readiness.maLyDo),1)])):B("",!0)]),wn.value.length?(a(),l("ul",jl,[(a(!0),l(E,null,M(wn.value,i=>(a(),l("li",{key:i},t(i),1))),128))])):B("",!0)],64)):(a(),l("p",Xl,"Chưa có thông tin điều kiện chốt công."))]),_:1},8,["visible"])],64)}}}),Wl=Be(Ql,[["__scopeId","data-v-57eb4ed0"]]),Jl={class:"attendance-calendar"},Zl={class:"monthly-table-scroll"},Yl={class:"month-grid","aria-label":"Lịch chấm công tháng"},no=["onContextmenu"],eo={class:"day-top"},to=["datetime"],ao=["aria-label","onClick"],lo=["aria-label","onClick"],oo={key:1,class:"day-body"},io={key:0,class:"outside-days"},so={class:"outside-grid"},ro=["onContextmenu"],uo={class:"day-top"},co=["datetime"],ho=["aria-label","onClick"],go=["onClick"],po={key:1,class:"day-body"},mo={class:"monthly-legend","aria-label":"Chú giải trạng thái"},vo=le({__name:"AttendanceCalendar",props:{rows:{},year:{},month:{},readonly:{type:Boolean,default:!1}},emits:["menu","detail"],setup(e,{emit:u}){const s=e,r=u,m=I(()=>Ut(s.rows)),p=I(()=>st(s.year,s.month)),w=I(()=>Array.from({length:p.value.length/7},(A,_)=>p.value.slice(_*7,_*7+7))),x=I(()=>String(s.year).padStart(4,"0")+"-"+String(s.month).padStart(2,"0")),$=I(()=>s.rows.filter(A=>!ae(A.ngayChamCong).startsWith(x.value)).sort((A,_)=>A.ngayChamCong.localeCompare(_.ngayChamCong)));function f(A,_){s.readonly||!A||!In(A).abnormal||(_.preventDefault(),r("menu",A,_))}function R(A){!s.readonly&&A&&!In(A).abnormal&&r("detail",A)}function q(A){const _=In(A);return{background:_.bg,color:_.text,borderColor:_.border}}return(A,_)=>(a(),l("div",Jl,[n("div",Zl,[n("table",Yl,[n("thead",null,[n("tr",null,[(a(),l(E,null,M(["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"],F=>n("th",{key:F,scope:"col"},t(F),1)),64))])]),n("tbody",null,[(a(!0),l(E,null,M(w.value,(F,J)=>(a(),l("tr",{key:J},[(a(!0),l(E,null,M(F,(H,ln)=>{var X,en;return a(),l("td",{key:H||ln,class:dn({"empty-calendar-cell":!H})},[H?(a(),l("div",{key:0,class:"calendar-day",style:xe(q(m.value.get(H))),onContextmenu:G=>f(m.value.get(H),G)},[n("div",eo,[n("time",{datetime:H,class:dn({weekend:ln>4})},t(Number(H.slice(-2))),11,to),!e.readonly&&m.value.has(H)&&v(In)(m.value.get(H)).abnormal?(a(),l("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+v(mn)(H),onClick:te(G=>r("menu",m.value.get(H),G),["stop"])}," ••• ",8,ao)):B("",!0)]),!e.readonly&&m.value.has(H)&&!v(In)(m.value.get(H)).abnormal?(a(),l("button",{key:0,type:"button",class:"day-body","aria-label":"Xem công ngày "+v(mn)(H),onClick:G=>R(m.value.get(H))},[n("strong",null,t(((X=m.value.get(H))==null?void 0:X.hienThiCa)||"—"),1),n("span",null,t(v(In)(m.value.get(H)).label),1)],8,lo)):(a(),l("div",oo,[n("strong",null,t(((en=m.value.get(H))==null?void 0:en.hienThiCa)||"—"),1),n("span",null,t(v(In)(m.value.get(H)).label),1)]))],44,no)):B("",!0)],2)}),128))]))),128))])])]),$.value.length?(a(),l("section",io,[_[0]||(_[0]=n("h3",null,"Ngày ngoài tháng thuộc kỳ công",-1)),n("div",so,[(a(!0),l(E,null,M($.value,F=>(a(),l("div",{key:F.ngayChamCong,class:"calendar-day",style:xe(q(F)),onContextmenu:J=>f(F,J)},[n("div",uo,[n("time",{datetime:v(ae)(F.ngayChamCong)},t(v(mn)(F.ngayChamCong)),9,co),!e.readonly&&v(In)(F).abnormal?(a(),l("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+v(mn)(F.ngayChamCong),onClick:J=>r("menu",F,J)}," ••• ",8,ho)):B("",!0)]),!e.readonly&&!v(In)(F).abnormal?(a(),l("button",{key:0,class:"day-body",type:"button",onClick:J=>R(F)},[n("strong",null,t(F.hienThiCa||"—"),1),n("span",null,t(v(In)(F).label),1)],8,go)):(a(),l("div",po,[n("strong",null,t(F.hienThiCa||"—"),1),n("span",null,t(v(In)(F).label),1)]))],44,ro))),128))])])):B("",!0),n("div",mo,[(a(!0),l(E,null,M(v(ue),(F,J)=>(a(),l("span",{key:J},[n("i",{style:xe({background:F.bg,borderColor:F.border}),"aria-hidden":"true"},null,4),V(t(F.label),1)]))),128)),_[1]||(_[1]=n("span",null,[n("i",{"aria-hidden":"true"}),V("Chưa có dữ liệu")],-1))])]))}});function dt(e){if((e==null?void 0:e.isResults)!==!0||e.data==null)throw new Error((e==null?void 0:e.message)||"Không nhận được dữ liệu chấm công hợp lệ.");return e.data}const ct="maNhanVien ho tenDem ten maBoPhan tenBoPhan",ht="thang nam tuNgay denNgay trangThai ngayChot",yo=ct+" "+ht+" id kyChamCongId email soDienThoai ngaySinh gioiTinh maChucVu tenChucVu ngayKhoa nguoiKhoa nguoiChot soNgayCongChuan soNgayCongThucTe soNgayDiMuon soNgayVeSom soPhutDiMuon soPhutVeSom soPhutQuaDem soNgayNghi soPhutTangCa soNgayTangCa soNgayNghiHuongLuong soNgayNghiKhongHuongLuong soNgayNghiChinhSach soNgayNghiBu tongSoNgayHuongLuong",bo=ct+" "+ht+" maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong";function Ve(e){if(!Number.isInteger(e.thang)||e.thang<1||e.thang>12||!Number.isInteger(e.nam)||e.nam<100||e.nam>9998)throw new Error("Tháng hoặc năm không hợp lệ.")}async function fo(e){Ve(e);const u=new URL("/api/bang-cham-cong/export-excel",new URL("https://hrmsapi-crc3crfdegesbper.westus3-01.azurewebsites.net/graphql",window.location.origin));u.searchParams.set("thang",String(e.thang)),u.searchParams.set("nam",String(e.nam)),e.maNhanVien&&u.searchParams.set("manhanvien",e.maNhanVien),e.maBoPhan&&u.searchParams.set("mabophan",e.maBoPhan);const s=`BangChamCong_${e.nam}_${String(e.thang).padStart(2,"0")}.xlsx`;return yt(async()=>{var R,q;const r=await fetch(u,{method:"GET",credentials:"include",headers:{Authorization:`Bearer ${bt.get()}`,Accept:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});if(r.status===401)throw new ft(401);const m=r.headers.get("content-type")||"";if(!r.ok||m.toLowerCase().includes("json")){const A=await r.json().catch(()=>null);throw new Error((A==null?void 0:A.message)||(A==null?void 0:A.detail)||(A==null?void 0:A.title)||`Không thể xuất Excel (HTTP ${r.status}).`)}const p=await r.blob();if(!p.size)throw new Error("Máy chủ trả về tệp Excel trống.");const w=r.headers.get("content-disposition")||"",x=(R=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec(w))==null?void 0:R[1],$=/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(w);let f=($==null?void 0:$[1])||((q=$==null?void 0:$[2])==null?void 0:q.trim())||s;if(x)try{f=decodeURIComponent(x.trim())}catch{}return f=f.replace(/[/\\]/g,"_"),{blob:p,filename:f}})}function gt(e){return Ve(e),"thang:"+e.thang+",nam:"+e.nam+",maBoPhan:"+JSON.stringify(e.maBoPhan||null)}async function ko(e,u){const{data:s}=await Un.query({query:Vn("query BangCongThang { bangCongThang("+gt(e)+",kyChamCongId:"+(u===void 0?"null":Kn(u))+",maNhanVien:"+JSON.stringify(e.maNhanVien)+"){isResults message data{"+yo+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),r=dt(s==null?void 0:s.bangCongThang);if(!Array.isArray(r))throw new Error("Báo cáo tháng không đúng định dạng.");return r.filter(Boolean)}async function Co(e){const{data:u}=await Un.query({query:Vn("query BangTongHopNgay { bangTongHopNgay("+gt(e)+",maNhanVien:"+JSON.stringify(e.maNhanVien)+"){isResults message data{"+bo+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),s=dt(u==null?void 0:u.bangTongHopNgay);if(!Array.isArray(s))throw new Error("Công ngày không đúng định dạng.");const r=s.filter(Boolean);return _t(r,e.maNhanVien),r}async function pt(e,u){let s;if(u===void 0){const r=await He({nam:e.nam,thang:e.thang,trangThai:null});if(r.length!==1)throw new Error("Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.");[s]=r}else if(s=await Oe(u),Kn(s.id)!==Kn(u)||s.nam!==e.nam||s.thang!==e.thang)throw new Error("Kỳ chấm công không khớp với tháng đã chọn.");if(s.ngayChot!=null)throw new Error("Kỳ đã chốt công, không thể tính lại.");if(s.trangThai!=="O")throw new Error("Chỉ tính công khi kỳ đang mở.");return s}async function xo(e,u){if(!Se().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const s={...u.filter};if(Ve(s),s.maBoPhan&&!s.maNhanVien)throw new Error("Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.");const r=await pt(s,u.periodId),m=e==="day"&&u.day?ae(u.day.ngayChamCong):void 0;return{kind:e,context:{filter:s,periodId:u.periodId},periodId:Kn(r.id),date:m,scope:["Kỳ: "+(r.maKy||s.thang+"/"+s.nam),m?"Ngày: "+mn(m):"Phạm vi: toàn kỳ đã chọn","Nhân viên: "+(s.maNhanVien?s.maNhanVien:"tất cả"),...s.maNhanVien?[]:["Bộ phận: tất cả"]]}}async function wo(e){if(!Se().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const u=await pt(e.context.filter,e.context.periodId);if(Kn(u.id)!==e.periodId)throw new Error("Kỳ công đã thay đổi.");if(e.kind==="day"){const s=e.date;if(!s||s<ae(u.tuNgay)||s>ae(u.denNgay))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return Te(e.periodId,{kind:"day",date:s})}return e.kind==="month"?Te(e.periodId,{kind:"month",year:e.context.filter.nam,month:e.context.filter.thang,employeeCode:e.context.filter.maNhanVien}):Te(e.periodId,{kind:"batch"})}const To=`.monthly-page {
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
`,No=["aria-busy"],$o={class:"monthly-heading"},Po={key:0,class:"monthly-actions"},So=["disabled"],Do=["value"],Bo=["disabled"],Vo={key:0},Lo=["disabled"],Eo=["value"],Ro={key:1,class:"employee-filter"},Io={key:0,class:"monthly-error",role:"alert"},Ao={key:1,class:"monthly-error",role:"alert"},Ko={key:2,class:"monthly-error",role:"alert"},Fo={key:3,class:"monthly-period-choice"},Oo=["value","disabled"],qo=["value"],Uo={key:4,class:"monthly-notice",role:"status"},Mo=["disabled"],zo={key:5,class:"monthly-notice",role:"status"},_o={key:0,class:"monthly-loading",role:"status"},Ho={key:1,class:"monthly-empty"},Go={class:"monthly-error",role:"alert"},jo={key:2},Xo={class:"monthly-toolbar"},Qo={class:"monthly-subtitle"},Wo={class:"monthly-columns"},Jo={class:"monthly-column-options"},Zo=["onUpdate:modelValue"],Yo={class:"monthly-table-scroll monthly-summary-scroll",role:"region","aria-label":"Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},ni={class:"monthly-summary"},ei=["onClick"],ti={key:0,class:"monthly-excel-empty"},ai=["colspan"],li={key:3,class:"monthly-empty"},oi={class:"monthly-toolbar"},ii={class:"monthly-workflow"},si={key:0,class:"monthly-error",role:"alert"},ri={key:1,class:"monthly-empty",role:"status"},ui={key:2,class:"monthly-error",role:"alert"},di={key:3,class:"monthly-notice",role:"status"},ci={class:"monthly-metrics"},hi={key:0},gi={key:1},pi={class:"monthly-close-actions"},mi={key:0,role:"status"},vi={key:1,role:"status"},yi={key:2,role:"status"},bi={key:3,role:"status"},fi={key:5,class:"monthly-empty"},ki={key:0},Ci=["disabled"],xi={key:0,class:"monthly-empty",role:"status"},wi={key:1,class:"monthly-error",role:"alert"},Ti={key:0},Ni={key:0,role:"status"},$i={key:1,class:"monthly-error",role:"alert"},Pi=["disabled"],Si=le({__name:"MonthlyAttendancePage",setup(e){const u=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=Wn({thang:Number(u.find(T=>T.type==="month").value),nam:Number(u.find(T=>T.type==="year").value),maBoPhan:null,maNhanVien:null}),r=C({...s}),m=C(!1),p=C(""),w=ze(),x=[{value:"attendance",label:"Bảng chấm công tháng",icon:"pi pi-table"},{value:"check",label:"Kiểm tra công",icon:"pi pi-search"},{value:"close",label:"Chốt công",icon:"pi pi-lock"}],$=()=>w.query.tab==="check"||w.query.tab==="close"?w.query.tab:"attendance",f=C($()==="close"?"check":$()),R=I(()=>f.value==="attendance"?"summary":null);Tn(()=>w.query.tab,()=>{const T=$();f.value=T==="close"&&!Sn.value?"check":T});const q=Se(),A=ot(),_=I(()=>q.can("attendance","update")),F=C([]),J=C(""),H=C(!1),ln=I(()=>[...new Map(F.value.filter(T=>T.maBoPhan).map(T=>[T.maBoPhan,{code:T.maBoPhan,label:T.tenBoPhan||T.maBoPhan}])).values()].sort((T,c)=>T.label.localeCompare(c.label,"vi"))),X=I(()=>F.value.filter(T=>!s.maBoPhan||T.maBoPhan===s.maBoPhan).map(T=>({...T,label:T.maNhanVien+" · "+Ke(T)}))),en=C([]),G=C(!1),on=C(""),D=C(null),z=C([]),sn=C(""),cn=C(!1),vn=C(""),gn=I(()=>en.value.filter(T=>!r.value.maNhanVien||T.maNhanVien===r.value.maNhanVien)),wn=Wn(Mt.map(T=>({...T}))),yn=I(()=>wn.filter(T=>T.visible)),kn=I(()=>String(r.value.thang).padStart(2,"0")+"/"+r.value.nam),S=Nt(),d=C(!1),Q=C(!1),P=C(!1),i=C(""),y=C(""),k=I(()=>s.nam!==r.value.nam||s.thang!==r.value.thang),W=I(()=>{var T;return S.canClose.value&&!k.value&&!cn.value&&((T=D.value)==null?void 0:T.trangThai)==="O"&&D.value.ngayChot==null&&Sn.value}),{freshPeriod:O,result:N,readiness:U,errors:Mn,readinessError:pn,loading:zn,checking:Cn,closeReady:Sn,canRun:ye,refresh:Le,run:Ee}=ja(D,f,()=>_.value&&!k.value&&!Y.value&&!rn.value&&!d.value);Tn([Sn,zn,cn,d],([T,c,b,tn])=>{!T&&f.value==="close"&&!tn&&!c&&!b&&(Q.value=!1,f.value="check")});const de=T=>T?new Date(T).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"}):"—",Y=C(!1),rn=C(!1),_n=C(""),Hn=I(()=>_.value?k.value||s.maNhanVien!==r.value.maNhanVien||s.maBoPhan!==r.value.maBoPhan?"Áp dụng bộ lọc trước khi chấm công.":cn.value?"Đang tải kỳ chấm công…":D.value?D.value.ngayChot!=null||["C","L"].includes(D.value.trangThai)?"Kỳ đã chốt hoặc khóa, không thể tính lại.":D.value.trangThai!=="O"?"Chỉ tính công khi kỳ đang mở.":r.value.maBoPhan&&!r.value.maNhanVien?"Chọn một nhân viên hoặc bỏ bộ lọc bộ phận để chấm công toàn kỳ.":"":"Cần có kỳ chấm công cho tháng đã chọn.":"Bạn không có quyền chấm công tháng."),Nn=C(!1),Jn=C(!1),Zn=C(""),Ln=C([]),Gn=C(),bn=C({...r.value}),oe=C(),Dn=C(!1),Fn=C(),ie=C(""),Yn=C(!1);let On=0,jn=0,Xn=0,an=!1;const ne=new Set;async function be(){H.value=!0,J.value="";try{const T=await Vt.list(null);an||(F.value=T.map(c=>({maNhanVien:c.maNhanVien,ho:c.ho,tenDem:c.tenDem,ten:c.ten,hoTen:c.hoTen,maBoPhan:c.maBoPhan,tenBoPhan:c.tenBoPhan})))}catch(T){an||(J.value=fn(T))}finally{an||(H.value=!1)}}async function ge(){const T=++jn,c=D.value&&D.value.nam===r.value.nam&&D.value.thang===r.value.thang?String(D.value.id):null;D.value=null,z.value=[],sn.value="",cn.value=!0;try{const b=await He({nam:r.value.nam,thang:r.value.thang,trangThai:null});if(T!==jn||an)return;z.value=b,D.value=b.find(tn=>String(tn.id)===c)??(b.length===1?b[0]:null),b.length||(sn.value="Chưa có kỳ chấm công cho tháng này.")}catch(b){T===jn&&!an&&(sn.value=fn(b))}finally{T===jn&&!an&&(cn.value=!1)}}function Re(){!W.value||Y.value||rn.value||d.value||(i.value="",P.value=!1,Q.value=!0)}async function pe(){const T=D.value;if(!(!T||!W.value||!Q.value||!P.value||Y.value||rn.value||d.value)){d.value=!0,i.value="";try{if(U.value=await ut(String(T.id)),an)return;if(!W.value)throw new Error(U.value.lyDo||"Kỳ chưa đủ điều kiện chốt công.");const c=await Tt(T.id,"close","O");if(an)return;D.value=c,Q.value=!1,_n.value="Đã chốt kỳ chấm công "+T.maKy+".",vn.value=""}catch(c){if(an)return;Q.value=!1,i.value=fn(c),A.error(c),U.value=void 0,P.value=!1,vn.value="",await ge()}finally{an||(d.value=!1)}}}kt(()=>!d.value&&!Y.value&&!Cn.value),Ct(()=>!d.value&&!Y.value&&!Cn.value);async function h(){const T=ge();R.value==="summary"&&await g(),await T,!an&&!cn.value&&R.value==="summary"&&await g()}function o(T){if(Y.value||rn.value||d.value||Cn.value||k.value)return;const c=T.target.value;D.value=z.value.find(b=>String(b.id)===c)??null,_n.value="",i.value="",R.value==="summary"&&g()}async function g(T=!1){var me;const c=++On,b={...r.value},tn=R.value;if(on.value="",!tn){G.value=!1;return}const Rn=(me=D.value)==null?void 0:me.id;if(tn==="summary"&&Rn===void 0){en.value=[],vn.value="",G.value=!1;return}const se=JSON.stringify([b,Rn]);if(!T&&vn.value===se){G.value=!1;return}G.value=!0;try{const Ie=await ko(b,Rn);c===On&&!an&&(en.value=Ie,vn.value=se)}catch(Ie){c===On&&!an&&(on.value=fn(Ie),en.value=[],vn.value="")}finally{c===On&&!an&&(G.value=!1)}}function L(){if(!(Y.value||rn.value||d.value||Cn.value)){y.value="";try{const T=f.value!=="attendance",c=T?{...r.value,nam:s.nam,thang:s.thang}:{...s};if(Ve(c),!T&&c.maNhanVien&&!X.value.some(b=>b.maNhanVien===c.maNhanVien))throw new Error("Nhân viên không thuộc bộ phận đã chọn.");r.value=c,i.value="",p.value="",vn.value="",Nn.value=!1,_n.value="",h()}catch(T){y.value=fn(T)}}}async function j(){if(!(m.value||Y.value||rn.value)){m.value=!0,p.value="";try{const{blob:T,filename:c}=await fo({...r.value});if(an)return;const b=URL.createObjectURL(T),tn=document.createElement("a");tn.href=b,tn.download=c,document.body.append(tn);try{tn.click()}finally{tn.remove(),setTimeout(()=>URL.revokeObjectURL(b),1e3)}}catch(T){an||(p.value=fn(T))}finally{an||(m.value=!1)}}}Tn(()=>s.maBoPhan,()=>{s.maNhanVien&&!X.value.some(T=>T.maNhanVien===s.maNhanVien)&&(s.maNhanVien=null)}),Tn(R,()=>{g()}),Tn(f,()=>{y.value=""});async function un(T){const c=++Xn;Gn.value=T,bn.value={...r.value,maNhanVien:T.maNhanVien},Nn.value=!0,Jn.value=!0,Zn.value="",Ln.value=[];try{const b=await Co({...bn.value});c===Xn&&!an&&(Ln.value=b)}catch(b){c===Xn&&!an&&(Zn.value=fn(b))}finally{c===Xn&&!an&&(Jn.value=!1)}}Tn(Nn,T=>{T||++Xn});async function En(){if(!oe.value||Jn.value||Zn.value||!Ln.value.length)return;const T=document.createElement("iframe");T.title="Bản in phiếu chấm công",T.style.cssText="position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;",document.body.append(T),ne.add(T);const c=T.contentDocument,b=T.contentWindow;if(!c||!b){T.remove(),ne.delete(T);return}c.open(),c.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>'),c.close();const tn=c.createElement("style");tn.textContent=To,c.head.append(tn),c.body.append(c.importNode(oe.value,!0));const Rn=()=>{T.remove(),ne.delete(T)};b.addEventListener("afterprint",Rn,{once:!0});try{if(await c.fonts.ready,an){Rn();return}b.focus(),b.print()}catch(se){_n.value="Không mở được hộp thoại in: "+fn(se),Rn()}setTimeout(Rn,6e4)}async function qn(){const T=D.value;if(!(!T||Hn.value||Y.value||rn.value||d.value)){Fn.value=void 0,Yn.value=!1,ie.value="",Dn.value=!0,rn.value=!0;try{const c=await xo("month",{filter:{...r.value},periodId:T.id});an||(Fn.value=c)}catch(c){an||(ie.value=fn(c),h())}finally{an||(rn.value=!1)}}}async function ee(){var b;const T=D.value,c=Fn.value;if(!(!Dn.value||!c||!T||String(T.id)!==c.periodId||Hn.value||d.value||Y.value||rn.value||!Yn.value)){Y.value=!0;try{const tn=await wo(c);if(an)return;tn.isResults?A.success(tn.message):A.error(tn.message)}catch(tn){an||A.error(tn)}finally{an||(Dn.value=!1,vn.value="",await g(!0),await ge(),!an&&String((b=D.value)==null?void 0:b.id)!==c.periodId&&await g(),Y.value=!1)}}}return _e(()=>{be(),h()}),De(()=>{an=!0,++On,++Xn,++jn,ne.forEach(T=>T.remove())}),(T,c)=>(a(),l("section",{class:"monthly-page","aria-busy":Y.value||d.value},[n("header",$o,[n("div",null,[c[15]||(c[15]=n("h1",null,"Bảng chấm công tháng",-1)),n("p",null,[V(" Tháng "+t(kn.value),1),D.value?(a(),l(E,{key:0},[V(" · "+t(v(qe)[D.value.trangThai]||D.value.trangThai)+" · "+t(v(mn)(D.value.tuNgay))+" – "+t(v(mn)(D.value.denNgay)),1),D.value.ngayChot?(a(),l(E,{key:0},[V(" · Chốt: "+t(v(mn)(D.value.ngayChot)),1)],64)):B("",!0)],64)):B("",!0)])]),f.value==="attendance"?(a(),l("div",Po,[K(Z,{label:"Xuất Excel",icon:"pi pi-file-excel",severity:"success",outlined:"",loading:m.value,disabled:m.value||Y.value||rn.value,onClick:j},null,8,["loading","disabled"]),K(Z,{label:"Tổng hợp công tháng",icon:"pi pi-calculator",disabled:!!Hn.value||Y.value||rn.value,loading:Y.value,onClick:qn},null,8,["disabled","loading"])])):B("",!0)]),n("form",{class:dn(["monthly-filters",{"monthly-period-filters":f.value!=="attendance"}]),onSubmit:te(L,["prevent"])},[n("label",null,[c[16]||(c[16]=V("Tháng",-1)),hn(n("select",{"onUpdate:modelValue":c[0]||(c[0]=b=>s.thang=b),disabled:Y.value||rn.value||d.value||v(Cn)},[(a(),l(E,null,M(12,b=>n("option",{key:b,value:b},"Tháng "+t(b),9,Do)),64))],8,So),[[Pn,s.thang,void 0,{number:!0}]])]),n("label",null,[c[17]||(c[17]=V("Năm",-1)),hn(n("input",{"onUpdate:modelValue":c[1]||(c[1]=b=>s.nam=b),type:"number",min:"100",max:"9998",required:"",disabled:Y.value||rn.value||d.value||v(Cn)},null,8,Bo),[[An,s.nam,void 0,{number:!0}]])]),f.value==="attendance"?(a(),l("label",Vo,[c[19]||(c[19]=V("Bộ phận",-1)),hn(n("select",{"onUpdate:modelValue":c[2]||(c[2]=b=>s.maBoPhan=b),disabled:Y.value||rn.value||H.value},[c[18]||(c[18]=n("option",{value:null},"Tất cả bộ phận",-1)),(a(!0),l(E,null,M(ln.value,b=>(a(),l("option",{key:b.code,value:b.code},t(b.label),9,Eo))),128))],8,Lo),[[Pn,s.maBoPhan]])])):B("",!0),f.value==="attendance"?(a(),l("label",Ro,[c[20]||(c[20]=V("Nhân viên",-1)),K(v(Bt),{modelValue:s.maNhanVien,"onUpdate:modelValue":c[3]||(c[3]=b=>s.maNhanVien=b),options:X.value,"option-label":"label","option-value":"maNhanVien",filter:"","show-clear":"",placeholder:"Tất cả / tìm mã hoặc họ tên",disabled:Y.value||rn.value||H.value,loading:H.value,"aria-label":"Chọn nhân viên"},null,8,["modelValue","options","disabled","loading"])])):B("",!0),K(Z,{type:"submit",label:"Áp dụng",icon:"pi pi-filter",disabled:Y.value||rn.value||d.value||v(Cn)},null,8,["disabled"])],34),y.value?(a(),l("p",Io,t(y.value),1)):B("",!0),f.value==="attendance"&&p.value?(a(),l("p",Ao,t(p.value),1)):B("",!0),f.value==="attendance"&&J.value?(a(),l("p",Ko,[V(" Không tải được danh mục: "+t(J.value)+" ",1),n("button",{type:"button",onClick:be},"Thử lại")])):B("",!0),z.value.length>1?(a(),l("div",Fo,[c[22]||(c[22]=n("label",{for:"monthly-period-selection"},"Kỳ chấm công",-1)),n("select",{id:"monthly-period-selection",value:D.value?String(D.value.id):"",disabled:Y.value||rn.value||d.value||v(Cn)||k.value,onChange:o},[c[21]||(c[21]=n("option",{value:""},"Chọn kỳ",-1)),(a(!0),l(E,null,M(z.value,b=>(a(),l("option",{key:b.id,value:String(b.id)},t(b.maKy)+" · "+t(v(mn)(b.tuNgay))+" – "+t(v(mn)(b.denNgay)),9,qo))),128))],40,Oo)])):B("",!0),f.value==="attendance"&&Hn.value?(a(),l("p",Uo,[V(t(sn.value||Hn.value)+" ",1),sn.value?(a(),l("button",{key:0,type:"button",disabled:Y.value||rn.value,onClick:h}," Tải lại kỳ ",8,Mo)):B("",!0)])):B("",!0),_n.value?(a(),l("p",zo,t(_n.value),1)):B("",!0),K(v(tt),{value:f.value,"onUpdate:value":c[6]||(c[6]=b=>f.value=b),class:"monthly-sheet monthly-workflow-tabs",scrollable:""},{default:nn(()=>[K(v(at),{"aria-label":"Nghiệp vụ chấm công tháng"},{default:nn(()=>[(a(),l(E,null,M(x,b=>K(v(Ue),{key:b.value,value:b.value,disabled:(Y.value||rn.value)&&b.value!=="attendance"||d.value&&b.value!=="close"||v(Cn)&&b.value!=="check"||b.value==="close"&&(!v(Sn)||k.value)},{default:nn(()=>[n("i",{class:dn(b.icon),"aria-hidden":"true"},null,2),V(" "+t(b.label),1)]),_:2},1032,["value","disabled"])),64))]),_:1}),K(v(lt),null,{default:nn(()=>[K(v(ve),{value:"attendance"},{default:nn(()=>[cn.value||G.value?(a(),l("div",_o,[(a(),l(E,null,M(4,b=>n("span",{key:b})),64)),c[23]||(c[23]=n("p",null,"Đang tải dữ liệu công tháng…",-1))])):on.value?(a(),l("div",Ho,[n("p",Go,t(on.value),1),K(Z,{label:"Thử lại",onClick:c[4]||(c[4]=b=>g(!0))})])):D.value?(a(),l("section",jo,[n("div",Xo,[n("div",null,[n("h2",null,"Bảng tổng hợp tháng "+t(kn.value),1),n("p",Qo," Kỳ "+t(D.value.maKy)+" · "+t(gn.value.length)+" nhân viên · Nhấn họ tên để xem và in phiếu ",1)]),n("details",Wo,[c[24]||(c[24]=n("summary",null,"Chọn cột hiển thị",-1)),n("div",Jo,[(a(!0),l(E,null,M(wn,b=>(a(),l("label",{key:b.key},[hn(n("input",{"onUpdate:modelValue":tn=>b.visible=tn,type:"checkbox"},null,8,Zo),[[Ae,b.visible]]),V(t(b.label),1)]))),128))])])]),n("div",Yo,[n("table",ni,[n("colgroup",null,[c[25]||(c[25]=n("col",{class:"summary-code-col"},null,-1)),c[26]||(c[26]=n("col",{class:"summary-name-col"},null,-1)),c[27]||(c[27]=n("col",{class:"summary-dept-col"},null,-1)),(a(!0),l(E,null,M(yn.value,b=>(a(),l("col",{key:b.key,class:"summary-data-col"}))),128))]),n("thead",null,[n("tr",null,[c[28]||(c[28]=n("th",{scope:"col"},"Mã nhân viên",-1)),c[29]||(c[29]=n("th",{scope:"col"},"Họ và tên",-1)),c[30]||(c[30]=n("th",{scope:"col"},"Bộ phận",-1)),(a(!0),l(E,null,M(yn.value,b=>(a(),l("th",{key:b.key,scope:"col",class:dn({"monthly-excel-total":b.key==="tongSoNgayHuongLuong"})},t(b.label),3))),128))])]),n("tbody",null,[(a(!0),l(E,null,M(gn.value,b=>(a(),l("tr",{key:String(b.id??b.maNhanVien)},[n("td",null,t(b.maNhanVien),1),n("td",null,[n("button",{type:"button",class:"monthly-name",onClick:tn=>un(b)},t(v(Ke)(b)),9,ei)]),n("td",null,t(b.tenBoPhan||b.maBoPhan||"—"),1),(a(!0),l(E,null,M(yn.value,tn=>(a(),l("td",{key:tn.key,class:dn({"monthly-excel-total":tn.key==="tongSoNgayHuongLuong"})},t(v(Bn)(b[tn.key],tn.hours)),3))),128))]))),128)),gn.value.length?B("",!0):(a(),l("tr",ti,[n("td",{colspan:yn.value.length+3},[...c[31]||(c[31]=[n("div",{class:"monthly-empty"}," Chưa có kết quả chấm công tháng cho kỳ và bộ lọc đã chọn. ",-1)])],8,ai)]))])])])])):(a(),l("p",li,"Chọn kỳ chấm công để xem kết quả."))]),_:1}),K(v(ve),{value:"check"},{default:nn(()=>[f.value==="check"?(a(),$n(Wl,{key:0,period:D.value,"fresh-period":v(O),month:kn.value,result:v(N),readiness:v(U),"readiness-error":v(pn),errors:v(Mn),departments:ln.value,loading:cn.value||v(zn),checking:v(Cn),"can-run":v(ye),"close-ready":v(Sn),"period-error":sn.value,onRun:v(Ee),onRefresh:c[5]||(c[5]=b=>D.value?v(Le)(!0):h())},null,8,["period","fresh-period","month","result","readiness","readiness-error","errors","departments","loading","checking","can-run","close-ready","period-error","onRun"])):B("",!0)]),_:1}),K(v(ve),{value:"close"},{default:nn(()=>{var b;return[n("div",oi,[n("div",null,[n("h2",null,"Chốt công tháng "+t(kn.value),1),c[32]||(c[32]=n("p",{class:"monthly-subtitle"},"Phạm vi: tất cả bộ phận và nhân viên trong kỳ.",-1))]),K(Z,{label:"Tải lại kỳ",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:cn.value||d.value,onClick:h},null,8,["disabled"])]),n("div",ii,[i.value?(a(),l("p",si,t(i.value),1)):B("",!0),cn.value?(a(),l("p",ri,"Đang tải kỳ chấm công…")):sn.value?(a(),l("p",ui,t(sn.value),1)):v(Sn)?D.value?(a(),l(E,{key:4},[n("dl",ci,[n("div",null,[c[33]||(c[33]=n("dt",null,"Mã kỳ",-1)),n("dd",null,t(D.value.maKy),1)]),n("div",null,[c[34]||(c[34]=n("dt",null,"Khoảng ngày",-1)),n("dd",null,t(v(mn)(D.value.tuNgay))+" – "+t(v(mn)(D.value.denNgay)),1)]),n("div",null,[c[35]||(c[35]=n("dt",null,"Trạng thái",-1)),n("dd",null,[K($t,{status:D.value.trangThai},null,8,["status"])])]),D.value.ngayChot?(a(),l("div",hi,[c[36]||(c[36]=n("dt",null,"Đã chốt lúc",-1)),n("dd",null,t(de(D.value.ngayChot)),1)])):B("",!0),D.value.nguoiChot?(a(),l("div",gi,[c[37]||(c[37]=n("dt",null,"Người chốt",-1)),n("dd",null,t(D.value.nguoiChot),1)])):B("",!0)]),n("div",pi,[D.value.trangThai==="C"||D.value.trangThai==="L"?(a(),l("p",mi," Kỳ này đã hoàn tất chốt công. ")):D.value.trangThai!=="O"?(a(),l("p",vi," Chỉ có thể chốt khi kỳ đang mở. ")):v(S).canClose.value?k.value?(a(),l("p",bi," Áp dụng tháng và năm đã chọn trước khi chốt công. ")):(a(),l(E,{key:4},[c[38]||(c[38]=n("p",null," Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính lại công. ",-1)),K(Z,{label:"Chốt kỳ chấm công",icon:"pi pi-lock",disabled:Y.value||rn.value||d.value||v(Cn),onClick:Re},null,8,["disabled"])],64)):(a(),l("p",yi," Bạn không có quyền chốt kỳ chấm công. "))])],64)):(a(),l("p",fi,"Chọn kỳ chấm công để xem trạng thái.")):(a(),l("p",di,t(((b=v(U))==null?void 0:b.lyDo)||v(pn)||"Cần kiểm tra công để xác nhận điều kiện chốt kỳ."),1))])]}),_:1})]),_:1})]),_:1},8,["value"]),K(v(Qn),{visible:Q.value,"onUpdate:visible":c[9]||(c[9]=b=>Q.value=b),header:"Xác nhận chốt kỳ chấm công",modal:"",draggable:!1,closable:!d.value,"close-on-escape":!d.value,style:{width:"min(510px, calc(100vw - 28px))"}},{footer:nn(()=>[K(Z,{label:"Hủy",severity:"secondary",outlined:"",disabled:d.value,onClick:c[8]||(c[8]=b=>Q.value=!1)},null,8,["disabled"]),K(Z,{label:"Xác nhận chốt công",icon:"pi pi-lock",loading:d.value,disabled:!W.value||!P.value||d.value,onClick:pe},null,8,["loading","disabled"])]),default:nn(()=>[D.value?(a(),l("p",ki,[c[39]||(c[39]=V(" Bạn sắp chốt kỳ ",-1)),n("strong",null,t(D.value.maKy),1),V(" ("+t(v(mn)(D.value.tuNgay))+" – "+t(v(mn)(D.value.denNgay))+") cho tất cả bộ phận và nhân viên. ",1)])):B("",!0),n("label",null,[hn(n("input",{"onUpdate:modelValue":c[7]||(c[7]=b=>P.value=b),type:"checkbox",disabled:d.value},null,8,Ci),[[Ae,P.value]]),c[40]||(c[40]=V(" Tôi xác nhận chốt công cho toàn kỳ.",-1))])]),_:1},8,["visible","closable","close-on-escape"]),K(v(Qn),{visible:Nn.value,"onUpdate:visible":c[11]||(c[11]=b=>Nn.value=b),modal:"",header:"Phiếu chấm công tháng",style:{width:"1080px",maxWidth:"96vw"}},{footer:nn(()=>[K(Z,{label:"Đóng",severity:"secondary",outlined:"",onClick:c[10]||(c[10]=b=>Nn.value=!1)}),K(Z,{label:"In phiếu",icon:"pi pi-print",disabled:Jn.value||!!Zn.value||!Ln.value.length,onClick:En},null,8,["disabled"])]),default:nn(()=>{var b,tn,Rn,se,me;return[Jn.value?(a(),l("div",xi,"Đang tải phiếu chấm công…")):Zn.value?(a(),l("p",wi,t(Zn.value),1)):(a(),l("div",{key:2,ref_key:"reportElement",ref:oe,class:"monthly-report"},[n("h2",null," PHIẾU CHẤM CÔNG THÁNG "+t(String(bn.value.thang).padStart(2,"0"))+"/"+t(bn.value.nam),1),n("p",null,[n("strong",null,t(v(Ke)(Gn.value)),1),V(" · "+t((b=Gn.value)==null?void 0:b.maNhanVien)+" · "+t(((tn=Gn.value)==null?void 0:tn.tenBoPhan)||((Rn=Gn.value)==null?void 0:Rn.maBoPhan)||"—"),1)]),n("p",null," Kỳ công: "+t(v(mn)((se=Ln.value[0])==null?void 0:se.tuNgay))+" – "+t(v(mn)((me=Ln.value[0])==null?void 0:me.denNgay)),1),Ln.value.length?B("",!0):(a(),l("p",Ti,"Chưa có dữ liệu chấm công.")),K(vo,{rows:Ln.value,year:bn.value.nam,month:bn.value.thang,readonly:""},null,8,["rows","year","month"])],512))]}),_:1},8,["visible"]),K(v(Qn),{visible:Dn.value,"onUpdate:visible":c[14]||(c[14]=b=>Dn.value=b),modal:"",header:"Xác nhận chấm công tháng",draggable:!1,closable:!Y.value&&!rn.value,"close-on-escape":!Y.value&&!rn.value,style:{width:"min(520px, 96vw)"}},{footer:nn(()=>[K(Z,{label:"Hủy",severity:"secondary",outlined:"",disabled:Y.value||rn.value,onClick:c[13]||(c[13]=b=>Dn.value=!1)},null,8,["disabled"]),K(Z,{label:"Xác nhận chấm công",icon:"pi pi-calculator",loading:Y.value,disabled:!Fn.value||!Yn.value||rn.value||Y.value||!!Hn.value,onClick:ee},null,8,["loading","disabled"])]),default:nn(()=>[rn.value?(a(),l("p",Ni,"Đang kiểm tra kỳ chấm công…")):B("",!0),ie.value?(a(),l("p",$i,t(ie.value),1)):B("",!0),Fn.value?(a(),l(E,{key:2},[n("ul",null,[(a(!0),l(E,null,M(Fn.value.scope,b=>(a(),l("li",{key:b},t(b),1))),128))]),c[42]||(c[42]=n("p",{class:"monthly-subtitle"},"Tổng hợp số liệu tháng từ công ngày của kỳ đã chọn.",-1)),n("label",null,[hn(n("input",{"onUpdate:modelValue":c[12]||(c[12]=b=>Yn.value=b),type:"checkbox",disabled:Y.value},null,8,Pi),[[Ae,Yn.value]]),c[41]||(c[41]=V(" Tôi xác nhận phạm vi tính công. ",-1))])],64)):B("",!0)]),_:1},8,["visible","closable","close-on-escape"])],8,No))}}),Di={class:"report-export-buttons",role:"group","aria-label":"Xuất báo cáo đang chọn"},Bi=le({__name:"ReportExportButtons",props:{formats:{default:()=>[]},busy:{default:null},disabled:{type:Boolean,default:!1}},emits:["export"],setup(e,{emit:u}){const s=u;return(r,m)=>(a(),l("div",Di,[(a(),l(E,null,M(["excel","pdf"],p=>K(Z,{key:p,type:"button",label:p==="excel"?"Xuất Excel":"Xuất PDF",icon:p==="excel"?"pi pi-file-excel":"pi pi-file-pdf",severity:"secondary",outlined:"",loading:e.busy===p,disabled:e.disabled||!!e.busy||!e.formats.includes(p),title:e.formats.includes(p)?"Xuất toàn bộ kết quả theo bộ lọc đã áp dụng":"Chức năng xuất chưa khả dụng cho báo cáo này",onClick:w=>s("export",p)},null,8,["label","icon","loading","disabled","title","onClick"])),64))]))}}),mt=Be(Bi,[["__scopeId","data-v-c24745f8"]]),Vi=Vn`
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
`;function Xe(e){var r,m;if(!Number.isInteger(e.thang)||e.thang<1||e.thang>12||!Number.isInteger(e.nam)||e.nam<1753||e.nam>9998)throw new Error("Tháng hoặc năm báo cáo không hợp lệ.");const u=((r=e.ten)==null?void 0:r.trim())||null,s=((m=e.maBoPhan)==null?void 0:m.trim())||null;if(u&&(u.length>100||[...u].some(p=>p.charCodeAt(0)<32||p.charCodeAt(0)===127)))throw new Error("Tên tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.");return{thang:e.thang,nam:e.nam,ten:u,maBoPhan:s}}async function Li(e,u=1,s=20){const r={...Xe(e),pageIndex:u,pageSize:s};if(!Number.isInteger(u)||u<1||!Number.isInteger(s)||s<1||s>200)throw new Error("Thông tin phân trang báo cáo không hợp lệ.");const{data:m}=await Un.query({query:Vi,variables:{input:r},fetchPolicy:"no-cache",errorPolicy:"none"}),p=m==null?void 0:m.diMuonVeSom;if((p==null?void 0:p.isResults)!==!0||!p.data)throw new Error((p==null?void 0:p.message)||"Không thể tải báo cáo đi muộn / về sớm.");const w=p.data;if(!Array.isArray(w.items)||!Number.isInteger(w.pageIndex)||w.pageIndex<1||!Number.isInteger(w.pageSize)||w.pageSize<1||!Number.isSafeInteger(w.totalRecords)||w.totalRecords<0||!Number.isSafeInteger(w.totalPages)||w.totalPages<0)throw new Error("Dữ liệu phân trang báo cáo không hợp lệ.");return{...w,items:w.items.filter(x=>x!==null)}}function Ei(e,u){const s=Xe(e);if(u!=="excel"&&u!=="pdf")throw new Error("Định dạng xuất báo cáo không hợp lệ.");return It("/api/di-muon-ve-som/export-"+u,{...s},u,`DiMuonVeSom_${s.nam}_${String(s.thang).padStart(2,"0")}.${u==="pdf"?"pdf":"xlsx"}`)}function Ri(e){const u=e==null?void 0:e.trim().toUpperCase();if(!u)return we.global.t("common.attendanceStatus.EMPTY");const s=`common.attendanceStatus.${u}`;return we.global.t(we.global.te(s)?s:"common.attendanceStatus.UNKNOWN")}function Ii(){return we.global.t("common.attendanceStatus.label")}const xn=(e,u,s,r=120,m=!1)=>({key:e,label:u,group:s,width:r,numeric:m,total:m}),Ai=[xn("code","Mã nhân viên","Nhân sự",108),xn("name","Họ và tên","Nhân sự",190),xn("departmentCode","Mã bộ phận","Đơn vị"),xn("department","Bộ phận","Đơn vị",175),xn("birthDate","Ngày sinh","Thông tin cá nhân"),xn("gender","Giới tính","Thông tin cá nhân",90),xn("period","Tháng / Năm","Chấm công"),xn("date","Ngày chấm công","Chấm công",140),xn("shiftCode","Mã ca","Ca làm việc",90),xn("shift","Tên ca","Ca làm việc",150),xn("scheduledIn","Giờ bắt đầu","Ca làm việc"),xn("scheduledOut","Giờ kết thúc","Ca làm việc"),xn("night","Ca đêm","Ca làm việc",90),xn("checkIn","Giờ vào","Thực tế"),xn("checkOut","Giờ ra","Thực tế"),xn("late","Đi trễ (phút)","Chênh lệch",120,!0),xn("early","Về sớm (phút)","Chênh lệch",120,!0),xn("status","Tình trạng","Đánh giá",150)];function Ki(){return Ai.map(e=>e.key==="status"?{...e,label:Ii()}:e)}function Ye(e){return e?/^\d{4}-\d{2}-\d{2}/.test(e)?e.slice(0,10).split("-").reverse().join("/"):e:"—"}const Ce=e=>St(e)||e||"—";function Fi(e,u,s){return e.map((r,m)=>({id:`${u}:${s}:${m}:${r.maNhanVien}:${r.ngayChamCong}:${r.maCa}`,code:r.maNhanVien,name:r.hoVaTen||r.maNhanVien,departmentCode:r.maBoPhan||"—",department:r.tenBoPhan||"—",birthDate:Ye(r.ngaySinh),gender:r.gioiTinh||"—",period:r.thang!==null&&r.nam!==null?`${r.thang}/${r.nam}`:"—",date:Ye(r.ngayChamCong),shiftCode:r.maCa||"—",shift:r.tenCa||"—",scheduledIn:Ce(r.gioBatDau),scheduledOut:Ce(r.gioKetThuc),night:r.tinhCaDem===null?"—":r.tinhCaDem?"Có":"Không",checkIn:Ce(r.gioVao),checkOut:Ce(r.gioRa),late:r.diTre,early:r.veSom,status:Ri(r.tinhTrang),statusCode:r.tinhTrang||""}))}const Oi={class:"late-early-report"},qi=["disabled"],Ui=["value"],Mi={class:"report-filter-actions"},zi={key:0,class:"report-error",role:"alert"},_i={key:1,class:"report-error",role:"alert"},Hi={class:"report-metrics"},Gi=["aria-busy"],ji={class:"report-panel-heading"},Xi={key:0,class:"report-feedback",role:"status"},Qi={key:1,class:"report-error",role:"alert"},Wi={key:2,class:"report-loading",role:"status"},Ji={key:3,class:"report-error",role:"alert"},Zi={class:"report-pagination"},Yi=["disabled"],ns=["value"],es=["disabled"],ts={class:"report-page-current"},as=["disabled"],ls={key:0,class:"report-detail"},os={class:"report-detail-values"},is=le({__name:"LateEarlyReport",setup(e){function u(){const O=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date);return O.find(N=>N.type==="year").value+"-"+O.find(N=>N.type==="month").value}const s=u(),r=Wn({period:s,department:"",name:""}),m=C({...r}),p=C(1),w=C(20),x=Wn({pageIndex:1,pageSize:20,totalRecords:0,totalPages:0}),$=C([]),f=C(!1),R=C(""),q=C(""),A=C([]),_=C(!1),F=C(""),J=C(null),H=C(""),ln=C(""),X=C(null),en=C(!1);let G=0,on=0,D=!1;function z(O){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(O.period))throw new Error("Vui lòng chọn tháng báo cáo hợp lệ.");const[N,U]=O.period.split("-").map(Number);return Xe({thang:U,nam:N,ten:O.name,maBoPhan:O.department})}const sn=I(()=>z(m.value)),cn=I(()=>m.value.period.split("-").reverse().join("/")),vn=I(()=>{var O;return((O=A.value.find(N=>N.code===m.value.department))==null?void 0:O.name)||m.value.department||"Tất cả bộ phận"}),gn=I(()=>Fi($.value,x.pageIndex,x.pageSize)),wn=I(()=>Ki()),yn=I(()=>gn.value.find(O=>O.id===X.value)||null),kn=I(()=>Math.max(1,x.totalPages)),S=I(()=>(x.pageIndex-1)*x.pageSize),d=I(()=>[["Tổng bản ghi",f.value?"—":he(x.totalRecords),"pi-list","Toàn bộ kết quả theo bộ lọc"],["Nhân viên / trang",f.value?"—":String(new Set($.value.map(O=>O.maNhanVien)).size),"pi-users","Trong trang đang xem"],["Đi trễ (phút)",f.value?"—":he($.value.reduce((O,N)=>O+N.diTre,0)),"pi-sign-in","Tổng trên trang đang xem"],["Về sớm (phút)",f.value?"—":he($.value.reduce((O,N)=>O+N.veSom,0)),"pi-sign-out","Tổng trên trang đang xem"]]);async function Q(){const O=++G,N=p.value,U=w.value,Mn={...sn.value};f.value=!0,R.value="",$.value=[],Object.assign(x,{pageIndex:N,pageSize:U,totalRecords:0,totalPages:0}),en.value=!1;try{const pn=await Li(Mn,N,U);if(O!==G||D)return;if(pn.totalRecords>0&&pn.totalPages>0&&N>pn.totalPages){p.value=pn.totalPages;return}$.value=pn.items,Object.assign(x,{pageIndex:pn.pageIndex,pageSize:pn.pageSize,totalRecords:pn.totalRecords,totalPages:pn.totalPages})}catch(pn){O===G&&!D&&(R.value=fn(pn))}finally{O===G&&!D&&(f.value=!1)}}async function P(){const O=++on;_.value=!0,F.value="";try{const N=await et();O===on&&!D&&(A.value=N)}catch(N){O===on&&!D&&(F.value=fn(N))}finally{O===on&&!D&&(_.value=!1)}}function i(){try{const O=z(r);m.value={period:r.period,department:O.maBoPhan||"",name:O.ten||""},p.value=1,q.value="",H.value="",ln.value=""}catch(O){q.value=fn(O)}}function y(){Object.assign(r,{period:s,department:"",name:""}),i()}async function k(O){if(J.value||f.value||R.value||!x.totalRecords)return;const N={...sn.value};J.value=O,H.value="",ln.value="";try{const U=await Ei(N,O);if(D)return;At(U),ln.value=`Đã xuất ${O==="pdf"?"PDF":"Excel"} theo bộ lọc tháng ${String(N.thang).padStart(2,"0")}/${N.nam}.`}catch(U){D||(H.value=fn(U))}finally{D||(J.value=null)}}function W(O){X.value=O.id,en.value=!0}return Tn(w,()=>{p.value=1},{flush:"sync"}),Tn([m,p,w],Q,{immediate:!0}),_e(P),De(()=>{D=!0,++G,++on}),(O,N)=>(a(),l("div",Oi,[n("form",{class:"report-filters report-live-filters",onSubmit:te(i,["prevent"])},[n("label",null,[N[8]||(N[8]=n("span",null,[V("Kỳ báo cáo "),n("b",null,"*")],-1)),hn(n("input",{"onUpdate:modelValue":N[0]||(N[0]=U=>r.period=U),type:"month",min:"1753-01",max:"9998-12",required:""},null,512),[[An,r.period]])]),n("label",null,[N[10]||(N[10]=n("span",null,"Bộ phận",-1)),hn(n("select",{"onUpdate:modelValue":N[1]||(N[1]=U=>r.department=U),disabled:_.value},[N[9]||(N[9]=n("option",{value:""},"Tất cả bộ phận",-1)),(a(!0),l(E,null,M(A.value,U=>(a(),l("option",{key:U.code,value:U.code},t(U.name)+" · "+t(U.code),9,Ui))),128))],8,qi),[[Pn,r.department]])]),n("label",null,[N[11]||(N[11]=n("span",null,"Tên nhân viên",-1)),hn(n("input",{"onUpdate:modelValue":N[2]||(N[2]=U=>r.name=U),type:"search",maxlength:"100",placeholder:"Nhập tên nhân viên…","aria-label":"Tên nhân viên báo cáo đi muộn về sớm"},null,512),[[An,r.name]])]),n("div",Mi,[K(Z,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",onClick:y},[...N[12]||(N[12]=[n("i",{class:"pi pi-refresh"},null,-1),V("Đặt lại ",-1)])])])],32),q.value?(a(),l("p",zi,t(q.value),1)):B("",!0),F.value?(a(),l("p",_i,[V(" Không tải được danh mục bộ phận: "+t(F.value),1),K(Z,{type:"button",label:"Tải lại danh mục",text:"",loading:_.value,onClick:P},null,8,["loading"])])):B("",!0),n("div",Hi,[(a(!0),l(E,null,M(d.value,(U,Mn)=>(a(),l("article",{key:U[0],class:dn("report-metric-"+Mn)},[n("div",null,[n("span",null,t(U[0]),1),n("strong",null,t(U[1]),1),n("small",null,t(U[3]),1)]),n("i",{class:dn(["pi",U[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":"report-tab-late","aria-busy":f.value},[n("div",ji,[n("div",null,[N[16]||(N[16]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),V(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[N[13]||(N[13]=V(" Đi muộn / Về sớm ",-1)),n("span",null,"/ "+t(cn.value),1)]),n("p",null,[V(t(vn.value),1),N[14]||(N[14]=n("span",null,"·",-1)),V(t(m.value.name||"Tất cả tên nhân viên"),1),N[15]||(N[15]=n("span",null,"·",-1)),V(t(x.totalRecords)+" bản ghi ",1)])]),K(mt,{formats:["excel","pdf"],busy:J.value,disabled:f.value||!!R.value||!x.totalRecords,onExport:k},null,8,["busy","disabled"])]),ln.value?(a(),l("p",Xi,[N[17]||(N[17]=n("i",{class:"pi pi-check-circle"},null,-1)),V(" "+t(ln.value),1)])):B("",!0),H.value?(a(),l("p",Qi,t(H.value),1)):B("",!0),f.value?(a(),l("p",Wi,[...N[18]||(N[18]=[n("i",{class:"pi pi-spin pi-spinner"},null,-1),V(" Đang tải báo cáo đi muộn / về sớm... ",-1)])])):R.value?(a(),l("p",Ji,[V(t(R.value),1),K(Z,{type:"button",label:"Tải lại báo cáo",text:"",onClick:Q})])):(a(),$n(it,{key:4,columns:wn.value,rows:gn.value,"all-rows":gn.value,offset:S.value,"sort-key":"","sort-direction":1,sortable:!1,"total-label":"TỔNG TRANG","record-count":x.totalRecords,onOpen:W},null,8,["columns","rows","all-rows","offset","record-count"])),n("div",Zi,[n("span",null,[N[19]||(N[19]=V("Hiển thị ",-1)),n("strong",null,t(gn.value.length?S.value+1:0)+"–"+t(gn.value.length?S.value+gn.value.length:0),1),V(" / "+t(x.totalRecords)+" bản ghi",1)]),n("div",null,[n("label",null,[N[20]||(N[20]=V("Số dòng",-1)),hn(n("select",{"onUpdate:modelValue":N[3]||(N[3]=U=>w.value=U),disabled:f.value},[(a(),l(E,null,M([10,20,50,100],U=>n("option",{key:U,value:U},t(U),9,ns)),64))],8,Yi),[[Pn,w.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:f.value||p.value<=1,onClick:N[4]||(N[4]=U=>p.value--)},[...N[21]||(N[21]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,es),n("span",ts,t(x.pageIndex),1),n("span",null,"/ "+t(kn.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:f.value||p.value>=kn.value,onClick:N[5]||(N[5]=U=>p.value++)},[...N[22]||(N[22]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,as)])]),N[23]||(N[23]=n("div",{class:"report-sheet-footer"},[n("span",null,"Tổng phút tính trên trang đang xem."),n("span",null,"Excel/PDF xuất toàn bộ kết quả theo bộ lọc đã áp dụng.")],-1))],8,Gi),K(v(Qn),{visible:en.value,"onUpdate:visible":N[7]||(N[7]=U=>en.value=U),modal:"",header:"Chi tiết đi muộn / về sớm",style:{width:"780px",maxWidth:"95vw"}},{footer:nn(()=>[K(Z,{label:"Đóng",severity:"secondary",outlined:"",onClick:N[6]||(N[6]=U=>en.value=!1)})]),default:nn(()=>[yn.value?(a(),l("div",ls,[n("h3",null,t(yn.value.code)+" · "+t(yn.value.name),1),n("dl",os,[(a(!0),l(E,null,M(wn.value,U=>(a(),l("div",{key:U.key},[n("dt",null,t(U.label),1),n("dd",null,t(yn.value[U.key]),1)]))),128))])])):B("",!0)]),_:1},8,["visible"])]))}}),ss={class:"attendance-reports"},rs={class:"reports-heading"},us={key:0,class:"reports-prototype"},ds={class:"report-tabs",role:"tablist","aria-label":"Loại báo cáo chấm công"},cs=["id","tabindex","aria-selected","onClick","onKeydown"],hs={class:"report-tab-icon"},gs={class:"report-tab-number"},ps={class:"report-filter-actions"},ms={class:"report-period-note"},vs={key:0,class:"report-error",role:"alert"},ys={class:"report-metrics"},bs=["aria-labelledby"],fs={class:"report-panel-heading"},ks={class:"report-heading-exports"},Cs={class:"report-table-tools"},xs={class:"report-search"},ws=["value"],Ts={key:0,class:"report-feedback",role:"status"},Ns={class:"report-pagination"},$s=["disabled"],Ps={class:"report-page-current"},Ss=["disabled"],Ds={class:"report-sheet-footer"},Bs={key:1,class:"report-legend"},Vs={key:2,class:"report-explanation"},Ls={key:3,class:"report-explanation"},Es={key:0,class:"report-detail"},Rs={class:"report-detail-person"},Is={class:"report-detail-values"},As={class:"report-detail-caption"},Ks={class:"report-detail-scroll"},Fs={class:"report-detail-table"},Os=le({__name:"AttendanceReportsPage",setup(e){const u=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),s=u.find(P=>P.type==="year").value+"-"+u.find(P=>P.type==="month").value,r=Wn({period:s,department:""}),m=C({...r}),p=C("monthly"),w=C(""),x=C(""),$=C(1),f=C(20),R=C({key:"",direction:1}),q=C(null),A=C(!1),_=C(""),F=C(""),J=I(()=>Et(p.value,m.value.period)),H=I(()=>ce.find(P=>P.key===p.value)),ln=I(()=>m.value.period.split("-").reverse().join("/")),X=I(()=>({monthly:[{value:"issues",label:"Có bất thường"}],late:[{value:"late",label:"Đi muộn"},{value:"early",label:"Về sớm"}],overtime:[{value:"pendingOt",label:"Có giờ chờ duyệt"},{value:"approved",label:"Đã duyệt toàn bộ"}],anomaly:[{value:"Chờ xử lý",label:"Chờ xử lý"},{value:"Đã giải trình",label:"Đã giải trình"}],payroll:[{value:"Cần đối soát",label:"Cần đối soát"},{value:"Đã đối soát",label:"Đã đối soát"}]})[p.value]),en=P=>P.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLocaleLowerCase("vi"),G=I(()=>J.value.rows.filter(P=>m.value.department&&P.department!==m.value.department||w.value&&!en(P.name+" "+P.code).includes(en(w.value.trim()))?!1:x.value?["issues","late","early","pendingOt"].includes(x.value)?Number(P[x.value])>0:x.value==="approved"?P.pendingOt===0:P.status===x.value:!0)),on=I(()=>[...G.value].sort((P,i)=>{if(!R.value.key)return 0;const y=P[R.value.key],k=i[R.value.key];return(typeof y=="number"&&typeof k=="number"?y-k:String(y).localeCompare(String(k),"vi"))*R.value.direction})),D=I(()=>Math.max(1,Math.ceil(on.value.length/f.value))),z=I(()=>($.value-1)*f.value),sn=I(()=>on.value.slice(z.value,z.value+f.value)),cn=I(()=>{const P=G.value,i=W=>he(P.reduce((O,N)=>O+Number(N[W]||0),0)),y=new Set(P.map(W=>W.code)).size;return{monthly:[["Nhân viên",String(y),"pi-users","Theo phạm vi báo cáo"],["Công thực tế",i("work"),"pi-calendar-plus","Ngày công đã xác minh"],["Giờ tăng ca",i("ot"),"pi-moon","Tổng OT trong tháng"],["Bất thường",i("issues"),"pi-exclamation-triangle","Dòng cần kiểm tra"]],late:[["Lượt vi phạm",String(P.length),"pi-clock",`${y} nhân viên có phát sinh`],["Đi muộn",i("late"),"pi-sign-in","Tổng số phút"],["Về sớm",i("early"),"pi-sign-out","Tổng số phút"],["Bình quân / lượt",P.length?he(P.reduce((W,O)=>W+Number(O.late)+Number(O.early),0)/P.length):"0","pi-chart-bar","Phút chênh lệch"]],overtime:[["Nhân viên có OT",String(y),"pi-users","Có phát sinh trong tháng"],["Tổng giờ tăng ca",i("ot"),"pi-moon","Ngày thường + ngày nghỉ"],["Đã phê duyệt",i("approvedOt"),"pi-check-circle","Giờ OT đã duyệt"],["Chờ phê duyệt",i("pendingOt"),"pi-hourglass","Giờ OT cần xác nhận"]],anomaly:[["Bản ghi bất thường",String(P.length),"pi-exclamation-triangle",`${y} nhân viên liên quan`],["Thiếu giờ vào",String(P.filter(W=>W.anomaly==="Thiếu giờ vào").length),"pi-sign-in","Chưa có log vào"],["Thiếu giờ ra",String(P.filter(W=>W.anomaly==="Thiếu giờ ra").length),"pi-sign-out","Chưa có log ra"],["Chờ xử lý",String(P.filter(W=>W.status==="Chờ xử lý").length),"pi-hourglass","Cần bổ sung / giải trình"]],payroll:[["Công hưởng lương",i("paid"),"pi-wallet","Công thực tế + phép có lương"],["Phép đã sử dụng",i("usedLeave"),"pi-calendar-minus","Ngày phép trong kỳ"],["Quỹ phép còn lại",i("closingLeave"),"pi-calendar","Tổng ngày phép cuối kỳ"],["Cần đối soát",String(P.filter(W=>W.status==="Cần đối soát").length),"pi-exclamation-circle","Nhân viên còn log bất thường"]]}[p.value]}),vn=I(()=>J.value.records.filter(P=>{var i,y;return P.code===((i=q.value)==null?void 0:i.code)&&(!((y=q.value)!=null&&y.date)||P.date.split("-").reverse().join("/")===q.value.date)})),gn=I(()=>J.value.columns.filter(P=>!["code","name","department"].includes(P.key)&&!/^d\d+$/.test(P.key)));function wn(){if(!Rt(r.period).length){_.value="Vui lòng chọn tháng từ năm 2000 đến 2100.";return}m.value={...r},_.value="",F.value=""}function yn(){Object.assign(r,{period:s,department:""}),w.value="",x.value="",R.value={key:"",direction:1},wn()}function kn(P){R.value={key:P,direction:R.value.key===P?-R.value.direction:1}}function S(P){q.value=P,A.value=!0}function d(P,i){var W;const y=P.key==="ArrowRight"?1:P.key==="ArrowLeft"?-1:0;if(!y&&P.key!=="Home"&&P.key!=="End")return;P.preventDefault();const k=P.key==="Home"?0:P.key==="End"?ce.length-1:(i+y+ce.length)%ce.length;p.value=ce[k].key,(W=document.getElementById(`report-tab-${p.value}`))==null||W.focus()}function Q(){const P=O=>{let N=String(O??"");return/^[=+@\-\t\r]/.test(N)&&(N="'"+N),'"'+N.replaceAll('"','""')+'"'},i=J.value.columns,y="\uFEFF"+[i.map(O=>O.label),...on.value.map(O=>i.map(N=>O[N.key]))].map(O=>O.map(P).join(",")).join(`\r
`),k=URL.createObjectURL(new Blob([y],{type:"text/csv;charset=utf-8;"})),W=document.createElement("a");W.href=k,W.download=`BaoCao_${p.value}_${m.value.period}_mau.csv`,document.body.append(W),W.click(),W.remove(),setTimeout(()=>URL.revokeObjectURL(k),1e3),F.value=`Đã xuất ${on.value.length} bản ghi minh họa ra CSV.`}return Tn([p,m,w,x,f],()=>{$.value=1,A.value=!1}),Tn(p,()=>{x.value="",R.value={key:"",direction:1},F.value=""}),Tn(D,P=>{$.value>P&&($.value=P)}),(P,i)=>(a(),l("section",ss,[n("header",rs,[i[10]||(i[10]=n("div",null,[n("div",{class:"reports-eyebrow"},[n("span"),V(" ATTENDANCE REPORTS")]),n("h1",null,"Báo cáo chấm công"),n("p",null,"Theo dõi ngày công, kiểm soát biến động và đối soát dữ liệu tính lương.")],-1)),p.value!=="late"?(a(),l("span",us,[...i[9]||(i[9]=[n("i",{class:"pi pi-sparkles"},null,-1),V(" Prototype · Dữ liệu minh họa",-1)])])):B("",!0)]),n("div",ds,[(a(!0),l(E,null,M(v(ce),(y,k)=>(a(),l("button",{id:`report-tab-${y.key}`,key:y.key,type:"button",role:"tab",tabindex:p.value===y.key?0:-1,"aria-selected":p.value===y.key,"aria-controls":"report-panel",class:dn({active:p.value===y.key}),onClick:W=>p.value=y.key,onKeydown:W=>d(W,k)},[n("span",hs,[n("i",{class:dn(["pi",y.icon])},null,2)]),n("span",null,[n("strong",null,t(y.title),1),n("small",null,t(y.subtitle),1)]),n("span",gs,"0"+t(k+1),1)],42,cs))),128))]),p.value==="late"?(a(),$n(is,{key:0})):(a(),l(E,{key:1},[n("form",{class:"report-filters",onSubmit:te(wn,["prevent"])},[n("label",null,[i[11]||(i[11]=n("span",null,[V("Kỳ báo cáo "),n("b",null,"*")],-1)),hn(n("input",{"onUpdate:modelValue":i[0]||(i[0]=y=>r.period=y),type:"month",min:"2000-01",max:"2100-12",required:""},null,512),[[An,r.period]])]),n("label",null,[i[13]||(i[13]=n("span",null,"Bộ phận",-1)),hn(n("select",{"onUpdate:modelValue":i[1]||(i[1]=y=>r.department=y)},[i[12]||(i[12]=n("option",{value:""},"Tất cả bộ phận",-1)),(a(!0),l(E,null,M(v(Lt),y=>(a(),l("option",{key:y},t(y),1))),128))],512),[[Pn,r.department]])]),n("div",ps,[K(Z,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",title:"Đặt lại bộ lọc",onClick:yn},[...i[14]||(i[14]=[n("i",{class:"pi pi-refresh"},null,-1),n("span",null,"Đặt lại",-1)])])]),n("div",ms,[i[16]||(i[16]=n("i",{class:"pi pi-calendar"},null,-1)),n("span",null,[i[15]||(i[15]=V("Kỳ đang xem",-1)),n("strong",null,"Tháng "+t(ln.value),1)])])],32),_.value?(a(),l("p",vs,t(_.value),1)):B("",!0),n("div",ys,[(a(!0),l(E,null,M(cn.value,(y,k)=>(a(),l("article",{key:y[0],class:dn("report-metric-"+k)},[n("div",null,[n("span",null,t(y[0]),1),n("strong",null,t(y[1]),1),n("small",null,t(y[3]),1)]),n("i",{class:dn(["pi",y[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":`report-tab-${p.value}`},[n("div",fs,[n("div",null,[i[19]||(i[19]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),V(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[V(t(H.value.title)+" ",1),n("span",null,"/ "+t(ln.value),1)]),n("p",null,[V(t(m.value.department||"Tất cả bộ phận"),1),i[17]||(i[17]=n("span",null,"·",-1)),V(t(new Set(G.value.map(y=>y.code)).size)+" nhân viên",1),i[18]||(i[18]=n("span",null,"·",-1)),V(t(G.value.length)+" bản ghi ",1)])]),n("div",ks,[K(mt),K(Z,{label:"Xuất CSV mẫu",icon:"pi pi-download",severity:"secondary",outlined:"",disabled:!G.value.length,onClick:Q},null,8,["disabled"])])]),n("div",Cs,[n("label",xs,[i[20]||(i[20]=n("i",{class:"pi pi-search"},null,-1)),hn(n("input",{"onUpdate:modelValue":i[2]||(i[2]=y=>w.value=y),type:"search",placeholder:"Tìm mã hoặc tên nhân viên…","aria-label":"Tìm nhân viên"},null,512),[[An,w.value]])]),hn(n("select",{"onUpdate:modelValue":i[3]||(i[3]=y=>x.value=y),"aria-label":"Lọc trạng thái báo cáo"},[i[21]||(i[21]=n("option",{value:""},"Tất cả trạng thái",-1)),(a(!0),l(E,null,M(X.value,y=>(a(),l("option",{key:y.value,value:y.value},t(y.label),9,ws))),128))],512),[[Pn,x.value]]),i[22]||(i[22]=n("span",{class:"report-freeze-note"},[n("i",{class:"pi pi-lock"}),V(" Cố định 2 cột nhân viên")],-1))]),F.value?(a(),l("p",Ts,[i[23]||(i[23]=n("i",{class:"pi pi-check-circle"},null,-1)),V(" "+t(F.value),1)])):B("",!0),K(it,{columns:J.value.columns,rows:sn.value,"all-rows":G.value,offset:z.value,"sort-key":R.value.key,"sort-direction":R.value.direction,onSort:kn,onOpen:S},null,8,["columns","rows","all-rows","offset","sort-key","sort-direction"]),n("div",Ns,[n("span",null,[i[24]||(i[24]=V("Hiển thị ",-1)),n("strong",null,t(G.value.length?z.value+1:0)+"–"+t(Math.min(z.value+f.value,G.value.length)),1),V(" / "+t(G.value.length)+" bản ghi",1)]),n("div",null,[n("label",null,[i[26]||(i[26]=V("Số dòng ",-1)),hn(n("select",{"onUpdate:modelValue":i[4]||(i[4]=y=>f.value=y)},[...i[25]||(i[25]=[n("option",{value:10},"10",-1),n("option",{value:20},"20",-1),n("option",{value:50},"50",-1),n("option",{value:100},"100",-1)])],512),[[Pn,f.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:$.value===1,onClick:i[5]||(i[5]=y=>$.value--)},[...i[27]||(i[27]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,$s),n("span",Ps,t($.value),1),n("span",null,"/ "+t(D.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:$.value>=D.value,onClick:i[6]||(i[6]=y=>$.value++)},[...i[28]||(i[28]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,Ss)])]),n("div",Ds,[n("span",null,[i[29]||(i[29]=n("i",{class:"pi pi-check-circle"},null,-1)),V(" "+t(H.value.subtitle),1)]),i[30]||(i[30]=n("span",null,"Σ Tổng cộng tính trên toàn bộ kết quả đã lọc",-1))])],8,bs),p.value==="monthly"?(a(),l("div",Bs,[i[31]||(i[31]=n("strong",null,"Ký hiệu công",-1)),(a(),l(E,null,M([["X","Đủ công","work"],["M","Đi muộn","warn"],["S","Về sớm","warn"],["P","Phép năm","leave"],["OFF","Ngày nghỉ","off"],["V","Vắng không lương","danger"],["?","Thiếu / lỗi log","danger"]],([y,k,W])=>n("span",{key:y},[n("b",{class:dn("cell-"+W)},t(y),3),V(t(k),1)])),64))])):B("",!0),p.value==="overtime"?(a(),l("p",Vs,[...i[32]||(i[32]=[n("i",{class:"pi pi-info-circle"},null,-1),V(" OT đêm là phần nằm trong tổng OT; không cộng thêm lần nữa. ",-1)])])):B("",!0),p.value==="payroll"?(a(),l("p",Ls,[...i[33]||(i[33]=[n("i",{class:"pi pi-info-circle"},null,-1),V(" Mô phỏng: công hưởng lương = công thực tế + phép có lương. Phép còn lại = đầu kỳ + phát sinh − đã dùng. Công chưa xác minh được tách riêng để đối soát. ",-1)])])):B("",!0),i[35]||(i[35]=n("p",{class:"report-demo-note"}," Dữ liệu mẫu phục vụ duyệt giao diện · Chưa kết nối API báo cáo. ",-1)),K(v(Qn),{visible:A.value,"onUpdate:visible":i[8]||(i[8]=y=>A.value=y),modal:"",header:"Chi tiết chấm công",style:{width:"780px",maxWidth:"95vw"}},{footer:nn(()=>[K(Z,{label:"Đóng",severity:"secondary",outlined:"",onClick:i[7]||(i[7]=y=>A.value=!1)})]),default:nn(()=>{var y;return[q.value?(a(),l("div",Es,[n("div",Rs,[n("span",null,t((y=q.value.name.split(" ").at(-1))==null?void 0:y.slice(0,1)),1),n("div",null,[n("h3",null,t(q.value.name),1),n("p",null,t(q.value.code)+" · "+t(q.value.department),1)]),n("b",null,t(ln.value),1)]),n("dl",Is,[(a(!0),l(E,null,M(gn.value,k=>(a(),l("div",{key:k.key},[n("dt",null,t(k.label),1),n("dd",null,t(q.value[k.key]),1)]))),128))]),n("p",As," Dữ liệu quẹt thẻ minh họa · "+t(vn.value.length)+" ngày ",1),n("div",Ks,[n("table",Fs,[i[34]||(i[34]=n("thead",null,[n("tr",null,[n("th",null,"Ngày"),n("th",null,"Ca"),n("th",null,"Giờ vào"),n("th",null,"Giờ ra"),n("th",null,"Ký hiệu"),n("th",null,"OT (giờ)"),n("th",null,"Ghi chú")])],-1)),n("tbody",null,[(a(!0),l(E,null,M(vn.value,k=>(a(),l("tr",{key:k.date},[n("td",null,t(k.date.split("-").reverse().join("/")),1),n("td",null,t(k.shift),1),n("td",null,t(k.checkIn),1),n("td",null,t(k.checkOut),1),n("td",null,t(k.symbol),1),n("td",null,t(v(he)(k.ot)),1),n("td",null,t(k.anomaly||"—"),1)]))),128))])])])])):B("",!0)]}),_:1},8,["visible"])],64))]))}}),qs={class:"attendance-workspace"},Us={"aria-label":"Đường dẫn"},Ms={class:"workspace-empty"},zs=le({__name:"AttendanceWorkspaceView",setup(e){const u=ze(),s=I(()=>wt.find(r=>r.path===u.path));return(r,m)=>{var w,x,$,f;const p=xt("RouterLink");return a(),l("section",qs,[n("nav",Us,[K(p,{to:"/attendance/overview"},{default:nn(()=>[...m[0]||(m[0]=[V("Chấm công",-1)])]),_:1}),n("span",null," / "+t((w=s.value)==null?void 0:w.label),1)]),v(u).meta.attendancePage==="daily"?(a(),$n(Ua,{key:0})):v(u).meta.attendancePage==="monthly"?(a(),$n(Si,{key:1})):v(u).meta.attendancePage==="reports"?(a(),$n(Os,{key:2})):(a(),l(E,{key:3},[n("h1",null,t((x=s.value)==null?void 0:x.label),1),n("div",Ms,[n("i",{class:dn(["pi",($=s.value)==null?void 0:$.icon])},null,2),n("h2",null,"Chưa có dữ liệu "+t((f=s.value)==null?void 0:f.label.toLocaleLowerCase()),1),m[2]||(m[2]=n("p",null," Chức năng đã được tách riêng trong module Chấm công. Chưa kết nối nguồn dữ liệu cho màn hình này. ",-1)),K(p,{to:"/attendance/overview"},{default:nn(()=>[...m[1]||(m[1]=[V("← Về tổng quan chấm công",-1)])]),_:1})])],64))])}}}),pr=Be(zs,[["__scopeId","data-v-75378769"]]);export{pr as default};
