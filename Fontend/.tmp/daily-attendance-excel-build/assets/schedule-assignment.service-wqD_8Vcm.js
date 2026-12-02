import{s as o}from"./schedule-shift.service-CcIs6PuH.js";import{s as m}from"./schedule-date-C26Sytjz.js";import{ap as c,an as u}from"./index-pGmJEpoo.js";function d(n){if(!n||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(n))return{date:"",time:""};const t=n.slice(0,10),i=o(n.slice(11,19)),a=new Date(`${t}T12:00:00Z`);return!i||!Number.isFinite(a.getTime())||a.toISOString().slice(0,10)!==t?{date:"",time:""}:{date:t,time:i}}function f(n){const t=o(n);if(!t)throw new Error("Invalid schedule clock time.");return`PT${Number(t.slice(0,2))}H${Number(t.slice(3))}M`}function D(n,t,i,a=!1){const e=o(t),s=o(i);if(!/^\d{4}-\d{2}-\d{2}$/.test(n)||!e||!s||e===s)throw new Error("Ngày hoặc giờ của ca không hợp lệ.");const h=new Date(`${n}T12:00:00Z`);if(!Number.isFinite(h.getTime())||h.toISOString().slice(0,10)!==n)throw new Error("Ngày của ca không hợp lệ.");return(a||s<e)&&h.setUTCDate(h.getUTCDate()+1),{thoiGianBatDau:`${n}T${e}:00+07:00`,thoiGianKetThuc:`${h.toISOString().slice(0,10)}T${s}:00+07:00`}}const C=u`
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
`,y=u`
  mutation DuyetPhanCongCaTheoTuan($ngayBatDauTuan: DateTime!, $maBoPhan: String) {
    duyetPhanCongCaTheoTuan(ngayBatDauTuan: $ngayBatDauTuan, maBoPhan: $maBoPhan) {
      data
      isResults
      message
    }
  }
`,l=u`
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
`;async function $(n,t){const{data:i}=await c.query({query:l,variables:{tuNgay:`${n}T00:00:00+07:00`,denNgay:`${t}T23:59:59.999+07:00`},fetchPolicy:"no-cache",errorPolicy:"none"}),a=i==null?void 0:i.nhanVienChuaXepCa;if(!(a!=null&&a.isResults)||!Array.isArray(a.data))throw new Error((a==null?void 0:a.message)||"Không thể tải danh sách nhân viên chưa xếp ca.");return a.data.filter(e=>!!e).map(e=>({...e,danhSachNgayXepCa:(e.danhSachNgayXepCa||[]).filter(s=>typeof s=="string").map(m).filter(s=>/^\d{4}-\d{2}-\d{2}$/.test(s))}))}async function S(n,t,i=null){const{data:a}=await c.query({query:C,variables:{tuNgay:n,denNgay:t,maBoPhan:i},fetchPolicy:"no-cache",errorPolicy:"none"}),e=a==null?void 0:a.phanCongCa;if(!(e!=null&&e.isResults)||!Array.isArray(e.data))throw new Error((e==null?void 0:e.message)||"Không thể tải lịch phân công ca.");const s=e.data.filter(h=>!!h);return T(s)}async function B(n,t){const{data:i}=await c.mutate({mutation:y,variables:{ngayBatDauTuan:`${n}T00:00:00+07:00`,maBoPhan:t},errorPolicy:"none"}),a=i==null?void 0:i.duyetPhanCongCaTheoTuan;if(!(a!=null&&a.isResults))throw new Error((a==null?void 0:a.message)||"Không thể duyệt chốt lịch phân ca.");return{message:a.message}}function T(n){const t=new Map;return{assignments:n.map(a=>{var r;const{date:e,time:s}=d(a.thoiGianBatDau),{date:h,time:g}=d(a.thoiGianKetThuc);return t.set(a.maCa,{id:a.maCa,code:a.kyHieuCa||a.maCa,name:a.tenCa,scheduleType:"ROTATING",startTime:s,endTime:g,crossDay:e&&h?h>e:!!a.quaNgay,displayColor:"#2563eb",active:!0}),{id:String(a.id),employeeId:a.maNhanVien,employeeName:a.hoTen,departmentCode:a.maBoPhan,departmentName:a.tenBoPhan,positionCode:a.maChucVu,locked:a.isLocked===!0||a.isLocked===1||a.isLocked==="1"||a.isLocked==="true",date:m(a.ngayLamViec),shiftId:a.maCa,shiftSymbol:a.kyHieuCa||a.maCa,shiftName:a.tenCa,scheduleType:"ROTATING",status:"SCHEDULED",note:a.ghiChu||"",revision:1,fullTime:a.toanCa!==!1,leaveTypeId:((r=a.maLoaiNghiPhep)==null?void 0:r.trim())||null,startTime:s,endTime:g,crossDay:e&&h?h>e:!!a.quaNgay,apiStatus:a.trangThai,assignmentSource:a.nguonPhanCong,startDate:e||m(a.ngayLamViec),endDate:h||void 0}}),shifts:[...t.values()]}}async function V(n){const t=Object.entries(n).map(([s,h])=>s+": "+JSON.stringify(h)).join(","),i=u`mutation CreatePhanCongCa {
    createPhanCongCa(input: { ${t} }) {
      isResults
      message
      data {
        id ngayLamViec maNhanVien maNhanVienThaThe gioCongChuan heSoCa isLocked
        hoTen maBoPhan tenBoPhan maChucVu tenChucVu maCa tenCa kyHieuCa
        thoiGianBatDau thoiGianKetThuc quaNgay trangThai nguonPhanCong
        toanCa maLoaiNghiPhep ghiChu
      }
    }
  }`,{data:a}=await c.mutate({mutation:i,errorPolicy:"none"}),e=a==null?void 0:a.createPhanCongCa;if(!(e!=null&&e.isResults))throw new Error((e==null?void 0:e.message)||"Không thể tạo phân công ca.");return e}export{B as a,D as b,$ as c,V as d,S as g,T as m,f as s};
