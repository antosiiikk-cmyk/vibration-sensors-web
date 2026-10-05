# Подсказка для защиты

## 1. Что делает проект

WEB-приложение хранит каталог датчиков вибрации (акселерометров) и их четыре основные характеристики из варианта 23.

## 2. Почему ASP.NET Core MVC

MVC разделяет приложение на:

- Model — структура и ограничения данных;
- View — HTML-интерфейс;
- Controller — обработка запросов и бизнес-логика.

## 3. Где база

PostgreSQL, база `vibration_sensors`.

Подключение задается в `appsettings.json`.

## 4. Как приложение работает с БД

Через Entity Framework Core и класс `ApplicationDbContext`.

## 5. Где диапазоны варианта

`Models/VibrationSensor.cs`.

Там используются `Range`:

- MeasurementRange: 2–200;
- Sensitivity: 100–1000;
- ResonantFrequency: 5000–30000;
- SupplyVoltage: 3.0–5.0.

## 6. Где 30 записей

`Data/SeedData.cs`.

Они добавляются только если таблица датчиков пустая.

## 7. Как работает сортировка

`Controllers/SensorsController.cs`, метод `Index`.

В зависимости от `sortOrder` к запросу применяется `OrderBy` или `OrderByDescending`.

## 8. Как устроены права

ASP.NET Core Identity.

Роли:

- Admin;
- User.

Методы Create/Edit/Delete защищены:

```csharp
[Authorize(Roles = "Admin")]
```

## 9. Как строятся графики

Контроллер получает данные из PostgreSQL и передает их в представление `Charts.cshtml`.
JavaScript из `wwwroot/js/charts.js` рисует столбчатые графики на HTML Canvas.

## 10. Что такое CRUD

- Create — создать запись;
- Read — прочитать;
- Update — изменить;
- Delete — удалить.

В проекте Admin может выполнять все четыре операции.

## 11. Что проверить перед сдачей

- PostgreSQL запущен;
- приложение открывается;
- вход admin работает;
- вход user работает;
- admin видит кнопки изменения/удаления;
- user их не видит;
- сортировка работает;
- добавление некорректного значения показывает ошибку;
- на странице "Графики" отображаются четыре диаграммы.
