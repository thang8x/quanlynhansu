// A minimal standards-based XLSX workbook for prototype reports; no external library.
const encode = (value: string) => new TextEncoder().encode(value);
const xml = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]!,
  );
function columnName(index: number) {
  let result = '';
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26))
    result = String.fromCharCode(65 + ((value - 1) % 26)) + result;
  return result;
}
function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function zip(files: Record<string, string>) {
  const local: Uint8Array[] = [],
    central: Uint8Array[] = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const filename = encode(name),
      data = encode(content),
      crc = crc32(data);
    const header = new Uint8Array(30 + filename.length),
      view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0x0800, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, data.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, filename.length, true);
    header.set(filename, 30);
    const directory = new Uint8Array(46 + filename.length),
      entry = new DataView(directory.buffer);
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(8, 0x0800, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, data.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, filename.length, true);
    entry.setUint32(42, offset, true);
    directory.set(filename, 46);
    local.push(header, data);
    central.push(directory);
    offset += header.length + data.length;
  }
  const size = central.reduce((sum, part) => sum + part.length, 0);
  const ending = new Uint8Array(22),
    end = new DataView(ending.buffer),
    count = central.length;
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, count, true);
  end.setUint16(10, count, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  const result = new Uint8Array(offset + size + 22);
  let position = 0;
  for (const part of [...local, ...central, ending]) {
    result.set(part, position);
    position += part.length;
  }
  return result;
}
export function budgetWorkbook(
  rows: Record<string, string | number>[],
  columns: string[],
  labels: Record<string, string>,
) {
  const values: (string | number)[][] = [
    ['PROTOTYPE — DỮ LIỆU MINH HỌA'],
    columns.map((column) => labels[column] || column),
    ...rows.map((row) => columns.map((column) => row[column] ?? '')),
  ];
  const sheet = values
    .map(
      (row, index) =>
        '<row r="' +
        (index + 1) +
        '">' +
        row
          .map((value, column) => {
            const address = columnName(column) + (index + 1);
            return typeof value === 'number' && Number.isFinite(value)
              ? '<c r="' + address + '"><v>' + value + '</v></c>'
              : '<c r="' +
                  address +
                  '" t="inlineStr"><is><t xml:space="preserve">' +
                  xml(value) +
                  '</t></is></c>';
          })
          .join('') +
        '</row>',
    )
    .join('');
  return zip({
    '[Content_Types].xml':
      '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':
      '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':
      '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Du toan luong" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml':
      '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>' +
      columns
        .map(
          (_, index) =>
            '<col min="' + (index + 1) + '" max="' + (index + 1) + '" width="24" customWidth="1"/>',
        )
        .join('') +
      '</cols><sheetData>' +
      sheet +
      '</sheetData></worksheet>',
  });
}
export function downloadBudgetWorkbook(
  rows: Record<string, string | number>[],
  columns: string[],
  labels: Record<string, string>,
  filename: string,
) {
  const bytes = budgetWorkbook(rows, columns, labels);
  const url = URL.createObjectURL(
    new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename + '.xlsx';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
