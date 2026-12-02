using HrmsApi.Common;
using HrmsApi.Constants;
using PdfSharp.Fonts;

namespace HrmsApi.Infrastructure;

internal sealed class HrmsPdfFonts(IConfiguration configuration) : IFontResolver
{
    private static readonly object FontLock = new();

    public static void Initialize(IConfiguration configuration)
    {
        lock (FontLock)
        {
            GlobalFontSettings.FontResolver ??= new HrmsPdfFonts(configuration);
        }
    }

    public FontResolverInfo? ResolveTypeface(string familyName, bool isBold, bool isItalic) => familyName switch
    {
        "HrmsReport" => new FontResolverInfo(isBold ? "report-bold" : "report"),
        "HrmsForm" => new FontResolverInfo(isBold ? "form-bold" : isItalic ? "form-italic" : "form"),
        _ => null
    };

    public byte[]? GetFont(string faceName) => faceName switch
    {
        "report" => Load(ReportConstants.PdfFontRegularPathKey, "arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf"),
        "report-bold" => Load(ReportConstants.PdfFontBoldPathKey, "arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"),
        "form" => LoadForm("Regular", "times.ttf"),
        "form-bold" => LoadForm("Bold", "timesbd.ttf"),
        "form-italic" => LoadForm("Italic", "timesi.ttf"),
        _ => null
    };

    private byte[] LoadForm(string style, string windowsFile) =>
        Load($"BHXH:PdfFonts:{style}", windowsFile, $"/usr/share/fonts/truetype/liberation2/LiberationSerif-{style}.ttf");

    private byte[] Load(string key, string windowsFile, params string[] fallbackPaths)
    {
        var configured = configuration[key];
        if (!string.IsNullOrWhiteSpace(configured))
        {
            if (!File.Exists(configured)) throw new BusinessException(ReportConstants.PdfFontNotFound);
            return File.ReadAllBytes(configured);
        }

        var windowsPath = System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Fonts), windowsFile);
        var path = fallbackPaths.Prepend(windowsPath).FirstOrDefault(File.Exists)
            ?? throw new BusinessException(ReportConstants.PdfFontNotFound);
        return File.ReadAllBytes(path);
    }
}
