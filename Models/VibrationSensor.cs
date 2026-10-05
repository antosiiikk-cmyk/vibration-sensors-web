using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace VibrationSensorsWeb.Models;

public class VibrationSensor : IValidatableObject
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Введите название модели.")]
    [StringLength(100, ErrorMessage = "Название не должно превышать 100 символов.")]
    [Display(Name = "Модель")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [Display(Name = "Диапазон измерений, ±g")]
    public decimal MeasurementRange { get; set; }

    [Required]
    [Range(100, 1000, ErrorMessage = "Чувствительность должна быть от 100 до 1000 мВ/g.")]
    [Display(Name = "Чувствительность, мВ/g")]
    public int Sensitivity { get; set; }

    [Required]
    [Range(5000, 30000, ErrorMessage = "Резонансная частота должна быть от 5000 до 30000 Гц.")]
    [Display(Name = "Резонансная частота, Гц")]
    public int ResonantFrequency { get; set; }

    [Required]
    [Display(Name = "Напряжение питания, В")]
    public decimal SupplyVoltage { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (MeasurementRange < 2m || MeasurementRange > 200m)
        {
            yield return new ValidationResult(
                "Диапазон измерений должен быть от 2 до 200 ±g.",
                new[] { nameof(MeasurementRange) });
        }

        if (SupplyVoltage < 3.0m || SupplyVoltage > 5.0m)
        {
            yield return new ValidationResult(
                "Напряжение питания должно быть от 3.0 до 5.0 В.",
                new[] { nameof(SupplyVoltage) });
        }
    }
}