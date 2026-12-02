import type { TreeNode } from 'primevue/treenode';

export interface InsuranceUnitInput {
  maDonVi: string;
  tenDonVi: string;
  capDonVi: string;
  idDonViCha: number | null;
  tenTinhThanh: string | null;
  trangThai: string | null;
  maCoQuanBHXH: string | null;
  maDinhDanhLienThong: string | null;
  diaChi: string | null;
  dienThoai: string | null;
  email: string | null;
  ngayHieuLuc: string | null;
  ngayHetHieuLuc: string | null;
  nguonDuLieu: string | null;
  ngayDongBo: string | null;
}

export interface InsuranceUnit extends InsuranceUnitInput {
  id: number;
  ngayTao: string;
  ngayCapNhat: string | null;
}

export const unitLevels = {
  TRUNGUONG: 'Trung ương',
  TINH: 'Tỉnh / Thành phố',
  COSO: 'Cơ sở',
} as const;

export const unitStatuses = {
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Ngừng hoạt động',
} as const;

export const unitTextFields = [
  { key: 'maDonVi', label: 'Mã đơn vị', max: 40, required: true, pattern: '[!-~]+' },
  { key: 'tenDonVi', label: 'Tên đơn vị', max: 200, required: true },
  { key: 'maCoQuanBHXH', label: 'Mã cơ quan BHXH', max: 30, pattern: '[ -~]*' },
  { key: 'maDinhDanhLienThong', label: 'Mã định danh liên thông', max: 50, pattern: '[ -~]*' },
  { key: 'diaChi', label: 'Địa chỉ', max: 300 },
  { key: 'dienThoai', label: 'Điện thoại', max: 30, type: 'tel', pattern: '[ -~]*' },
  { key: 'email', label: 'Email', max: 150, type: 'email', pattern: '[ -~]*' },
  { key: 'nguonDuLieu', label: 'Nguồn dữ liệu', max: 500 },
] as const satisfies readonly {
  key: keyof InsuranceUnitInput;
  label: string;
  max: number;
  required?: boolean;
  pattern?: string;
  type?: string;
}[];

export function indexInsuranceUnits(units: InsuranceUnit[]) {
  const byId = new Map(units.map((unit) => [unit.id, unit]));
  const children = new Map<number, InsuranceUnit[]>();
  const roots: TreeNode[] = [];
  const visited = new Set<number>();
  for (const unit of byId.values()) {
    if (unit.idDonViCha === null) continue;
    const siblings = children.get(unit.idDonViCha) ?? [];
    siblings.push(unit);
    children.set(unit.idDonViCha, siblings);
  }

  function append(unit: InsuranceUnit, siblings: TreeNode[]) {
    if (visited.has(unit.id)) return;
    visited.add(unit.id);
    const node: TreeNode = {
      key: String(unit.id),
      label: unit.tenDonVi,
      data: unit,
      children: [],
    };
    siblings.push(node);
    for (const child of children.get(unit.id) ?? []) append(child, node.children!);
  }

  for (const unit of byId.values()) {
    if (unit.idDonViCha === null || !byId.has(unit.idDonViCha)) append(unit, roots);
  }
  // Keep units with circular legacy links visible and selectable.
  for (const unit of byId.values()) append(unit, roots);
  return { byId, children, roots };
}
