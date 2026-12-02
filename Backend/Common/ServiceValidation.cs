using System.ComponentModel.DataAnnotations;
using System.Diagnostics.CodeAnalysis;
namespace HrmsApi.Common;

/// <summary>
/// Provides shared validation operations for service-layer inputs.
/// </summary>
public static class ServiceValidation
{
    /// <summary>
    /// Throws a business exception when the supplied condition is false.
    /// </summary>
    /// <param name="condition">The condition that must be satisfied.</param>
    /// <param name="code">The business error code to include in the exception.</param>
    /// <exception cref="BusinessException">The condition is false.</exception>
    public static void Require(bool condition, string code)
    {
        if (!condition) throw new BusinessException(code);
    }

    /// <summary>
    /// Validates an object's data annotations.
    /// </summary>
    /// <param name="input">The object to validate.</param>
    /// <returns><see langword="true"/> when the object is valid; otherwise, <see langword="false"/>.</returns>
    public static bool Annotations(object? input) => TryAnnotations(input, []);

    /// <summary>
    /// Validates an object's data annotations and collects any validation errors.
    /// </summary>
    /// <param name="input">The object to validate.</param>
    /// <param name="results">The collection that receives validation errors.</param>
    /// <returns><see langword="true"/> when the object is valid; otherwise, <see langword="false"/>.</returns>
    public static bool TryAnnotations(object? input, ICollection<ValidationResult> results) =>
        input != null && Validator.TryValidateObject(input, new ValidationContext(input), results, true);

    /// <summary>
    /// Checks that a SQL code is non-empty, within the given length, and printable ASCII.
    /// </summary>
    /// <param name="value">The code to validate.</param>
    /// <param name="length">The maximum permitted length.</param>
    /// <returns><see langword="true"/> when the code satisfies all constraints.</returns>
    public static bool ValidCode([NotNullWhen(true)] string? value, int length) =>
        !string.IsNullOrWhiteSpace(value) && value.Length <= length
        && value.All(c => c >= '!' && c <= '~');
}
