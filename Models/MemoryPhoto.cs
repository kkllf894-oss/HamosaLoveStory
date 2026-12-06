namespace HamosaLoveStory.Models;

public sealed class MemoryPhoto
{
    public string Id { get; set; } = string.Empty;
    public string ImageFile { get; set; } = string.Empty;
    public string AltText { get; set; } = string.Empty;
    public string Caption { get; set; } = string.Empty;
    public string FlipMessage { get; set; } = string.Empty;
    public DateTime? Date { get; set; }
    public int Width { get; set; } = 1200;
    public int Height { get; set; } = 900;
    public bool IsPlaceholder { get; set; }
}
