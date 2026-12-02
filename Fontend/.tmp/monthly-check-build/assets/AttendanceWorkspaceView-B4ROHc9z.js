import{ap as Un,an as Vn,d as te,a as rt,p as Ne,c as qe,r as f,A as xn,E as Ue,K as $e,o as l,e as o,f as n,x as $n,_ as J,j as B,F as A,g as V,t,k as F,B as on,C as In,H as Pn,v as _,h as y,w as se,n as sn,J as ke,s as dn,M as Qn,l as E,P as re,O as vn,ar as ut,R as dt,L as ct,as as ht,at as Ee,au as xe,q as gt}from"./index-rTJ6JXse.js";import{a as pt}from"./attendance-BLj2zPj1.js";import{s as mt}from"./index-CAz8rlsU.js";import{s as We}from"./index-Cv2lctL-.js";import{e as Kn,p as Ke,l as ze,g as Fe,u as vt,P as yt,c as bt}from"./PeriodStatusTag-CS0T8bY8.js";import{g as ft,a as Je,s as kt}from"./schedule-shift.service-C1dyWUir.js";import{L as xt}from"./LeaveRequestForm-qg2ytXX8.js";import{s as Ge}from"./schedule-date-C26Sytjz.js";import{_ as Pe}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{s as Ct,a as wt,b as Tt,c as Re,d as Nt}from"./index-DzPA9hF9.js";import{s as $t}from"./index-ilgmDF6Y.js";import{e as Pt}from"./employee.service-C058uSbD.js";import{u as Ze}from"./useToast-B4Wcu6YX.js";import{p as St}from"./privateApi-BG8VH2SJ.js";import{_ as Ye,n as ce,r as de,a as Dt,b as Bt,m as Vt}from"./reports-DslV8xMV.js";import{d as Lt,s as Et}from"./report-download-w2mwX5NG.js";import"./index-FKRgVvf6.js";import"./index-ByQFl0RQ.js";import"./index-Cj_zQFCT.js";import"./index-B23ZWeSo.js";import"./index-D-4lZLPs.js";import"./employee.documents-Br0bdhcD.js";async function Ce(e,u){var T;const i={batch:"tinhChamCongHangLoat",month:"chamCongThang",day:"tinhChamCongNgayTheoNhanVien"}[u.kind],s=u.kind==="day"?", ngayChamCong: "+JSON.stringify(u.date):"",h=u.kind==="month"?`, nam: ${JSON.stringify(u.year??null)}, thang: ${JSON.stringify(u.month??null)}, giaTriDaDuyet: null, maNhanVien: ${JSON.stringify(u.employeeCode??null)}`:"",{data:g}=await Un.mutate({mutation:Vn(`mutation RunAttendanceCalculation {
      ${i}(input: { kyChamCongId: ${Kn(e)}${s}${h} }) {
        isResults message data { result msg }
      }
    }`),errorPolicy:"none"}),$=g==null?void 0:g[i];if(!$)throw new Error("Không nhận được kết quả chấm công.");return{...$,message:((T=$.data)==null?void 0:T.msg)||$.message||"Máy chủ đã trả kết quả chấm công."}}Vn`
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
`;function Me(e,u){if(!(e!=null&&e.isResults)||e.data==null)throw new Error((e==null?void 0:e.message)||u);return e.data}async function Rt(e,u,i,s){const h=e.periodId?Kn(e.periodId):null,g={kyChamCongId:h===null?null:Number(h),maBoPhan:e.department.trim()||null,tuNgay:e.fromDate||null,denNgay:e.toDate||null,trangThaiCong:e.status.trim()||null,pageIndex:u,pageSize:i};if(!Number.isSafeInteger(u)||u<1||!Number.isSafeInteger(i)||i<1)throw new Error("Thông tin phân trang không hợp lệ.");const $=h!==null&&!Number.isSafeInteger(g.kyChamCongId),T=$?"{"+Object.entries(g).map(([R,G])=>R+":"+(R==="kyChamCongId"?h:JSON.stringify(G))).join(",")+"}":"$input",L=Vn`
    query DanhSachChamCongNgay ${$?"":"($input: ChamCongNgayFilterInput!)"} {
      danhSachChamCongNgay(input: ${T}) {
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
  `,{data:k}=await Un.query({query:L,variables:$?void 0:{input:g},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:s},queryDeduplication:!1}});return Me(k==null?void 0:k.danhSachChamCongNgay,"Không thể tải bảng chấm công ngày.")}async function At(e,u){const{data:i}=await Un.query({query:Vn`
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
    `,variables:{nam:e},fetchPolicy:"no-cache",context:{fetchOptions:{signal:u},queryDeduplication:!1}});return Me(i==null?void 0:i.danhSachNgayLe,"Không thể tải lịch nghỉ lễ.")}async function It(e,u,i){const{data:s}=await Un.mutate({mutation:Vn`
      mutation UpdateAttendanceLogs($input: BangChamCongNgayUpdateInput!) {
        updateBangChamCongNgay(id: ${Kn(e)}, input: $input) {
          isResults message data { id }
        }
      }
    `,variables:{input:{ngayGioVaoThucTe:u,ngayGioRaThucTe:i}}});return Me(s==null?void 0:s.updateBangChamCongNgay,"Không thể điều chỉnh công.")}const ie={NORMAL:{label:"Đủ ca",bg:"#ECFDF5",text:"#065F46",border:"#A7F3D0",abnormal:!1},LEAVE_VACATION:{label:"Nghỉ lễ",bg:"#EFF6FF",text:"#1E40AF",border:"#BFDBFE",abnormal:!1},LEAVE_NORMAL:{label:"Nghỉ phép",bg:"#F5F3FF",text:"#5B21B6",border:"#DDD6FE",abnormal:!1},WORK_IN_VACATION:{label:"Làm việc trong lễ",bg:"#ECFEFF",text:"#155E75",border:"#A5F3FC",abnormal:!1},HALF_WORK:{label:"Nửa công",bg:"#FFFBEB",text:"#92400E",border:"#FDE68A",abnormal:!1},LEAVE_ABNORMAL:{label:"Nghỉ bất thường",bg:"#FFF1F2",text:"#9F1239",border:"#FECDD3",abnormal:!0},ATTENDANCE_ABNORMAL:{label:"Công bất thường",bg:"#FEF2F2",text:"#991B1B",border:"#FECACA",abnormal:!0},CHECK_YOUR_LOG_WORK:{label:"Cần kiểm tra log công",bg:"#FFF7ED",text:"#9A3412",border:"#FED7AA",abnormal:!0}},Kt={label:"Chưa có dữ liệu",bg:"#F8FAFC",text:"#475569",border:"#E2E8F0",abnormal:!1},An=e=>e?ie[e.trangThaiCong||""]||ie.ATTENDANCE_ABNORMAL:Kt,Ae=e=>e?[e.ho,e.tenDem,e.ten].filter(Boolean).join(" ").trim()||e.hoTen||e.maNhanVien:"";function ee(e){const u=e.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(u)||!Number.isFinite(Date.parse(u+"T12:00:00Z"))||new Date(u+"T12:00:00Z").toISOString().slice(0,10)!==u)throw new Error("Ngày chấm công không hợp lệ: "+e);return u}const fn=e=>e?ee(e).split("-").reverse().join("/"):"—";function nt(e,u){const i=new Date(Date.UTC(e,u-1,1));i.setUTCFullYear(e);const s=(i.getUTCDay()+6)%7,h=new Date(i);return h.setUTCMonth(h.getUTCMonth()+1),h.setUTCDate(0),Array.from({length:Math.ceil((s+h.getUTCDate())/7)*7},(g,$)=>{const T=$-s+1;return T<1||T>h.getUTCDate()?null:String(e).padStart(4,"0")+"-"+String(u).padStart(2,"0")+"-"+String(T).padStart(2,"0")})}function Ft(e,u){const i=new Map;for(const s of e){const h=ee(s.ngayChamCong);if(i.has(h))throw new Error("Có nhiều bản ghi công cùng ngày "+fn(h)+".");i.set(h,s)}return i}const Bn=(e,u=!1)=>typeof e=="number"&&Number.isFinite(e)?new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2}).format(u?e/60:e):"—",Ot=[{key:"soNgayCongChuan",label:"Công chuẩn",visible:!0},{key:"soNgayCongThucTe",label:"Công thực tế",visible:!0},{key:"soNgayNghiHuongLuong",label:"Nghỉ có lương",visible:!0},{key:"soNgayNghiKhongHuongLuong",label:"Nghỉ không lương",visible:!0},{key:"tongSoNgayHuongLuong",label:"Công hưởng lương",visible:!0},{key:"soNgayDiMuon",label:"Ngày đi muộn",visible:!1},{key:"soPhutDiMuon",label:"Phút đi muộn",visible:!1},{key:"soNgayVeSom",label:"Ngày về sớm",visible:!1},{key:"soPhutVeSom",label:"Phút về sớm",visible:!1},{key:"soPhutTangCa",label:"Giờ tăng ca",visible:!1,hours:!0},{key:"soNgayTangCa",label:"Ngày tăng ca",visible:!1},{key:"soPhutQuaDem",label:"Phút qua đêm",visible:!1},{key:"soNgayNghi",label:"Tổng ngày nghỉ",visible:!1},{key:"soNgayNghiChinhSach",label:"Ngày nghỉ chính sách",visible:!1},{key:"soNgayNghiBu",label:"Ngày nghỉ bù",visible:!1}],qt=(e,u)=>JSON.stringify([e,ee(u)]);function Ut(e,u){const i=new Map;for(const s of e){if(u&&s.maNhanVien!==u)throw new Error("API trả dữ liệu của nhân viên khác.");const h=qt(s.maNhanVien,s.ngayChamCong);if(i.has(h))throw new Error("Có nhiều bản ghi công của nhân viên "+s.maNhanVien+" trong ngày "+fn(s.ngayChamCong)+".");i.set(h,s)}return i}const zt=(e,u)=>nt(e,u).filter(i=>!!i),Mt=["CN","T2","T3","T4","T5","T6","T7"];function je(e){const[u,i]=e.split("-").map(Number);return zt(u,i).map(s=>{const h=Mt[new Date(s+"T12:00:00Z").getUTCDay()];return{date:s,day:Number(s.slice(-2)),weekday:h,weekend:h==="T7"||h==="CN"}})}function Ht(e,u){var h;const i=new Set(u.map(g=>g.date)),s=new Map;for(const g of e){const $=(h=g.ngayChamCong)==null?void 0:h.slice(0,10);if(!$||!i.has($))continue;const T=g.maNhanVien?"employee:"+g.maNhanVien:"record:"+g.id;let L=s.get(T);L||(L={key:T,person:g,cells:new Map},s.set(T,L));const k=L.cells.get($)??[];k.push(g),L.cells.set($,k)}return[...s.values()].sort((g,$)=>(g.person.maNhanVien||"").localeCompare($.person.maNhanVien||"","vi",{numeric:!0}))}const we={A:"Ca chiều",M:"Ca sáng",N:"Ca đêm",D:"Ca hành chính"},Te=e=>String((e==null?void 0:e.loaiHinhLamViec)??"").trim().toUpperCase(),ye=e=>{var u;return((u=e==null?void 0:e.kyHieuCa)==null?void 0:u.trim().toUpperCase())??""};function be(e){const u=e.trim().charAt(0).toUpperCase();return Object.hasOwn(we,u)?u:""}const Oe=e=>(e.soLanQuet??0)>0||!!(e.ngayGioVaoThucTe||e.ngayGioRaThucTe),_e={"+":"Có log ngày lễ hoặc cuối tuần",OFF:"Nghỉ ngày lễ hoặc cuối tuần",PH:"Ngày lễ có ghi nhận nghỉ phép","0.5":"Làm nửa ca","?":"Cần kiểm tra",1:"Log bình thường",0:"Ngày nghỉ"};function Gt(e,u,i=!1,s){const h=(e==null?void 0:e.map(Te).find(Boolean))||Te(s);if(h==="1"&&(u||i))return e!=null&&e.some(Oe)?"+":"OFF";if(!(e!=null&&e.length))return;if(h==="C"&&i&&e.some(T=>T.maLoaiNghiPhep!=null))return"PH";if(!h&&u&&e.some(Oe))return"+";const g=T=>/^LEAVE(?:_|$)/.test(T.trangThaiCong??"");if(e.every(g))return"0";const $=e.reduce((T,L)=>T+(L.soPhutLamViec??0),0);return $>0&&$<=240?"0.5":e.every(T=>g(T)||T.trangThaiCong==="NORMAL")?"1":"?"}async function jt(e,u,i){const s=new Map;for(let h=1,g=1;h<=g;h++){i.throwIfAborted();const $=await e(u,h,100,i);if(i.throwIfAborted(),h!==$.pageIndex&&$.items.length)throw new Error("Máy chủ trả về trang công ngày không đúng yêu cầu.");for(const T of $.items)s.set(String(T.id),T);g=$.totalPages}return[...s.values()]}const _t={class:"daily-attendance","aria-labelledby":"daily-attendance-heading"},Xt={class:"daily-heading"},Qt={key:0,class:"daily-notice",role:"status"},Wt={key:0,class:"daily-notice daily-error",role:"alert"},Jt=["disabled"],Zt=["value"],Yt=["value"],na=["value"],ea={key:1,class:"daily-notice daily-error",role:"alert"},ta=["role"],aa={key:0},la=["aria-busy"],oa={class:"daily-heading daily-results-header"},ia={key:0},sa={class:"daily-legend","aria-label":"Chú thích ký hiệu công"},ra=["data-shift"],ua={key:0,class:"daily-state",role:"status"},da={key:1,class:"daily-state",role:"status"},ca={key:2,class:"daily-notice daily-error",role:"alert"},ha={key:3,class:"daily-state"},ga={key:4},pa={class:"daily-table-scroll",role:"region","aria-label":"Bảng công theo ngày trong tháng, cuộn để xem đầy đủ",tabindex:"0"},ma={class:"daily-table"},va=["datetime"],ya=["title"],ba={scope:"row",class:"daily-person"},fa=["data-shift","aria-label","title","onClick"],ka=["data-shift"],xa={key:2,class:"daily-no-data","aria-label":"Chưa có dữ liệu"},Ca=["checked","disabled"],wa=["checked","disabled"],Ta=["disabled"],Na=["value"],$a={key:0,role:"status"},Pa={class:"daily-dialog-actions"},Sa={key:0,class:"daily-dialog"},Da={key:0},Ba=["value"],Va={class:"daily-detail-fields"},La={key:0},Ea={key:1,class:"daily-dialog-actions daily-detail-actions"},Ra=["disabled"],Aa=["disabled"],Ia={key:0,class:"daily-notice daily-error",role:"alert"},Ka={class:"daily-dialog-actions"},Fa=te({__name:"AttendanceListView",setup(e){const u=rt(),i=Ne(),s=qe(),h=E(()=>(u.role==="Admin"||u.role==="HR Staff")&&i.can("attendance")),g=E(()=>h.value&&i.can("attendance","edit")),$=f(20),T=f(jn().slice(0,7)),L=f(T.value),k=re({periodId:"",fromDate:"",toDate:"",department:"",status:""}),R=f(),G=f([]),O=f([]),z=f(!1),U=f(""),X=f([]),M=f(1),ln=f([]),b=f(""),C=E(()=>new Set(X.value.filter(d=>d.ngayLe&&d.ngayChamCong).map(d=>{var a;return(a=d.ngayChamCong)==null?void 0:a.slice(0,10)}))),K=E(()=>je(L.value).map(d=>{var a;return{...d,holiday:((a=ln.value.find(c=>d.date>=Ge(c.tuNgay)&&d.date<=Ge(c.denNgay)))==null?void 0:a.tenNgayLe)||(C.value.has(d.date)?"Ngày lễ":"")}})),Z=E(()=>Ht(X.value,K.value)),v=E(()=>Z.value.slice((M.value-1)*$.value,M.value*$.value).map(d=>({...d,days:K.value.map(a=>{var r;const c=d.cells.get(a.date),H=R.value&&a.date>=R.value.fromDate&&a.date<=R.value.toDate&&!((r=R.value)!=null&&r.status),an=!!(a.holiday||c!=null&&c.some(p=>p.ngayLe)),En=[...new Set(c==null?void 0:c.map(p=>be(ye(p))).filter(Boolean))],qn=Gt(c,a.weekend,an,H?d.person:void 0),ne=new Set(c==null?void 0:c.filter(p=>p.trangThaiCong==="NORMAL").map(ye).filter(Boolean)),w=qn==="1"&&ne.size?[...ne].join("/"):qn;return{...a,records:c,holiday:an,shift:En.length===1?En[0]:"",symbol:qn,label:w,normalShifts:qn==="1"?[...ne]:[]}})}))),W=f(!1),rn=f(""),hn=f("");let mn,gn=!1;const Cn=f(!1),yn=f("day"),wn=f(""),Nn=f(jn()),j=f(!1),cn=f(),D=f(!1),m=f([]),P=f(0),x=E(()=>m.value[P.value]),Q=E(()=>({1:"Hành chính",C:"Làm việc theo ca"})[Te(x.value)]||"—"),I=f("");xn(x,async(d,a,c)=>{var H;if(I.value="",!(d!=null&&d.maLoaiNghiPhep))return;let S=!0;c(()=>{S=!1});try{const an=await ft(d.maBoPhan,Te(d)==="1"?"ADMINISTRATIVE":"ROTATING");S&&(I.value=((H=an.find(En=>En.workType==="0"&&En.id===d.maLoaiNghiPhep))==null?void 0:H.name)||"")}catch{}});const N=f(!1),q=f(!1),zn=f(!1),un=f(!1),Mn=f(""),bn=re({start:"",end:""}),Sn=E(()=>{var d;return!!((d=x.value)!=null&&d.bangPhanCaId&&(!x.value.ngayGioVaoThucTe||!x.value.ngayGioRaThucTe))}),me=E(()=>!!(x.value&&!x.value.bangPhanCaId&&Oe(x.value)));function De(){var a,c;const d=x.value;!d||d.locked||!Sn.value||!g.value||(bn.start=((a=d.ngayGioVaoThucTe)==null?void 0:a.slice(0,19))||"",bn.end=((c=d.ngayGioRaThucTe)==null?void 0:c.slice(0,19))||"",Mn.value="",N.value=!0)}async function Be(){const d=x.value;if(!d||d.locked||!Sn.value||!g.value||un.value)return;const a=H=>H.length===16?H+":00":H,c=a(bn.start),S=a(bn.end);if(!Number.isFinite(Date.parse(c))||!Number.isFinite(Date.parse(S))||c>=S){Mn.value="Nhập giờ vào và giờ ra hợp lệ. Giờ ra phải sau giờ vào.";return}un.value=!0,Mn.value="";try{await It(d.id,c,S),N.value=!1,ge(),await On()}catch(H){Mn.value=vn(H)}finally{un.value=!1}}const ue=d=>[d.ho,d.tenDem,d.ten].filter(Boolean).join(" ")||"Chưa rõ họ tên",Y=[{symbol:"1",label:"Log bình thường, thiếu ký hiệu ca"},{symbol:"?",label:"Cần kiểm tra"},{symbol:"0",label:"Ngày nghỉ"},{symbol:"+",label:"Log ngày nghỉ"},{symbol:"OFF",label:"Nghỉ lễ / cuối tuần"},{symbol:"PH",label:"Nghỉ phép ngày lễ"},{symbol:"0.5",label:"Nửa ca"}],tn=d=>({1:"normal","?":"check",0:"leave","+":"overtime",OFF:"leave",PH:"leave","0.5":"half"})[d],Hn=E(()=>new Map(O.value.map(({code:d,name:a})=>[d,a]))),Gn=E(()=>G.value.find(d=>String(d.id)===k.periodId)),Tn=E(()=>G.value.filter(d=>(d.trangThai==="O"||d.trangThai==="R")&&(yn.value==="batch"||Dn(d,Nn.value)))),Wn=E(()=>Tn.value.find(d=>String(d.id)===wn.value));function Jn(d){var a;return d?((a=ie[d])==null?void 0:a.label)||d:"—"}const Ln=E(()=>{const d=R.value;if(!d)return"";const a=G.value.find(S=>String(S.id)===d.periodId),c=d.fromDate&&d.toDate?d.fromDate===d.toDate?pn(d.fromDate):pn(d.fromDate)+" – "+pn(d.toDate):d.fromDate?"Từ "+pn(d.fromDate):d.toDate?"Đến "+pn(d.toDate):"";return[a?Fn(a):d.periodId||"Tất cả kỳ",c,d.department?Zn(d.department):"",d.status?Jn(d.status):""].filter(Boolean).join(" · ")});function jn(){const d=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date);return["year","month","day"].map(a=>{var c;return(c=d.find(S=>S.type===a))==null?void 0:c.value}).join("-")}function pn(d){return d?d.slice(0,10).split("-").reverse().join("/"):"—"}function ae(d,a){if(!d)return"—";const c=d.slice(11,16);return d.slice(0,10)===(a==null?void 0:a.slice(0,10))?c:pn(d)+" "+c}function Dn(d,a){return d.tuNgay.slice(0,10)<=a&&a<=d.denNgay.slice(0,10)}function Fn(d){return d.maKy||String(d.thang).padStart(2,"0")+"/"+d.nam}function le(d){return Fn(d)+" · "+pn(d.tuNgay)+" – "+pn(d.denNgay)}function Zn(d){return d?Hn.value.get(d)||d:"—"}async function On(){if(!R.value||gn)return;const d=R.value;mn==null||mn.abort();const a=new AbortController;mn=a,W.value=!0,rn.value="",b.value="",ln.value=[];const c=Number(L.value.slice(0,4)),S=At(c,a.signal).then(H=>{a.signal.aborted||(ln.value=H)}).catch(H=>{a.signal.aborted||(b.value=vn(H))});try{const H=await jt(Rt,d,a.signal);if(await S,a.signal.aborted)return;X.value=H,M.value=1}catch(H){a.signal.aborted||(rn.value=vn(H))}finally{a.signal.aborted||(W.value=!1)}}function _n(){if(hn.value="",k.fromDate&&k.toDate&&k.toDate<k.fromDate){hn.value="Đến ngày phải từ ngày bắt đầu trở đi.";return}const d=Gn.value;if(d&&[k.fromDate,k.toDate].some(ne=>ne&&!Dn(d,ne))){hn.value="Khoảng ngày chấm công nằm ngoài kỳ đã chọn.";return}const a=/^\d{4}-(0[1-9]|1[0-2])$/.test(T.value)?je(T.value):[];if(!a.length){hn.value="Chọn tháng hiển thị hợp lệ.";return}const c=a[0].date,S=a[a.length-1].date,H=k.fromDate||c,an=k.toDate||S;if(H<c||H>S||an<c||an>S){hn.value="Từ ngày và đến ngày phải nằm trong tháng hiển thị.";return}if(d&&(H>d.denNgay.slice(0,10)||an<d.tuNgay.slice(0,10))){hn.value="Kỳ đã chọn không có ngày nào trong tháng hiển thị.";return}const En=d==null?void 0:d.tuNgay.slice(0,10),qn=d==null?void 0:d.denNgay.slice(0,10);L.value=T.value,R.value={...k,fromDate:En&&H<En?En:H,toDate:qn&&an>qn?qn:an},X.value=[],M.value=1,On()}async function Xn(){z.value=!0,U.value="";try{const d=await ze({nam:null,thang:null,trangThai:null});gn||(G.value=d)}catch(d){gn||(U.value=vn(d))}finally{gn||(z.value=!1)}}Ue(async()=>{if(!h.value||(Je().then(H=>{gn||(O.value=H)}).catch(()=>{}),await Xn(),gn||R.value))return;const d=s.query.date,a=typeof d=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:"",c=a?G.value.filter(H=>Dn(H,a)):[],S=c.length===1?c[0]:void 0;k.periodId=S?String(S.id):"",a&&(T.value=a.slice(0,7)),k.fromDate=a,k.toDate=a,_n()});function en(){const d=Gn.value;if(!d)return;const a=d.tuNgay.slice(0,7),c=d.denNgay.slice(0,7);(T.value<a||T.value>c)&&(T.value=a),k.fromDate&&!Dn(d,k.fromDate)&&(k.fromDate=""),k.toDate&&!Dn(d,k.toDate)&&(k.toDate="")}function Yn(d){yn.value=d;const c=Tn.value.find(S=>{var H;return String(S.id)===((H=R.value)==null?void 0:H.periodId)})??(Tn.value.length===1?Tn.value[0]:void 0);wn.value=c?String(c.id):""}function ve(){Nn.value=jn(),Yn("day"),Cn.value=!0}async function he(){var H;const d=Wn.value;if(!g.value||!d||j.value)return;const a=String(d.id),c=yn.value==="day"?{kind:"day",date:Nn.value}:{kind:"batch"},S=c.kind==="day"?pn(c.date):Fn(d);j.value=!0,cn.value=void 0;try{const an=await Ce(a,c);if(gn)return;cn.value={success:an.isResults,scope:S,message:an.isResults?an.message:vn(an.message),code:(H=an.data)==null?void 0:H.result}}catch(an){if(gn)return;cn.value={success:!1,scope:S,message:vn(an)}}finally{if(!gn){j.value=!1,Cn.value=!1;const an=c.kind==="day"?c.date:"";Object.assign(k,{periodId:a,fromDate:an,toDate:an,department:"",status:""}),T.value=an?an.slice(0,7):d.tuNgay.slice(0,7),_n()}}}function Ve(d){d.length&&(m.value=d,P.value=0,D.value=!0)}function ge(){D.value=!1,m.value=[]}return $e(()=>{gn=!0,mn==null||mn.abort()}),(d,a)=>(l(),o("section",_t,[n("header",Xt,[a[24]||(a[24]=n("h1",{id:"daily-attendance-heading"},"Bảng chấm công ngày",-1)),g.value?(l(),$n(J,{key:0,label:"Chấm công ngày",icon:"pi pi-calculator",loading:j.value,disabled:z.value||j.value,onClick:ve},null,8,["loading","disabled"])):B("",!0)]),h.value?(l(),o(A,{key:1},[U.value?(l(),o("p",Wt,[V(" Không thể tải danh sách kỳ. "+t(U.value)+" ",1),F(J,{label:"Tải lại kỳ",text:"",disabled:z.value,onClick:Xn},null,8,["disabled"])])):B("",!0),n("form",{class:"daily-filters",onSubmit:se(_n,["prevent"])},[n("label",null,[a[25]||(a[25]=n("span",null,"Tháng hiển thị",-1)),on(n("input",{"onUpdate:modelValue":a[0]||(a[0]=c=>T.value=c),type:"month",required:"",onChange:a[1]||(a[1]=c=>{k.fromDate="",k.toDate=""})},null,544),[[In,T.value]])]),n("label",null,[a[27]||(a[27]=n("span",null,"Kỳ công",-1)),on(n("select",{"onUpdate:modelValue":a[2]||(a[2]=c=>k.periodId=c),disabled:z.value,onChange:en},[a[26]||(a[26]=n("option",{value:""},"Tất cả kỳ",-1)),(l(!0),o(A,null,_(G.value,c=>(l(),o("option",{key:c.id,value:String(c.id)},t(le(c)),9,Zt))),128))],40,Jt),[[Pn,k.periodId]])]),n("label",null,[a[28]||(a[28]=n("span",null,"Từ ngày",-1)),on(n("input",{"onUpdate:modelValue":a[3]||(a[3]=c=>k.fromDate=c),type:"date"},null,512),[[In,k.fromDate]])]),n("label",null,[a[29]||(a[29]=n("span",null,"Đến ngày",-1)),on(n("input",{"onUpdate:modelValue":a[4]||(a[4]=c=>k.toDate=c),type:"date"},null,512),[[In,k.toDate]])]),n("label",null,[a[31]||(a[31]=n("span",null,"Bộ phận",-1)),on(n("select",{"onUpdate:modelValue":a[5]||(a[5]=c=>k.department=c)},[a[30]||(a[30]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),o(A,null,_(O.value,c=>(l(),o("option",{key:c.code,value:c.code},t(c.name),9,Yt))),128))],512),[[Pn,k.department]])]),n("label",null,[a[33]||(a[33]=n("span",null,"Trạng thái công",-1)),on(n("select",{"onUpdate:modelValue":a[6]||(a[6]=c=>k.status=c)},[a[32]||(a[32]=n("option",{value:""},"Tất cả trạng thái",-1)),(l(!0),o(A,null,_(y(ie),(c,S)=>(l(),o("option",{key:S,value:S},t(c.label),9,na))),128))],512),[[Pn,k.status]])]),F(J,{type:"submit",label:"Xem dữ liệu",icon:"pi pi-filter",outlined:""})],32),hn.value?(l(),o("p",ea,t(hn.value),1)):B("",!0),cn.value?(l(),o("div",{key:2,class:sn(["daily-notice",cn.value.success?"daily-success":"daily-error"]),role:cn.value.success?"status":"alert"},[n("strong",null,t(cn.value.scope),1),n("span",null,t(cn.value.message),1),cn.value.code!==void 0?(l(),o("small",aa,"Mã kết quả "+t(cn.value.code),1)):B("",!0)],10,ta)):B("",!0),n("section",{class:"daily-results","aria-label":"Kết quả chấm công ngày","aria-busy":W.value||j.value},[n("header",oa,[n("div",null,[a[34]||(a[34]=n("h2",null,"Kết quả chấm công",-1)),Ln.value?(l(),o("p",ia,[V(t(Ln.value)+" ",1),!W.value&&!rn.value?(l(),o(A,{key:0},[V(" · "+t(Z.value.length.toLocaleString("vi-VN"))+" nhân viên · "+t(X.value.length.toLocaleString("vi-VN"))+" bản ghi",1)],64)):B("",!0)])):B("",!0)]),R.value?(l(),$n(J,{key:0,label:"Tải lại",icon:"pi pi-refresh",text:"",disabled:W.value||j.value,onClick:a[7]||(a[7]=c=>On())},null,8,["disabled"])):B("",!0)]),n("div",sa,[(l(),o(A,null,_(Y,c=>n("span",{key:c.symbol},[n("strong",{class:sn(["daily-symbol",tn(c.symbol)])},t(c.symbol),3),V(" "+t(c.label),1)])),64)),a[35]||(a[35]=n("span",null,[n("strong",{class:"daily-no-data"},"—"),V(" Chưa có dữ liệu")],-1)),a[36]||(a[36]=n("span",null,[n("i",{class:"daily-weekend-swatch","aria-hidden":"true"}),V(" Thứ Bảy / Chủ Nhật")],-1)),a[37]||(a[37]=n("span",null,[n("i",{class:"daily-holiday-swatch","aria-hidden":"true"}),V(" Ngày lễ")],-1)),(l(!0),o(A,null,_(y(we),(c,S)=>(l(),o("span",{key:S},[n("i",{class:"daily-shift-dot","data-shift":S,"aria-hidden":"true"},null,8,ra),V(" "+t(S)+" · "+t(c),1)]))),128))]),b.value?(l(),o("p",ua," Không tải được lịch nghỉ lễ. "+t(b.value),1)):B("",!0),W.value||z.value&&!R.value?(l(),o("p",da," Đang tải bảng chấm công… ")):rn.value?(l(),o("p",ca,t(rn.value),1)):X.value.length?(l(),o("div",ga,[n("div",pa,[n("table",ma,[n("thead",null,[n("tr",null,[a[38]||(a[38]=n("th",{scope:"col",class:"daily-person"},"Thông tin nhân viên",-1)),(l(!0),o(A,null,_(K.value,c=>(l(),o("th",{key:c.date,scope:"col",class:sn({"daily-weekend":c.weekend,"daily-holiday":c.holiday})},[n("time",{datetime:c.date},t(c.day),9,va),n("small",{title:c.holiday||void 0},t(c.holiday?"Lễ":c.weekday),9,ya)],2))),128))])]),n("tbody",null,[(l(!0),o(A,null,_(v.value,c=>(l(),o("tr",{key:c.key},[n("th",ba,[n("strong",null,t(ue(c.person)),1),n("small",null,t(c.person.maNhanVien||"—")+" · "+t(c.person.tenBoPhan||Zn(c.person.maBoPhan)),1)]),(l(!0),o(A,null,_(c.days,S=>(l(),o("td",{key:S.date,class:sn({"daily-weekend":S.weekend,"daily-holiday":S.holiday})},[S.symbol&&S.records?(l(),o("button",{key:0,type:"button",class:sn(["daily-symbol daily-cell-button",tn(S.symbol)]),"data-shift":S.shift,style:ke({borderBottom:S.shift?"3px solid var(--shift-color)":void 0}),"aria-label":ue(c.person)+" · "+pn(S.date)+" · "+y(_e)[S.symbol]+(S.label!==S.symbol?" · "+S.label:""),title:S.label+" · "+y(_e)[S.symbol],onClick:H=>Ve(S.records)},[S.normalShifts.length?(l(!0),o(A,{key:0},_(S.normalShifts,(H,an)=>(l(),o("span",{key:H,class:"daily-shift-code","data-shift":y(be)(H)},t(an?"/":"")+t(H),9,ka))),128)):(l(),o(A,{key:1},[V(t(S.label),1)],64))],14,fa)):S.symbol?(l(),o("strong",{key:1,class:sn(["daily-symbol",tn(S.symbol)])},t(S.symbol),3)):(l(),o("span",xa,"—"))],2))),128))]))),128))])])]),Z.value.length>20?(l(),$n(y(We),{key:0,first:(M.value-1)*$.value,rows:$.value,"rows-per-page-options":[20,50,100],"total-records":Z.value.length,template:"PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown","current-page-report-template":"{first}–{last} / {totalRecords} nhân viên",onPage:a[8]||(a[8]=c=>{$.value=c.rows,M.value=c.page+1})},null,8,["first","rows","total-records"])):B("",!0)])):(l(),o("p",ha,"Chưa có bản ghi cho phạm vi đã chọn."))],8,la)],64)):(l(),o("p",Qt," Quyền xem bảng chấm công ngày dành cho Admin và HR Staff. ")),F(y(Qn),{visible:Cn.value,"onUpdate:visible":a[13]||(a[13]=c=>Cn.value=c),header:"Xác nhận chấm công",modal:"",draggable:!1,closable:!j.value,"close-on-escape":!j.value,style:{width:"min(580px, calc(100vw - 28px))"}},{default:dn(()=>[n("form",{class:"daily-dialog",onSubmit:se(he,["prevent"])},[n("fieldset",null,[a[41]||(a[41]=n("legend",null,"Phạm vi chấm công",-1)),n("label",{class:sn(["daily-choice",{selected:yn.value==="day"}])},[n("input",{type:"radio",name:"calculation-kind",checked:yn.value==="day",disabled:j.value,onChange:a[9]||(a[9]=c=>Yn("day"))},null,40,Ca),n("span",null,[a[39]||(a[39]=n("strong",null,"Ngày hiện tại",-1)),n("small",null,t(pn(Nn.value))+" · Toàn bộ nhân viên",1)])],2),n("label",{class:sn(["daily-choice",{selected:yn.value==="batch"}])},[n("input",{type:"radio",name:"calculation-kind",checked:yn.value==="batch",disabled:j.value,onChange:a[10]||(a[10]=c=>Yn("batch"))},null,40,wa),a[40]||(a[40]=n("span",null,[n("strong",null,"Theo kỳ (tháng)"),n("small",null,"Tất cả ngày và bộ phận trong kỳ được chọn")],-1))],2)]),n("label",null,[a[43]||(a[43]=n("span",null,"Kỳ chấm công",-1)),on(n("select",{"onUpdate:modelValue":a[11]||(a[11]=c=>wn.value=c),disabled:j.value||!Tn.value.length},[a[42]||(a[42]=n("option",{value:""},"Chọn kỳ chấm công",-1)),(l(!0),o(A,null,_(Tn.value,c=>(l(),o("option",{key:c.id,value:String(c.id)},t(le(c))+" · "+t(y(Ke)[c.trangThai]),9,Na))),128))],8,Ta),[[Pn,wn.value]])]),Tn.value.length?B("",!0):(l(),o("p",$a,t(yn.value==="day"?"Không có kỳ khả dụng cho ngày hiện tại.":"Không có kỳ khả dụng để chấm công."),1)),n("div",Pa,[F(J,{type:"button",label:"Hủy",severity:"secondary",outlined:"",disabled:j.value,onClick:a[12]||(a[12]=c=>Cn.value=!1)},null,8,["disabled"]),F(J,{type:"submit",label:"Xác nhận chấm công",icon:"pi pi-check",loading:j.value,disabled:!Wn.value||j.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),F(y(mt),{visible:D.value,position:"right",header:"Chi tiết chấm công ngày",style:{width:"min(660px, 100vw)"},"onUpdate:visible":ge},{default:dn(()=>{var c;return[x.value?(l(),o("section",Sa,[n("div",null,[n("h2",null,t(ue(x.value)),1),n("p",null,t(pn(x.value.ngayChamCong))+" · "+t(x.value.tenBoPhan||"Chưa rõ bộ phận"),1)]),m.value.length>1?(l(),o("label",Da,[a[44]||(a[44]=V(" Bản ghi trong ngày ",-1)),on(n("select",{"onUpdate:modelValue":a[14]||(a[14]=S=>P.value=S)},[(l(!0),o(A,null,_(m.value,(S,H)=>{var an;return l(),o("option",{key:S.id,value:H},t(H+1)+" · "+t([S.tenCa||y(we)[y(be)(y(ye)(S))],(an=y(ie)[S.trangThaiCong||""])==null?void 0:an.label].filter(Boolean).join(" · ")),9,Ba)}),128))],512),[[Pn,P.value,void 0,{number:!0}]])])):B("",!0),n("dl",Va,[n("div",null,[a[45]||(a[45]=n("dt",null,"Bộ phận",-1)),n("dd",null,t(x.value.tenBoPhan||Hn.value.get(x.value.maBoPhan||"")||"—"),1)]),n("div",null,[a[46]||(a[46]=n("dt",null,"Chức vụ",-1)),n("dd",null,t(x.value.tenChucVu||"—"),1)]),n("div",null,[a[47]||(a[47]=n("dt",null,"Ca làm việc",-1)),n("dd",null,t(x.value.tenCa||y(we)[y(be)(y(ye)(x.value))]||"—"),1)]),n("div",null,[a[48]||(a[48]=n("dt",null,"Loại hình làm việc",-1)),n("dd",null,t(Q.value),1)]),n("div",null,[a[49]||(a[49]=n("dt",null,"Giờ theo ca",-1)),n("dd",null,t(x.value.gioBatDau??"—")+" – "+t(x.value.gioKetThuc??"—"),1)]),n("div",null,[a[50]||(a[50]=n("dt",null,"Giờ vào thực tế",-1)),n("dd",null,t(ae(x.value.ngayGioVaoThucTe,x.value.ngayChamCong)),1)]),n("div",null,[a[51]||(a[51]=n("dt",null,"Giờ ra thực tế",-1)),n("dd",null,t(ae(x.value.ngayGioRaThucTe,x.value.ngayChamCong)),1)]),n("div",null,[a[52]||(a[52]=n("dt",null,"Số lượt quét",-1)),n("dd",null,t(x.value.soLanQuet??"—"),1)]),n("div",null,[a[53]||(a[53]=n("dt",null,"Phút làm việc",-1)),n("dd",null,t(x.value.soPhutLamViec??"—"),1)]),n("div",null,[a[54]||(a[54]=n("dt",null,"Phút đi trễ / về sớm",-1)),n("dd",null,t(x.value.soPhutVaoTre??"—")+" / "+t(x.value.soPhutVeSom??"—"),1)]),n("div",null,[a[55]||(a[55]=n("dt",null,"Trạng thái công",-1)),n("dd",null,t(((c=y(ie)[x.value.trangThaiCong||""])==null?void 0:c.label)||"Chưa xác định"),1)]),n("div",null,[a[56]||(a[56]=n("dt",null,"Khóa",-1)),n("dd",null,t(x.value.locked==null?"—":x.value.locked?"Đã khóa":"Chưa khóa"),1)]),n("div",null,[a[57]||(a[57]=n("dt",null,"Khoảng kỳ công",-1)),n("dd",null,t(pn(x.value.tuNgay??null))+" – "+t(pn(x.value.denNgay??null)),1)]),n("div",null,[a[58]||(a[58]=n("dt",null,"Email",-1)),n("dd",null,t(x.value.email||"—"),1)]),n("div",null,[a[59]||(a[59]=n("dt",null,"Giới tính",-1)),n("dd",null,t({M:"Nam",F:"Nữ",true:"Nam",false:"Nữ"}[String(x.value.gioiTinh)]||"—"),1)]),n("div",null,[a[60]||(a[60]=n("dt",null,"Trạng thái kỳ",-1)),n("dd",null,t(y(Ke)[x.value.trangThai]||"—"),1)]),n("div",null,[a[61]||(a[61]=n("dt",null,"Ngày sinh",-1)),n("dd",null,t(pn(x.value.ngaySinh??null)),1)]),n("div",null,[a[62]||(a[62]=n("dt",null,"Phân ca",-1)),n("dd",null,t(x.value.bangPhanCaId?"Đã phân ca":"Chưa phân ca"),1)]),n("div",null,[a[63]||(a[63]=n("dt",null,"Phút tiêu chuẩn / qua đêm",-1)),n("dd",null,t(x.value.soPhutTieuChuan??"—")+" / "+t(x.value.soPhutQuaDem??"—"),1)]),n("div",null,[a[64]||(a[64]=n("dt",null,"Nghỉ có lương / không lương / bù",-1)),n("dd",null,t(x.value.nghiPhepHuongLuong??"—")+" / "+t(x.value.nghiPhepKhongLuong??"—")+" / "+t(x.value.nghiPhepBu??"—"),1)]),n("div",null,[a[65]||(a[65]=n("dt",null,"Loại nghỉ phép",-1)),n("dd",null,t(I.value||(x.value.maLoaiNghiPhep?"Đã ghi nhận":"Chưa ghi nhận")),1)]),n("div",null,[a[66]||(a[66]=n("dt",null,"Ngày lễ / cuối tuần",-1)),n("dd",null,t(x.value.ngayLe?"Ngày lễ":x.value.ngayCuoiTuan?"Cuối tuần":"—"),1)]),n("div",null,[a[67]||(a[67]=n("dt",null,"Cách tính ca",-1)),n("dd",null,[V(t(x.value.toanCa==null?"—":x.value.toanCa?"Toàn ca":"Một phần ca"),1),x.value.tinhCaDem?(l(),o("small",La,"Tính ca đêm")):B("",!0)])]),n("div",null,[a[68]||(a[68]=n("dt",null,"Số lần chỉnh sửa",-1)),n("dd",null,t(x.value.chinhSuaCongLan??"—"),1)]),n("div",null,[a[69]||(a[69]=n("dt",null,"Cập nhật lần cuối",-1)),n("dd",null,t(ae(x.value.ngayCapNhatLaiCong??null,null)),1)])]),Sn.value||me.value?(l(),o("div",Ea,[Sn.value&&g.value?(l(),$n(J,{key:0,label:"Điều chỉnh công",icon:"pi pi-pencil",disabled:!!x.value.locked,onClick:De},null,8,["disabled"])):B("",!0),Sn.value&&x.value.maNhanVien&&y(i).can("leave","create")?(l(),$n(J,{key:1,label:"Nghỉ phép",icon:"pi pi-calendar",outlined:"",onClick:a[15]||(a[15]=S=>q.value=!0)})):B("",!0),me.value?(l(),o(A,{key:2},[a[70]||(a[70]=n("p",null,"Để lưu tăng ca, cần phân ca cho nhân viên vào ngày này.",-1)),F(J,{label:"Bổ sung tăng ca",icon:"pi pi-clock",disabled:""})],64)):B("",!0)])):B("",!0)])):B("",!0)]}),_:1},8,["visible"]),F(y(Qn),{visible:N.value,"onUpdate:visible":a[19]||(a[19]=c=>N.value=c),header:"Điều chỉnh công",modal:"",closable:!un.value,"close-on-escape":!un.value,style:{width:"min(480px, 94vw)"}},{default:dn(()=>[n("form",{class:"daily-dialog",onSubmit:se(Be,["prevent"])},[n("label",null,[a[71]||(a[71]=V("Giờ vào thực tế",-1)),on(n("input",{"onUpdate:modelValue":a[16]||(a[16]=c=>bn.start=c),type:"datetime-local",step:"1",required:"",disabled:un.value},null,8,Ra),[[In,bn.start]])]),n("label",null,[a[72]||(a[72]=V("Giờ ra thực tế",-1)),on(n("input",{"onUpdate:modelValue":a[17]||(a[17]=c=>bn.end=c),type:"datetime-local",step:"1",required:"",disabled:un.value},null,8,Aa),[[In,bn.end]])]),Mn.value?(l(),o("p",Ia,t(Mn.value),1)):B("",!0),n("div",Ka,[F(J,{type:"button",label:"Hủy",outlined:"",disabled:un.value,onClick:a[18]||(a[18]=c=>N.value=!1)},null,8,["disabled"]),F(J,{type:"submit",label:"Lưu điều chỉnh",loading:un.value,disabled:un.value},null,8,["loading","disabled"])])],32)]),_:1},8,["visible","closable","close-on-escape"]),F(y(Qn),{visible:q.value,"onUpdate:visible":a[23]||(a[23]=c=>q.value=c),header:"Tạo đơn nghỉ phép",modal:"",closable:!zn.value,"close-on-escape":!zn.value,style:{width:"min(660px, 94vw)"}},{default:dn(()=>{var c,S;return[q.value&&((c=x.value)!=null&&c.maNhanVien)&&y(i).can("leave","create")?(l(),$n(xt,{key:0,"employee-id":x.value.maNhanVien,"employee-name":ue(x.value),"initial-date":(S=x.value.ngayChamCong)==null?void 0:S.slice(0,10),onBusy:a[20]||(a[20]=H=>zn.value=H),onClose:a[21]||(a[21]=H=>q.value=!1),onSaved:a[22]||(a[22]=H=>{q.value=!1,ge(),On()})},null,8,["employee-id","employee-name","initial-date"])):B("",!0)]}),_:1},8,["visible","closable","close-on-escape"])]))}}),Oa=Pe(Fa,[["__scopeId","data-v-3f8432b7"]]),qa=`
  bangChamCongNgayId boSungCa boSungCong boSungNghiPhepRefId boSungTangCa
  coBiTruLuong congDat gioiTinh hoTen kiemTraKyCongDetailId kiemTraKyCongId
  maBoPhan maCa maCanhBao maLoi maNhanVien ngayChamCong ngayKiemTra ngaySinh
  soPhutTre soPhutVeSom tangCaRefId tenBoPhan noiDungQuyTac chanChotCong loaiHinhLamViec
`,Ua=`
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
`;const za=200;async function Xe(e,u,i){const s=Vn`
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
            items { ${qa} }
          }
          tongHop { ${Ua} }
        }
      }
    }
  `,{data:h}=await Un.query({query:s,variables:{pageIndex:u,pageSize:za},fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:i},queryDeduplication:!1}}),g=h==null?void 0:h.ketQuaKiemTraCong;if(!(g!=null&&g.isResults)||!g.data)throw new Error((g==null?void 0:g.message)||"Không thể tải kết quả kiểm tra công.");return g.data}async function Ma(e,u){var g,$,T,L,k,R,G,O;const i=await Xe(e,1,u),s=Math.max(1,Number((g=i.chiTiet)==null?void 0:g.totalPages)||1),h=[...(($=i.chiTiet)==null?void 0:$.items)??[]];for(let z=2;z<=s;z+=1){if(u!=null&&u.aborted)throw new DOMException("Request aborted","AbortError");const U=await Xe(e,z,u);if(((T=U.tongHop)==null?void 0:T.kiemTraKyCongId)!==((L=i.tongHop)==null?void 0:L.kiemTraKyCongId)||((k=U.tongHop)==null?void 0:k.chayKiemTraLanThu)!==((R=i.tongHop)==null?void 0:R.chayKiemTraLanThu))throw new Error("Kết quả kiểm tra vừa thay đổi. Vui lòng tải lại.");h.push(...((G=U.chiTiet)==null?void 0:G.items)??[])}return{...i,chiTiet:{...i.chiTiet,items:h,totalRecords:Number((O=i.chiTiet)==null?void 0:O.totalRecords)||h.length}}}async function et(e,u){const{data:i}=await Un.query({query:Vn`
      query AttendanceCloseCheck {
        kiemTraChotCong(kyChamCongId: ${Kn(e)}) {
          isResults
          message
          data { kyChamCongId trangThaiKy sanSangChotCong lyDo maLyDo danhSachMaChan soDongBiChan soPhanCaThieuCong }
        }
      }
    `,fetchPolicy:"no-cache",errorPolicy:"none",context:{fetchOptions:{signal:u},queryDeduplication:!1}}),s=i==null?void 0:i.kiemTraChotCong;if(!(s!=null&&s.isResults)||!s.data)throw new Error((s==null?void 0:s.message)||"Không thể kiểm tra điều kiện chốt công.");return s.data}async function Ha(e){const{data:u}=await Un.mutate({mutation:Vn`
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
    `,errorPolicy:"none"}),i=u==null?void 0:u.kiemTraCongTheoKy;if(!(i!=null&&i.isResults))throw new Error((i==null?void 0:i.message)||"Không thể kiểm tra công theo kỳ.");return i.message}function Ga(e,u,i){const s=Ze(),h=f(),g=f(),$=f(),T=f([]),L=f(""),k=f(!1),R=f(!1);let G,O=!1;const z=b=>b.ngayChot==null&&!["C","L"].includes(b.trangThai),U=E(()=>{var b;return!!(e.value&&!k.value&&!R.value&&((b=$.value)==null?void 0:b.sanSangChotCong)===!0&&String($.value.kyChamCongId)===String(e.value.id)&&Number($.value.soDongBiChan)===0&&Number($.value.soPhanCaThieuCong)===0)}),X=E(()=>!!(!k.value&&!R.value&&i()&&h.value&&e.value&&String(h.value.id)===String(e.value.id)&&z(h.value)));async function M(b=u.value==="check"){var v;if(O)return;G==null||G.abort();const C=(v=e.value)==null?void 0:v.id;if($.value=void 0,L.value="",T.value=[],h.value=void 0,g.value=void 0,k.value=C!=null,C==null)return;G=new AbortController;const{signal:K}=G,Z=et(String(C),K).then(W=>{K.aborted||($.value=W)}).catch(W=>{K.aborted||(L.value=vn(W))});if(b){const W=rn=>{K.aborted||T.value.push(vn(rn))};await Promise.all([Fe(C).then(rn=>{K.aborted||(h.value=rn)}).catch(W),Ma(String(C),K).then(rn=>{K.aborted||(g.value=rn)}).catch(W),Z])}else await Z;K.aborted||(k.value=!1)}async function ln(){var C,K;const b=(C=e.value)==null?void 0:C.id;if(!(b==null||!X.value)){R.value=!0,$.value=void 0;try{const Z=await Fe(b);if(O||String((K=e.value)==null?void 0:K.id)!==String(b)||!i())return;if(String(Z.id)!==String(b)||!z(Z))throw new Error("Kỳ đã chốt, bị khóa hoặc đã thay đổi.");const v=await Ha(b);O||s.success(v||"Đã kiểm tra công theo kỳ.")}catch(Z){O||s.error(Z)}finally{await M(!0),R.value=!1}}}return xn([()=>{var b;return(b=e.value)==null?void 0:b.id},()=>u.value==="check"],([b,C],[K])=>{!R.value&&(C||b!==K)&&M(C)}),$e(()=>{O=!0,G==null||G.abort()}),{freshPeriod:h,result:g,readiness:$,errors:T,readinessError:L,loading:k,checking:R,closeReady:U,canRun:X,refresh:M,run:ln}}const ja={class:"monthly-toolbar"},_a={key:0,class:"monthly-subtitle"},Xa={class:"check-actions"},Qa={class:"check-workspace"},Wa={"aria-label":"Lọc theo bộ phận",class:"check-departments"},Ja=["aria-pressed"],Za=["aria-pressed","onClick"],Ya=["aria-busy"],nl={class:"check-header"},el={key:0,class:"monthly-subtitle"},tl={key:1,class:"monthly-error",role:"alert"},al={key:2,class:"monthly-error",role:"alert"},ll={key:3,class:"check-empty",role:"status"},ol={key:4,class:"check-empty"},il={key:0,class:"monthly-metrics"},sl={class:"check-filters"},rl=["value"],ul={key:0,class:"monthly-subtitle"},dl={key:1,class:"check-empty"},cl={key:2,class:"check-scroll",role:"region","aria-label":"Bảng kết quả kiểm tra công",tabindex:"0"},hl={class:"check-grid"},gl={key:0,class:"monthly-error",role:"alert"},pl={class:"monthly-metrics"},ml={key:0},vl={key:0,class:"check-codes","aria-label":"Danh sách mã chặn"},yl={key:2},Ie=25,bl=te({__name:"AttendanceCheckTab",props:{period:{},freshPeriod:{},month:{},result:{},readiness:{},readinessError:{},errors:{},departments:{},loading:{type:Boolean},checking:{type:Boolean},canRun:{type:Boolean},closeReady:{type:Boolean},periodError:{}},emits:["run","refresh"],setup(e){const u=e,i=f(""),s=f(""),h=f(""),g=f(0),$=f(!1),T=E(()=>{var b,C;return((C=(b=u.result)==null?void 0:b.chiTiet)==null?void 0:C.items)??[]}),L=E(()=>{var b;return(b=u.result)==null?void 0:b.tongHop}),k=E(()=>{const b=new Map(u.departments.map(C=>[C.code,{...C,count:0}]));for(const C of T.value){const K=C.maBoPhan||"__unassigned",Z=b.get(K)??{code:K,label:C.tenBoPhan||C.maBoPhan||"Chưa có bộ phận",count:0};Z.count++,b.set(K,Z)}return[...b.values()].sort((C,K)=>C.label.localeCompare(K.label,"vi"))}),R=b=>(b||"").trim().toLocaleLowerCase("vi"),G=E(()=>T.value.filter(b=>{const C=R(s.value);return(!i.value||(b.maBoPhan||"__unassigned")===i.value)&&(!C||R(b.hoTen).includes(C)||R(b.maNhanVien).includes(C))})),O=E(()=>[...new Set(T.value.map(b=>b.maLoi).filter(b=>!!b))].sort()),z=E(()=>G.value.filter(b=>!h.value||b.maLoi===h.value)),U=E(()=>z.value.slice(g.value,g.value+Ie)),X=E(()=>{var b,C;return((C=(b=u.readiness)==null?void 0:b.danhSachMaChan)==null?void 0:C.split(/[,;|\r\n]+/).map(K=>K.trim()).filter(Boolean))??[]});xn([i,s,h,T],()=>{g.value=0}),xn(()=>{var b;return(b=u.period)==null?void 0:b.id},()=>{i.value="",s.value="",h.value="",$.value=!1});const M=[{label:"Mã nhân viên",value:b=>b.maNhanVien},{label:"Họ tên",value:b=>b.hoTen},{label:"Bộ phận",value:b=>b.tenBoPhan||b.maBoPhan},{label:"Ngày công",value:b=>fn(b.ngayChamCong)},{label:"Ca",value:b=>b.maCa},{label:"Kết quả",value:b=>b.congDat==null?null:b.congDat?"Đạt":"Không đạt"},{label:"Mã lỗi",value:b=>b.maLoi},{label:"Mã cảnh báo",value:b=>b.maCanhBao},{label:"Nội dung quy tắc",value:b=>b.noiDungQuyTac,wrap:!0},{label:"Phút đi trễ",value:b=>b.soPhutTre},{label:"Phút về sớm",value:b=>b.soPhutVeSom},{label:"Bổ sung ca",value:b=>ln(b.boSungCa)},{label:"Bổ sung công",value:b=>ln(b.boSungCong)},{label:"Bổ sung tăng ca",value:b=>ln(b.boSungTangCa)},{label:"Trừ lương",value:b=>ln(b.coBiTruLuong)},{label:"Chặn chốt",value:b=>ln(b.chanChotCong)}],ln=b=>b==null?null:b?"Có":"Không";return(b,C)=>{var K,Z;return l(),o(A,null,[n("div",ja,[n("div",null,[n("h2",null,"Kiểm tra công tháng "+t(e.month),1),e.period?(l(),o("p",_a,"Kỳ "+t(e.period.maKy),1)):B("",!0)]),n("div",Xa,[F(J,{label:"Tải lại",icon:"pi pi-refresh",severity:"secondary",text:"",disabled:e.loading||e.checking,onClick:C[0]||(C[0]=v=>b.$emit("refresh"))},null,8,["disabled"]),F(J,{label:"Kiểm tra công",icon:"pi pi-search",loading:e.checking,disabled:!e.canRun,onClick:C[1]||(C[1]=v=>b.$emit("run"))},null,8,["loading","disabled"])])]),n("div",Qa,[n("aside",Wa,[C[10]||(C[10]=n("h3",null,"Bộ phận",-1)),n("button",{type:"button","aria-pressed":!i.value,onClick:C[2]||(C[2]=v=>i.value="")},[C[9]||(C[9]=n("span",null,"Tất cả bộ phận",-1)),n("small",null,t(y(Bn)(T.value.length)),1)],8,Ja),(l(!0),o(A,null,_(k.value,v=>(l(),o("button",{key:v.code,type:"button","aria-pressed":i.value===v.code,onClick:W=>i.value=v.code},[n("span",null,t(v.label),1),n("small",null,t(y(Bn)(v.count)),1)],8,Za))),128))]),n("section",{class:"check-results","aria-label":"Kết quả kiểm tra công","aria-busy":e.loading||e.checking},[n("div",nl,[n("p",{role:"status",class:sn(["check-status",{ready:e.closeReady}])},t(e.closeReady?"Sẵn sàng chốt công":e.loading||e.checking?"Đang xác minh điều kiện chốt":((K=e.readiness)==null?void 0:K.lyDo)||"Chưa đủ điều kiện chốt công"),3),F(J,{label:"Điều kiện chốt công",icon:"pi pi-list-check",outlined:"",severity:"secondary",disabled:!e.period||e.loading||e.checking,onClick:C[3]||(C[3]=v=>$.value=!0)},null,8,["disabled"])]),(Z=e.freshPeriod)!=null&&Z.ngayChot?(l(),o("p",el," Đã chốt ngày "+t(y(fn)(e.freshPeriod.ngayChot))+". ",1)):B("",!0),e.periodError?(l(),o("p",tl,t(e.periodError),1)):B("",!0),(l(!0),o(A,null,_(e.errors,(v,W)=>(l(),o("p",{key:W,class:"monthly-error",role:"alert"},t(v),1))),128)),e.readinessError?(l(),o("p",al,t(e.readinessError),1)):B("",!0),e.loading||e.checking?(l(),o("p",ll,t(e.checking?"Đang kiểm tra công theo kỳ…":"Đang tải kết quả kiểm tra…"),1)):e.period?(l(),o(A,{key:5},[L.value?(l(),o("dl",il,[n("div",null,[C[11]||(C[11]=n("dt",null,"Nhân viên",-1)),n("dd",null,t(y(Bn)(L.value.tongSoNhanVien)),1)]),n("div",null,[C[12]||(C[12]=n("dt",null,"Công đạt / Không đạt",-1)),n("dd",null,t(y(Bn)(L.value.soCongDat??L.value.tongCongDat))+" / "+t(y(Bn)(L.value.soCongKhongDat??L.value.tongCongKhongDat)),1)]),n("div",null,[C[13]||(C[13]=n("dt",null,"Cần bổ sung công",-1)),n("dd",null,t(y(Bn)(L.value.soCongCanBoSung)),1)]),n("div",null,[C[14]||(C[14]=n("dt",null,"Cần bổ sung tăng ca",-1)),n("dd",null,t(y(Bn)(L.value.soCongCanBoSungTangCa)),1)]),n("div",null,[C[15]||(C[15]=n("dt",null,"Cần ghi nhận phép",-1)),n("dd",null,t(y(Bn)(L.value.soCongCanLogPhep)),1)])])):B("",!0),n("div",sl,[n("label",null,[C[16]||(C[16]=V("Nhân viên",-1)),on(n("input",{"onUpdate:modelValue":C[4]||(C[4]=v=>s.value=v),type:"search",placeholder:"Nhập mã hoặc họ tên"},null,512),[[In,s.value]])]),n("label",null,[C[18]||(C[18]=V("Mã lỗi",-1)),on(n("select",{"onUpdate:modelValue":C[5]||(C[5]=v=>h.value=v)},[C[17]||(C[17]=n("option",{value:""},"Tất cả mã lỗi",-1)),(l(!0),o(A,null,_(O.value,v=>(l(),o("option",{key:v,value:v},t(v),9,rl))),128))],512),[[Pn,h.value]])]),T.value.length?(l(),o("span",ul,t(y(Bn)(z.value.length))+" dòng",1)):B("",!0)]),z.value.length?(l(),o("div",cl,[n("table",hl,[n("thead",null,[n("tr",null,[(l(),o(A,null,_(M,v=>n("th",{key:v.label,scope:"col"},t(v.label),1)),64))])]),n("tbody",null,[(l(!0),o(A,null,_(U.value,v=>(l(),o("tr",{key:v.kiemTraKyCongDetailId,class:sn({blocked:v.chanChotCong})},[(l(),o(A,null,_(M,W=>n("td",{key:W.label,class:sn({wrap:W.wrap})},t(W.value(v)??"—"),3)),64))],2))),128))])])])):(l(),o("p",dl,t(T.value.length?"Không có dòng phù hợp với bộ lọc.":"Chưa có chi tiết kiểm tra công cho kỳ này."),1)),z.value.length>Ie?(l(),$n(y(We),{key:3,first:g.value,"onUpdate:first":C[6]||(C[6]=v=>g.value=v),rows:Ie,"total-records":z.value.length,template:"PrevPageLink CurrentPageReport NextPageLink","current-page-report-template":"{first}–{last} / {totalRecords}"},null,8,["first","total-records"])):B("",!0)],64)):(l(),o("p",ol,"Chọn kỳ chấm công để xem kết quả kiểm tra."))],8,Ya)]),F(y(Qn),{visible:$.value,"onUpdate:visible":C[8]||(C[8]=v=>$.value=v),modal:"",header:"Điều kiện chốt công",draggable:!1,style:{width:"min(600px, 94vw)"}},{footer:dn(()=>[F(J,{label:"Đóng",severity:"secondary",outlined:"",onClick:C[7]||(C[7]=v=>$.value=!1)})]),default:dn(()=>[e.readinessError?(l(),o("p",gl,t(e.readinessError),1)):e.readiness?(l(),o(A,{key:1},[n("p",{class:sn(["check-status",{ready:e.closeReady}])},t(e.readiness.lyDo||(e.closeReady?"Kỳ đủ điều kiện chốt công.":"Kỳ chưa đủ điều kiện chốt công.")),3),n("dl",pl,[n("div",null,[C[19]||(C[19]=n("dt",null,"Dòng bị chặn",-1)),n("dd",null,t(y(Bn)(e.readiness.soDongBiChan)),1)]),n("div",null,[C[20]||(C[20]=n("dt",null,"Phân ca thiếu công",-1)),n("dd",null,t(y(Bn)(e.readiness.soPhanCaThieuCong)),1)]),e.readiness.maLyDo?(l(),o("div",ml,[C[21]||(C[21]=n("dt",null,"Mã lý do",-1)),n("dd",null,t(e.readiness.maLyDo),1)])):B("",!0)]),X.value.length?(l(),o("ul",vl,[(l(!0),o(A,null,_(X.value,v=>(l(),o("li",{key:v},t(v),1))),128))])):B("",!0)],64)):(l(),o("p",yl,"Chưa có thông tin điều kiện chốt công."))]),_:1},8,["visible"])],64)}}}),fl=Pe(bl,[["__scopeId","data-v-325fdd33"]]),kl={class:"attendance-calendar"},xl={class:"monthly-table-scroll"},Cl={class:"month-grid","aria-label":"Lịch chấm công tháng"},wl=["onContextmenu"],Tl={class:"day-top"},Nl=["datetime"],$l=["aria-label","onClick"],Pl=["aria-label","onClick"],Sl={key:1,class:"day-body"},Dl={key:0,class:"outside-days"},Bl={class:"outside-grid"},Vl=["onContextmenu"],Ll={class:"day-top"},El=["datetime"],Rl=["aria-label","onClick"],Al=["onClick"],Il={key:1,class:"day-body"},Kl={class:"monthly-legend","aria-label":"Chú giải trạng thái"},Fl=te({__name:"AttendanceCalendar",props:{rows:{},year:{},month:{},readonly:{type:Boolean,default:!1}},emits:["menu","detail"],setup(e,{emit:u}){const i=e,s=u,h=E(()=>Ft(i.rows)),g=E(()=>nt(i.year,i.month)),$=E(()=>Array.from({length:g.value.length/7},(O,z)=>g.value.slice(z*7,z*7+7))),T=E(()=>String(i.year).padStart(4,"0")+"-"+String(i.month).padStart(2,"0")),L=E(()=>i.rows.filter(O=>!ee(O.ngayChamCong).startsWith(T.value)).sort((O,z)=>O.ngayChamCong.localeCompare(z.ngayChamCong)));function k(O,z){i.readonly||!O||!An(O).abnormal||(z.preventDefault(),s("menu",O,z))}function R(O){!i.readonly&&O&&!An(O).abnormal&&s("detail",O)}function G(O){const z=An(O);return{background:z.bg,color:z.text,borderColor:z.border}}return(O,z)=>(l(),o("div",kl,[n("div",xl,[n("table",Cl,[n("thead",null,[n("tr",null,[(l(),o(A,null,_(["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"],U=>n("th",{key:U,scope:"col"},t(U),1)),64))])]),n("tbody",null,[(l(!0),o(A,null,_($.value,(U,X)=>(l(),o("tr",{key:X},[(l(!0),o(A,null,_(U,(M,ln)=>{var b,C;return l(),o("td",{key:M||ln,class:sn({"empty-calendar-cell":!M})},[M?(l(),o("div",{key:0,class:"calendar-day",style:ke(G(h.value.get(M))),onContextmenu:K=>k(h.value.get(M),K)},[n("div",Tl,[n("time",{datetime:M,class:sn({weekend:ln>4})},t(Number(M.slice(-2))),11,Nl),!e.readonly&&h.value.has(M)&&y(An)(h.value.get(M)).abnormal?(l(),o("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+y(fn)(M),onClick:se(K=>s("menu",h.value.get(M),K),["stop"])}," ••• ",8,$l)):B("",!0)]),!e.readonly&&h.value.has(M)&&!y(An)(h.value.get(M)).abnormal?(l(),o("button",{key:0,type:"button",class:"day-body","aria-label":"Xem công ngày "+y(fn)(M),onClick:K=>R(h.value.get(M))},[n("strong",null,t(((b=h.value.get(M))==null?void 0:b.hienThiCa)||"—"),1),n("span",null,t(y(An)(h.value.get(M)).label),1)],8,Pl)):(l(),o("div",Sl,[n("strong",null,t(((C=h.value.get(M))==null?void 0:C.hienThiCa)||"—"),1),n("span",null,t(y(An)(h.value.get(M)).label),1)]))],44,wl)):B("",!0)],2)}),128))]))),128))])])]),L.value.length?(l(),o("section",Dl,[z[0]||(z[0]=n("h3",null,"Ngày ngoài tháng thuộc kỳ công",-1)),n("div",Bl,[(l(!0),o(A,null,_(L.value,U=>(l(),o("div",{key:U.ngayChamCong,class:"calendar-day",style:ke(G(U)),onContextmenu:X=>k(U,X)},[n("div",Ll,[n("time",{datetime:y(ee)(U.ngayChamCong)},t(y(fn)(U.ngayChamCong)),9,El),!e.readonly&&y(An)(U).abnormal?(l(),o("button",{key:0,type:"button",class:"day-more","aria-label":"Xử lý công ngày "+y(fn)(U.ngayChamCong),onClick:X=>s("menu",U,X)}," ••• ",8,Rl)):B("",!0)]),!e.readonly&&!y(An)(U).abnormal?(l(),o("button",{key:0,class:"day-body",type:"button",onClick:X=>R(U)},[n("strong",null,t(U.hienThiCa||"—"),1),n("span",null,t(y(An)(U).label),1)],8,Al)):(l(),o("div",Il,[n("strong",null,t(U.hienThiCa||"—"),1),n("span",null,t(y(An)(U).label),1)]))],44,Vl))),128))])])):B("",!0),n("div",Kl,[(l(!0),o(A,null,_(y(ie),(U,X)=>(l(),o("span",{key:X},[n("i",{style:ke({background:U.bg,borderColor:U.border}),"aria-hidden":"true"},null,4),V(t(U.label),1)]))),128)),z[1]||(z[1]=n("span",null,[n("i",{"aria-hidden":"true"}),V("Chưa có dữ liệu")],-1))])]))}});function tt(e){if((e==null?void 0:e.isResults)!==!0||e.data==null)throw new Error((e==null?void 0:e.message)||"Không nhận được dữ liệu chấm công hợp lệ.");return e.data}const at="maNhanVien ho tenDem ten maBoPhan tenBoPhan",lt="thang nam tuNgay denNgay trangThai ngayChot",Ol=at+" "+lt+" id kyChamCongId email soDienThoai ngaySinh gioiTinh maChucVu tenChucVu ngayKhoa nguoiKhoa nguoiChot soNgayCongChuan soNgayCongThucTe soNgayDiMuon soNgayVeSom soPhutDiMuon soPhutVeSom soPhutQuaDem soNgayNghi soPhutTangCa soNgayTangCa soNgayNghiHuongLuong soNgayNghiKhongHuongLuong soNgayNghiChinhSach soNgayNghiBu tongSoNgayHuongLuong",ql=at+" "+lt+" maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong";function Se(e){if(!Number.isInteger(e.thang)||e.thang<1||e.thang>12||!Number.isInteger(e.nam)||e.nam<100||e.nam>9998)throw new Error("Tháng hoặc năm không hợp lệ.")}async function Ul(e){Se(e);const u=new URL("/api/bang-cham-cong/export-excel",new URL("https://hrmsapi-crc3crfdegesbper.westus3-01.azurewebsites.net/graphql",window.location.origin));u.searchParams.set("thang",String(e.thang)),u.searchParams.set("nam",String(e.nam)),e.maNhanVien&&u.searchParams.set("manhanvien",e.maNhanVien),e.maBoPhan&&u.searchParams.set("mabophan",e.maBoPhan);const i=`BangChamCong_${e.nam}_${String(e.thang).padStart(2,"0")}.xlsx`;return St(async()=>{var R,G;const s=await fetch(u,{method:"GET",credentials:"include",headers:{Authorization:`Bearer ${ut.get()}`,Accept:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});if(s.status===401)throw new dt(401);const h=s.headers.get("content-type")||"";if(!s.ok||h.toLowerCase().includes("json")){const O=await s.json().catch(()=>null);throw new Error((O==null?void 0:O.message)||(O==null?void 0:O.detail)||(O==null?void 0:O.title)||`Không thể xuất Excel (HTTP ${s.status}).`)}const g=await s.blob();if(!g.size)throw new Error("Máy chủ trả về tệp Excel trống.");const $=s.headers.get("content-disposition")||"",T=(R=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec($))==null?void 0:R[1],L=/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec($);let k=(L==null?void 0:L[1])||((G=L==null?void 0:L[2])==null?void 0:G.trim())||i;if(T)try{k=decodeURIComponent(T.trim())}catch{}return k=k.replace(/[/\\]/g,"_"),{blob:g,filename:k}})}function ot(e){return Se(e),"thang:"+e.thang+",nam:"+e.nam+",maBoPhan:"+JSON.stringify(e.maBoPhan||null)}async function zl(e,u){const{data:i}=await Un.query({query:Vn("query BangCongThang { bangCongThang("+ot(e)+",kyChamCongId:"+(u===void 0?"null":Kn(u))+",maNhanVien:"+JSON.stringify(e.maNhanVien)+"){isResults message data{"+Ol+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),s=tt(i==null?void 0:i.bangCongThang);if(!Array.isArray(s))throw new Error("Báo cáo tháng không đúng định dạng.");return s.filter(Boolean)}async function Ml(e){const{data:u}=await Un.query({query:Vn("query BangTongHopNgay { bangTongHopNgay("+ot(e)+",maNhanVien:"+JSON.stringify(e.maNhanVien)+"){isResults message data{"+ql+"}}}"),fetchPolicy:"no-cache",errorPolicy:"none"}),i=tt(u==null?void 0:u.bangTongHopNgay);if(!Array.isArray(i))throw new Error("Công ngày không đúng định dạng.");const s=i.filter(Boolean);return Ut(s,e.maNhanVien),s}async function it(e,u){let i;if(u===void 0){const s=await ze({nam:e.nam,thang:e.thang,trangThai:null});if(s.length!==1)throw new Error("Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.");[i]=s}else if(i=await Fe(u),Kn(i.id)!==Kn(u)||i.nam!==e.nam||i.thang!==e.thang)throw new Error("Kỳ chấm công không khớp với tháng đã chọn.");if(i.ngayChot!=null)throw new Error("Kỳ đã chốt công, không thể tính lại.");if(i.trangThai!=="O")throw new Error("Chỉ tính công khi kỳ đang mở.");return i}async function Hl(e,u){if(!Ne().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const i={...u.filter};if(Se(i),i.maBoPhan&&!i.maNhanVien)throw new Error("Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.");const s=await it(i,u.periodId),h=e==="day"&&u.day?ee(u.day.ngayChamCong):void 0;return{kind:e,context:{filter:i,periodId:u.periodId},periodId:Kn(s.id),date:h,scope:["Kỳ: "+(s.maKy||i.thang+"/"+i.nam),h?"Ngày: "+fn(h):"Phạm vi: toàn kỳ đã chọn","Nhân viên: "+(i.maNhanVien?i.maNhanVien:"tất cả"),...i.maNhanVien?[]:["Bộ phận: tất cả"]]}}async function Gl(e){if(!Ne().can("attendance","update"))throw new Error("Bạn không có quyền tính công.");const u=await it(e.context.filter,e.context.periodId);if(Kn(u.id)!==e.periodId)throw new Error("Kỳ công đã thay đổi.");if(e.kind==="day"){const i=e.date;if(!i||i<ee(u.tuNgay)||i>ee(u.denNgay))throw new Error("Ngày được chọn nằm ngoài kỳ công.");return Ce(e.periodId,{kind:"day",date:i})}return e.kind==="month"?Ce(e.periodId,{kind:"month",year:e.context.filter.nam,month:e.context.filter.thang,employeeCode:e.context.filter.maNhanVien}):Ce(e.periodId,{kind:"batch"})}const jl=`.monthly-page {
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
`,_l=["aria-busy"],Xl={class:"monthly-heading"},Ql={key:0,class:"monthly-actions"},Wl=["disabled"],Jl=["value"],Zl=["disabled"],Yl={key:0},no=["disabled"],eo=["value"],to={key:1,class:"employee-filter"},ao={key:0,class:"monthly-error",role:"alert"},lo={key:1,class:"monthly-error",role:"alert"},oo={key:2,class:"monthly-error",role:"alert"},io={key:3,class:"monthly-period-choice"},so=["value","disabled"],ro=["value"],uo={key:4,class:"monthly-notice",role:"status"},co=["disabled"],ho={key:5,class:"monthly-notice",role:"status"},go={key:0,class:"monthly-loading",role:"status"},po={key:1,class:"monthly-empty"},mo={class:"monthly-error",role:"alert"},vo={key:2},yo={class:"monthly-toolbar"},bo={class:"monthly-subtitle"},fo={class:"monthly-columns"},ko={class:"monthly-column-options"},xo=["onUpdate:modelValue"],Co={class:"monthly-table-scroll monthly-summary-scroll",role:"region","aria-label":"Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ",tabindex:"0"},wo={class:"monthly-summary"},To=["onClick"],No={key:0,class:"monthly-excel-empty"},$o=["colspan"],Po={key:3,class:"monthly-empty"},So={class:"monthly-toolbar"},Do={class:"monthly-workflow"},Bo={key:0,class:"monthly-error",role:"alert"},Vo={key:1,class:"monthly-empty",role:"status"},Lo={key:2,class:"monthly-error",role:"alert"},Eo={key:3,class:"monthly-notice",role:"status"},Ro={class:"monthly-metrics"},Ao={key:0},Io={key:1},Ko={class:"monthly-close-actions"},Fo={key:0,role:"status"},Oo={key:1,role:"status"},qo={key:2,role:"status"},Uo={key:3,role:"status"},zo={key:5,class:"monthly-empty"},Mo={key:0},Ho=["disabled"],Go={key:0,class:"monthly-empty",role:"status"},jo={key:1,class:"monthly-error",role:"alert"},_o={key:0},Xo={key:0,role:"status"},Qo={key:1,class:"monthly-error",role:"alert"},Wo=["disabled"],Jo=te({__name:"MonthlyAttendancePage",setup(e){const u=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),i=re({thang:Number(u.find(w=>w.type==="month").value),nam:Number(u.find(w=>w.type==="year").value),maBoPhan:null,maNhanVien:null}),s=f({...i}),h=f(!1),g=f(""),$=qe(),T=[{value:"attendance",label:"Bảng chấm công tháng",icon:"pi pi-table"},{value:"check",label:"Kiểm tra công",icon:"pi pi-search"},{value:"close",label:"Chốt công",icon:"pi pi-lock"}],L=()=>$.query.tab==="check"||$.query.tab==="close"?$.query.tab:"attendance",k=f(L()==="close"?"check":L()),R=E(()=>k.value==="attendance"?"summary":null);xn(()=>$.query.tab,()=>{const w=L();k.value=w==="close"&&!Sn.value?"check":w});const G=Ne(),O=Ze(),z=E(()=>G.can("attendance","update")),U=f([]),X=f(""),M=f(!1),ln=E(()=>[...new Map(U.value.filter(w=>w.maBoPhan).map(w=>[w.maBoPhan,{code:w.maBoPhan,label:w.tenBoPhan||w.maBoPhan}])).values()].sort((w,r)=>w.label.localeCompare(r.label,"vi"))),b=E(()=>U.value.filter(w=>!i.maBoPhan||w.maBoPhan===i.maBoPhan).map(w=>({...w,label:w.maNhanVien+" · "+Ae(w)}))),C=f([]),K=f(!1),Z=f(""),v=f(null),W=f([]),rn=f(""),hn=f(!1),mn=f(""),gn=E(()=>C.value.filter(w=>!s.value.maNhanVien||w.maNhanVien===s.value.maNhanVien)),Cn=re(Ot.map(w=>({...w}))),yn=E(()=>Cn.filter(w=>w.visible)),wn=E(()=>String(s.value.thang).padStart(2,"0")+"/"+s.value.nam),Nn=vt(),j=f(!1),cn=f(!1),D=f(!1),m=f(""),P=f(""),x=E(()=>i.nam!==s.value.nam||i.thang!==s.value.thang),Q=E(()=>{var w;return Nn.canClose.value&&!x.value&&!hn.value&&((w=v.value)==null?void 0:w.trangThai)==="O"&&v.value.ngayChot==null&&Sn.value}),{freshPeriod:I,result:N,readiness:q,errors:zn,readinessError:un,loading:Mn,checking:bn,closeReady:Sn,canRun:me,refresh:De,run:Be}=Ga(v,k,()=>z.value&&!x.value&&!Y.value&&!tn.value&&!j.value);xn([Sn,Mn,hn,j],([w,r,p,nn])=>{!w&&k.value==="close"&&!nn&&!r&&!p&&(cn.value=!1,k.value="check")});const ue=w=>w?new Date(w).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"}):"—",Y=f(!1),tn=f(!1),Hn=f(""),Gn=E(()=>z.value?x.value||i.maNhanVien!==s.value.maNhanVien||i.maBoPhan!==s.value.maBoPhan?"Áp dụng bộ lọc trước khi chấm công.":hn.value?"Đang tải kỳ chấm công…":v.value?v.value.ngayChot!=null||["C","L"].includes(v.value.trangThai)?"Kỳ đã chốt hoặc khóa, không thể tính lại.":v.value.trangThai!=="O"?"Chỉ tính công khi kỳ đang mở.":s.value.maBoPhan&&!s.value.maNhanVien?"Chọn một nhân viên hoặc bỏ bộ lọc bộ phận để chấm công toàn kỳ.":"":"Cần có kỳ chấm công cho tháng đã chọn.":"Bạn không có quyền chấm công tháng."),Tn=f(!1),Wn=f(!1),Jn=f(""),Ln=f([]),jn=f(),pn=f({...s.value}),ae=f(),Dn=f(!1),Fn=f(),le=f(""),Zn=f(!1);let On=0,_n=0,Xn=0,en=!1;const Yn=new Set;async function ve(){M.value=!0,X.value="";try{const w=await Pt.list(null);en||(U.value=w.map(r=>({maNhanVien:r.maNhanVien,ho:r.ho,tenDem:r.tenDem,ten:r.ten,hoTen:r.hoTen,maBoPhan:r.maBoPhan,tenBoPhan:r.tenBoPhan})))}catch(w){en||(X.value=vn(w))}finally{en||(M.value=!1)}}async function he(){const w=++_n,r=v.value&&v.value.nam===s.value.nam&&v.value.thang===s.value.thang?String(v.value.id):null;v.value=null,W.value=[],rn.value="",hn.value=!0;try{const p=await ze({nam:s.value.nam,thang:s.value.thang,trangThai:null});if(w!==_n||en)return;W.value=p,v.value=p.find(nn=>String(nn.id)===r)??(p.length===1?p[0]:null),p.length||(rn.value="Chưa có kỳ chấm công cho tháng này.")}catch(p){w===_n&&!en&&(rn.value=vn(p))}finally{w===_n&&!en&&(hn.value=!1)}}function Ve(){!Q.value||Y.value||tn.value||j.value||(m.value="",D.value=!1,cn.value=!0)}async function ge(){const w=v.value;if(!(!w||!Q.value||!cn.value||!D.value||Y.value||tn.value||j.value)){j.value=!0,m.value="";try{if(q.value=await et(String(w.id)),en)return;if(!Q.value)throw new Error(q.value.lyDo||"Kỳ chưa đủ điều kiện chốt công.");const r=await bt(w.id,"close","O");if(en)return;v.value=r,cn.value=!1,Hn.value="Đã chốt kỳ chấm công "+w.maKy+".",mn.value=""}catch(r){if(en)return;cn.value=!1,m.value=vn(r),O.error(r),q.value=void 0,D.value=!1,mn.value="",await he()}finally{en||(j.value=!1)}}}ct(()=>!j.value&&!Y.value&&!bn.value),ht(()=>!j.value&&!Y.value&&!bn.value);async function d(){const w=he();R.value==="summary"&&await c(),await w,!en&&!hn.value&&R.value==="summary"&&await c()}function a(w){if(Y.value||tn.value||j.value||bn.value||x.value)return;const r=w.target.value;v.value=W.value.find(p=>String(p.id)===r)??null,Hn.value="",m.value="",R.value==="summary"&&c()}async function c(w=!1){var pe;const r=++On,p={...s.value},nn=R.value;if(Z.value="",!nn){K.value=!1;return}const Rn=(pe=v.value)==null?void 0:pe.id;if(nn==="summary"&&Rn===void 0){C.value=[],mn.value="",K.value=!1;return}const oe=JSON.stringify([p,Rn]);if(!w&&mn.value===oe){K.value=!1;return}K.value=!0;try{const Le=await zl(p,Rn);r===On&&!en&&(C.value=Le,mn.value=oe)}catch(Le){r===On&&!en&&(Z.value=vn(Le),C.value=[],mn.value="")}finally{r===On&&!en&&(K.value=!1)}}function S(){if(!(Y.value||tn.value||j.value||bn.value)){P.value="";try{const w=k.value!=="attendance",r=w?{...s.value,nam:i.nam,thang:i.thang}:{...i};if(Se(r),!w&&r.maNhanVien&&!b.value.some(p=>p.maNhanVien===r.maNhanVien))throw new Error("Nhân viên không thuộc bộ phận đã chọn.");s.value=r,m.value="",g.value="",mn.value="",Tn.value=!1,Hn.value="",d()}catch(w){P.value=vn(w)}}}async function H(){if(!(h.value||Y.value||tn.value)){h.value=!0,g.value="";try{const{blob:w,filename:r}=await Ul({...s.value});if(en)return;const p=URL.createObjectURL(w),nn=document.createElement("a");nn.href=p,nn.download=r,document.body.append(nn);try{nn.click()}finally{nn.remove(),setTimeout(()=>URL.revokeObjectURL(p),1e3)}}catch(w){en||(g.value=vn(w))}finally{en||(h.value=!1)}}}xn(()=>i.maBoPhan,()=>{i.maNhanVien&&!b.value.some(w=>w.maNhanVien===i.maNhanVien)&&(i.maNhanVien=null)}),xn(R,()=>{c()}),xn(k,()=>{P.value=""});async function an(w){const r=++Xn;jn.value=w,pn.value={...s.value,maNhanVien:w.maNhanVien},Tn.value=!0,Wn.value=!0,Jn.value="",Ln.value=[];try{const p=await Ml({...pn.value});r===Xn&&!en&&(Ln.value=p)}catch(p){r===Xn&&!en&&(Jn.value=vn(p))}finally{r===Xn&&!en&&(Wn.value=!1)}}xn(Tn,w=>{w||++Xn});async function En(){if(!ae.value||Wn.value||Jn.value||!Ln.value.length)return;const w=document.createElement("iframe");w.title="Bản in phiếu chấm công",w.style.cssText="position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;",document.body.append(w),Yn.add(w);const r=w.contentDocument,p=w.contentWindow;if(!r||!p){w.remove(),Yn.delete(w);return}r.open(),r.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>'),r.close();const nn=r.createElement("style");nn.textContent=jl,r.head.append(nn),r.body.append(r.importNode(ae.value,!0));const Rn=()=>{w.remove(),Yn.delete(w)};p.addEventListener("afterprint",Rn,{once:!0});try{if(await r.fonts.ready,en){Rn();return}p.focus(),p.print()}catch(oe){Hn.value="Không mở được hộp thoại in: "+vn(oe),Rn()}setTimeout(Rn,6e4)}async function qn(){const w=v.value;if(!(!w||Gn.value||Y.value||tn.value||j.value)){Fn.value=void 0,Zn.value=!1,le.value="",Dn.value=!0,tn.value=!0;try{const r=await Hl("month",{filter:{...s.value},periodId:w.id});en||(Fn.value=r)}catch(r){en||(le.value=vn(r),d())}finally{en||(tn.value=!1)}}}async function ne(){var p;const w=v.value,r=Fn.value;if(!(!Dn.value||!r||!w||String(w.id)!==r.periodId||Gn.value||j.value||Y.value||tn.value||!Zn.value)){Y.value=!0;try{const nn=await Gl(r);if(en)return;nn.isResults?O.success(nn.message):O.error(nn.message)}catch(nn){en||O.error(nn)}finally{en||(Dn.value=!1,mn.value="",await c(!0),await he(),!en&&String((p=v.value)==null?void 0:p.id)!==r.periodId&&await c(),Y.value=!1)}}}return Ue(()=>{ve(),d()}),$e(()=>{en=!0,++On,++Xn,++_n,Yn.forEach(w=>w.remove())}),(w,r)=>(l(),o("section",{class:"monthly-page","aria-busy":Y.value||j.value},[n("header",Xl,[n("div",null,[r[15]||(r[15]=n("h1",null,"Bảng chấm công tháng",-1)),n("p",null,[V(" Tháng "+t(wn.value),1),v.value?(l(),o(A,{key:0},[V(" · "+t(y(Ke)[v.value.trangThai]||v.value.trangThai)+" · "+t(y(fn)(v.value.tuNgay))+" – "+t(y(fn)(v.value.denNgay)),1),v.value.ngayChot?(l(),o(A,{key:0},[V(" · Chốt: "+t(y(fn)(v.value.ngayChot)),1)],64)):B("",!0)],64)):B("",!0)])]),k.value==="attendance"?(l(),o("div",Ql,[F(J,{label:"Xuất Excel",icon:"pi pi-file-excel",severity:"success",outlined:"",loading:h.value,disabled:h.value||Y.value||tn.value,onClick:H},null,8,["loading","disabled"]),F(J,{label:"Tổng hợp công tháng",icon:"pi pi-calculator",disabled:!!Gn.value||Y.value||tn.value,loading:Y.value,onClick:qn},null,8,["disabled","loading"])])):B("",!0)]),n("form",{class:sn(["monthly-filters",{"monthly-period-filters":k.value!=="attendance"}]),onSubmit:se(S,["prevent"])},[n("label",null,[r[16]||(r[16]=V("Tháng",-1)),on(n("select",{"onUpdate:modelValue":r[0]||(r[0]=p=>i.thang=p),disabled:Y.value||tn.value||j.value||y(bn)},[(l(),o(A,null,_(12,p=>n("option",{key:p,value:p},"Tháng "+t(p),9,Jl)),64))],8,Wl),[[Pn,i.thang,void 0,{number:!0}]])]),n("label",null,[r[17]||(r[17]=V("Năm",-1)),on(n("input",{"onUpdate:modelValue":r[1]||(r[1]=p=>i.nam=p),type:"number",min:"100",max:"9998",required:"",disabled:Y.value||tn.value||j.value||y(bn)},null,8,Zl),[[In,i.nam,void 0,{number:!0}]])]),k.value==="attendance"?(l(),o("label",Yl,[r[19]||(r[19]=V("Bộ phận",-1)),on(n("select",{"onUpdate:modelValue":r[2]||(r[2]=p=>i.maBoPhan=p),disabled:Y.value||tn.value||M.value},[r[18]||(r[18]=n("option",{value:null},"Tất cả bộ phận",-1)),(l(!0),o(A,null,_(ln.value,p=>(l(),o("option",{key:p.code,value:p.code},t(p.label),9,eo))),128))],8,no),[[Pn,i.maBoPhan]])])):B("",!0),k.value==="attendance"?(l(),o("label",to,[r[20]||(r[20]=V("Nhân viên",-1)),F(y($t),{modelValue:i.maNhanVien,"onUpdate:modelValue":r[3]||(r[3]=p=>i.maNhanVien=p),options:b.value,"option-label":"label","option-value":"maNhanVien",filter:"","show-clear":"",placeholder:"Tất cả / tìm mã hoặc họ tên",disabled:Y.value||tn.value||M.value,loading:M.value,"aria-label":"Chọn nhân viên"},null,8,["modelValue","options","disabled","loading"])])):B("",!0),F(J,{type:"submit",label:"Áp dụng",icon:"pi pi-filter",disabled:Y.value||tn.value||j.value||y(bn)},null,8,["disabled"])],34),P.value?(l(),o("p",ao,t(P.value),1)):B("",!0),k.value==="attendance"&&g.value?(l(),o("p",lo,t(g.value),1)):B("",!0),k.value==="attendance"&&X.value?(l(),o("p",oo,[V(" Không tải được danh mục: "+t(X.value)+" ",1),n("button",{type:"button",onClick:ve},"Thử lại")])):B("",!0),W.value.length>1?(l(),o("div",io,[r[22]||(r[22]=n("label",{for:"monthly-period-selection"},"Kỳ chấm công",-1)),n("select",{id:"monthly-period-selection",value:v.value?String(v.value.id):"",disabled:Y.value||tn.value||j.value||y(bn)||x.value,onChange:a},[r[21]||(r[21]=n("option",{value:""},"Chọn kỳ",-1)),(l(!0),o(A,null,_(W.value,p=>(l(),o("option",{key:p.id,value:String(p.id)},t(p.maKy)+" · "+t(y(fn)(p.tuNgay))+" – "+t(y(fn)(p.denNgay)),9,ro))),128))],40,so)])):B("",!0),k.value==="attendance"&&Gn.value?(l(),o("p",uo,[V(t(rn.value||Gn.value)+" ",1),rn.value?(l(),o("button",{key:0,type:"button",disabled:Y.value||tn.value,onClick:d}," Tải lại kỳ ",8,co)):B("",!0)])):B("",!0),Hn.value?(l(),o("p",ho,t(Hn.value),1)):B("",!0),F(y(Nt),{value:k.value,"onUpdate:value":r[6]||(r[6]=p=>k.value=p),class:"monthly-sheet monthly-workflow-tabs",scrollable:""},{default:dn(()=>[F(y(Ct),{"aria-label":"Nghiệp vụ chấm công tháng"},{default:dn(()=>[(l(),o(A,null,_(T,p=>F(y(wt),{key:p.value,value:p.value,disabled:(Y.value||tn.value)&&p.value!=="attendance"||j.value&&p.value!=="close"||y(bn)&&p.value!=="check"||p.value==="close"&&(!y(Sn)||x.value)},{default:dn(()=>[n("i",{class:sn(p.icon),"aria-hidden":"true"},null,2),V(" "+t(p.label),1)]),_:2},1032,["value","disabled"])),64))]),_:1}),F(y(Tt),null,{default:dn(()=>[F(y(Re),{value:"attendance"},{default:dn(()=>[hn.value||K.value?(l(),o("div",go,[(l(),o(A,null,_(4,p=>n("span",{key:p})),64)),r[23]||(r[23]=n("p",null,"Đang tải dữ liệu công tháng…",-1))])):Z.value?(l(),o("div",po,[n("p",mo,t(Z.value),1),F(J,{label:"Thử lại",onClick:r[4]||(r[4]=p=>c(!0))})])):v.value?(l(),o("section",vo,[n("div",yo,[n("div",null,[n("h2",null,"Bảng tổng hợp tháng "+t(wn.value),1),n("p",bo," Kỳ "+t(v.value.maKy)+" · "+t(gn.value.length)+" nhân viên · Nhấn họ tên để xem và in phiếu ",1)]),n("details",fo,[r[24]||(r[24]=n("summary",null,"Chọn cột hiển thị",-1)),n("div",ko,[(l(!0),o(A,null,_(Cn,p=>(l(),o("label",{key:p.key},[on(n("input",{"onUpdate:modelValue":nn=>p.visible=nn,type:"checkbox"},null,8,xo),[[Ee,p.visible]]),V(t(p.label),1)]))),128))])])]),n("div",Co,[n("table",wo,[n("colgroup",null,[r[25]||(r[25]=n("col",{class:"summary-code-col"},null,-1)),r[26]||(r[26]=n("col",{class:"summary-name-col"},null,-1)),r[27]||(r[27]=n("col",{class:"summary-dept-col"},null,-1)),(l(!0),o(A,null,_(yn.value,p=>(l(),o("col",{key:p.key,class:"summary-data-col"}))),128))]),n("thead",null,[n("tr",null,[r[28]||(r[28]=n("th",{scope:"col"},"Mã nhân viên",-1)),r[29]||(r[29]=n("th",{scope:"col"},"Họ và tên",-1)),r[30]||(r[30]=n("th",{scope:"col"},"Bộ phận",-1)),(l(!0),o(A,null,_(yn.value,p=>(l(),o("th",{key:p.key,scope:"col",class:sn({"monthly-excel-total":p.key==="tongSoNgayHuongLuong"})},t(p.label),3))),128))])]),n("tbody",null,[(l(!0),o(A,null,_(gn.value,p=>(l(),o("tr",{key:String(p.id??p.maNhanVien)},[n("td",null,t(p.maNhanVien),1),n("td",null,[n("button",{type:"button",class:"monthly-name",onClick:nn=>an(p)},t(y(Ae)(p)),9,To)]),n("td",null,t(p.tenBoPhan||p.maBoPhan||"—"),1),(l(!0),o(A,null,_(yn.value,nn=>(l(),o("td",{key:nn.key,class:sn({"monthly-excel-total":nn.key==="tongSoNgayHuongLuong"})},t(y(Bn)(p[nn.key],nn.hours)),3))),128))]))),128)),gn.value.length?B("",!0):(l(),o("tr",No,[n("td",{colspan:yn.value.length+3},[...r[31]||(r[31]=[n("div",{class:"monthly-empty"}," Chưa có kết quả chấm công tháng cho kỳ và bộ lọc đã chọn. ",-1)])],8,$o)]))])])])])):(l(),o("p",Po,"Chọn kỳ chấm công để xem kết quả."))]),_:1}),F(y(Re),{value:"check"},{default:dn(()=>[k.value==="check"?(l(),$n(fl,{key:0,period:v.value,"fresh-period":y(I),month:wn.value,result:y(N),readiness:y(q),"readiness-error":y(un),errors:y(zn),departments:ln.value,loading:hn.value||y(Mn),checking:y(bn),"can-run":y(me),"close-ready":y(Sn),"period-error":rn.value,onRun:y(Be),onRefresh:r[5]||(r[5]=p=>v.value?y(De)(!0):d())},null,8,["period","fresh-period","month","result","readiness","readiness-error","errors","departments","loading","checking","can-run","close-ready","period-error","onRun"])):B("",!0)]),_:1}),F(y(Re),{value:"close"},{default:dn(()=>{var p;return[n("div",So,[n("div",null,[n("h2",null,"Chốt công tháng "+t(wn.value),1),r[32]||(r[32]=n("p",{class:"monthly-subtitle"},"Phạm vi: tất cả bộ phận và nhân viên trong kỳ.",-1))]),F(J,{label:"Tải lại kỳ",icon:"pi pi-refresh",severity:"secondary",outlined:"",disabled:hn.value||j.value,onClick:d},null,8,["disabled"])]),n("div",Do,[m.value?(l(),o("p",Bo,t(m.value),1)):B("",!0),hn.value?(l(),o("p",Vo,"Đang tải kỳ chấm công…")):rn.value?(l(),o("p",Lo,t(rn.value),1)):y(Sn)?v.value?(l(),o(A,{key:4},[n("dl",Ro,[n("div",null,[r[33]||(r[33]=n("dt",null,"Mã kỳ",-1)),n("dd",null,t(v.value.maKy),1)]),n("div",null,[r[34]||(r[34]=n("dt",null,"Khoảng ngày",-1)),n("dd",null,t(y(fn)(v.value.tuNgay))+" – "+t(y(fn)(v.value.denNgay)),1)]),n("div",null,[r[35]||(r[35]=n("dt",null,"Trạng thái",-1)),n("dd",null,[F(yt,{status:v.value.trangThai},null,8,["status"])])]),v.value.ngayChot?(l(),o("div",Ao,[r[36]||(r[36]=n("dt",null,"Đã chốt lúc",-1)),n("dd",null,t(ue(v.value.ngayChot)),1)])):B("",!0),v.value.nguoiChot?(l(),o("div",Io,[r[37]||(r[37]=n("dt",null,"Người chốt",-1)),n("dd",null,t(v.value.nguoiChot),1)])):B("",!0)]),n("div",Ko,[v.value.trangThai==="C"||v.value.trangThai==="L"?(l(),o("p",Fo," Kỳ này đã hoàn tất chốt công. ")):v.value.trangThai!=="O"?(l(),o("p",Oo," Chỉ có thể chốt khi kỳ đang mở. ")):y(Nn).canClose.value?x.value?(l(),o("p",Uo," Áp dụng tháng và năm đã chọn trước khi chốt công. ")):(l(),o(A,{key:4},[r[38]||(r[38]=n("p",null," Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính lại công. ",-1)),F(J,{label:"Chốt kỳ chấm công",icon:"pi pi-lock",disabled:Y.value||tn.value||j.value||y(bn),onClick:Ve},null,8,["disabled"])],64)):(l(),o("p",qo," Bạn không có quyền chốt kỳ chấm công. "))])],64)):(l(),o("p",zo,"Chọn kỳ chấm công để xem trạng thái.")):(l(),o("p",Eo,t(((p=y(q))==null?void 0:p.lyDo)||y(un)||"Cần kiểm tra công để xác nhận điều kiện chốt kỳ."),1))])]}),_:1})]),_:1})]),_:1},8,["value"]),F(y(Qn),{visible:cn.value,"onUpdate:visible":r[9]||(r[9]=p=>cn.value=p),header:"Xác nhận chốt kỳ chấm công",modal:"",draggable:!1,closable:!j.value,"close-on-escape":!j.value,style:{width:"min(510px, calc(100vw - 28px))"}},{footer:dn(()=>[F(J,{label:"Hủy",severity:"secondary",outlined:"",disabled:j.value,onClick:r[8]||(r[8]=p=>cn.value=!1)},null,8,["disabled"]),F(J,{label:"Xác nhận chốt công",icon:"pi pi-lock",loading:j.value,disabled:!Q.value||!D.value||j.value,onClick:ge},null,8,["loading","disabled"])]),default:dn(()=>[v.value?(l(),o("p",Mo,[r[39]||(r[39]=V(" Bạn sắp chốt kỳ ",-1)),n("strong",null,t(v.value.maKy),1),V(" ("+t(y(fn)(v.value.tuNgay))+" – "+t(y(fn)(v.value.denNgay))+") cho tất cả bộ phận và nhân viên. ",1)])):B("",!0),n("label",null,[on(n("input",{"onUpdate:modelValue":r[7]||(r[7]=p=>D.value=p),type:"checkbox",disabled:j.value},null,8,Ho),[[Ee,D.value]]),r[40]||(r[40]=V(" Tôi xác nhận chốt công cho toàn kỳ.",-1))])]),_:1},8,["visible","closable","close-on-escape"]),F(y(Qn),{visible:Tn.value,"onUpdate:visible":r[11]||(r[11]=p=>Tn.value=p),modal:"",header:"Phiếu chấm công tháng",style:{width:"1080px",maxWidth:"96vw"}},{footer:dn(()=>[F(J,{label:"Đóng",severity:"secondary",outlined:"",onClick:r[10]||(r[10]=p=>Tn.value=!1)}),F(J,{label:"In phiếu",icon:"pi pi-print",disabled:Wn.value||!!Jn.value||!Ln.value.length,onClick:En},null,8,["disabled"])]),default:dn(()=>{var p,nn,Rn,oe,pe;return[Wn.value?(l(),o("div",Go,"Đang tải phiếu chấm công…")):Jn.value?(l(),o("p",jo,t(Jn.value),1)):(l(),o("div",{key:2,ref_key:"reportElement",ref:ae,class:"monthly-report"},[n("h2",null," PHIẾU CHẤM CÔNG THÁNG "+t(String(pn.value.thang).padStart(2,"0"))+"/"+t(pn.value.nam),1),n("p",null,[n("strong",null,t(y(Ae)(jn.value)),1),V(" · "+t((p=jn.value)==null?void 0:p.maNhanVien)+" · "+t(((nn=jn.value)==null?void 0:nn.tenBoPhan)||((Rn=jn.value)==null?void 0:Rn.maBoPhan)||"—"),1)]),n("p",null," Kỳ công: "+t(y(fn)((oe=Ln.value[0])==null?void 0:oe.tuNgay))+" – "+t(y(fn)((pe=Ln.value[0])==null?void 0:pe.denNgay)),1),Ln.value.length?B("",!0):(l(),o("p",_o,"Chưa có dữ liệu chấm công.")),F(Fl,{rows:Ln.value,year:pn.value.nam,month:pn.value.thang,readonly:""},null,8,["rows","year","month"])],512))]}),_:1},8,["visible"]),F(y(Qn),{visible:Dn.value,"onUpdate:visible":r[14]||(r[14]=p=>Dn.value=p),modal:"",header:"Xác nhận chấm công tháng",draggable:!1,closable:!Y.value&&!tn.value,"close-on-escape":!Y.value&&!tn.value,style:{width:"min(520px, 96vw)"}},{footer:dn(()=>[F(J,{label:"Hủy",severity:"secondary",outlined:"",disabled:Y.value||tn.value,onClick:r[13]||(r[13]=p=>Dn.value=!1)},null,8,["disabled"]),F(J,{label:"Xác nhận chấm công",icon:"pi pi-calculator",loading:Y.value,disabled:!Fn.value||!Zn.value||tn.value||Y.value||!!Gn.value,onClick:ne},null,8,["loading","disabled"])]),default:dn(()=>[tn.value?(l(),o("p",Xo,"Đang kiểm tra kỳ chấm công…")):B("",!0),le.value?(l(),o("p",Qo,t(le.value),1)):B("",!0),Fn.value?(l(),o(A,{key:2},[n("ul",null,[(l(!0),o(A,null,_(Fn.value.scope,p=>(l(),o("li",{key:p},t(p),1))),128))]),r[42]||(r[42]=n("p",{class:"monthly-subtitle"},"Tổng hợp số liệu tháng từ công ngày của kỳ đã chọn.",-1)),n("label",null,[on(n("input",{"onUpdate:modelValue":r[12]||(r[12]=p=>Zn.value=p),type:"checkbox",disabled:Y.value},null,8,Wo),[[Ee,Zn.value]]),r[41]||(r[41]=V(" Tôi xác nhận phạm vi tính công. ",-1))])],64)):B("",!0)]),_:1},8,["visible","closable","close-on-escape"])],8,_l))}}),Zo={class:"report-export-buttons",role:"group","aria-label":"Xuất báo cáo đang chọn"},Yo=te({__name:"ReportExportButtons",props:{formats:{default:()=>[]},busy:{default:null},disabled:{type:Boolean,default:!1}},emits:["export"],setup(e,{emit:u}){const i=u;return(s,h)=>(l(),o("div",Zo,[(l(),o(A,null,_(["excel","pdf"],g=>F(J,{key:g,type:"button",label:g==="excel"?"Xuất Excel":"Xuất PDF",icon:g==="excel"?"pi pi-file-excel":"pi pi-file-pdf",severity:"secondary",outlined:"",loading:e.busy===g,disabled:e.disabled||!!e.busy||!e.formats.includes(g),title:e.formats.includes(g)?"Xuất toàn bộ kết quả theo bộ lọc đã áp dụng":"Chức năng xuất chưa khả dụng cho báo cáo này",onClick:$=>i("export",g)},null,8,["label","icon","loading","disabled","title","onClick"])),64))]))}}),st=Pe(Yo,[["__scopeId","data-v-c24745f8"]]),ni=Vn`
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
`;function He(e){var s,h;if(!Number.isInteger(e.thang)||e.thang<1||e.thang>12||!Number.isInteger(e.nam)||e.nam<1753||e.nam>9998)throw new Error("Tháng hoặc năm báo cáo không hợp lệ.");const u=((s=e.ten)==null?void 0:s.trim())||null,i=((h=e.maBoPhan)==null?void 0:h.trim())||null;if(u&&(u.length>100||[...u].some(g=>g.charCodeAt(0)<32||g.charCodeAt(0)===127)))throw new Error("Tên tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.");return{thang:e.thang,nam:e.nam,ten:u,maBoPhan:i}}async function ei(e,u=1,i=20){const s={...He(e),pageIndex:u,pageSize:i};if(!Number.isInteger(u)||u<1||!Number.isInteger(i)||i<1||i>200)throw new Error("Thông tin phân trang báo cáo không hợp lệ.");const{data:h}=await Un.query({query:ni,variables:{input:s},fetchPolicy:"no-cache",errorPolicy:"none"}),g=h==null?void 0:h.diMuonVeSom;if((g==null?void 0:g.isResults)!==!0||!g.data)throw new Error((g==null?void 0:g.message)||"Không thể tải báo cáo đi muộn / về sớm.");const $=g.data;if(!Array.isArray($.items)||!Number.isInteger($.pageIndex)||$.pageIndex<1||!Number.isInteger($.pageSize)||$.pageSize<1||!Number.isSafeInteger($.totalRecords)||$.totalRecords<0||!Number.isSafeInteger($.totalPages)||$.totalPages<0)throw new Error("Dữ liệu phân trang báo cáo không hợp lệ.");return{...$,items:$.items.filter(T=>T!==null)}}function ti(e,u){const i=He(e);if(u!=="excel"&&u!=="pdf")throw new Error("Định dạng xuất báo cáo không hợp lệ.");return Lt("/api/di-muon-ve-som/export-"+u,{...i},u,`DiMuonVeSom_${i.nam}_${String(i.thang).padStart(2,"0")}.${u==="pdf"?"pdf":"xlsx"}`)}function ai(e){const u=e==null?void 0:e.trim().toUpperCase();if(!u)return xe.global.t("common.attendanceStatus.EMPTY");const i=`common.attendanceStatus.${u}`;return xe.global.t(xe.global.te(i)?i:"common.attendanceStatus.UNKNOWN")}function li(){return xe.global.t("common.attendanceStatus.label")}const kn=(e,u,i,s=120,h=!1)=>({key:e,label:u,group:i,width:s,numeric:h,total:h}),oi=[kn("code","Mã nhân viên","Nhân sự",108),kn("name","Họ và tên","Nhân sự",190),kn("departmentCode","Mã bộ phận","Đơn vị"),kn("department","Bộ phận","Đơn vị",175),kn("birthDate","Ngày sinh","Thông tin cá nhân"),kn("gender","Giới tính","Thông tin cá nhân",90),kn("period","Tháng / Năm","Chấm công"),kn("date","Ngày chấm công","Chấm công",140),kn("shiftCode","Mã ca","Ca làm việc",90),kn("shift","Tên ca","Ca làm việc",150),kn("scheduledIn","Giờ bắt đầu","Ca làm việc"),kn("scheduledOut","Giờ kết thúc","Ca làm việc"),kn("night","Ca đêm","Ca làm việc",90),kn("checkIn","Giờ vào","Thực tế"),kn("checkOut","Giờ ra","Thực tế"),kn("late","Đi trễ (phút)","Chênh lệch",120,!0),kn("early","Về sớm (phút)","Chênh lệch",120,!0),kn("status","Tình trạng","Đánh giá",150)];function ii(){return oi.map(e=>e.key==="status"?{...e,label:li()}:e)}function Qe(e){return e?/^\d{4}-\d{2}-\d{2}/.test(e)?e.slice(0,10).split("-").reverse().join("/"):e:"—"}const fe=e=>kt(e)||e||"—";function si(e,u,i){return e.map((s,h)=>({id:`${u}:${i}:${h}:${s.maNhanVien}:${s.ngayChamCong}:${s.maCa}`,code:s.maNhanVien,name:s.hoVaTen||s.maNhanVien,departmentCode:s.maBoPhan||"—",department:s.tenBoPhan||"—",birthDate:Qe(s.ngaySinh),gender:s.gioiTinh||"—",period:s.thang!==null&&s.nam!==null?`${s.thang}/${s.nam}`:"—",date:Qe(s.ngayChamCong),shiftCode:s.maCa||"—",shift:s.tenCa||"—",scheduledIn:fe(s.gioBatDau),scheduledOut:fe(s.gioKetThuc),night:s.tinhCaDem===null?"—":s.tinhCaDem?"Có":"Không",checkIn:fe(s.gioVao),checkOut:fe(s.gioRa),late:s.diTre,early:s.veSom,status:ai(s.tinhTrang),statusCode:s.tinhTrang||""}))}const ri={class:"late-early-report"},ui=["disabled"],di=["value"],ci={class:"report-filter-actions"},hi={key:0,class:"report-error",role:"alert"},gi={key:1,class:"report-error",role:"alert"},pi={class:"report-metrics"},mi=["aria-busy"],vi={class:"report-panel-heading"},yi={key:0,class:"report-feedback",role:"status"},bi={key:1,class:"report-error",role:"alert"},fi={key:2,class:"report-loading",role:"status"},ki={key:3,class:"report-error",role:"alert"},xi={class:"report-pagination"},Ci=["disabled"],wi=["value"],Ti=["disabled"],Ni={class:"report-page-current"},$i=["disabled"],Pi={key:0,class:"report-detail"},Si={class:"report-detail-values"},Di=te({__name:"LateEarlyReport",setup(e){function u(){const I=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date);return I.find(N=>N.type==="year").value+"-"+I.find(N=>N.type==="month").value}const i=u(),s=re({period:i,department:"",name:""}),h=f({...s}),g=f(1),$=f(20),T=re({pageIndex:1,pageSize:20,totalRecords:0,totalPages:0}),L=f([]),k=f(!1),R=f(""),G=f(""),O=f([]),z=f(!1),U=f(""),X=f(null),M=f(""),ln=f(""),b=f(null),C=f(!1);let K=0,Z=0,v=!1;function W(I){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(I.period))throw new Error("Vui lòng chọn tháng báo cáo hợp lệ.");const[N,q]=I.period.split("-").map(Number);return He({thang:q,nam:N,ten:I.name,maBoPhan:I.department})}const rn=E(()=>W(h.value)),hn=E(()=>h.value.period.split("-").reverse().join("/")),mn=E(()=>{var I;return((I=O.value.find(N=>N.code===h.value.department))==null?void 0:I.name)||h.value.department||"Tất cả bộ phận"}),gn=E(()=>si(L.value,T.pageIndex,T.pageSize)),Cn=E(()=>ii()),yn=E(()=>gn.value.find(I=>I.id===b.value)||null),wn=E(()=>Math.max(1,T.totalPages)),Nn=E(()=>(T.pageIndex-1)*T.pageSize),j=E(()=>[["Tổng bản ghi",k.value?"—":ce(T.totalRecords),"pi-list","Toàn bộ kết quả theo bộ lọc"],["Nhân viên / trang",k.value?"—":String(new Set(L.value.map(I=>I.maNhanVien)).size),"pi-users","Trong trang đang xem"],["Đi trễ (phút)",k.value?"—":ce(L.value.reduce((I,N)=>I+N.diTre,0)),"pi-sign-in","Tổng trên trang đang xem"],["Về sớm (phút)",k.value?"—":ce(L.value.reduce((I,N)=>I+N.veSom,0)),"pi-sign-out","Tổng trên trang đang xem"]]);async function cn(){const I=++K,N=g.value,q=$.value,zn={...rn.value};k.value=!0,R.value="",L.value=[],Object.assign(T,{pageIndex:N,pageSize:q,totalRecords:0,totalPages:0}),C.value=!1;try{const un=await ei(zn,N,q);if(I!==K||v)return;if(un.totalRecords>0&&un.totalPages>0&&N>un.totalPages){g.value=un.totalPages;return}L.value=un.items,Object.assign(T,{pageIndex:un.pageIndex,pageSize:un.pageSize,totalRecords:un.totalRecords,totalPages:un.totalPages})}catch(un){I===K&&!v&&(R.value=vn(un))}finally{I===K&&!v&&(k.value=!1)}}async function D(){const I=++Z;z.value=!0,U.value="";try{const N=await Je();I===Z&&!v&&(O.value=N)}catch(N){I===Z&&!v&&(U.value=vn(N))}finally{I===Z&&!v&&(z.value=!1)}}function m(){try{const I=W(s);h.value={period:s.period,department:I.maBoPhan||"",name:I.ten||""},g.value=1,G.value="",M.value="",ln.value=""}catch(I){G.value=vn(I)}}function P(){Object.assign(s,{period:i,department:"",name:""}),m()}async function x(I){if(X.value||k.value||R.value||!T.totalRecords)return;const N={...rn.value};X.value=I,M.value="",ln.value="";try{const q=await ti(N,I);if(v)return;Et(q),ln.value=`Đã xuất ${I==="pdf"?"PDF":"Excel"} theo bộ lọc tháng ${String(N.thang).padStart(2,"0")}/${N.nam}.`}catch(q){v||(M.value=vn(q))}finally{v||(X.value=null)}}function Q(I){b.value=I.id,C.value=!0}return xn($,()=>{g.value=1},{flush:"sync"}),xn([h,g,$],cn,{immediate:!0}),Ue(D),$e(()=>{v=!0,++K,++Z}),(I,N)=>(l(),o("div",ri,[n("form",{class:"report-filters report-live-filters",onSubmit:se(m,["prevent"])},[n("label",null,[N[8]||(N[8]=n("span",null,[V("Kỳ báo cáo "),n("b",null,"*")],-1)),on(n("input",{"onUpdate:modelValue":N[0]||(N[0]=q=>s.period=q),type:"month",min:"1753-01",max:"9998-12",required:""},null,512),[[In,s.period]])]),n("label",null,[N[10]||(N[10]=n("span",null,"Bộ phận",-1)),on(n("select",{"onUpdate:modelValue":N[1]||(N[1]=q=>s.department=q),disabled:z.value},[N[9]||(N[9]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),o(A,null,_(O.value,q=>(l(),o("option",{key:q.code,value:q.code},t(q.name)+" · "+t(q.code),9,di))),128))],8,ui),[[Pn,s.department]])]),n("label",null,[N[11]||(N[11]=n("span",null,"Tên nhân viên",-1)),on(n("input",{"onUpdate:modelValue":N[2]||(N[2]=q=>s.name=q),type:"search",maxlength:"100",placeholder:"Nhập tên nhân viên…","aria-label":"Tên nhân viên báo cáo đi muộn về sớm"},null,512),[[In,s.name]])]),n("div",ci,[F(J,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",onClick:P},[...N[12]||(N[12]=[n("i",{class:"pi pi-refresh"},null,-1),V("Đặt lại ",-1)])])])],32),G.value?(l(),o("p",hi,t(G.value),1)):B("",!0),U.value?(l(),o("p",gi,[V(" Không tải được danh mục bộ phận: "+t(U.value),1),F(J,{type:"button",label:"Tải lại danh mục",text:"",loading:z.value,onClick:D},null,8,["loading"])])):B("",!0),n("div",pi,[(l(!0),o(A,null,_(j.value,(q,zn)=>(l(),o("article",{key:q[0],class:sn("report-metric-"+zn)},[n("div",null,[n("span",null,t(q[0]),1),n("strong",null,t(q[1]),1),n("small",null,t(q[3]),1)]),n("i",{class:sn(["pi",q[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":"report-tab-late","aria-busy":k.value},[n("div",vi,[n("div",null,[N[16]||(N[16]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),V(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[N[13]||(N[13]=V(" Đi muộn / Về sớm ",-1)),n("span",null,"/ "+t(hn.value),1)]),n("p",null,[V(t(mn.value),1),N[14]||(N[14]=n("span",null,"·",-1)),V(t(h.value.name||"Tất cả tên nhân viên"),1),N[15]||(N[15]=n("span",null,"·",-1)),V(t(T.totalRecords)+" bản ghi ",1)])]),F(st,{formats:["excel","pdf"],busy:X.value,disabled:k.value||!!R.value||!T.totalRecords,onExport:x},null,8,["busy","disabled"])]),ln.value?(l(),o("p",yi,[N[17]||(N[17]=n("i",{class:"pi pi-check-circle"},null,-1)),V(" "+t(ln.value),1)])):B("",!0),M.value?(l(),o("p",bi,t(M.value),1)):B("",!0),k.value?(l(),o("p",fi,[...N[18]||(N[18]=[n("i",{class:"pi pi-spin pi-spinner"},null,-1),V(" Đang tải báo cáo đi muộn / về sớm... ",-1)])])):R.value?(l(),o("p",ki,[V(t(R.value),1),F(J,{type:"button",label:"Tải lại báo cáo",text:"",onClick:cn})])):(l(),$n(Ye,{key:4,columns:Cn.value,rows:gn.value,"all-rows":gn.value,offset:Nn.value,"sort-key":"","sort-direction":1,sortable:!1,"total-label":"TỔNG TRANG","record-count":T.totalRecords,onOpen:Q},null,8,["columns","rows","all-rows","offset","record-count"])),n("div",xi,[n("span",null,[N[19]||(N[19]=V("Hiển thị ",-1)),n("strong",null,t(gn.value.length?Nn.value+1:0)+"–"+t(gn.value.length?Nn.value+gn.value.length:0),1),V(" / "+t(T.totalRecords)+" bản ghi",1)]),n("div",null,[n("label",null,[N[20]||(N[20]=V("Số dòng",-1)),on(n("select",{"onUpdate:modelValue":N[3]||(N[3]=q=>$.value=q),disabled:k.value},[(l(),o(A,null,_([10,20,50,100],q=>n("option",{key:q,value:q},t(q),9,wi)),64))],8,Ci),[[Pn,$.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:k.value||g.value<=1,onClick:N[4]||(N[4]=q=>g.value--)},[...N[21]||(N[21]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,Ti),n("span",Ni,t(T.pageIndex),1),n("span",null,"/ "+t(wn.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:k.value||g.value>=wn.value,onClick:N[5]||(N[5]=q=>g.value++)},[...N[22]||(N[22]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,$i)])]),N[23]||(N[23]=n("div",{class:"report-sheet-footer"},[n("span",null,"Tổng phút tính trên trang đang xem."),n("span",null,"Excel/PDF xuất toàn bộ kết quả theo bộ lọc đã áp dụng.")],-1))],8,mi),F(y(Qn),{visible:C.value,"onUpdate:visible":N[7]||(N[7]=q=>C.value=q),modal:"",header:"Chi tiết đi muộn / về sớm",style:{width:"780px",maxWidth:"95vw"}},{footer:dn(()=>[F(J,{label:"Đóng",severity:"secondary",outlined:"",onClick:N[6]||(N[6]=q=>C.value=!1)})]),default:dn(()=>[yn.value?(l(),o("div",Pi,[n("h3",null,t(yn.value.code)+" · "+t(yn.value.name),1),n("dl",Si,[(l(!0),o(A,null,_(Cn.value,q=>(l(),o("div",{key:q.key},[n("dt",null,t(q.label),1),n("dd",null,t(yn.value[q.key]),1)]))),128))])])):B("",!0)]),_:1},8,["visible"])]))}}),Bi={class:"attendance-reports"},Vi={class:"reports-heading"},Li={key:0,class:"reports-prototype"},Ei={class:"report-tabs",role:"tablist","aria-label":"Loại báo cáo chấm công"},Ri=["id","tabindex","aria-selected","onClick","onKeydown"],Ai={class:"report-tab-icon"},Ii={class:"report-tab-number"},Ki={class:"report-filter-actions"},Fi={class:"report-period-note"},Oi={key:0,class:"report-error",role:"alert"},qi={class:"report-metrics"},Ui=["aria-labelledby"],zi={class:"report-panel-heading"},Mi={class:"report-heading-exports"},Hi={class:"report-table-tools"},Gi={class:"report-search"},ji=["value"],_i={key:0,class:"report-feedback",role:"status"},Xi={class:"report-pagination"},Qi=["disabled"],Wi={class:"report-page-current"},Ji=["disabled"],Zi={class:"report-sheet-footer"},Yi={key:1,class:"report-legend"},ns={key:2,class:"report-explanation"},es={key:3,class:"report-explanation"},ts={key:0,class:"report-detail"},as={class:"report-detail-person"},ls={class:"report-detail-values"},os={class:"report-detail-caption"},is={class:"report-detail-scroll"},ss={class:"report-detail-table"},rs=te({__name:"AttendanceReportsPage",setup(e){const u=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit"}).formatToParts(new Date),i=u.find(D=>D.type==="year").value+"-"+u.find(D=>D.type==="month").value,s=re({period:i,department:""}),h=f({...s}),g=f("monthly"),$=f(""),T=f(""),L=f(1),k=f(20),R=f({key:"",direction:1}),G=f(null),O=f(!1),z=f(""),U=f(""),X=E(()=>Bt(g.value,h.value.period)),M=E(()=>de.find(D=>D.key===g.value)),ln=E(()=>h.value.period.split("-").reverse().join("/")),b=E(()=>({monthly:[{value:"issues",label:"Có bất thường"}],late:[{value:"late",label:"Đi muộn"},{value:"early",label:"Về sớm"}],overtime:[{value:"pendingOt",label:"Có giờ chờ duyệt"},{value:"approved",label:"Đã duyệt toàn bộ"}],anomaly:[{value:"Chờ xử lý",label:"Chờ xử lý"},{value:"Đã giải trình",label:"Đã giải trình"}],payroll:[{value:"Cần đối soát",label:"Cần đối soát"},{value:"Đã đối soát",label:"Đã đối soát"}]})[g.value]),C=D=>D.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLocaleLowerCase("vi"),K=E(()=>X.value.rows.filter(D=>h.value.department&&D.department!==h.value.department||$.value&&!C(D.name+" "+D.code).includes(C($.value.trim()))?!1:T.value?["issues","late","early","pendingOt"].includes(T.value)?Number(D[T.value])>0:T.value==="approved"?D.pendingOt===0:D.status===T.value:!0)),Z=E(()=>[...K.value].sort((D,m)=>{if(!R.value.key)return 0;const P=D[R.value.key],x=m[R.value.key];return(typeof P=="number"&&typeof x=="number"?P-x:String(P).localeCompare(String(x),"vi"))*R.value.direction})),v=E(()=>Math.max(1,Math.ceil(Z.value.length/k.value))),W=E(()=>(L.value-1)*k.value),rn=E(()=>Z.value.slice(W.value,W.value+k.value)),hn=E(()=>{const D=K.value,m=Q=>ce(D.reduce((I,N)=>I+Number(N[Q]||0),0)),P=new Set(D.map(Q=>Q.code)).size;return{monthly:[["Nhân viên",String(P),"pi-users","Theo phạm vi báo cáo"],["Công thực tế",m("work"),"pi-calendar-plus","Ngày công đã xác minh"],["Giờ tăng ca",m("ot"),"pi-moon","Tổng OT trong tháng"],["Bất thường",m("issues"),"pi-exclamation-triangle","Dòng cần kiểm tra"]],late:[["Lượt vi phạm",String(D.length),"pi-clock",`${P} nhân viên có phát sinh`],["Đi muộn",m("late"),"pi-sign-in","Tổng số phút"],["Về sớm",m("early"),"pi-sign-out","Tổng số phút"],["Bình quân / lượt",D.length?ce(D.reduce((Q,I)=>Q+Number(I.late)+Number(I.early),0)/D.length):"0","pi-chart-bar","Phút chênh lệch"]],overtime:[["Nhân viên có OT",String(P),"pi-users","Có phát sinh trong tháng"],["Tổng giờ tăng ca",m("ot"),"pi-moon","Ngày thường + ngày nghỉ"],["Đã phê duyệt",m("approvedOt"),"pi-check-circle","Giờ OT đã duyệt"],["Chờ phê duyệt",m("pendingOt"),"pi-hourglass","Giờ OT cần xác nhận"]],anomaly:[["Bản ghi bất thường",String(D.length),"pi-exclamation-triangle",`${P} nhân viên liên quan`],["Thiếu giờ vào",String(D.filter(Q=>Q.anomaly==="Thiếu giờ vào").length),"pi-sign-in","Chưa có log vào"],["Thiếu giờ ra",String(D.filter(Q=>Q.anomaly==="Thiếu giờ ra").length),"pi-sign-out","Chưa có log ra"],["Chờ xử lý",String(D.filter(Q=>Q.status==="Chờ xử lý").length),"pi-hourglass","Cần bổ sung / giải trình"]],payroll:[["Công hưởng lương",m("paid"),"pi-wallet","Công thực tế + phép có lương"],["Phép đã sử dụng",m("usedLeave"),"pi-calendar-minus","Ngày phép trong kỳ"],["Quỹ phép còn lại",m("closingLeave"),"pi-calendar","Tổng ngày phép cuối kỳ"],["Cần đối soát",String(D.filter(Q=>Q.status==="Cần đối soát").length),"pi-exclamation-circle","Nhân viên còn log bất thường"]]}[g.value]}),mn=E(()=>X.value.records.filter(D=>{var m,P;return D.code===((m=G.value)==null?void 0:m.code)&&(!((P=G.value)!=null&&P.date)||D.date.split("-").reverse().join("/")===G.value.date)})),gn=E(()=>X.value.columns.filter(D=>!["code","name","department"].includes(D.key)&&!/^d\d+$/.test(D.key)));function Cn(){if(!Vt(s.period).length){z.value="Vui lòng chọn tháng từ năm 2000 đến 2100.";return}h.value={...s},z.value="",U.value=""}function yn(){Object.assign(s,{period:i,department:""}),$.value="",T.value="",R.value={key:"",direction:1},Cn()}function wn(D){R.value={key:D,direction:R.value.key===D?-R.value.direction:1}}function Nn(D){G.value=D,O.value=!0}function j(D,m){var Q;const P=D.key==="ArrowRight"?1:D.key==="ArrowLeft"?-1:0;if(!P&&D.key!=="Home"&&D.key!=="End")return;D.preventDefault();const x=D.key==="Home"?0:D.key==="End"?de.length-1:(m+P+de.length)%de.length;g.value=de[x].key,(Q=document.getElementById(`report-tab-${g.value}`))==null||Q.focus()}function cn(){const D=I=>{let N=String(I??"");return/^[=+@\-\t\r]/.test(N)&&(N="'"+N),'"'+N.replaceAll('"','""')+'"'},m=X.value.columns,P="\uFEFF"+[m.map(I=>I.label),...Z.value.map(I=>m.map(N=>I[N.key]))].map(I=>I.map(D).join(",")).join(`\r
`),x=URL.createObjectURL(new Blob([P],{type:"text/csv;charset=utf-8;"})),Q=document.createElement("a");Q.href=x,Q.download=`BaoCao_${g.value}_${h.value.period}_mau.csv`,document.body.append(Q),Q.click(),Q.remove(),setTimeout(()=>URL.revokeObjectURL(x),1e3),U.value=`Đã xuất ${Z.value.length} bản ghi minh họa ra CSV.`}return xn([g,h,$,T,k],()=>{L.value=1,O.value=!1}),xn(g,()=>{T.value="",R.value={key:"",direction:1},U.value=""}),xn(v,D=>{L.value>D&&(L.value=D)}),(D,m)=>(l(),o("section",Bi,[n("header",Vi,[m[10]||(m[10]=n("div",null,[n("div",{class:"reports-eyebrow"},[n("span"),V(" ATTENDANCE REPORTS")]),n("h1",null,"Báo cáo chấm công"),n("p",null,"Theo dõi ngày công, kiểm soát biến động và đối soát dữ liệu tính lương.")],-1)),g.value!=="late"?(l(),o("span",Li,[...m[9]||(m[9]=[n("i",{class:"pi pi-sparkles"},null,-1),V(" Prototype · Dữ liệu minh họa",-1)])])):B("",!0)]),n("div",Ei,[(l(!0),o(A,null,_(y(de),(P,x)=>(l(),o("button",{id:`report-tab-${P.key}`,key:P.key,type:"button",role:"tab",tabindex:g.value===P.key?0:-1,"aria-selected":g.value===P.key,"aria-controls":"report-panel",class:sn({active:g.value===P.key}),onClick:Q=>g.value=P.key,onKeydown:Q=>j(Q,x)},[n("span",Ai,[n("i",{class:sn(["pi",P.icon])},null,2)]),n("span",null,[n("strong",null,t(P.title),1),n("small",null,t(P.subtitle),1)]),n("span",Ii,"0"+t(x+1),1)],42,Ri))),128))]),g.value==="late"?(l(),$n(Di,{key:0})):(l(),o(A,{key:1},[n("form",{class:"report-filters",onSubmit:se(Cn,["prevent"])},[n("label",null,[m[11]||(m[11]=n("span",null,[V("Kỳ báo cáo "),n("b",null,"*")],-1)),on(n("input",{"onUpdate:modelValue":m[0]||(m[0]=P=>s.period=P),type:"month",min:"2000-01",max:"2100-12",required:""},null,512),[[In,s.period]])]),n("label",null,[m[13]||(m[13]=n("span",null,"Bộ phận",-1)),on(n("select",{"onUpdate:modelValue":m[1]||(m[1]=P=>s.department=P)},[m[12]||(m[12]=n("option",{value:""},"Tất cả bộ phận",-1)),(l(!0),o(A,null,_(y(Dt),P=>(l(),o("option",{key:P},t(P),1))),128))],512),[[Pn,s.department]])]),n("div",Ki,[F(J,{type:"submit",label:"Xem báo cáo",icon:"pi pi-filter"}),n("button",{class:"report-reset",type:"button",title:"Đặt lại bộ lọc",onClick:yn},[...m[14]||(m[14]=[n("i",{class:"pi pi-refresh"},null,-1),n("span",null,"Đặt lại",-1)])])]),n("div",Fi,[m[16]||(m[16]=n("i",{class:"pi pi-calendar"},null,-1)),n("span",null,[m[15]||(m[15]=V("Kỳ đang xem",-1)),n("strong",null,"Tháng "+t(ln.value),1)])])],32),z.value?(l(),o("p",Oi,t(z.value),1)):B("",!0),n("div",qi,[(l(!0),o(A,null,_(hn.value,(P,x)=>(l(),o("article",{key:P[0],class:sn("report-metric-"+x)},[n("div",null,[n("span",null,t(P[0]),1),n("strong",null,t(P[1]),1),n("small",null,t(P[3]),1)]),n("i",{class:sn(["pi",P[2]])},null,2)],2))),128))]),n("section",{id:"report-panel",class:"report-panel",role:"tabpanel","aria-labelledby":`report-tab-${g.value}`},[n("div",zi,[n("div",null,[m[19]||(m[19]=n("span",{class:"report-sheet-label"},[n("i",{class:"pi pi-file-excel"}),V(" BẢNG DỮ LIỆU")],-1)),n("h2",null,[V(t(M.value.title)+" ",1),n("span",null,"/ "+t(ln.value),1)]),n("p",null,[V(t(h.value.department||"Tất cả bộ phận"),1),m[17]||(m[17]=n("span",null,"·",-1)),V(t(new Set(K.value.map(P=>P.code)).size)+" nhân viên",1),m[18]||(m[18]=n("span",null,"·",-1)),V(t(K.value.length)+" bản ghi ",1)])]),n("div",Mi,[F(st),F(J,{label:"Xuất CSV mẫu",icon:"pi pi-download",severity:"secondary",outlined:"",disabled:!K.value.length,onClick:cn},null,8,["disabled"])])]),n("div",Hi,[n("label",Gi,[m[20]||(m[20]=n("i",{class:"pi pi-search"},null,-1)),on(n("input",{"onUpdate:modelValue":m[2]||(m[2]=P=>$.value=P),type:"search",placeholder:"Tìm mã hoặc tên nhân viên…","aria-label":"Tìm nhân viên"},null,512),[[In,$.value]])]),on(n("select",{"onUpdate:modelValue":m[3]||(m[3]=P=>T.value=P),"aria-label":"Lọc trạng thái báo cáo"},[m[21]||(m[21]=n("option",{value:""},"Tất cả trạng thái",-1)),(l(!0),o(A,null,_(b.value,P=>(l(),o("option",{key:P.value,value:P.value},t(P.label),9,ji))),128))],512),[[Pn,T.value]]),m[22]||(m[22]=n("span",{class:"report-freeze-note"},[n("i",{class:"pi pi-lock"}),V(" Cố định 2 cột nhân viên")],-1))]),U.value?(l(),o("p",_i,[m[23]||(m[23]=n("i",{class:"pi pi-check-circle"},null,-1)),V(" "+t(U.value),1)])):B("",!0),F(Ye,{columns:X.value.columns,rows:rn.value,"all-rows":K.value,offset:W.value,"sort-key":R.value.key,"sort-direction":R.value.direction,onSort:wn,onOpen:Nn},null,8,["columns","rows","all-rows","offset","sort-key","sort-direction"]),n("div",Xi,[n("span",null,[m[24]||(m[24]=V("Hiển thị ",-1)),n("strong",null,t(K.value.length?W.value+1:0)+"–"+t(Math.min(W.value+k.value,K.value.length)),1),V(" / "+t(K.value.length)+" bản ghi",1)]),n("div",null,[n("label",null,[m[26]||(m[26]=V("Số dòng ",-1)),on(n("select",{"onUpdate:modelValue":m[4]||(m[4]=P=>k.value=P)},[...m[25]||(m[25]=[n("option",{value:10},"10",-1),n("option",{value:20},"20",-1),n("option",{value:50},"50",-1),n("option",{value:100},"100",-1)])],512),[[Pn,k.value,void 0,{number:!0}]])]),n("button",{type:"button","aria-label":"Trang trước",disabled:L.value===1,onClick:m[5]||(m[5]=P=>L.value--)},[...m[27]||(m[27]=[n("i",{class:"pi pi-chevron-left"},null,-1)])],8,Qi),n("span",Wi,t(L.value),1),n("span",null,"/ "+t(v.value),1),n("button",{type:"button","aria-label":"Trang sau",disabled:L.value>=v.value,onClick:m[6]||(m[6]=P=>L.value++)},[...m[28]||(m[28]=[n("i",{class:"pi pi-chevron-right"},null,-1)])],8,Ji)])]),n("div",Zi,[n("span",null,[m[29]||(m[29]=n("i",{class:"pi pi-check-circle"},null,-1)),V(" "+t(M.value.subtitle),1)]),m[30]||(m[30]=n("span",null,"Σ Tổng cộng tính trên toàn bộ kết quả đã lọc",-1))])],8,Ui),g.value==="monthly"?(l(),o("div",Yi,[m[31]||(m[31]=n("strong",null,"Ký hiệu công",-1)),(l(),o(A,null,_([["X","Đủ công","work"],["M","Đi muộn","warn"],["S","Về sớm","warn"],["P","Phép năm","leave"],["OFF","Ngày nghỉ","off"],["V","Vắng không lương","danger"],["?","Thiếu / lỗi log","danger"]],([P,x,Q])=>n("span",{key:P},[n("b",{class:sn("cell-"+Q)},t(P),3),V(t(x),1)])),64))])):B("",!0),g.value==="overtime"?(l(),o("p",ns,[...m[32]||(m[32]=[n("i",{class:"pi pi-info-circle"},null,-1),V(" OT đêm là phần nằm trong tổng OT; không cộng thêm lần nữa. ",-1)])])):B("",!0),g.value==="payroll"?(l(),o("p",es,[...m[33]||(m[33]=[n("i",{class:"pi pi-info-circle"},null,-1),V(" Mô phỏng: công hưởng lương = công thực tế + phép có lương. Phép còn lại = đầu kỳ + phát sinh − đã dùng. Công chưa xác minh được tách riêng để đối soát. ",-1)])])):B("",!0),m[35]||(m[35]=n("p",{class:"report-demo-note"}," Dữ liệu mẫu phục vụ duyệt giao diện · Chưa kết nối API báo cáo. ",-1)),F(y(Qn),{visible:O.value,"onUpdate:visible":m[8]||(m[8]=P=>O.value=P),modal:"",header:"Chi tiết chấm công",style:{width:"780px",maxWidth:"95vw"}},{footer:dn(()=>[F(J,{label:"Đóng",severity:"secondary",outlined:"",onClick:m[7]||(m[7]=P=>O.value=!1)})]),default:dn(()=>{var P;return[G.value?(l(),o("div",ts,[n("div",as,[n("span",null,t((P=G.value.name.split(" ").at(-1))==null?void 0:P.slice(0,1)),1),n("div",null,[n("h3",null,t(G.value.name),1),n("p",null,t(G.value.code)+" · "+t(G.value.department),1)]),n("b",null,t(ln.value),1)]),n("dl",ls,[(l(!0),o(A,null,_(gn.value,x=>(l(),o("div",{key:x.key},[n("dt",null,t(x.label),1),n("dd",null,t(G.value[x.key]),1)]))),128))]),n("p",os," Dữ liệu quẹt thẻ minh họa · "+t(mn.value.length)+" ngày ",1),n("div",is,[n("table",ss,[m[34]||(m[34]=n("thead",null,[n("tr",null,[n("th",null,"Ngày"),n("th",null,"Ca"),n("th",null,"Giờ vào"),n("th",null,"Giờ ra"),n("th",null,"Ký hiệu"),n("th",null,"OT (giờ)"),n("th",null,"Ghi chú")])],-1)),n("tbody",null,[(l(!0),o(A,null,_(mn.value,x=>(l(),o("tr",{key:x.date},[n("td",null,t(x.date.split("-").reverse().join("/")),1),n("td",null,t(x.shift),1),n("td",null,t(x.checkIn),1),n("td",null,t(x.checkOut),1),n("td",null,t(x.symbol),1),n("td",null,t(y(ce)(x.ot)),1),n("td",null,t(x.anomaly||"—"),1)]))),128))])])])])):B("",!0)]}),_:1},8,["visible"])],64))]))}}),us={class:"attendance-workspace"},ds={"aria-label":"Đường dẫn"},cs={class:"workspace-empty"},hs=te({__name:"AttendanceWorkspaceView",setup(e){const u=qe(),i=E(()=>pt.find(s=>s.path===u.path));return(s,h)=>{var $,T,L,k;const g=gt("RouterLink");return l(),o("section",us,[n("nav",ds,[F(g,{to:"/attendance/overview"},{default:dn(()=>[...h[0]||(h[0]=[V("Chấm công",-1)])]),_:1}),n("span",null," / "+t(($=i.value)==null?void 0:$.label),1)]),y(u).meta.attendancePage==="daily"?(l(),$n(Oa,{key:0})):y(u).meta.attendancePage==="monthly"?(l(),$n(Jo,{key:1})):y(u).meta.attendancePage==="reports"?(l(),$n(rs,{key:2})):(l(),o(A,{key:3},[n("h1",null,t((T=i.value)==null?void 0:T.label),1),n("div",cs,[n("i",{class:sn(["pi",(L=i.value)==null?void 0:L.icon])},null,2),n("h2",null,"Chưa có dữ liệu "+t((k=i.value)==null?void 0:k.label.toLocaleLowerCase()),1),h[2]||(h[2]=n("p",null," Chức năng đã được tách riêng trong module Chấm công. Chưa kết nối nguồn dữ liệu cho màn hình này. ",-1)),F(g,{to:"/attendance/overview"},{default:dn(()=>[...h[1]||(h[1]=[V("← Về tổng quan chấm công",-1)])]),_:1})])],64))])}}}),As=Pe(hs,[["__scopeId","data-v-75378769"]]);export{As as default};
