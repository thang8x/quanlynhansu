import{ap as i,an as o,a as m,p as l,l as r,d as y,o as C,e as f,n as P,t as u,h as w}from"./index-DrPKPR-N.js";import{_ as p}from"./_plugin-vue_export-helper-DlAUqK2U.js";const s=o`
  fragment PeriodFields on KyChamCongDto {
    id
    maKy
    nam
    thang
    tuNgay
    denNgay
    trangThai
    ghiChu
    ngayChot
    nguoiChot
    ngayKhoa
    nguoiKhoa
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`,N=o`
  query PeriodList($nam: Short, $thang: UnsignedByte, $trangThai: String) {
    danhSachKyChamCong(nam: $nam, thang: $thang, trangThai: $trangThai) {
      isResults
      message
      data {
        ...PeriodFields
      }
    }
  }
  ${s}
`,T=o`
  mutation PeriodCreate($input: KyChamCongInput!) {
    createKyChamCong(input: $input) {
      isResults
      message
      data {
        ...PeriodFields
      }
    }
  }
  ${s}
`;function c(n){if(!(n!=null&&n.isResults)||n.data==null)throw new Error((n==null?void 0:n.message)||"Không thể tải dữ liệu kỳ chấm công.");return n.data}function d(n){if(typeof n=="number"&&!Number.isSafeInteger(n))throw new Error("ID kỳ vượt giới hạn an toàn. Backend cần trả ID dưới dạng chuỗi.");const e=String(n);if(!/^[1-9][0-9]*$/.test(e)||BigInt(e)>9223372036854775807n)throw new Error("ID kỳ chấm công không hợp lệ.");return e}function k(n){var e;if(!Number.isInteger(n.nam)||n.nam<1||n.nam>9998||!Number.isInteger(n.thang)||n.thang<1||n.thang>12)throw new Error("Tháng hoặc năm không hợp lệ.");for(const a of[n.tuNgay,n.denNgay])if(!/^\d{4}-\d{2}-\d{2}$/.test(a)||!Number.isFinite(Date.parse(a+"T12:00:00Z"))||new Date(a+"T12:00:00Z").toISOString().slice(0,10)!==a)throw new Error("Ngày của kỳ chấm công không hợp lệ.");if(n.denNgay<n.tuNgay)throw new Error("Ngày kết thúc phải từ ngày bắt đầu trở đi.");if((((e=n.ghiChu)==null?void 0:e.trim().length)||0)>500)throw new Error("Ghi chú không được vượt quá 500 ký tự.")}function S(n){var e;return k(n),{...n,tuNgay:n.tuNgay+"T00:00:00+07:00",denNgay:n.denNgay+"T00:00:00+07:00",ghiChu:((e=n.ghiChu)==null?void 0:e.trim())||null}}const $=n=>o`query PeriodDetail { thongTinKyChamCong(id: ${d(n)}) {isResults message data{...PeriodFields}} } ${s}`,I=(n,e)=>o`mutation PeriodAction { ${n==="close"?"chotCong":"khoaCong"}(id: ${d(e)}) {isResults message data{...PeriodFields}} } ${s}`;function g(n){return{...n,id:d(n.id)}}async function A(n){const{data:e}=await i.query({query:N,variables:n,fetchPolicy:"no-cache",errorPolicy:"none"});return c(e==null?void 0:e.danhSachKyChamCong).filter(a=>!!a).map(g).sort((a,h)=>h.nam-a.nam||h.thang-a.thang)}async function D(n){const{data:e}=await i.query({query:$(n),fetchPolicy:"no-cache",errorPolicy:"none"});return g(c(e==null?void 0:e.thongTinKyChamCong))}async function v(n){const{data:e}=await i.mutate({mutation:T,variables:{input:S(n)},errorPolicy:"none"});return g(c(e==null?void 0:e.createKyChamCong))}async function q(n,e,a){if((await D(n)).trangThai!==a)throw new Error("KY_CHAM_CONG_UPDATE_CONFLICT");const{data:t}=await i.mutate({mutation:I(e,n),errorPolicy:"none"});return g(c(e==="close"?t==null?void 0:t.chotCong:t==null?void 0:t.khoaCong))}const E={O:"Đang mở",R:"Đang đối soát",C:"Đã chốt",L:"Đã khóa"};function O(){const n=m(),e=l(),a=r(()=>["Admin","Owner","HR Manager"].includes(n.role||""));return{canCreate:r(()=>["Admin","Owner","HR Manager","HR Staff"].includes(n.role||"")&&e.can("attendance","create")),canClose:r(()=>a.value&&e.can("attendance","approve")),canLock:r(()=>a.value&&e.can("attendance","approve"))}}const K=y({__name:"PeriodStatusTag",props:{status:{}},setup(n){return(e,a)=>(C(),f("span",{class:P(["period-status",n.status])},u(w(E)[n.status]||n.status)+" ("+u(n.status)+")",3))}}),b=p(K,[["__scopeId","data-v-85c297ef"]]);export{b as P,v as a,q as c,d as e,D as g,A as l,E as p,O as u};
