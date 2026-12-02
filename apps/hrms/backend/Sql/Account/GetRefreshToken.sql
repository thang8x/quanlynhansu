SELECT Id, UserName, RefreshToken, JwtId, IsRevoked, ExpiresAt, CreatedAt
FROM UserRefreshTokens WITH (NOLOCK)
WHERE RefreshToken = @RefreshToken;