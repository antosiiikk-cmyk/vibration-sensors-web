using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VibrationSensorsWeb.Data;
using VibrationSensorsWeb.Models;

namespace VibrationSensorsWeb.Controllers;

[Authorize]
public class SensorsController : Controller
{
    private readonly ApplicationDbContext _context;

    public SensorsController(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IActionResult> Index(string? sortOrder, string? search)
    {
        ViewBag.CurrentSort = sortOrder ?? "name_asc";
        ViewBag.Search = search ?? string.Empty;

        ViewBag.NameSort = sortOrder == "name_asc" ? "name_desc" : "name_asc";
        ViewBag.RangeSort = sortOrder == "range_asc" ? "range_desc" : "range_asc";
        ViewBag.SensitivitySort = sortOrder == "sensitivity_asc" ? "sensitivity_desc" : "sensitivity_asc";
        ViewBag.FrequencySort = sortOrder == "frequency_asc" ? "frequency_desc" : "frequency_asc";
        ViewBag.VoltageSort = sortOrder == "voltage_asc" ? "voltage_desc" : "voltage_asc";

        IQueryable<VibrationSensor> query = _context.VibrationSensors.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            search = search.Trim();
            query = query.Where(s => s.Name.Contains(search));
        }

        query = sortOrder switch
        {
            "name_desc" => query.OrderByDescending(s => s.Name),
            "range_asc" => query.OrderBy(s => s.MeasurementRange),
            "range_desc" => query.OrderByDescending(s => s.MeasurementRange),
            "sensitivity_asc" => query.OrderBy(s => s.Sensitivity),
            "sensitivity_desc" => query.OrderByDescending(s => s.Sensitivity),
            "frequency_asc" => query.OrderBy(s => s.ResonantFrequency),
            "frequency_desc" => query.OrderByDescending(s => s.ResonantFrequency),
            "voltage_asc" => query.OrderBy(s => s.SupplyVoltage),
            "voltage_desc" => query.OrderByDescending(s => s.SupplyVoltage),
            _ => query.OrderBy(s => s.Name)
        };

        return View(await query.ToListAsync());
    }

    public async Task<IActionResult> Details(int id)
    {
        var sensor = await _context.VibrationSensors
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id);

        return sensor is null ? NotFound() : View(sensor);
    }
[HttpGet]
public async Task<IActionResult> ChartData()
{
    var sensors = await _context.VibrationSensors
        .AsNoTracking()
        .OrderBy(s => s.Id)
        .Select(s => new
        {
            id = s.Id,
            name = s.Name,
            measurementRange = s.MeasurementRange,
            sensitivity = s.Sensitivity,
            resonantFrequency = s.ResonantFrequency,
            supplyVoltage = s.SupplyVoltage
        })
        .ToListAsync();

    return Json(sensors);
}
    public async Task<IActionResult> Charts()
    {
        var sensors = await _context.VibrationSensors
            .AsNoTracking()
            .OrderBy(s => s.Id)
            .ToListAsync();

        var payload = sensors.Select(s => new
        {
            s.Name,
            s.MeasurementRange,
            s.Sensitivity,
            s.ResonantFrequency,
            s.SupplyVoltage
        });

        ViewBag.ChartData = JsonSerializer.Serialize(payload);
        return View(sensors);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public IActionResult Create()
    {
        return View(new VibrationSensor
        {
            MeasurementRange = 2,
            Sensitivity = 100,
            ResonantFrequency = 5000,
            SupplyVoltage = 3.0m
        });
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(VibrationSensor sensor)
    {
        if (!ModelState.IsValid)
            return View(sensor);

        _context.Add(sensor);
        await _context.SaveChangesAsync();
        TempData["Success"] = $"Датчик {sensor.Name} добавлен.";
        return RedirectToAction(nameof(Index));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> Edit(int id)
    {
        var sensor = await _context.VibrationSensors.FindAsync(id);
        return sensor is null ? NotFound() : View(sensor);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(int id, VibrationSensor sensor)
    {
        if (id != sensor.Id)
            return NotFound();

        if (!ModelState.IsValid)
            return View(sensor);

        try
        {
            _context.Update(sensor);
            await _context.SaveChangesAsync();
            TempData["Success"] = $"Датчик {sensor.Name} обновлен.";
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!await _context.VibrationSensors.AnyAsync(s => s.Id == sensor.Id))
                return NotFound();

            throw;
        }

        return RedirectToAction(nameof(Index));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> Delete(int id)
    {
        var sensor = await _context.VibrationSensors
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id);

        return sensor is null ? NotFound() : View(sensor);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var sensor = await _context.VibrationSensors.FindAsync(id);
        if (sensor is null)
            return NotFound();

        _context.VibrationSensors.Remove(sensor);
        await _context.SaveChangesAsync();
        TempData["Success"] = $"Датчик {sensor.Name} удален.";
        return RedirectToAction(nameof(Index));
    }
}
