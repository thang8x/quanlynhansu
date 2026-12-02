using System.Globalization;
using System.Runtime.CompilerServices;
using System.Text;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using Microsoft.Extensions.Options;

namespace HrmsApi.Services.DongBoChamCong;

// Format confirmed by the user: UTF-8 TSV with named header, local timestamps to seconds.
public sealed class AttendanceDatParser(IOptions<AttendanceImportV2Options> options) : IAttendanceDatParser
{
    public string Id => "hrms-tsv-header-v1";
    private static readonly string[] Header = ["MaThietBi", "MaNguoiDungMay", "MaNhanVien", "ThoiGianQuet", "LoaiSuKien"];

    public async ValueTask ValidateUploadAsync(Stream source, CancellationToken ct)
    {
        try
        {
            await using var lines = ReadLines(source, ct).GetAsyncEnumerator(ct);
            if (!await lines.MoveNextAsync() || lines.Current.TooLong || !IsHeader(lines.Current.Text))
                throw new AttendanceImportException(422, ErrorMessagesCode.AttendanceImport.InvalidFile);
        }
        catch (DecoderFallbackException)
        {
            throw new AttendanceImportException(422, ErrorMessagesCode.AttendanceImport.InvalidFile);
        }
    }

    private static bool IsHeader(string line) => line.TrimStart('\uFEFF').Split('\t').SequenceEqual(Header);

    public async IAsyncEnumerable<AttendanceDatRow> ReadAsync(Stream source, [EnumeratorCancellation] CancellationToken ct)
    {
        long lineNumber = 0;
        await foreach (var line in ReadLines(source, ct))
        {
            lineNumber++;
            if (lineNumber == 1)
            {
                if (line.TooLong || !IsHeader(line.Text))
                    throw new AttendanceImportException(422, ErrorMessagesCode.AttendanceImport.InvalidFile);
                continue;
            }
            if (line.TooLong)
            {
                yield return new(lineNumber, null, null, null, null, line.Text, ErrorMessagesCode.AttendanceImport.LineTooLong);
                continue;
            }
            var columns = line.Text.Split('\t');
            if (columns.Length != Header.Length || line.Text.Any(c => char.IsControl(c) && c != '\t'))
            {
                yield return new(lineNumber, null, null, null, null, line.Text, ErrorMessagesCode.AttendanceImport.InvalidRow);
                continue;
            }
            static bool Code(string value) => value.Length is > 0 and <= 6 && value.All(c => c is >= '!' and <= '~');
            var valid = int.TryParse(columns[0], NumberStyles.None, CultureInfo.InvariantCulture, out var device) && device > 0;
            valid &= Code(columns[1]) && Code(columns[2]);
            valid &= DateTime.TryParseExact(columns[3], "yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var punch);
            valid &= columns[4] is "I" or "O" or "U";
            yield return valid
                ? new(lineNumber, columns[1], device, DateTime.SpecifyKind(punch, DateTimeKind.Unspecified), columns[4], line.Text, ExpectedEmployee: columns[2])
                : new(lineNumber, null, null, null, null, line.Text, ErrorMessagesCode.AttendanceImport.InvalidRow);
        }
        if (lineNumber == 0) throw new AttendanceImportException(422, ErrorMessagesCode.AttendanceImport.InvalidFile);
    }

    private async IAsyncEnumerable<(string Text, bool TooLong)> ReadLines(Stream source, [EnumeratorCancellation] CancellationToken ct)
    {
        using var reader = new StreamReader(source, new UTF8Encoding(false, true), false, 8192, leaveOpen: true);
        var buffer = new char[8192];
        var line = new StringBuilder();
        bool tooLong = false, hasChars = false;
        int count;
        while ((count = await reader.ReadAsync(buffer.AsMemory(), ct)) > 0)
        {
            for (int i = 0; i < count; i++)
            {
                char c = buffer[i];
                if (c == '\n')
                {
                    yield return (line.ToString().TrimEnd('\r'), tooLong);
                    line.Clear(); tooLong = false; hasChars = false;
                }
                else
                {
                    hasChars = true;
                    if (line.Length < options.Value.MaxLineChars) line.Append(c);
                    else tooLong = true;
                }
            }
        }
        if (hasChars) yield return (line.ToString().TrimEnd('\r'), tooLong);
    }
}
