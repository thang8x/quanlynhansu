namespace HrmsApi.Constants;

public static class ReportConstants
{
    public const string MaxExportRowsKey = "Reporting:MaxExportRows";
    public const int DefaultMaxExportRows = 100_000;
    public const int MaxConfiguredExportRows = 1_048_500;
    public const string ExportTooManyRows = "REPORT_EXPORT_TOO_MANY_ROWS";
    public const string PdfFontNotFound = "REPORT_PDF_FONT_NOT_FOUND";
    public const string PdfFontRegularPathKey = "Reporting:PdfFontRegularPath";
    public const string PdfFontBoldPathKey = "Reporting:PdfFontBoldPath";
    public const string PdfContentType = "application/pdf";
    public const string ExcelContentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    public const string ExcelClockFormat = @"hh\:mm\:ss";
}
