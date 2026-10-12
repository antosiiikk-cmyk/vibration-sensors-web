// =======================================================
// ХРАНИЛИЩЕ СОЗДАННЫХ ГРАФИКОВ
// =======================================================

const charts = {};


// =======================================================
// ТЕКУЩИЕ ТИПЫ ГРАФИКОВ
// =======================================================
//
// Первые два изначально столбчатые.
// Вторые два изначально линейные.
//
// При автоматическом обновлении выбранный пользователем
// тип НЕ сбрасывается.
// =======================================================

const chartTypes = {

    measurementRange: "bar",

    sensitivity: "bar",

    frequency: "line",

    voltage: "line"

};


// =======================================================
// ПОСЛЕДНИЕ ПОЛУЧЕННЫЕ ДАННЫЕ
// =======================================================

let currentSensors = [];


// =======================================================
// ОПИСАНИЕ ВСЕХ ГРАФИКОВ
// =======================================================

const chartDefinitions = {

    measurementRange: {

        canvasId: "measurementRangeChart",

        label: "Диапазон измерений",

        field: "measurementRange",

        unit: "±g",

        decimals: 2
    },


    sensitivity: {

        canvasId: "sensitivityChart",

        label: "Чувствительность",

        field: "sensitivity",

        unit: "мВ/g",

        decimals: 0
    },


    frequency: {

        canvasId: "frequencyChart",

        label: "Резонансная частота",

        field: "resonantFrequency",

        unit: "Гц",

        decimals: 0
    },


    voltage: {

        canvasId: "voltageChart",

        label: "Напряжение питания",

        field: "supplyVoltage",

        unit: "В",

        decimals: 1
    }

};


// =======================================================
// ЗАГРУЗКА ДАННЫХ С ASP.NET СЕРВЕРА
// =======================================================

async function loadChartData() {

    const status =
        document.getElementById("chart-status");


    try {

        const response = await fetch(
            "/Sensors/ChartData",
            {
                cache: "no-store"
            }
        );


        if (!response.ok) {

            throw new Error(
                "сервер вернул код " +
                response.status
            );

        }


        const sensors =
            await response.json();


        if (!Array.isArray(sensors)) {

            throw new Error(
                "получены некорректные данные"
            );

        }


        currentSensors = sensors;


        updateCharts();


        showUpdateStatus();

    }
    catch (error) {

        console.error(
            "Ошибка обновления графиков:",
            error
        );


        if (status) {

            status.classList.add("error");

            status.textContent =
                "● Ошибка обновления: " +
                error.message;

        }

    }

}



// =======================================================
// СОЗДАНИЕ ВСЕХ ГРАФИКОВ
// =======================================================

function createAllCharts() {

    createChart("measurementRange");

    createChart("sensitivity");

    createChart("frequency");

    createChart("voltage");

}



// =======================================================
// СОЗДАНИЕ ОДНОГО ГРАФИКА
// =======================================================

function createChart(chartKey) {

    const definition =
        chartDefinitions[chartKey];


    if (!definition) {

        return;

    }


    const canvas =
        document.getElementById(
            definition.canvasId
        );


    if (!canvas) {

        console.error(
            "Canvas не найден:",
            definition.canvasId
        );

        return;

    }


    // Если график уже существует,
    // уничтожаем только его.
    //
    // Это используется при переключении
    // bar ↔ line.

    if (charts[chartKey]) {

        charts[chartKey].destroy();

    }


    const type =
        chartTypes[chartKey];


    const labels =
        currentSensors.map(
            sensor => sensor.name
        );


    const values =
        currentSensors.map(
            sensor =>
                sensor[definition.field]
        );


    const dataset = {

        label:
            definition.label +
            ", " +
            definition.unit,

        data: values,

        borderWidth: 2

    };


    // Дополнительные параметры
    // только для линейного графика.

    if (type === "line") {

        dataset.tension = 0.25;

        dataset.pointRadius = 4;

        dataset.pointHoverRadius = 7;

        dataset.fill = false;

    }


    // Дополнительные параметры
    // для столбчатой диаграммы.

    if (type === "bar") {

        dataset.borderRadius = 5;

        dataset.borderSkipped = false;

    }


    charts[chartKey] =
        new Chart(
            canvas,
            {

                type: type,


                data: {

                    labels: labels,

                    datasets: [
                        dataset
                    ]

                },


                options:
                    getChartOptions(
                        definition
                    )

            }
        );

}



// =======================================================
// НАСТРОЙКИ ГРАФИКА
// =======================================================

function getChartOptions(definition) {

    return {

        responsive: true,


        maintainAspectRatio: false,


        // При автоматическом обновлении
        // не проигрываем длинную анимацию.

        animation: {

            duration: 300

        },


        interaction: {

            mode: "nearest",

            intersect: true

        },


        plugins: {


            // ---------------------------------------
            // ЛЕГЕНДА
            // ---------------------------------------

            legend: {

                display: true,

                position: "top"

            },


            // ---------------------------------------
            // ТОЧНОЕ ЗНАЧЕНИЕ ПРИ НАВЕДЕНИИ
            // ---------------------------------------

            tooltip: {

                enabled: true,


                callbacks: {


                    title: function (items) {

                        if (
                            !items ||
                            items.length === 0
                        ) {

                            return "";

                        }


                        return (
                            "Модель: " +
                            items[0].label
                        );

                    },


                    label: function (context) {

                        const value =
                            context.raw;


                        return (
                            definition.label +
                            ": " +
                            formatValue(
                                value,
                                definition.decimals
                            ) +
                            " " +
                            definition.unit
                        );

                    }

                }

            }

        },


        scales: {


            // ---------------------------------------
            // ОСЬ Y
            // ---------------------------------------

            y: {

                beginAtZero: true,


                title: {

                    display: true,

                    text:
                        definition.unit

                },


                ticks: {

                    callback: function (value) {

                        return formatValue(
                            value,
                            definition.decimals
                        );

                    }

                }

            },


            // ---------------------------------------
            // ОСЬ X
            // ---------------------------------------

            x: {


                title: {

                    display: true,

                    text: "Модель датчика"

                },


                ticks: {

                    autoSkip: true,

                    maxTicksLimit: 15,

                    maxRotation: 45,

                    minRotation: 45

                }

            }

        }

    };

}



// =======================================================
// ОБНОВЛЕНИЕ ДАННЫХ БЕЗ ПЕРЕЗАГРУЗКИ СТРАНИЦЫ
// =======================================================

function updateCharts() {

    // Если графики ещё не созданы,
    // создаём их первый раз.

    if (
        Object.keys(charts).length === 0
    ) {

        createAllCharts();

        return;

    }


    const labels =
        currentSensors.map(
            sensor => sensor.name
        );


    Object.keys(
        chartDefinitions
    ).forEach(chartKey => {


        const chart =
            charts[chartKey];


        const definition =
            chartDefinitions[chartKey];


        if (!chart) {

            createChart(chartKey);

            return;

        }


        chart.data.labels =
            labels;


        chart.data.datasets[0].data =
            currentSensors.map(
                sensor =>
                    sensor[
                        definition.field
                    ]
            );


        // Обновляем только данные,
        // сама страница не перезагружается.

        chart.update("none");

    });

}



// =======================================================
// ПЕРЕКЛЮЧЕНИЕ ТИПА ГРАФИКА
// =======================================================

function switchChartType(
    chartKey,
    newType
) {

    // Разрешаем только два типа,
    // которые нужны нам в работе.

    if (
        newType !== "bar" &&
        newType !== "line"
    ) {

        return;

    }


    if (
        !chartDefinitions[chartKey]
    ) {

        return;

    }


    // Если выбран уже текущий тип —
    // ничего не делаем.

    if (
        chartTypes[chartKey] === newType
    ) {

        return;

    }


    // Запоминаем выбор пользователя.

    chartTypes[chartKey] =
        newType;


    // Пересоздаём только выбранный график.

    createChart(chartKey);


    // Меняем внешний вид кнопок.

    updateSwitcherButtons(
        chartKey,
        newType
    );

}



// =======================================================
// ОБНОВЛЕНИЕ СОСТОЯНИЯ КНОПОК
// =======================================================

function updateSwitcherButtons(
    chartKey,
    activeType
) {

    const buttons =
        document.querySelectorAll(
            `.chart-type-btn[data-chart-key="${chartKey}"]`
        );


    buttons.forEach(button => {

        const isActive =
            button.dataset.chartType ===
            activeType;


        button.classList.toggle(
            "active",
            isActive
        );


        button.setAttribute(
            "aria-pressed",
            isActive
                ? "true"
                : "false"
        );

    });

}



// =======================================================
// ПОДКЛЮЧЕНИЕ ОБРАБОТЧИКОВ КНОПОК
// =======================================================

function initializeChartSwitchers() {

    const buttons =
        document.querySelectorAll(
            ".chart-type-btn"
        );


    buttons.forEach(button => {

        button.addEventListener(
            "click",
            function () {


                const chartKey =
                    this.dataset.chartKey;


                const chartType =
                    this.dataset.chartType;


                switchChartType(
                    chartKey,
                    chartType
                );

            }
        );

    });

}



// =======================================================
// ФОРМАТИРОВАНИЕ ЧИСЕЛ
// =======================================================

function formatValue(
    value,
    decimals
) {

    const number =
        Number(value);


    if (
        Number.isNaN(number)
    ) {

        return value;

    }


    return number.toLocaleString(
        "ru-RU",
        {

            minimumFractionDigits:
                decimals === 1
                    ? 1
                    : 0,

            maximumFractionDigits:
                decimals

        }
    );

}



// =======================================================
// ИНДИКАТОР АВТОМАТИЧЕСКОГО ОБНОВЛЕНИЯ
// =======================================================

function showUpdateStatus() {

    const status =
        document.getElementById(
            "chart-status"
        );


    if (!status) {

        return;

    }


    status.classList.remove(
        "error"
    );


    const now =
        new Date()
            .toLocaleTimeString(
                "ru-RU"
            );


    status.textContent =
        "● Данные обновлены: " +
        now +
        " • записей: " +
        currentSensors.length;

}



// =======================================================
// ЗАПУСК СТРАНИЦЫ
// =======================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {


        // Подключаем кнопки переключения.

        initializeChartSwitchers();


        // Сразу получаем данные.

        loadChartData();


        // Каждые 3 секунды
        // получаем актуальные данные
        // из PostgreSQL через ASP.NET.

        setInterval(
            loadChartData,
            3000
        );

    }
);
