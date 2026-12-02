SELECT COUNT(*) FROM dbo.LoaiNghiPhep WITH (HOLDLOCK) WHERE MaLoaiNghi=@Code AND TrangThai=1;
