using HamosaLoveStory.Models;
using Microsoft.Extensions.Options;

namespace HamosaLoveStory.Services;

public sealed class TimelineContentService(IOptions<LoveStoryOptions> options)
{
    private readonly LoveStoryOptions _content = options.Value;

    public TimelineViewModel GetTimeline() => new()
    {
        RelationshipStartDate = _content.RelationshipStartDate,
        Events = _content.Events
    };
}
