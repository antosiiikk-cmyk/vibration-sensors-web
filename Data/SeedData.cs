using Microsoft.AspNetCore.Identity;
using VibrationSensorsWeb.Models;

namespace VibrationSensorsWeb.Data;

public static class SeedData
{
    public static async Task InitializeAsync(
        ApplicationDbContext context,
        UserManager<IdentityUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        const string adminRole = "Admin";
        const string userRole = "User";

        if (!await roleManager.RoleExistsAsync(adminRole))
            await roleManager.CreateAsync(new IdentityRole(adminRole));

        if (!await roleManager.RoleExistsAsync(userRole))
            await roleManager.CreateAsync(new IdentityRole(userRole));

        await EnsureUserAsync(
            userManager,
            username: "admin",
            email: "admin@local.test",
            password: "Admin123!",
            role: adminRole);

        await EnsureUserAsync(
            userManager,
            username: "user",
            email: "user@local.test",
            password: "User123!",
            role: userRole);

        if (!context.VibrationSensors.Any())
        {
            context.VibrationSensors.AddRange(GetSensors());
            await context.SaveChangesAsync();
        }
    }

    private static async Task EnsureUserAsync(
        UserManager<IdentityUser> userManager,
        string username,
        string email,
        string password,
        string role)
    {
        var existing = await userManager.FindByNameAsync(username);
        if (existing is null)
        {
            var identityUser = new IdentityUser
            {
                UserName = username,
                Email = email,
                EmailConfirmed = true
            };

            var createResult = await userManager.CreateAsync(identityUser, password);
            if (!createResult.Succeeded)
            {
                var message = string.Join("; ", createResult.Errors.Select(e => e.Description));
                throw new InvalidOperationException($"Не удалось создать пользователя {username}: {message}");
            }

            existing = identityUser;
        }

        if (!await userManager.IsInRoleAsync(existing, role))
            await userManager.AddToRoleAsync(existing, role);
    }

    private static IEnumerable<VibrationSensor> GetSensors()
    {
        return new[]
        {
            new VibrationSensor { Name = "VS-101", MeasurementRange = 2, Sensitivity = 100, ResonantFrequency = 5000, SupplyVoltage = 3.0m },
            new VibrationSensor { Name = "VS-102", MeasurementRange = 5, Sensitivity = 130, ResonantFrequency = 5800, SupplyVoltage = 3.1m },
            new VibrationSensor { Name = "VS-103", MeasurementRange = 8, Sensitivity = 160, ResonantFrequency = 6600, SupplyVoltage = 3.2m },
            new VibrationSensor { Name = "VS-104", MeasurementRange = 12, Sensitivity = 190, ResonantFrequency = 7400, SupplyVoltage = 3.3m },
            new VibrationSensor { Name = "VS-105", MeasurementRange = 16, Sensitivity = 220, ResonantFrequency = 8200, SupplyVoltage = 3.4m },
            new VibrationSensor { Name = "VS-106", MeasurementRange = 20, Sensitivity = 250, ResonantFrequency = 9000, SupplyVoltage = 3.5m },
            new VibrationSensor { Name = "VS-107", MeasurementRange = 25, Sensitivity = 280, ResonantFrequency = 9800, SupplyVoltage = 3.6m },
            new VibrationSensor { Name = "VS-108", MeasurementRange = 30, Sensitivity = 310, ResonantFrequency = 10600, SupplyVoltage = 3.7m },
            new VibrationSensor { Name = "VS-109", MeasurementRange = 35, Sensitivity = 340, ResonantFrequency = 11400, SupplyVoltage = 3.8m },
            new VibrationSensor { Name = "VS-110", MeasurementRange = 40, Sensitivity = 370, ResonantFrequency = 12200, SupplyVoltage = 3.9m },
            new VibrationSensor { Name = "VS-111", MeasurementRange = 45, Sensitivity = 400, ResonantFrequency = 13000, SupplyVoltage = 4.0m },
            new VibrationSensor { Name = "VS-112", MeasurementRange = 50, Sensitivity = 430, ResonantFrequency = 13800, SupplyVoltage = 4.1m },
            new VibrationSensor { Name = "VS-113", MeasurementRange = 55, Sensitivity = 460, ResonantFrequency = 14600, SupplyVoltage = 4.2m },
            new VibrationSensor { Name = "VS-114", MeasurementRange = 60, Sensitivity = 490, ResonantFrequency = 15400, SupplyVoltage = 4.3m },
            new VibrationSensor { Name = "VS-115", MeasurementRange = 65, Sensitivity = 520, ResonantFrequency = 16200, SupplyVoltage = 4.4m },
            new VibrationSensor { Name = "VS-116", MeasurementRange = 70, Sensitivity = 550, ResonantFrequency = 17000, SupplyVoltage = 4.5m },
            new VibrationSensor { Name = "VS-117", MeasurementRange = 75, Sensitivity = 580, ResonantFrequency = 17800, SupplyVoltage = 4.6m },
            new VibrationSensor { Name = "VS-118", MeasurementRange = 80, Sensitivity = 610, ResonantFrequency = 18600, SupplyVoltage = 4.7m },
            new VibrationSensor { Name = "VS-119", MeasurementRange = 90, Sensitivity = 640, ResonantFrequency = 19400, SupplyVoltage = 4.8m },
            new VibrationSensor { Name = "VS-120", MeasurementRange = 100, Sensitivity = 670, ResonantFrequency = 20200, SupplyVoltage = 4.9m },
            new VibrationSensor { Name = "VS-121", MeasurementRange = 110, Sensitivity = 700, ResonantFrequency = 21000, SupplyVoltage = 5.0m },
            new VibrationSensor { Name = "VS-122", MeasurementRange = 120, Sensitivity = 730, ResonantFrequency = 21800, SupplyVoltage = 3.2m },
            new VibrationSensor { Name = "VS-123", MeasurementRange = 130, Sensitivity = 760, ResonantFrequency = 22600, SupplyVoltage = 3.4m },
            new VibrationSensor { Name = "VS-124", MeasurementRange = 140, Sensitivity = 790, ResonantFrequency = 23400, SupplyVoltage = 3.6m },
            new VibrationSensor { Name = "VS-125", MeasurementRange = 150, Sensitivity = 820, ResonantFrequency = 24200, SupplyVoltage = 3.8m },
            new VibrationSensor { Name = "VS-126", MeasurementRange = 160, Sensitivity = 850, ResonantFrequency = 25000, SupplyVoltage = 4.0m },
            new VibrationSensor { Name = "VS-127", MeasurementRange = 170, Sensitivity = 880, ResonantFrequency = 26200, SupplyVoltage = 4.2m },
            new VibrationSensor { Name = "VS-128", MeasurementRange = 180, Sensitivity = 910, ResonantFrequency = 27400, SupplyVoltage = 4.4m },
            new VibrationSensor { Name = "VS-129", MeasurementRange = 190, Sensitivity = 955, ResonantFrequency = 28700, SupplyVoltage = 4.7m },
            new VibrationSensor { Name = "VS-130", MeasurementRange = 200, Sensitivity = 1000, ResonantFrequency = 30000, SupplyVoltage = 5.0m }
        };
    }
}
