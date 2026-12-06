namespace HamosaLoveStory.Models;

public sealed class SitePersonalizationOptions
{
    public string DisplayName { get; set; } = "Someone special";
    public string GallerySubtitle { get; set; } = "A small collection of meaningful moments.";
    public string UnlockEnvelopeSalutation { get; set; } = "A note for you";
    public string UnlockEnvelopeMessage { get; set; } = "Something special is waiting.";
    public string WelcomeSubtitleFirstLine { get; set; } = "Every story begins somewhere.";
    public string WelcomeSubtitleSecondLine { get; set; } = "This one is yours to explore.";
    public string DedicationSalutation { get; set; } = "For someone special";
    public string DedicationTitle { get; set; } = "Made especially for you";
    public string DedicationCopy { get; set; } = "A little gift, made with care.";
    public string DedicationContinue { get; set; } = "Continue";
    public List<string> FloatingWords { get; set; } = [];
    public List<string> WrongPasswordMessages { get; set; } = [];
}
