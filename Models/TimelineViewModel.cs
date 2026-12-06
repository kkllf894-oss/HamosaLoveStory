namespace HamosaLoveStory.Models;

public sealed class TimelineViewModel
{
    public DateTime? RelationshipStartDate { get; init; }
    public IReadOnlyList<LoveStoryEvent> Events { get; init; } = [];
}
