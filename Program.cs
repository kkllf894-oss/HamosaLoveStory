using HamosaLoveStory.Services;
using HamosaLoveStory.Models;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

if (builder.Environment.IsDevelopment())
{
    var keyDirectory = new DirectoryInfo(Path.Combine(builder.Environment.ContentRootPath, ".data-protection"));
    keyDirectory.Create();
    builder.Services.AddDataProtection().PersistKeysToFileSystem(keyDirectory);
}

builder.Services.AddControllersWithViews();
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
});
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.Cookie.Name = ".HamosaLoveStory.Session";
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.IdleTimeout = TimeSpan.FromMinutes(30);
});
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("unlock", context => RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 5,
            Window = TimeSpan.FromMinutes(15),
            QueueLimit = 0,
            AutoReplenishment = true
        }));
});
builder.Services.AddSingleton<SecretPasswordValidator>();
builder.Services.Configure<SitePersonalizationOptions>(builder.Configuration.GetSection("Personalization"));
builder.Services.Configure<LoveStoryOptions>(builder.Configuration.GetSection("Timeline"));
builder.Services.AddSingleton<TimelineContentService>();
builder.Services.Configure<MemoryGalleryOptions>(builder.Configuration.GetSection("Gallery"));
builder.Services.AddSingleton<MemoryGalleryService>();
builder.Services.Configure<MusicOptions>(builder.Configuration.GetSection("Music"));
builder.Services.AddSingleton<SongContentService>();
builder.Services.Configure<LetterOptions>(builder.Configuration.GetSection("Letter"));
builder.Services.AddSingleton<LetterContentService>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

// ngrok and other local reverse proxies forward the public scheme and client IP.
// Forwarded headers run first so HTTPS redirects and login throttling see them.
app.UseForwardedHeaders();
app.UseHttpsRedirection();
app.UseRouting();
app.UseSession();
app.UseRateLimiter();
app.Use(async (context, next) =>
{
    if (IsPrivateAsset(context.Request.Path))
    {
        context.Response.Headers.CacheControl = "private, no-store";
        if (context.Session.GetString("Hamosa.IsUnlocked") != "true")
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            return;
        }
    }

    await next();
});
app.UseStaticFiles();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();

static bool IsPrivateAsset(PathString path) =>
    path.StartsWithSegments("/images/memories", StringComparison.OrdinalIgnoreCase)
    || path.StartsWithSegments("/music", StringComparison.OrdinalIgnoreCase)
    || path.StartsWithSegments("/images/amr-diab-cover", StringComparison.OrdinalIgnoreCase);
