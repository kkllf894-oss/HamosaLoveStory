using System.Security.Cryptography;
using System.Text;

namespace HamosaLoveStory.Services;

public sealed class SecretPasswordValidator(IConfiguration configuration)
{
    private readonly string _expected = configuration["Hamosa:Password"]
        ?? throw new InvalidOperationException(
            "Set Hamosa:Password with .NET User Secrets for development or the Hamosa__Password environment variable for production.");

    public bool IsValid(string candidate)
    {
        var expectedBytes = Encoding.UTF8.GetBytes(_expected);
        var candidateBytes = Encoding.UTF8.GetBytes(candidate);
        return expectedBytes.Length == candidateBytes.Length
            && CryptographicOperations.FixedTimeEquals(expectedBytes, candidateBytes);
    }
}
