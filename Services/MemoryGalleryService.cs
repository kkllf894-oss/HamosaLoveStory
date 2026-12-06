using HamosaLoveStory.Models;
using Microsoft.Extensions.Options;

namespace HamosaLoveStory.Services;

public sealed class MemoryGalleryService(IOptions<MemoryGalleryOptions> options)
{
    public MemoryGalleryViewModel GetGallery() => new()
    {
        Photos = options.Value.Photos
    };
}
