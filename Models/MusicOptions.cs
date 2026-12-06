namespace HamosaLoveStory.Models;

public sealed class MusicOptions
{
    public string Title { get; set; } = string.Empty;
    public string ArtistName { get; set; } = string.Empty;
    public string AudioFile { get; set; } = "our-song.mp3";
    public string CoverFile { get; set; } = "our-song-cover.svg";
}
