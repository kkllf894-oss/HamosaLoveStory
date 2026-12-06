using System.ComponentModel.DataAnnotations;

namespace HamosaLoveStory.Models;

public sealed class UnlockViewModel
{
    [Required(ErrorMessage = "Enter the secret to open your letter.")]
    [DataType(DataType.Password)]
    [Display(Name = "Our secret")]
    public string Password { get; set; } = string.Empty;

    public string? Message { get; set; }
}
