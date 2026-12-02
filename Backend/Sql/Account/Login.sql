SELECT us.[UsersId]
      ,us.[MaNhanVien]
      ,us.[UserName]
      ,us.[CurrentPwd]
      ,us.[OlderPwd]
      ,us.[ExpiryDate]
      ,us.[RoleId]
      ,us.[LockUser]
      ,us.[UserStatus]
      ,CONCAT(nv.Ho,' ', nv.TenDem, ' ', nv.Ten) As HoVaTen
      ,ISNULL(cv.MaBoPhan,'99') AS MaBoPhan
      ,ISNULL(bp.TenBoPhan, 'SYSTEM') AS TenBoPhan
  FROM Users us
  LEFT JOIN NhanVien nv ON nv.MaNhanVien = us.MaNhanVien
  LEFT JOIN NhanVienCongViec cv ON cv.MaNhanVien = nv.MaNhanVien
  LEFT JOIN BoPhan bp ON bp.MaBoPhan = cv.MaBoPhan
  WHERE (us.[UserName] = @UserName) AND us.[CurrentPwd] = @Password