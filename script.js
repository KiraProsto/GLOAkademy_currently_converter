const form = document.querySelector('#converter');
const amountInput = document.querySelector('#amount');
const currencySelect = document.querySelector('#currency');
const directionSelect = document.querySelector('#direction');
const submitButton = document.querySelector('#convert');
const rateInfo = document.querySelector('#rate-info');
const result = document.querySelector('#result');

let rates;

const formatMoney = (value, currency) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency }).format(value);

const loadRates = async () => {
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/RUB');

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const values = [data.rates?.USD, data.rates?.EUR];

    if (
      data.result !== 'success' ||
      !values.every((rate) => Number.isFinite(rate) && rate > 0)
    ) {
      throw new Error('Курсы отсутствуют в ответе API');
    }

    rates = data.rates;

    const usdInRubles = formatMoney(1 / rates.USD, 'RUB');
    const eurInRubles = formatMoney(1 / rates.EUR, 'RUB');

    rateInfo.textContent = `1 USD ≈ ${usdInRubles} · 1 EUR ≈ ${eurInRubles}`;
    submitButton.disabled = false;
  } catch {
    rateInfo.textContent =
      'Не удалось загрузить курсы. Обнови страницу и попробуй ещё раз.';
  }
};

form.addEventListener('input', () => {
  result.textContent = '';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!rates) return;

  const text = amountInput.value.trim().replace(',', '.');
  const amount = Number(text);

  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) || !Number.isFinite(amount)) {
    result.textContent = 'Введи неотрицательное число, например 10,50.';
    return;
  }

  const currency = currencySelect.value;
  const rate = rates[currency];
  const toRubles = directionSelect.value === 'to-rub';
  const converted = toRubles ? amount / rate : amount * rate;

  if (!Number.isFinite(converted)) {
    result.textContent = 'Сумма слишком большая.';
    return;
  }

  const from = toRubles ? currency : 'RUB';
  const to = toRubles ? 'RUB' : currency;

  result.textContent = `${formatMoney(amount, from)} ≈ ${formatMoney(converted, to)}`;
});

loadRates();
