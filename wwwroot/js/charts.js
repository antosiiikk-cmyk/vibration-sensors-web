let measurementRangeChart;
let sensitivityChart;
let frequencyChart;
let voltageChart;


// ---------------------------------------
// ЗАГРУЗКА ДАННЫХ С СЕРВЕРА
// ---------------------------------------

async function loadChartData() {

    try {

        const response = await fetch("/Sensors/ChartData", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Ошибка загрузки данных");
        }

        const sensors = await response.json();

        updateCharts(sensors);

        showUpdateStatus();

    }
    catch (error) {

        console.error(
            "Ошибка обновления графиков:",
            error
        );
    }
}


// ---------------------------------------
// СОЗДАНИЕ ГРАФИКОВ
// ---------------------------------------

function createCharts(sensors) {

    const labels = sensors.map(
        sensor => sensor.name
    );


    // ===============================
    // 1. ДИАПАЗОН ИЗМЕРЕНИЙ
    // СТОЛБЧАТАЯ ДИАГРАММА
    // ===============================

    measurementRangeChart = new Chart(
        document.getElementById("measurementRangeChart"),
        {
            type: "bar",

            data: {
                labels: labels,

                datasets: [{
                    label: "Диапазон измерений, ±g",

                    data: sensors.map(
                        sensor => sensor.measurementRange
                    )
                }]
            },

            options: getChartOptions("±g")
        }
    );


    // ===============================
    // 2. ЧУВСТВИТЕЛЬНОСТЬ
    // СТОЛБЧАТАЯ ДИАГРАММА
    // ===============================

    sensitivityChart = new Chart(
        document.getElementById("sensitivityChart"),
        {
            type: "bar",

            data: {
                labels: labels,

                datasets: [{
                    label: "Чувствительность, мВ/g",

                    data: sensors.map(
                        sensor => sensor.sensitivity
                    )
                }]
            },

            options: getChartOptions("мВ/g")
        }
    );


    // ===============================
    // 3. РЕЗОНАНСНАЯ ЧАСТОТА
    // ЛИНЕЙНЫЙ ГРАФИК
    // ===============================

    frequencyChart = new Chart(
        document.getElementById("frequencyChart"),
        {
            type: "line",

            data: {
                labels: labels,

                datasets: [{
                    label: "Резонансная частота, Гц",

                    data: sensors.map(
                        sensor => sensor.resonantFrequency
                    ),

                    tension: 0.25,
                    pointRadius: 4,
                    pointHoverRadius: 7
                }]
            },

            options: getChartOptions("Гц")
        }
    );


    // ===============================
    // 4. НАПРЯЖЕНИЕ ПИТАНИЯ
    // ЛИНЕЙНЫЙ ГРАФИК
    // ===============================

    voltageChart = new Chart(
        document.getElementById("voltageChart"),
        {
            type: "line",

            data: {
                labels: labels,

                datasets: [{
                    label: "Напряжение питания, В",

                    data: sensors.map(
                        sensor => sensor.supplyVoltage
                    ),

                    tension: 0.25,
                    pointRadius: 4,
                    pointHoverRadius: 7
                }]
            },

            options: getChartOptions("В")
        }
    );
}


// ---------------------------------------
// ОБЩИЕ НАСТРОЙКИ
// ---------------------------------------

function getChartOptions(unit) {

    return {

        responsive: true,

        maintainAspectRatio: false,

        interaction: {
            mode: "nearest",
            intersect: true
        },


        plugins: {

            legend: {
                display: true
            },


            // ===============================
            // ТОЧНОЕ ЗНАЧЕНИЕ ПРИ НАВЕДЕНИИ
            // ===============================

            tooltip: {

                enabled: true,

                callbacks: {

                    label: function (context) {

                        return (
                            context.dataset.label +
                            ": " +
                            context.raw +
                            " " +
                            unit
                        );
                    }
                }
            }
        },


        scales: {

            y: {

                beginAtZero: true,

                title: {
                    display: true,
                    text: unit
                }
            },

            x: {

                ticks: {

                    autoSkip: true,

                    maxRotation: 45,

                    minRotation: 45
                }
            }
        }
    };
}


// ---------------------------------------
// ОБНОВЛЕНИЕ БЕЗ ПЕРЕЗАГРУЗКИ
// ---------------------------------------

function updateCharts(sensors) {

    // Если графики ещё не созданы,
    // создаём их первый раз.

    if (!measurementRangeChart) {

        createCharts(sensors);

        return;
    }


    const labels = sensors.map(
        sensor => sensor.name
    );


    // ----------------------------
    // Диапазон измерений
    // ----------------------------

    measurementRangeChart.data.labels = labels;

    measurementRangeChart
        .data
        .datasets[0]
        .data = sensors.map(
            sensor => sensor.measurementRange
        );

    measurementRangeChart.update("none");


    // ----------------------------
    // Чувствительность
    // ----------------------------

    sensitivityChart.data.labels = labels;

    sensitivityChart
        .data
        .datasets[0]
        .data = sensors.map(
            sensor => sensor.sensitivity
        );

    sensitivityChart.update("none");


    // ----------------------------
    // Частота
    // ----------------------------

    frequencyChart.data.labels = labels;

    frequencyChart
        .data
        .datasets[0]
        .data = sensors.map(
            sensor => sensor.resonantFrequency
        );

    frequencyChart.update("none");


    // ----------------------------
    // Напряжение
    // ----------------------------

    voltageChart.data.labels = labels;

    voltageChart
        .data
        .datasets[0]
        .data = sensors.map(
            sensor => sensor.supplyVoltage
        );

    voltageChart.update("none");
}


// ---------------------------------------
// ИНДИКАТОР ОБНОВЛЕНИЯ
// ---------------------------------------

function showUpdateStatus() {

    const status =
        document.getElementById("chart-status");

    if (!status) {
        return;
    }


    const now =
        new Date().toLocaleTimeString();


    status.textContent =
        "● Данные обновлены: " + now;
}


// ---------------------------------------
// ПЕРВЫЙ ЗАПУСК
// ---------------------------------------

loadChartData();


// ---------------------------------------
// АВТООБНОВЛЕНИЕ КАЖДЫЕ 3 СЕКУНДЫ
// ---------------------------------------

setInterval(
    loadChartData,
    3000
);
