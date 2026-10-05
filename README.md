# Лабораторный проект — вариант 23

## Тема

**Датчик вибрации (акселерометр)**

Характеристики варианта:

- диапазон измерений, ±g: **2–200**;
- чувствительность, мВ/g: **100–1000**;
- резонансная частота, Гц: **5000–30000**;
- напряжение питания, В: **3.0–5.0**.

## Что реализовано

Проект закрывает основные требования задания:

- ASP.NET Core MVC WEB-приложение;
- база данных PostgreSQL;
- минимум 30 записей;
- 4 характеристики варианта + название модели;
- сортировка каждого столбца по возрастанию/убыванию;
- поиск по названию модели;
- четыре графика по характеристикам;
- добавление, просмотр, редактирование и удаление записей;
- проверка диапазонов значений на сервере;
- разграничение прав:
  - **Admin** — просмотр, добавление, изменение, удаление;
  - **User** — только просмотр;
- современное CSS-оформление;
- автоматическое создание таблиц и заполнение тестовыми данными при первом запуске.

## Стек

- .NET 8
- ASP.NET Core MVC
- Entity Framework Core
- ASP.NET Core Identity
- PostgreSQL 8
- Npgsql.EntityFrameworkCore.PostgreSQL
- HTML / CSS / JavaScript

## Быстрый запуск через Docker

### 1. Требования

Установить:

- Visual Studio 2022;
- workload **ASP.NET and web development**;
- .NET 8 SDK;
- Docker Desktop.

### 2. Запустить PostgreSQL

Открыть PowerShell в корневой папке проекта:

```powershell
docker compose up -d
```

Проверить:

```powershell
docker ps
```

Должен быть контейнер:

```text
vibration-sensors-mysql
```

### 3. Запустить ASP.NET

Открыть:

```text
VibrationSensorsWeb.sln
```

в Visual Studio и нажать **Ctrl+F5**.

Либо из терминала:

```powershell
cd VibrationSensorsWeb
dotnet restore
dotnet run
```

После запуска адрес будет показан в консоли, обычно:

```text
http://localhost:5180
https://localhost:7180
```

## Учетные записи

### Администратор

```text
Логин: admin
Пароль: Admin123!
```

### Обычный пользователь

```text
Логин: user
Пароль: User123!
```

## Запуск с обычным PostgreSQL без Docker

1. Установить PostgreSQL Server 8.
2. Создать базу и пользователя скриптом `scripts/create_database.sql`.
3. Проверить строку подключения в `VibrationSensorsWeb/appsettings.json`.

По умолчанию:

```text
Server=localhost;Port=3306;Database=vibration_sensors;User=appuser;Password=AppPass123!
```

После запуска приложение само создаст необходимые таблицы и заполнит каталог 30 датчиками.

## Где что находится

```text
VibrationSensorsWeb/
├── Controllers/
│   ├── AccountController.cs
│   ├── HomeController.cs
│   └── SensorsController.cs
├── Data/
│   ├── ApplicationDbContext.cs
│   └── SeedData.cs
├── Models/
│   ├── LoginViewModel.cs
│   └── VibrationSensor.cs
├── Views/
│   ├── Account/
│   ├── Sensors/
│   └── Shared/
├── wwwroot/
│   ├── css/site.css
│   └── js/charts.js
├── Program.cs
└── appsettings.json
```

## Логика ролей

Все действия контролируются не только интерфейсом, но и атрибутами авторизации на сервере.

Например:

```csharp
[Authorize(Roles = "Admin")]
public IActionResult Create()
```

Поэтому пользователь роли `User` не сможет удалить или изменить данные, даже если вручную введет URL административной страницы.

## Проверка диапазонов

Ограничения описаны в модели с помощью DataAnnotations.

Например:

```csharp
[Range(typeof(decimal), "2", "200")]
public decimal MeasurementRange { get; set; }
```

Неверные значения не сохраняются.

## Сортировка

В таблице заголовки являются ссылками. Повторное нажатие меняет порядок ASC/DESC.

Сортируются:

- модель;
- диапазон измерений;
- чувствительность;
- резонансная частота;
- напряжение питания.

## Графики

Страница `/Sensors/Charts` строит 4 графика:

1. диапазон измерений;
2. чувствительность;
3. резонансная частота;
4. напряжение питания.

Для графиков используется собственный JavaScript на Canvas, поэтому отдельная библиотека и интернет не нужны.

## Что сказать на защите

Коротко:

> Проект выполнен на ASP.NET Core MVC. Данные датчиков хранятся в PostgreSQL, доступ к базе реализован через Entity Framework Core. При первом запуске создаются роли Admin и User и заполняется 30 записей. На уровне модели стоят ограничения диапазонов согласно варианту 23. В каталоге реализована серверная сортировка. Администратор имеет CRUD-доступ, пользователь — только чтение. Графики строятся на Canvas по значениям из базы данных.

Дополнительные подсказки находятся в файле `DEFENSE.md`.


## PostgreSQL / pgAdmin 4

Строка подключения уже настроена:

```text
Host=localhost;Port=5432;Database=vibration_sensors;Username=appuser;Password=AppPass123!
```

Перед первым запуском база `vibration_sensors` должна существовать, а `appuser` должен иметь право создавать таблицы в схеме `public`. Проще всего сделать `appuser` владельцем базы.

Запуск:

```powershell
cd VibrationSensorsWeb
dotnet restore
dotnet build
dotnet run
```
