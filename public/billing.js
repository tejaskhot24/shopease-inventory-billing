// Billing page cart logic - keeps the bill in memory, builds a hidden JSON
// field, and recalculates the live total. The server always re-checks prices.
document.addEventListener('DOMContentLoaded', function () {
  const cart = []; // each item: { id, name, price, quantity }

  const productSelect = document.getElementById('product-select');
  const qtyInput = document.getElementById('quantity');
  const addBtn = document.getElementById('add-btn');
  const cartList = document.getElementById('cart-list');
  const cartJson = document.getElementById('cart-json');
  const grandTotalEl = document.getElementById('grand-total');
  const billForm = document.getElementById('bill-form');

  if (!billForm) return; // not on the billing page

  // Adds the selected product + quantity to the cart (or bumps quantity if already there)
  function addToCart() {
    const option = productSelect.selectedOptions[0];
    const id = productSelect.value;
    const quantity = parseInt(qtyInput.value, 10);

    if (!id || !quantity || quantity <= 0) {
      alert('Please select a product and enter a valid quantity.');
      return;
    }

    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        id: id,
        name: option.dataset.name,
        price: parseFloat(option.dataset.price),
        quantity: quantity,
      });
    }
    renderCart();
  }

  // Rebuilds the visible cart list and updates the hidden JSON + total
  function renderCart() {
    cartList.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
      const lineTotal = item.price * item.quantity;
      total += lineTotal;

      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML =
        '<span>' + item.name + ' x ' + item.quantity + '</span>' +
        '<span>Rs ' + lineTotal.toFixed(2) +
        ' <button type="button" class="btn btn-danger btn-sm" data-index="' + index + '">x</button></span>';
      cartList.appendChild(row);
    });

    cartList.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', function () {
        cart.splice(parseInt(this.dataset.index, 10), 1);
        renderCart();
      });
    });

    grandTotalEl.textContent = 'Total: Rs ' + total.toFixed(2);
    cartJson.value = JSON.stringify(cart);
  }

  // Block empty bills and confirm before submitting
  billForm.addEventListener('submit', function (e) {
    if (cart.length === 0) {
      e.preventDefault();
      alert('Add at least one item to the bill.');
    }
  });

  addBtn.addEventListener('click', addToCart);
});
