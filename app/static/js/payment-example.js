const calculator = document.querySelector('[data-payment-calculator]');
const amount = calculator.querySelector('#amount');
const term = calculator.querySelector('#term');
const apr = calculator.querySelector('#apr');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function updateEstimate() {
  const principal = Number(amount.value);
  const months = Number(term.value);
  const rate = Number(apr.value) / 12;
  const monthly = rate === 0 ? principal / months : principal * rate / (1 - (1 + rate) ** -months);
  calculator.querySelector('#amount-label').textContent = money.format(principal);
  calculator.querySelector('#monthly').textContent = money.format(monthly);
  calculator.querySelector('#repaid').textContent = money.format(monthly * months);
}

calculator.addEventListener('input', updateEstimate);
updateEstimate();
calculator.hidden = false;
