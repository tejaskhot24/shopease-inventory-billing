// Billing page cart: keeps items in memory, re-renders the list and total,
// and stores the cart as JSON in the hidden "cartData" input on submit.
// The server recalculates everything - this is just for the UI.
document.addEventListener('DOMContentLoaded', function () {
  const cart = []; // items look like: { id, name, price, quantity }

  const productSelect = document.getElementById('product-select');
  const qtyInput = document.getElementById('quantity');
  const addBtn = document.getElementById('add-btn');
  const cartList = document.getElementById('cart-list');
  const cartData = document.getElementById('cart-data');
  const grandTotalEl = document.getElementById('grand-total');
  const generateBtn = document.getElementById('generate-btn');
  const billForm = document.getElementById('bill-form');

  if (!billForm) return; // safety: only run on the billing page

  // Adds the selected product to the cart, merging duplicates.
  function addToCart() {
    const option = productSelect.selectedOptions[0];
    const id = productSelect.value;
    const qty = parseInt(qtyInput.value, 10);

    if (!id) { alert('Please select a product.'); return; }
    if (!qty || qty < 1) { alert('Quantity must be at least 1.'); return; }
    if (qty > parseInt(option.dataset.stock, 10)) {
      alert('Only ' + option.dataset.stock + ' in stock.'); return;
    }

    const existing = cart.find(item => item.id === id);
    if (existing) {
      if (existing.quantity + qty > parseInt(option.dataset.stock, 10)) {
        alert('Not enough stock for that quantity.'); return;
      }
      existing.quantity += qty;
    } else {
      cart.push({ id, name: option.dataset.name,
                  price: parseFloat(option.dataset.price), quantity: qty });
    }
    renderCart();
  }

  // Rebuilds the visible list, the hidden JSON, the total and the button state.
  function renderCart() {
    cartList.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
      const amount = item.price * item.quantity;
      total += amount;

      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML =
        '<span>' + item.name + ' x ' + item.quantity +
        ' = Rs ' + amount.toFixed(2) + '</span>' +
        '<button type="button" class="btn btn-danger btn-sm" data-index="' + index + '">x</button>';
      cartList.appendChild(row);
    });

    // Wire up each row's remove button
    cartList.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.splice(parseInt(btn.dataset.index, 10), 1);
        renderCart();
      });
    });

    grandTotalEl.textContent = 'Total: Rs ' + total.toFixed(2);
    // Server only needs id + quantity; prices are re-fetched from the DB
    cartData.value = JSON.stringify(cart.map(i => ({ product_id: i.id, quantity: i.quantity })));
    generateBtn.disabled = cart.length === 0;
  }

  addBtn.addEventListener('click', addToCart);
});
