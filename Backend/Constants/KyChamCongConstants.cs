namespace HrmsApi.Constants;

public static class KyChamCongConstants
{
    public const int MinYear = 1;
    public const int MaxYear = 9999;
    public const int MinMonth = 1;
    public const int MaxMonth = 12;
    public const int PeriodCodeLength = 7;
    public const int StatusLength = 1;
    public const int ActorMaxLength = 50;
    public const int NoteMaxLength = 500;
    public const byte TimestampScale = 0;
    public const char MinActorCharacter = ' ';
    public const char MaxActorCharacter = '~';
    public const string BusinessTimeZone = "Asia/Ho_Chi_Minh";
    public const string PeriodCodeFormat = "{0:D4}-{1:D2}";
    public const string BoundaryMonthsProcedure = "dbo.usp_CC_BoSungRanhGioiThang";
    public const int BoundaryMonthOffset = 2;
    public const int FirstDayOfMonth = 1;
    public const int ProcedureSuccessReturnCode = 0;
    public const string BoundaryMonthsFailed = "FAIL_BOUNARY_MONTHS";
    public const string Open = "O";
    public const string Closed = "C";
    public const string Locked = "L";
    public const string NotFound = "KY_CHAM_CONG_NOT_FOUND";
    public const string Duplicate = "KY_CHAM_CONG_DUPLICATE";
    public const string InvalidDateRange = "KY_CHAM_CONG_INVALID_DATE_RANGE";
    public const string InvalidStatus = "KY_CHAM_CONG_INVALID_STATUS";
    public const string NotEditable = "KY_CHAM_CONG_NOT_EDITABLE";
    public const string AlreadyClosed = "KY_CHAM_CONG_ALREADY_CLOSED";
    public const string AlreadyLocked = "KY_CHAM_CONG_ALREADY_LOCKED";
    public const string MustCloseFirst = "KY_CHAM_CONG_MUST_CLOSE_FIRST";
    public const string UpdateConflict = "KY_CHAM_CONG_UPDATE_CONFLICT";
}
