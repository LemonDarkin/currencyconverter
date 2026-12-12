
const API_URL = "https://api.frankfurter.dev/v2";

const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");

const result = document.getElementById("result");
const rateText = document.getElementById("rateText");
const ratesList = document.getElementById("ratesList");
const errorMessage = document.getElementById("errorMessage");
const updateTime = document.getElementById("updateTime");

const convertButton = document.getElementById("convertButton");
const swapButton = document.getElementById("swapButton");

const currencies = [
    { code: "EUR", name: "Евро", flag: "🇪🇺" },
    { code: "GBP", name: "Фунт", flag: "🇬🇧" },
    { code: "JPY", name: "Йена", flag: "🇯🇵" },
    { code: "RUB", name: "Рубль", flag: "🇷🇺" },
    { code: "CHF", name: "Франк", flag: "🇨🇭" }
];

let currentRate = null;

// Форматирование чисел
function formatNumber(number) {
    return new Intl.NumberFormat("ru-RU", {
        maximumFractionDigits: 4
    }).format(number);
}

// Получение курса валют
async function getRate(from, to) {
    if (from === to) {
        return {
            rate: 1,
            date: new Date().toISOString().slice(0, 10)
        };
    }

    const response = await fetch(
        `${API_URL}/rate/${from.toLowerCase()}/${to.toLowerCase()}`
    );

    if (!response.ok) {
        throw new Error("Не удалось получить курс этой валютной пары.");
    }

    const data = await response.json();

    return {
        rate: data.rate,
        date: data.date
    };
}

// Основная конвертация
async function convertCurrency() {
    const amount = Number(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    errorMessage.textContent = "";

    if (!Number.isFinite(amount) || amount < 0) {
        result.textContent = "—";
        errorMessage.textContent = "Введите корректную сумму.";
        return;
    }

    if (amountInput.value.trim() === "") {
        result.textContent = "—";
        errorMessage.textContent = "Введите сумму для обмена.";
        return;
    }

    result.textContent = "Загрузка...";
    rateText.textContent = "Получение курса...";

    try {
        const data = await getRate(from, to);

        currentRate = data.rate;

        const convertedAmount = amount * currentRate;

        result.textContent = formatNumber(convertedAmount);

        rateText.textContent =
            `1 ${from} = ${formatNumber(currentRate)} ${to}`;

        updateTime.textContent = `Дата курса: ${data.date}`;

    } catch (error) {
        result.textContent = "—";
        rateText.textContent = "Курс недоступен";
        errorMessage.textContent =
            "Ошибка: " + error.message +
            " Возможно, API не поддерживает одну из валют.";
    }
}

// Получение списка курсов
async function loadRates() {
    ratesList.innerHTML = '<div class="loading">Загружаем курсы...</div>';

    try {
        const response = await fetch(
            `${API_URL}/rates?base=USD&quotes=EUR,GBP,JPY,RUB,CHF`
        );

        if (!response.ok) {
            throw new Error("Ошибка загрузки курсов");
        }

        const data = await response.json();

        ratesList.innerHTML = "";

        currencies.forEach(currency => {
            const currencyRate = data.find(
                item => item.quote === currency.code
            );

            if (!currencyRate) return;

            const item = document.createElement("div");
            item.className = "rate-item";

            const left = document.createElement("div");
            left.className = "rate-left";

            const flag = document.createElement("div");
            flag.className = "currency-flag";
            flag.textContent = currency.flag;

            const name = document.createElement("div");
            name.className = "currency-name";

            const strong = document.createElement("strong");
            strong.textContent = currency.code;

            const small = document.createElement("small");
            small.textContent = currency.name;

            name.append(strong, small);
            left.append(flag, name);

            const value = document.createElement("div");
            value.className = "rate-value";
            value.textContent = formatNumber(currencyRate.rate);

            item.append(left, value);
            ratesList.appendChild(item);
        });

        updateTime.textContent =
            `Дата курса: ${data[0]?.date || "недоступна"}`;

    } catch (error) {
        ratesList.innerHTML =
            '<div class="loading">Не удалось загрузить курсы валют.</div>';
    }
}

// Обмен валют местами
swapButton.addEventListener("click", () => {
    const oldFrom = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = oldFrom;

    convertCurrency();
});

// Кнопка конвертации
convertButton.addEventListener("click", convertCurrency);

// Автоматический пересчёт при изменениях
amountInput.addEventListener("input", convertCurrency);

fromCurrency.addEventListener("change", convertCurrency);
toCurrency.addEventListener("change", convertCurrency);

// Быстрые суммы
document.querySelectorAll(".quick-btn").forEach(button => {
    button.addEventListener("click", () => {
        amountInput.value = button.dataset.amount;

        document.querySelectorAll(".quick-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        convertCurrency();
    });
});

// Запуск проекта
loadRates();
convertCurrency();
