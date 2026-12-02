UPDATE UserRefreshTokens
SET IsRevoked = 1
WHERE RefreshToken = @RefreshToken;