using HamosaLoveStory.Models;
using HamosaLoveStory.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;

namespace HamosaLoveStory.Controllers;

public sealed class HomeController(
    SecretPasswordValidator passwordValidator,
    TimelineContentService timelineContent,
    MemoryGalleryService memoryGallery,
    SongContentService songContent,
    LetterContentService letterContent,
    IOptions<SitePersonalizationOptions> personalization) : Controller
{
    private const string UnlockedKey = "Hamosa.IsUnlocked";
    private const string FailedAttemptsKey = "Hamosa.FailedPasswordAttempts";
    private readonly SitePersonalizationOptions _personalization = personalization.Value;

    [HttpGet]
    public IActionResult Index()
    {
        if (IsUnlocked()) return RedirectToAction(nameof(Welcome));
        return View(new UnlockViewModel());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [EnableRateLimiting("unlock")]
    public IActionResult Index(UnlockViewModel model)
    {
        if (!ModelState.IsValid) return View(model);
        if (!passwordValidator.IsValid(model.Password))
        {
            var failedAttempts = (HttpContext.Session.GetInt32(FailedAttemptsKey) ?? 0) + 1;
            HttpContext.Session.SetInt32(FailedAttemptsKey, failedAttempts);
            model.Password = string.Empty;
            var messages = _personalization.WrongPasswordMessages;
            model.Message = messages.Count == 0
                ? "Please try again."
                : messages[Math.Min(failedAttempts, messages.Count) - 1];
            return View(model);
        }
        HttpContext.Session.Remove(FailedAttemptsKey);
        HttpContext.Session.SetString(UnlockedKey, "true");
        return RedirectToAction(nameof(Welcome));
    }

    [HttpGet]
    public IActionResult Welcome()
    {
        if (!IsUnlocked()) return RedirectToAction(nameof(Index));
        ViewData["StartBackgroundSong"] = true;
        return View();
    }

    [HttpGet]
    public IActionResult Timeline()
    {
        if (!IsUnlocked()) return RedirectToAction(nameof(Index));
        return View(timelineContent.GetTimeline());
    }

    [HttpGet]
    public IActionResult Gallery()
    {
        if (!IsUnlocked()) return RedirectToAction(nameof(Index));
        return View(memoryGallery.GetGallery());
    }

    [HttpGet]
    public IActionResult Song()
    {
        if (!IsUnlocked()) return RedirectToAction(nameof(Index));
        return View(songContent.GetPlayer());
    }

    [HttpGet]
    public IActionResult Letter()
    {
        if (!IsUnlocked()) return RedirectToAction(nameof(Index));
        return View(letterContent.GetLetter());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult Lock()
    {
        HttpContext.Session.Clear();
        return RedirectToAction(nameof(Index));
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error() => View(new ErrorViewModel { RequestId = HttpContext.TraceIdentifier });

    private bool IsUnlocked() => HttpContext.Session.GetString(UnlockedKey) == "true";
}
