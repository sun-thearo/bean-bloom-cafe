const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
const qrModal = document.querySelector('#qrModal');
const additionalMenu = [
  { name: 'Chocolate Mocha', description: 'Espresso · Chocolate · Milk', price: '$4.00', image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=700&q=85', alt: 'Mocha coffee', badge: '' },
  { name: 'Green Matcha Latte', description: 'Matcha · Fresh Milk · Honey', price: '$3.50', image: 'https://images.unsplash.com/photo-1536013564-480b7e4e8f5a?auto=format&fit=crop&w=700&q=85', alt: 'Matcha latte', badge: 'New' },
  { name: 'Butter Croissant', description: 'French Butter · Flaky Pastry', price: '$2.50', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=85', alt: 'Butter croissant', badge: '' }
];
const productGrid = document.querySelector('.product-grid');
const drinkSelect = document.querySelector('select[name="drink"]');
additionalMenu.forEach((item) => {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `<div class="product-image">${item.badge ? `<span class="badge pink">${item.badge}</span>` : ''}<span class="heart">♡</span><img src="${item.image}" alt="${item.alt}" loading="lazy" /></div><div class="product-info"><div><h3>${item.name}</h3><p>${item.description}</p></div><strong>${item.price}</strong></div>`;
  productGrid.appendChild(card);
  const option = document.createElement('option');
  option.textContent = `${item.name} — ${item.price}`;
  drinkSelect.appendChild(option);
});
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
