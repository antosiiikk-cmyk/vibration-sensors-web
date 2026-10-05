using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using VibrationSensorsWeb.Models;

namespace VibrationSensorsWeb.Data;

public class ApplicationDbContext : IdentityDbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<VibrationSensor> VibrationSensors => Set<VibrationSensor>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<VibrationSensor>(entity =>
        {
            entity.ToTable("vibration_sensors");
            entity.Property(x => x.MeasurementRange).HasPrecision(6, 2);
            entity.Property(x => x.SupplyVoltage).HasPrecision(4, 2);
            entity.Property(x => x.Name).HasMaxLength(100).IsRequired();
        });
    }
}
