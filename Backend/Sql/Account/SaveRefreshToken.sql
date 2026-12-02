INSERT INTO UserRefreshTokens (UserName, RefreshToken, JwtId, IsRevoked, ExpiresAt, CreatedAt)
VALUES (@UserName, @RefreshToken, @JwtId, 0, @ExpiresAt, GETDATE());