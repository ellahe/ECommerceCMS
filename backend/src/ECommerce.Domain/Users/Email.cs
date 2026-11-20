using ECommerce.Domain.Common;
using System.Text.RegularExpressions;

namespace ECommerce.Domain.Users;

public sealed class Email
{
    private static readonly Regex EmailRegex = new(
        @"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        RegexOptions.Compiled,
        TimeSpan.FromSeconds(1));

    public string Value { get; }

    private Email(string value)
    {
        Value = value;
    }

    public static Email From(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new DomainException("Email is required.");
        }

        var normalized = value.Trim().ToLowerInvariant();

        if (!EmailRegex.IsMatch(normalized))
        {
            throw new DomainException($"'{value}' is not a valid email address.");
        }

        return new Email(normalized);
    }

    public override string ToString()
    {
        return Value;
    }
}
