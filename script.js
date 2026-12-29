const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
const qrModal = document.querySelector('#qrModal');
function closeQrModal() {
  qrModal.classList.remove('show');
  qrModal.setAttribute('aria-hidden', 'true');
}
document.querySelectorAll('[data-close-qr]').forEach((button) => button.addEventListener('click', closeQrModal));
toggle.addEventListener('click', () => nav.classList.toggle('open'));
document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));
document.querySelector('#orderForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const success = form.querySelector('.form-success');
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'កំពុងបញ្ជូន...';

  fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(form)))
  })
    .then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'មិនអាចបញ្ជូនបាន');
      success.textContent = `✓ Order #${data.order.id} បានទទួលហើយ! យើងនឹងទាក់ទងអ្នកឆាប់ៗ។`;
      form.reset();
      qrModal.classList.add('show');
      qrModal.setAttribute('aria-hidden', 'false');
    })
    .catch(error => { success.textContent = `⚠️ ${error.message}`; })
    .finally(() => { submitButton.disabled = false; submitButton.innerHTML = 'បញ្ជូនការកុម្ម៉ង់ <span>→</span>'; });
});
