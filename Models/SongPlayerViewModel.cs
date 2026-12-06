namespace HamosaLoveStory.Models;

public sealed class SongPlayerViewModel
{
    public string Title { get; init; } = string.Empty;
    public string ArtistName { get; init; } = string.Empty;
    public string AudioUrl { get; init; } = string.Empty;
    public string CoverUrl { get; init; } = string.Empty;
    public bool AudioAvailable { get; init; }
}
