document.title = 'DECEMBER CAFE — Fresh coffee every day';
const setText = (selector, value) => { const element = document.querySelector(selector); if (element) element.textContent = value; };
const setHTML = (selector, value) => { const element = document.querySelector(selector); if (element) element.innerHTML = value; };
const setLabel = (selector, value) => { const element = document.querySelector(selector); if (element) element.childNodes[0].nodeValue = `${value} `; };

setHTML('.brand span:last-child', 'DECEMBER CAFE');
setText('.nav-links a:nth-child(1)', 'Home');
setText('.nav-links a:nth-child(2)', 'Menu');
setText('.nav-links a:nth-child(3)', 'Our Story');
setText('.nav-links a:nth-child(4)', 'Visit Us');
setHTML('.nav-cta', 'Order now <span>↗</span>');
setText('.hero .eyebrow', 'Welcome to December Cafe');
setHTML('.hero h1', 'Good taste<br /><em>starts</em> with coffee');
setText('.hero-text', 'Artisan coffee, carefully brewed with love and fresh ingredients to make your day a little more special.');
setHTML('.hero-actions .primary', 'View menu <span>→</span>');
setText('.hero-actions .text-link', 'Discover more ↗');
setText('.hero-meta div:first-child small', 'Customer rating');
setText('.hero-meta div:last-child small', 'Pure coffee beans');
setText('.floating-note small', 'Every time you visit');
document.querySelector('.hero-visual img')?.setAttribute('alt', 'Fresh coffee at December Cafe');
document.querySelector('#story img')?.setAttribute('alt', 'Cozy atmosphere at December Cafe');
setText('.marquee div', 'FRESHLY ROASTED  ✦  SLOWLY BREWED  ✦  MADE WITH LOVE  ✦  FRESHLY ROASTED  ✦  SLOWLY BREWED');
setText('#menu .eyebrow', 'Flavors you will love');
setHTML('#menu h2', 'Choose your <em>favorite</em><br />coffee');
setText('.section-heading .text-link', 'View all ↗');
setText('#story .eyebrow', 'Our story');
setHTML('#story h2', 'Great coffee<br /><em>creates great moments</em>');
setText('#story .story-copy>p:not(.eyebrow)', 'We believe one cup of coffee can create a beautiful memory. December Cafe is a cozy place where we put our heart into every cup—from selecting the beans to your smile.');
setHTML('#story .button', 'Meet us <span>→</span>');
setText('#visit .eyebrow', 'Come visit us');
setHTML('#visit h2', 'Start your day<br /><em>with December Cafe</em>');
setText('#visit .visit-text', 'Open daily 7:00AM — 8:00PM\n#24 Street 310, Phnom Penh');
setHTML('#visit .button', 'Order online <span>→</span>');
setText('#visit .hours strong', 'Come taste\nour new flavors!');
setHTML('#visit .hours span', '<a href="https://maps.app.goo.gl/Q2bvUPmmdZn1E6Sx5?g_st=it" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>');
setText('#order .eyebrow', 'Easy and fast');
setHTML('#order h2', 'Order the coffee<br /><em>you love</em>');
setText('.order-grid>div>p:not(.eyebrow)', 'Fill in your details below. After you submit your order, the ABA QR will appear for payment. We will contact you shortly.');
setLabel('.form-row label:nth-child(1)', 'Your name');
setLabel('.form-row label:nth-child(2)', 'Phone number');
setLabel('.order-form>label:nth-of-type(1)', 'Choose your drink');
setLabel('.order-form>label:nth-of-type(2)', 'Quantity');
setText('.order-form input[name="name"]', '');
document.querySelector('input[name="name"]')?.setAttribute('placeholder', 'Your name');
document.querySelector('input[name="phone"]')?.setAttribute('placeholder', '012 345 678');
setHTML('.order-form .button', 'Submit order <span>→</span>');
setHTML('.footer-inner .brand span:last-child', 'DECEMBER CAFE');
setText('.footer-inner p', 'Great coffee for great days.');
setText('.copyright', '© 2026 December Cafe. All rights reserved.');
setText('#qrTitle', 'Scan QR to pay');
setText('.qr-subtitle', 'Scan the QR code with ABA Mobile and confirm your payment.');
setText('.qr-note', 'After payment, keep your payment screenshot for order confirmation.');
setText('.qr-done', 'Close');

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
