const ratesToUSD = {
      USD: 1,
      EUR: 0.92,
      GBP: 0.779976,
      JPY: 149.65,
      RUB: 91.50,
      KGS: 86.80
    };

    const flags = {
      USD: `<svg viewBox="0 0 24 17" width="24" height="17">
              <rect width="24" height="17" fill="#B22234"/>
              <path d="M0 2.6h24M0 5.2h24M0 7.8h24M0 10.4h24M0 13h24M0 15.6h24" stroke="#FFF" stroke-width="1.3"/>
              <rect width="11" height="9.2" fill="#3C3B6E"/>
            </svg>`,
      EUR: `<svg viewBox="0 0 24 17" width="24" height="17">
              <rect width="24" height="17" fill="#003399"/>
              <circle cx="12" cy="8.5" r="4.5" fill="none" stroke="#FFCC00" stroke-width="1.4" stroke-dasharray="1.1 1.25"/>
            </svg>`,
      GBP: `<svg viewBox="0 0 24 17" width="24" height="17">
              <rect width="24" height="17" fill="#012169"/>
              <path d="M0 0L24 17M24 0L0 17" stroke="#FFF" stroke-width="2.6"/>
              <path d="M0 0L24 17M24 0L0 17" stroke="#C8102E" stroke-width="1.3"/>
              <path d="M12 0V17M0 8.5H24" stroke="#FFF" stroke-width="4.2"/>
              <path d="M12 0V17M0 8.5H24" stroke="#C8102E" stroke-width="2.4"/>
            </svg>`,
      JPY: `<svg viewBox="0 0 24 17" width="24" height="17">
              <rect width="24" height="17" fill="#FFFFFF"/>
              <circle cx="12" cy="8.5" r="4.2" fill="#BC002D"/>
            </svg>`,
      RUB: `<svg viewBox="0 0 24 17" width="24" height="17">
              <rect width="24" height="5.67" y="0" fill="#FFFFFF"/>
              <rect width="24" height="5.67" y="5.67" fill="#0039A6"/>
              <rect width="24" height="5.67" y="11.33" fill="#D52B1E"/>
            </svg>`,
      KGS: `<svg viewBox="0 0 24 17" width="24" height="17">
              <rect width="24" height="17" fill="#E8112D"/>
              <circle cx="12" cy="8.5" r="3.6" fill="#FFEF00"/>
            </svg>`
    };

    const amountInput = document.getElementById('amountInput');
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    const fromFlag = document.getElementById('fromFlag');
    const toFlag = document.getElementById('toFlag');
    const resultOutput = document.getElementById('resultOutput');
    const directRateEl = document.getElementById('directRate');
    const inverseRateEl = document.getElementById('inverseRate');
    const presetButtons = document.querySelectorAll('.preset-btn');

    function formatNumber(value, minDecimals = 2, maxDecimals = 2) {
      return new Intl.NumberFormat('ru-RU', {
        minimumFractionDigits: minDecimals,
        maximumFractionDigits: maxDecimals
      }).format(value);
    }

    function parseAmount(raw) {
      const cleaned = raw.replace(/\s+/g, '').replace(',', '.');
      const num = parseFloat(cleaned);
      return Number.isFinite(num) && num >= 0 ? num : 0;
    }

    function updateActivePreset(amount) {
      presetButtons.forEach((btn) => {
        const presetVal = Number(btn.dataset.amount);
        btn.classList.toggle('active', presetVal === amount);
      });
    }

    function calculate() {
      const from = fromCurrency.value;
      const to = toCurrency.value;
      const amount = parseAmount(amountInput.value);

      fromFlag.innerHTML = flags[from] || '';
      toFlag.innerHTML = flags[to] || '';

      const rate = ratesToUSD[to] / ratesToUSD[from];
      const inverse = ratesToUSD[from] / ratesToUSD[to];
      const converted = amount * rate;

      resultOutput.textContent = formatNumber(converted, 2, 2);

      const directDecimals = rate < 1 ? 4 : 2;
      const inverseDecimals = inverse < 2 ? 3 : 2;

      directRateEl.textContent = `1 ${from} = ${formatNumber(rate, 2, directDecimals)} ${to}`;
      inverseRateEl.textContent = `1 ${to} = ${formatNumber(inverse, 2, inverseDecimals)} ${from}`;

      updateActivePreset(amount);
    }

    amountInput.addEventListener('input', calculate);
    fromCurrency.addEventListener('change', calculate);
    toCurrency.addEventListener('change', calculate);

    presetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        amountInput.value = btn.dataset.amount;
        calculate();
      });
    });

    calculate();