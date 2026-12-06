using HamosaLoveStory.Models;
using Microsoft.Extensions.Options;

namespace HamosaLoveStory.Services;

public sealed class SongContentService(
    IOptions<MusicOptions> options,
    IWebHostEnvironment environment)
{
    private readonly MusicOptions _music = options.Value;

    public SongPlayerViewModel GetPlayer()
    {
        var audioFile = Path.GetFileName(_music.AudioFile);
        var audioDirectory = Path.Combine(environment.WebRootPath, "music");
        var audioPath = Path.Combine(audioDirectory, audioFile);
        var isSafeFileName = string.Equals(audioFile, _music.AudioFile, StringComparison.Ordinal);

        return new SongPlayerViewModel
        {
            Title = _music.Title,
            ArtistName = _music.ArtistName,
            AudioUrl = $"~/music/{audioFile}",
            CoverUrl = $"~/images/{Path.GetFileName(_music.CoverFile)}",
            AudioAvailable = isSafeFileName && File.Exists(audioPath)
        };
    }
}
