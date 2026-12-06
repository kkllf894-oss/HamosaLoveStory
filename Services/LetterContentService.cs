using HamosaLoveStory.Models;
using Microsoft.Extensions.Options;
using System.Text;

namespace HamosaLoveStory.Services;

public sealed class LetterContentService(IOptions<LetterOptions> options, IWebHostEnvironment environment)
{
    public LetterViewModel GetLetter()
    {
        var settings = options.Value;
        var contentPath = Path.Combine(environment.ContentRootPath, "Content", "letter-ar.txt");
        var body = File.Exists(contentPath) ? File.ReadAllText(contentPath, Encoding.UTF8) : string.Empty;
        return new LetterViewModel(
            settings.IntroductoryMessage,
            body,
            string.IsNullOrWhiteSpace(settings.ClosingMessage) ? "Your words belong here." : settings.ClosingMessage);
    }
}
