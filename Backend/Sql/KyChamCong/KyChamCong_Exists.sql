SELECT COUNT(*) FROM dbo.KyChamCong WITH (UPDLOCK,HOLDLOCK)
WHERE (MaKy=@MaKy OR (Nam=@Nam AND Thang=@Thang)) AND (@ExceptId IS NULL OR Id<>@ExceptId);
