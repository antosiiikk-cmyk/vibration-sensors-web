(() => {
    const source = document.getElementById("sensor-data");
    if (!source) return;

    const data = JSON.parse(source.textContent || "[]");
    const canvases = document.querySelectorAll("canvas[data-field]");

    function drawChart(canvas) {
        const field = canvas.dataset.field;
        const unit = canvas.dataset.label || "";
        const ctx = canvas.getContext("2d");
        const wrap = canvas.parentElement;

        const cssWidth = Math.max(wrap.clientWidth, 760);
        const cssHeight = 340;
        const dpr = window.devicePixelRatio || 1;

        canvas.width = cssWidth * dpr;
        canvas.height = cssHeight * dpr;
        canvas.style.width = cssWidth + "px";
        canvas.style.height = cssHeight + "px";
        ctx.scale(dpr, dpr);

        const width = cssWidth;
        const height = cssHeight;
        const pad = { left: 62, right: 18, top: 22, bottom: 54 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;

        const values = data.map(x => Number(x[field]));
        const maxValue = Math.max(...values, 1);
        const minValue = 0;
        const ticks = 5;

        ctx.clearRect(0, 0, width, height);
        ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.textBaseline = "middle";

        // Grid + Y labels
        for (let i = 0; i <= ticks; i++) {
            const ratio = i / ticks;
            const y = pad.top + plotH - plotH * ratio;
            const val = minValue + (maxValue - minValue) * ratio;

            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(width - pad.right, y);
            ctx.strokeStyle = "#e5e7eb";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "#667085";
            ctx.textAlign = "right";
            const digits = maxValue <= 10 ? 1 : 0;
            ctx.fillText(val.toFixed(digits), pad.left - 10, y);
        }

        const slot = plotW / Math.max(data.length, 1);
        const barW = Math.max(6, Math.min(22, slot * 0.62));

        data.forEach((item, index) => {
            const value = Number(item[field]);
            const barH = (value / maxValue) * plotH;
            const x = pad.left + slot * index + (slot - barW) / 2;
            const y = pad.top + plotH - barH;

            const gradient = ctx.createLinearGradient(0, y, 0, y + barH);
            gradient.addColorStop(0, "#2563eb");
            gradient.addColorStop(1, "#60a5fa");

            ctx.fillStyle = gradient;
            ctx.beginPath();
            const r = Math.min(5, barW / 2);
            if (ctx.roundRect) {
                ctx.roundRect(x, y, barW, barH, [r, r, 0, 0]);
                ctx.fill();
            } else {
                ctx.fillRect(x, y, barW, barH);
            }

            // Показываем подписи не у каждого столбца, чтобы график не был перегружен
            if (index % 3 === 0 || index === data.length - 1) {
                ctx.save();
                ctx.translate(x + barW / 2, height - pad.bottom + 11);
                ctx.rotate(-Math.PI / 4);
                ctx.fillStyle = "#475467";
                ctx.textAlign = "right";
                ctx.fillText(item.Name, 0, 0);
                ctx.restore();
            }
        });

        ctx.fillStyle = "#667085";
        ctx.textAlign = "left";
        ctx.fillText(unit, 8, pad.top - 8);
    }

    function redrawAll() {
        canvases.forEach(drawChart);
    }

    redrawAll();

    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(redrawAll, 120);
    });
})();
