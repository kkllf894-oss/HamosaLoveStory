namespace HamosaLoveStory.Models;

public sealed class LoveStoryOptions
{
    public DateTime? RelationshipStartDate { get; set; }
    public List<LoveStoryEvent> Events { get; set; } = [];
}
