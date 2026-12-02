UPDATE UserRefreshTokens
SET IsRevoked = 1
WHERE UserName = @UserName;