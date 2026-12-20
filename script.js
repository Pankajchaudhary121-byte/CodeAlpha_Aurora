
/* ==================================
   AURORA CALC - CALCULATION ENGINE
================================== */

const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyList = document.getElementById("history-list");

const scientificGrid = document.getElementById("scientific-grid");
const modeLabel = document.getElementById("mode-label");

let expression = "";
let answer = 0;
let justCalculated = false;
let scientificMode = false;

// Restore saved calculations
let history = [];

try {
    history = JSON.parse(
        localStorage.getItem("aurora-history") || "[]"
    );

    if (!Array.isArray(history)) history = [];
} catch {
    history = [];
}


/* ==================================
   MATH SETTINGS
================================== */

const mathOptions = {
    sin: x => Math.sin(x * Math.PI / 180),
    cos: x => Math.cos(x * Math.PI / 180),
    tan: x => Math.tan(x * Math.PI / 180)
};


/* ==================================
   FORMAT NUMBER
================================== */

function formatNumber(value) {

    if (typeof value !== "number" || !Number.isFinite(value)) {
        return "Error";
    }

    return Number(value.toPrecision(12)).toString();
}


/* ==================================
   SAFE EXPRESSION EVALUATION
================================== */

function evaluateExpression(input) {

    try {

        if (!input || !input.trim()) return null;

        // Convert standalone percentages
        const converted = input.replace(
            /(\d+(?:\.\d+)?)%/g,
            "($1/100)"
        );

        // Use Math.js parser
        const value = math.evaluate(converted, mathOptions);

        if (typeof value !== "number" || !Number.isFinite(value)) {
            return null;
        }

        return value;

    } catch (error) {

        return null;

    }
}


/* ==================================
   UPDATE DISPLAY
================================== */

function updateDisplay() {

    expressionEl.textContent = expression || "0";

    if (!expression) {

        resultEl.textContent = "0";
        return;

    }

    if (!justCalculated) {

        const preview = evaluateExpression(expression);

        resultEl.textContent =
            preview === null ? "..." : formatNumber(preview);

    } else {

        resultEl.textContent = formatNumber(answer);

    }
}


/* ==================================
   INPUT VALUE
================================== */

function addValue(value) {

    if (justCalculated) {

        if (/^[+\-*/^!]$/.test(value)) {

            justCalculated = false;

        } else {

            expression = "";
            justCalculated = false;

        }

    }

    if (expression.length >= 100) return;

    // Avoid consecutive binary operators
    if (/^[+\-*/^]$/.test(value)) {

        if (!expression && value !== "-") return;

        if (/[+\-*/^]$/.test(expression)) {

            expression = expression.slice(0, -1);

        }

    }

    expression += value;

    updateDisplay();

}


/* ==================================
   DECIMAL
================================== */

function addDecimal() {

    if (justCalculated) {

        expression = "";
        justCalculated = false;

    }

    const lastNumber = expression.split(/[+\-*/^()]/).pop();

    if (lastNumber.includes(".")) return;

    expression += lastNumber ? "." : "0.";

    updateDisplay();

}


/* ==================================
   CLEAR ALL
================================== */

function clearAll() {

    expression = "";
    answer = 0;
    justCalculated = false;

    updateDisplay();

}


/* ==================================
   DELETE LAST CHARACTER
================================== */

function deleteLast() {

    if (justCalculated) {

        expression = "";
        justCalculated = false;

    } else {

        expression = expression.slice(0, -1);

    }

    updateDisplay();

}


/* ==================================
   PERCENTAGE
================================== */

function addPercent() {

    if (justCalculated || !expression) return;

    if (/[0-9)]$/.test(expression)) {

        expression += "%";

        updateDisplay();

    }

}


/* ==================================
   PLUS MINUS
================================== */

function toggleSign() {

    if (!expression) return;

    if (justCalculated) {

        expression = "-(" + expression + ")";
        justCalculated = false;

        updateDisplay();
        return;

    }

    expression = "-(" + expression + ")";

    updateDisplay();

}


/* ==================================
   CALCULATE
================================== */

function calculate() {

    if (!expression) return;

    const original = expression;

    const value = evaluateExpression(expression);

    if (value === null) {

        resultEl.textContent = "Error";

        justCalculated = true;
        expression = "";

        return;

    }

    answer = value;

    const formatted = formatNumber(answer);

    addToHistory(original, formatted);

    expression = formatted;

    justCalculated = true;

    updateDisplay();

}


/* ==================================
   HISTORY STORAGE
================================== */

function addToHistory(exp, res) {

    const item = {

        expression: exp,
        result: res,
        date: new Date().toLocaleString()

    };

    history.unshift(item);

    history = history.slice(0, 20);

    try {

        localStorage.setItem(
            "aurora-history",
            JSON.stringify(history)
        );

    } catch (error) {

        console.warn("History could not be saved.");

    }

    renderHistory();

}


/* ==================================
   RENDER HISTORY
================================== */

function renderHistory() {

    historyList.replaceChildren();

    if (history.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty";
        empty.textContent = "Your calculations will appear here.";

        historyList.appendChild(empty);

        return;

    }

    history.forEach(item => {

        const row = document.createElement("div");

        row.className = "history-item";

        const exp = document.createElement("span");
        exp.textContent = item.expression;

        const res = document.createElement("strong");
        res.textContent = item.result;

        row.append(exp, res);

        // Click history to reuse result
        row.style.cursor = "pointer";

        row.addEventListener("click", () => {

            expression = item.result;
            justCalculated = false;

            updateDisplay();

        });

        historyList.appendChild(row);

    });

}


/* ==================================
   CLEAR HISTORY
================================== */

document.getElementById("clear-history")
    .addEventListener("click", () => {

        history = [];

        localStorage.removeItem("aurora-history");

        renderHistory();

    });


/* ==================================
   BUTTON EVENTS
================================== */

document.querySelectorAll(".key").forEach(button => {

    button.addEventListener("click", () => {

        const value = button.dataset.value;
        const action = button.dataset.action;

        if (value !== undefined) {

            addValue(value);

        }

        switch (action) {

            case "clear":
                clearAll();
                break;

            case "delete":
                deleteLast();
                break;

            case "percent":
                addPercent();
                break;

            case "sign":
                toggleSign();
                break;

            case "decimal":
                addDecimal();
                break;

            case "calculate":
                calculate();
                break;

        }

    });

});


/* ==================================
   SCIENTIFIC MODE
================================== */

document.getElementById("basic-tab")
    .addEventListener("click", () => {

        scientificMode = false;

        scientificGrid.classList.remove("show");

        modeLabel.textContent = "STANDARD";

        document.getElementById("page-title").textContent =
            "Calculator";

        document.getElementById("basic-tab").classList.add("active");

        document.getElementById("scientific-tab")
            .classList.remove("active");

    });


document.getElementById("scientific-tab")
    .addEventListener("click", () => {

        scientificMode = true;

        scientificGrid.classList.add("show");

        modeLabel.textContent = "SCIENTIFIC";

        document.getElementById("page-title").textContent =
            "Scientific Calculator";

        document.getElementById("scientific-tab")
            .classList.add("active");

        document.getElementById("basic-tab")
            .classList.remove("active");

    });


/* ==================================
   HISTORY NAVIGATION
================================== */

document.getElementById("history-tab")
    .addEventListener("click", () => {

        document.getElementById("history-tab")
            .classList.add("active");

        document.getElementById("basic-tab")
            .classList.remove("active");

        document.getElementById("scientific-tab")
            .classList.remove("active");

        document.getElementById("page-title").textContent =
            "Calculation History";

        document.querySelector(".history-card")
            .scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

    });


/* ==================================
   THEME SWITCH
================================== */

const themeButton = document.getElementById("theme-btn");

themeButton.addEventListener("click", () => {

    document.body.classList.toggle("light");

    const isLight = document.body.classList.contains("light");

    document.getElementById("theme-icon").textContent =
        isLight ? "☾" : "☼";

    localStorage.setItem(
        "aurora-theme",
        isLight ? "light" : "dark"
    );

});


if (localStorage.getItem("aurora-theme") === "light") {

    document.body.classList.add("light");

    document.getElementById("theme-icon").textContent = "☾";

}


/* ==================================
   COPY RESULT
================================== */

document.getElementById("copy-btn")
    .addEventListener("click", async () => {

        const text = resultEl.textContent;

        if (!text || text === "Error" || text === "...") return;

        try {

            await navigator.clipboard.writeText(text);

            const btn = document.getElementById("copy-btn");

            btn.textContent = "✓";

            setTimeout(() => {
                btn.textContent = "▢";
            }, 1200);

        } catch (error) {

            alert("Copy is unavailable. Please use a secure browser context.");

        }

    });


/* ==================================
   KEYBOARD SUPPORT
================================== */

document.addEventListener("keydown", event => {

    const key = event.key;

    if (/^[0-9]$/.test(key)) {

        addValue(key);

    }

    else if ("+-*/^()".includes(key)) {

        addValue(key);

    }

    else if (key === ".") {

        addDecimal();

    }

    else if (key === "%") {

        addPercent();

    }

    else if (key === "Enter" || key === "=") {

        event.preventDefault();

        calculate();

    }

    else if (key === "Backspace") {

        deleteLast();

    }

    else if (key === "Escape") {

        clearAll();

    }

});

/* SCIENTIFIC BUTTON EVENTS */

document.querySelectorAll(".scientific-grid button").forEach(button => {

    button.addEventListener("click", () => {

        const value = button.dataset.value;

        addValue(value);

    });

});



/* ==================================
   INITIALIZE
================================== */

renderHistory();

updateDisplay();
