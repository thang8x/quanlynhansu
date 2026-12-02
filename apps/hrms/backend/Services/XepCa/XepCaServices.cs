using System.Collections.Specialized;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices(IXepCaData data, ILogger<XepCaServices> logger,
    HrmsApi.Repositories.IUnitOfWorks uow, IHttpContextAccessor context, IConfiguration config, TimeProvider? timeProvider = null) : IXepCaServices
{
    public async Task<ActionResults<List<CaLamViecDto>>> GetCaLamViecAsync(
        string? maBoPhan, string? loaiHinhLamViec, bool? isActive, string? maCa = null)
    {
        try
        {
            if (loaiHinhLamViec is not null and not ("1" or "C" or "NC"))
            {
                return new ActionResults<List<CaLamViecDto>>
                {
                    IsResults = false,
                    Message = ErrorMessagesCode.XepCa.InvalidWorkType
                };
            }

            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            maBoPhan = Clean(maBoPhan);
            if (maBoPhan != "-1")
            {
                maBoPhan = DepartmentFilter(maBoPhan);
            }

            maCa = string.IsNullOrWhiteSpace(maCa) ? null : maCa.Trim();
            Require(maCa == null || maCa.Length <= 5, ErrorMessagesCode.XepCa.InvalidInput);
            List<CaLamViecDto> caLamViec = await data.GetCaLamViecAsync(
                string.IsNullOrWhiteSpace(maBoPhan) ? null : maBoPhan.Trim(), loaiHinhLamViec, isActive, maCa);
            return new ActionResults<List<CaLamViecDto>> { Data = caLamViec };
        }
        catch (BusinessException ex)
        {
            return new() { IsResults = false, Message = ex.Message };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa GetCaLamViec failed.");
            return new ActionResults<List<CaLamViecDto>> { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }

    public Task<ActionResults<List<PhanCongCaDto>>> GetPhanCongCaAsync(DateOnly tuNgay, DateOnly denNgay,
        string? maBoPhan, string? maNhanVien, string? trangThai)
    {
        if (tuNgay == default || denNgay == default || denNgay <= tuNgay)
        {
            return Task.FromResult(new ActionResults<List<PhanCongCaDto>>
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InvalidDateRange
            });
        }

        if (!string.IsNullOrWhiteSpace(trangThai) && trangThai.Trim() is not ("A" or "1" or "2" or "3" or "4" or "5"))
        {
            return Task.FromResult(new ActionResults<List<PhanCongCaDto>>
            { IsResults = false, Message = ErrorMessagesCode.XepCa.InvalidStatus });
        }

        return QuerySchedulesAsync(tuNgay, denNgay, maBoPhan, maNhanVien, trangThai);
    }

    public Task<ActionResults<List<PhanCongCaDto>>> GetPhanCongCaTheoTuanAsync(
        DateOnly ngayBatDauTuan, string? maBoPhan)
    {
        return ngayBatDauTuan == default || ngayBatDauTuan > DateOnly.MaxValue.AddDays(-7)
            ? Task.FromResult(new ActionResults<List<PhanCongCaDto>>
            { IsResults = false, Message = ErrorMessagesCode.XepCa.InvalidWeekStart })
            : QuerySchedulesAsync(ngayBatDauTuan, ngayBatDauTuan.AddDays(7), maBoPhan, null, null);
    }

    public Task<ActionResults<List<PhanCongCaDto>>> GetPhanCongCaTheoThangAsync(int nam, int thang, string? maBoPhan)
    {
        if (nam is < 1 or > 9998 || thang is < 1 or > 12)
        {
            return Task.FromResult(new ActionResults<List<PhanCongCaDto>>
            { IsResults = false, Message = ErrorMessagesCode.XepCa.InvalidMonth });
        }

        var tuNgay = new DateOnly(nam, thang, 1);
        return QuerySchedulesAsync(tuNgay, tuNgay.AddMonths(1), maBoPhan, null, null);
    }

    private async Task<ActionResults<List<PhanCongCaDto>>> QuerySchedulesAsync(DateOnly tuNgay, DateOnly denNgay,
        string? maBoPhan, string? maNhanVien, string? trangThai)
    {
        try
        {
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            maBoPhan = DepartmentFilter(maBoPhan);
            ValidateFilters(maBoPhan, maNhanVien);
            List<PhanCongCaDto> schedules = await data.GetPhanCongCaAsync(tuNgay, denNgay,
                string.IsNullOrWhiteSpace(maBoPhan) ? null : maBoPhan.Trim(),
                string.IsNullOrWhiteSpace(maNhanVien) ? null : maNhanVien.Trim(),
                string.IsNullOrWhiteSpace(trangThai) ? null : trangThai.Trim());
            return new ActionResults<List<PhanCongCaDto>> { Data = schedules };
        }
        catch (BusinessException ex)
        {
            return new() { IsResults = false, Message = ex.Message };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa schedule query failed.");
            return new ActionResults<List<PhanCongCaDto>> { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }

    public async Task<ActionResults<List<PhanCongCaDto>>> GetDanhSachCaTheoNgayAsync(string selectedNgay, string boPhan)
    {
        List<PhanCongCaDto> schedules;

        schedules = await data.GetDanhSachCaTheoNgayAsync(selectedNgay, boPhan, uow);

        if (schedules == null || schedules.Count == 0)
        {
            throw new BusinessException("XEPCA_LICH_NGAY_NOT_FOUND");
        }

        return new ActionResults<List<PhanCongCaDto>>
        {
            IsResults = true,
            Data = schedules
        };
    }
}



