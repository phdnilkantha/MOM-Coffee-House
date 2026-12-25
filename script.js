const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.textContent = isOpen ? '✕' : '☰';
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.textContent = '☰';
}));

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const category = button.dataset.filter;
    document.querySelectorAll('.menu-card').forEach(card => {
      card.classList.toggle('hide', category !== 'all' && card.dataset.category !== category);
    });
  });
});

document.getElementById('year').textContent = new Date().getFullYear();


// Simple cart with WhatsApp order hand-off.
const cart = [];
const productSelect = document.getElementById('productSelect');
const productQty = document.getElementById('productQty');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');
const formFeedback = document.getElementById('formFeedback');
const formatNPR = amount => `Rs. ${amount.toLocaleString('en-IN')}`;

function renderCart() {
  cartItems.innerHTML = '';
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartCount.textContent = `${count} item${count === 1 ? '' : 's'}`;
  cartTotal.textContent = formatNPR(total);
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your selected items will appear here.</p>';
    return;
  }
  cart.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'cart-line';
    const name = document.createElement('span');
    name.textContent = `${item.name} × ${item.qty}`;
    const price = document.createElement('strong');
    price.textContent = formatNPR(item.price * item.qty);
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'remove-item'; remove.textContent = '×';
    remove.setAttribute('aria-label', `Remove ${item.name}`);
    remove.addEventListener('click', () => { cart.splice(index, 1); renderCart(); });
    row.append(name, price, remove);
    cartItems.appendChild(row);
  });
}

document.getElementById('addItemButton').addEventListener('click', () => {
  const option = productSelect.options[productSelect.selectedIndex];
  if (!option || !option.value) { formFeedback.textContent = 'Please choose an item first.'; return; }
  const qty = Number(productQty.value);
  if (!Number.isInteger(qty) || qty < 1 || qty > 30) { formFeedback.textContent = 'Please enter a quantity from 1 to 30.'; return; }
  const price = Number(option.dataset.price);
  const existing = cart.find(item => item.name === option.value);
  if (existing) existing.qty += qty;
  else cart.push({ name: option.value, price, qty });
  productSelect.value = ''; productQty.value = 1; formFeedback.textContent = '';
  renderCart();
});

document.getElementById('orderForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('customerName').value.trim();
  const phone = document.getElementById('customerPhone').value.trim();
  const notes = document.getElementById('orderNotes').value.trim();
  if (!cart.length) { formFeedback.textContent = 'Please add at least one item to your order.'; return; }
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const lines = cart.map(item => `• ${item.name} × ${item.qty} = ${formatNPR(item.price * item.qty)}`);
  const message = [
    'Hello MOM Coffee House! I would like to place an order.',
    '', `Name: ${name}`, `Phone: ${phone}`, '', 'Order:', ...lines,
    '', `Estimated total: ${formatNPR(total)}`,
    notes ? `Special request: ${notes}` : '',
    '', 'Please confirm availability and the final total. Thank you!'
  ].filter(Boolean).join('\n');
  const whatsappUrl = `https://wa.me/9779841538477?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  formFeedback.textContent = 'WhatsApp is opening with your order details. Please press Send in WhatsApp to complete your order.';
});
