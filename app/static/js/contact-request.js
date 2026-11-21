const requestForm = document.querySelector('#contact-request');
const submitButton = requestForm.querySelector('button[type=submit]');
const requestStatus = document.querySelector('#request-status');

requestForm.addEventListener('submit', () => {
  submitButton.disabled = true;
  requestStatus.textContent = 'Sending your request…';
});

window.addEventListener('pageshow', () => {
  submitButton.disabled = false;
  requestStatus.textContent = '';
});
