using HrmsApi.Infrastructure;
using HrmsApi.Controllers.MayChamCong;
using HrmsApi.Repositories.MayChamCong;
using HrmsApi.Services.MayChamCong;
using HrmsApi.Controllers.DongBoChamCong;
using HrmsApi.Repositories.DongBoChamCong;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using HrmsApi.Controllers.KyChamCong;
using HrmsApi.Controllers.BangCongThang;
using HrmsApi.Repositories.BangCongThang;
using HrmsApi.Services.BangCongThang;
using HrmsApi.Controllers.BangTongHopNgay;
using HrmsApi.Repositories.BangTongHopNgay;
using HrmsApi.Services.BangTongHopNgay;
using HrmsApi.Controllers.TinhChamCong;
using HrmsApi.Controllers.BangChamCongNgay;
using HrmsApi.Controllers.Overtime;
using HrmsApi.Repositories.Overtime;
using HrmsApi.Services.Overtime;
using HrmsApi.Repositories.BangChamCongNgay;
using HrmsApi.Services.BangChamCongNgay;
using HrmsApi.Repositories.TinhChamCong;
using HrmsApi.Services.TinhChamCong;
using HrmsApi.Repositories.KyChamCong;
using HrmsApi.Services.KyChamCong;
using HrmsApi.Controllers.NgayLe;
using HrmsApi.Repositories.NgayLe;
using HrmsApi.Services.NgayLe;
using System.Text;
using System.Text.Json;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.Account;
using HrmsApi.Controllers.BoPhan;
using HrmsApi.Controllers.ChucVu;
using HrmsApi.Controllers.DanhMucPhuCap;
using HrmsApi.Controllers.CauHinhPhuCapChucVu;
using HrmsApi.Controllers.HopDongLaoDong;
using HrmsApi.Controllers.MasterCode;
using HrmsApi.Controllers.NhanVien;
using HrmsApi.Controllers.NhanVienCongViec;
using HrmsApi.Controllers.TuyenDung;
using HrmsApi.Controllers.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.Account;
using HrmsApi.Repositories.BoPhan;
using HrmsApi.Repositories.ChucVu;
using HrmsApi.Repositories.DanhMucPhuCap;
using HrmsApi.Repositories.CauHinhPhuCapChucVu;
using HrmsApi.Repositories.HopDongLaoDong;
using HrmsApi.Repositories.MasterCode;
using HrmsApi.Repositories.NhanVien;
using HrmsApi.Repositories.NhanVienCongViec;
using HrmsApi.Repositories.TuyenDung;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services;
using HrmsApi.Services.Account;
using HrmsApi.Services.BoPhan;
using HrmsApi.Services.ChucVu;
using HrmsApi.Services.DanhMucPhuCap;
using HrmsApi.Services.CauHinhPhuCapChucVu;
using HrmsApi.Services.HopDongLaoDong;
using HrmsApi.Services.MasterCode;
using HrmsApi.Services.NhanVien;
using HrmsApi.Services.NhanVienCongViec;
using HrmsApi.Services.TuyenDung;
using HrmsApi.Services.XepCa;
using HrmsApi.Controllers.Notifications;
using HrmsApi.Controllers.NhanVienNghiPhep;
using HrmsApi.Repositories.NhanVienNghiPhep;
using HrmsApi.Services.NhanVienNghiPhep;
using HrmsApi.Controllers.DiMuonVeSom;
using HrmsApi.Repositories.DiMuonVeSom;
using HrmsApi.Services.DiMuonVeSom;
using HrmsApi.Controllers.DoiSoatCong;
using HrmsApi.Repositories.DoiSoatCong;
using HrmsApi.Services.DoiSoat;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

using HrmsApi.Controllers.BaoHiemXaHoi;
using HrmsApi.Repositories.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("attendance-import.json",optional:true,reloadOnChange:true);

builder.Services.AddCors(options =>
{
    options.AddPolicy(ApplicationDefaults.CorsPolicy, policy =>
    {
        policy
            .WithOrigins(builder.Configuration.GetSection(ApplicationDefaults.CorsAllowedOriginsKey).Get<string[]>()
                ?? ApplicationDefaults.CorsAllowedOrigins.ToArray())
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders =
        ForwardedHeaders.XForwardedFor |
        ForwardedHeaders.XForwardedProto;
});

// Add services to the container.

// 2. Cấu hình JWT Authentication Middleware
IConfigurationSection jwtSettings = builder.Configuration.GetSection("Jwt");
var secretKey = jwtSettings["Key"]!;

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; // Đặt true trên môi trường Production
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ClockSkew = TimeSpan.Zero // Loại bỏ độ trễ thời gian mặc định (5 phút) khi kiểm tra Expire
    };
});

builder.Services.AddAuthorization(options =>
{
    // Existing tokens carry roles; permission claims also support finer-grained grants.
    foreach (var permission in new[] { "HOPDONG_VIEW", "HOPDONG_CREATE", "HOPDONG_STATUS_UPDATE", "NHANVIEN_CREATE",
        BHXHHoSoConstants.View, BHXHHoSoConstants.Manage })
    {
        options.AddPolicy(permission, policy => policy.RequireAuthenticatedUser().RequireAssertion(ctx =>
            ctx.User.HasClaim(AuthenticationConstants.PermissionClaim, permission) ||
            new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF }
                .Any(ctx.User.IsInRole)));
    }
});
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddScoped<HrmsApi.Repositories.QuyetDinhNhanSu.IQuyetDinhData,HrmsApi.Repositories.QuyetDinhNhanSu.QuyetDinhData>();
builder.Services.AddScoped<HrmsApi.Services.QuyetDinhNhanSu.QuyetDinhService>();
builder.Services.AddAuthorization(options => {
    options.AddPolicy("QDNS_VIEW", p=>p.RequireAuthenticatedUser().RequireAssertion(c=>c.User.HasClaim("permission","QDNS_VIEW") || new[]{"0","1","2","3","4"}.Any(c.User.IsInRole)));
    options.AddPolicy("QDNS_MANAGE", p=>p.RequireAuthenticatedUser().RequireAssertion(c=>c.User.HasClaim("permission","QDNS_MANAGE") || new[]{"0","2","3"}.Any(c.User.IsInRole)));
    options.AddPolicy("QDNS_STATUS", p=>p.RequireAuthenticatedUser().RequireAssertion(c=>c.User.HasClaim("permission","QDNS_STATUS") || new[]{"0","1","2","3"}.Any(c.User.IsInRole)));
});
builder.Services.AddScoped<IDbHelper, DbHelper>();
builder.Services.AddScoped<IAdoNetExecute, AdoNetExecute>();
builder.Services.AddScoped<IUnitOfWorks, UnitOfWorks>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<ITokenRepository, TokenRepository>();
builder.Services.AddScoped<IAccountData, AccountData>();
builder.Services.AddScoped<IAccountServices, AccountServices>();
// Register employee services using the existing scoped lifetime.
builder.Services.AddHttpContextAccessor();
builder.Services.AddHrmsNotifications(builder.Configuration);
builder.Services.AddScoped<INhanVienData, NhanVienData>();
builder.Services.AddScoped<INhanVienServices, NhanVienServices>();
builder.Services.AddScoped<INhanVienCongViecData, NhanVienCongViecData>();
builder.Services.AddScoped<INhanVienCongViecServices, NhanVienCongViecServices>();
builder.Services.AddScoped<ITuyenDungData, TuyenDungData>();
builder.Services.AddScoped<ITuyenDungServices, TuyenDungServices>();
builder.Services.AddScoped<IHopDongLaoDongData, HopDongLaoDongData>();
builder.Services.AddScoped<IHopDongLaoDongServices, HopDongLaoDongServices>();

// Đăng ký DI module danh mục dùng chung.
builder.Services.AddScoped<IMasterCodeData, MasterCodeData>();
builder.Services.AddScoped<IMasterCodeServices, MasterCodeServices>();

builder.Services.AddScoped<IBoPhanData, BoPhanData>();
builder.Services.AddScoped<IBoPhanServices, BoPhanServices>();

builder.Services.AddScoped<IChucVuData, ChucVuData>();
builder.Services.AddScoped<IChucVuServices, ChucVuServices>();

builder.Services.AddScoped<IDanhMucPhuCapData, DanhMucPhuCapData>();
builder.Services.AddScoped<IDanhMucPhuCapServices, DanhMucPhuCapServices>();

builder.Services.AddScoped<ICauHinhPhuCapChucVuData, CauHinhPhuCapChucVuData>();
builder.Services.AddScoped<ICauHinhPhuCapChucVuServices, CauHinhPhuCapChucVuServices>();

builder.Services.AddScoped<IXepCaData, XepCaData>();
builder.Services.AddScoped<IXepCaServices, XepCaServices>();
builder.Services.AddScoped<INhanVienNghiPhepQueryData, NhanVienNghiPhepQueryData>();
builder.Services.AddScoped<INhanVienNghiPhepQueryService, NhanVienNghiPhepQueryService>();
builder.Services.AddScoped<IDiMuonVeSomData, DiMuonVeSomData>();
builder.Services.AddScoped<IDiMuonVeSomService, DiMuonVeSomService>();
builder.Services.AddScoped<IDoiSoatCongData, DoiSoatCongData>();
builder.Services.AddScoped<IDoiSoatServices, DoiSoatServices>();
builder.Services.AddSingleton<DiMuonVeSomPdfWriter>();

builder.Services.AddScoped<IBHXHCauHinhTyLeData, BHXHCauHinhTyLeData>();
builder.Services.AddScoped<IBHXHCauHinhTyLeServices, BHXHCauHinhTyLeServices>();
builder.Services.AddScoped<BHXHHoSoData>();
builder.Services.AddScoped<BHXHHoSoService>();
builder.Services.AddScoped<BHXHLoaiBienDongData>();
builder.Services.AddScoped<BHXHLoaiBienDongService>();
builder.Services.AddScoped<BHXHBienDongData>();
builder.Services.AddScoped<BHXHBienDongService>();
builder.Services.AddScoped<BHXHDonViData>();
builder.Services.AddScoped<BHXHDonViService>();
builder.Services.AddSingleton<BHXHToKhaiPdfWriter>();
builder.Services.AddScoped<INgayLeData, NgayLeData>();
builder.Services.AddScoped<INgayLeServices, NgayLeServices>();

builder.Services.AddScoped<HrmsApi.Repositories.KyLuong.KyLuongData>();
builder.Services.AddScoped<HrmsApi.Repositories.ServiceCharge.ServiceChargeData>();
builder.Services.AddScoped<HrmsApi.Services.ServiceCharge.ServiceChargeService>();
builder.Services.AddScoped<HrmsApi.Services.KyLuong.KyLuongService>();
builder.Services.AddScoped<IKyChamCongData, KyChamCongData>();
builder.Services.AddScoped<IKyChamCongServices, KyChamCongServices>();
builder.Services.AddScoped<IBangCongThangData, BangCongThangData>();
builder.Services.AddScoped<IBangCongThangServices, BangCongThangServices>();
builder.Services.AddScoped<IBangTongHopNgayData, BangTongHopNgayData>();
builder.Services.AddScoped<IBangTongHopNgayServices, BangTongHopNgayServices>();
builder.Services.AddScoped<IBangChamCongExcelData, BangChamCongExcelData>();
builder.Services.AddScoped<IBangChamCongExcelService, BangChamCongExcelService>();
builder.Services.AddScoped<ITinhChamCongData, TinhChamCongData>();
builder.Services.AddScoped<ITinhChamCongServices, TinhChamCongServices>();
builder.Services.AddScoped<BangChamCongNgayData>();
builder.Services.AddScoped<BangChamCongNgayService>();
builder.Services.AddScoped<OvertimeData>();
builder.Services.AddScoped<OvertimeService>();

builder.Services.Configure<AttendanceImportOptions>(builder.Configuration.GetSection("AttendanceSync"));
builder.Services.AddScoped<AttendanceNormalizer>();
builder.Services.AddScoped<AttendanceSyncRepository>();
builder.Services.AddScoped<AttendanceMappingResolver>();
builder.Services.AddScoped<AttendanceSyncService>();
builder.Services.AddScoped<ExcelAttendanceParser>();
builder.Services.AddScoped<AttendancePreviewService>();

builder.Services.AddScoped<IMayChamCongRepositories,MayChamCongRepositories>();
builder.Services.AddScoped<IMayChamCongServices,MayChamCongServices>();

builder.Services.AddGraphQLServer()
    .AddTypeExtension<HrmsApi.Controllers.QuyetDinhNhanSu.QuyetDinhQueries>()
    .AddTypeExtension<HrmsApi.Controllers.QuyetDinhNhanSu.QuyetDinhMutations>()
    .AddTypeExtension<HrmsApi.Controllers.ServiceCharge.ServiceChargeMutations>()
    .AddTypeExtension<HrmsApi.Controllers.ServiceCharge.ServiceChargeQueries>()
    .AddTypeExtension<HrmsApi.Controllers.KyLuong.KyLuongQueries>()
    .AddTypeExtension<HrmsApi.Controllers.KyLuong.KyLuongMutations>()
    .AddTypeExtension<BHXHCauHinhTyLeQueries>()
    .AddTypeExtension<BHXHCauHinhTyLeMutations>()
    .AddTypeExtension<BHXHHoSoQueries>()
    .AddTypeExtension<BHXHHoSoMutations>()
    .AddTypeExtension<BHXHLoaiBienDongQueries>()
    .AddTypeExtension<BHXHLoaiBienDongMutations>()
    .AddTypeExtension<BHXHBienDongQueries>()
    .AddTypeExtension<BHXHBienDongMutations>()
    .AddTypeExtension<BHXHDonViQueries>()
    .AddTypeExtension<BHXHDonViMutations>()
    .AddTypeExtension<NgayLeQueries>()
    .AddTypeExtension<NgayLeMutations>()
    .AddTypeExtension<KyChamCongQueries>()
    .AddTypeExtension<BangCongThangQueries>()
    .AddTypeExtension<BangTongHopNgayQueries>()
    .AddTypeExtension<TinhChamCongMutations>()
    .AddTypeExtension<BangChamCongNgayQueries>()
    .AddTypeExtension<BangChamCongNgayMutations>()
    .AddTypeExtension<OvertimeQueries>()
    .AddTypeExtension<OvertimeMutations>()
    .AddTypeExtension<KyChamCongMutations>()
    .AddTypeExtension<DongBoChamCongQueries>()
    .AddTypeExtension<DongBoChamCongMutations>()
    .AddTypeExtension<MayChamCongQueries>()
    .AddTypeExtension<MayChamCongMutations>()
    .AddQueryType<RootQueries>()
    .AddMutationType<RootMutations>()
    .AddTypeExtension<AccountMutations>()
    .AddTypeExtension<NhanVienMutation>()
    .AddTypeExtension<NhanVienQueries>()
    .AddTypeExtension<NhanVienCongViecQueries>()
    .AddTypeExtension<NhanVienCongViecMutation>()
    .AddTypeExtension<MasterCodeQueries>()
    .AddTypeExtension<MasterCodeMutation>()
    .AddTypeExtension<TuyenDungQueries>()
    .AddTypeExtension<TuyenDungMutation>()
    .AddTypeExtension<HopDongLaoDongQueries>()
    .AddTypeExtension<HopDongLaoDongMutation>()
    .AddTypeExtension<BoPhanQueries>()
    .AddTypeExtension<BoPhanMutation>()
    .AddTypeExtension<ChucVuQueries>()
    .AddTypeExtension<ChucVuMutation>()
    .AddTypeExtension<DanhMucPhuCapQueries>()
    .AddTypeExtension<DanhMucPhuCapMutation>()
    .AddTypeExtension<CauHinhPhuCapChucVuQueries>()
    .AddTypeExtension<CauHinhPhuCapChucVuMutations>()
    .AddTypeExtension<XepCaQueries>()
    .AddTypeExtension<NhanVienNghiPhepQueries>()
    .AddTypeExtension<DiMuonVeSomQueries>()
    .AddTypeExtension<DoiSoatCongQueries>()
    .AddTypeExtension<DoiSoatCongMutations>()
    .AddTypeExtension<XepCaMutations>()
    .AddAuthorization()
    .ModifyRequestOptions(opt =>
    {
        opt.IncludeExceptionDetails = builder.Environment.IsDevelopment();
        // Allow attendance imports to finish within their own cancellation budget.
        opt.ExecutionTimeout = TimeSpan.FromMinutes(AttendanceSyncConstants.ImportTimeoutMinutes + 1);
    });

builder.Services.AddControllers()
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var errors = context.ModelState
                .Where(x => x.Value.Errors.Count > 0)
                .SelectMany(x => x.Value.Errors.Select(e => new
                {
                    Field = JsonNamingPolicy.CamelCase.ConvertName(x.Key),
                    Code = e.ErrorMessage // Trả về mã lỗi từ hằng số
                }))
                .ToList();

            var response = new
            {
                Code = ErrorMessagesCode.Common.ValidationFailed,
                Message = "Invalid Value",
                Errors = errors
            };

            return new BadRequestObjectResult(response);
        };
    });
WebApplication app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors(ApplicationDefaults.CorsPolicy);

app.UseAuthentication();
app.UseRateLimiter();
app.UseAuthorization();

app.MapControllers();

app.MapGraphQL("/graphql");

app.Run();



