// Billing page: searchable product table + cart.
// Cart lives in memory, renders with createElement/textContent (never innerHTML,
// so product names can't inject HTML), and is stored as JSON in the hidden
// "cartData" input. The server recalculates everything - this is UI only.
document.addEventListener('DOMContentLoaded', function () {
  const cart = []; // items look like: { id, name, price, quantity }

  const billForm = document.getElementById('bill-form');
  if (!billForm) return; // safety: only run on the billing page

  const searchInput = document.getElementById('product-search');
  const rows = Array.from(document.querySelectorAll('.product-row'));
  const noMatchRow = document.getElementById('no-match-row');
  const pickerError = document.getElementById('picker-error');
  const addSelectedBtn = document.getElementById('add-selected-btn');
  const cartList = document.getElementById('cart-list');
  const cartData = document.getElementById('cart-data');
  const grandTotalEl = document.getElementById('grand-total');
  const generateBtn = document.getElementById('generate-btn');

  // ---------- Search ----------
  // Show/hide rows by name match. Rows are hidden, not removed, so checked
  // boxes and typed quantities survive the search.
  searchInput.addEventListener('input', function () {
    const term = this.value.trim().toLowerCase();
    let visible = 0;
    rows.forEach(function (row) {
      const match = row.dataset.name.toLowerCase().includes(term);
      row.style.display = match ? '' : 'none';
      if (match) visible++;
    });
    noMatchRow.style.display = visible === 0 ? '' : 'none';
  });

  // ---------- Inline error ----------
  // Shows a message above the table; cleared by the next valid action.
  function showError(msg) {
    pickerError.textContent = msg;
    pickerError.style.display = msg ? 'block' : 'none';
  }

  // ---------- Add selected ----------
  addSelectedBtn.addEventListener('click', function () {
    showError('');
    const checked = rows.filter(function (row) {
      return row.querySelector('.product-check').checked;
    });
    if (checked.length === 0) { showError('Tick at least one product first.'); return; }

    // Pass 1: read + validate every quantity before changing anything,
    // so one bad row means nothing is added.
    const additions = [];
    for (const row of checked) {
      const qty = parseInt(row.querySelector('.product-qty').value, 10);
      const stock = parseInt(row.dataset.stock, 10);
      if (!Number.isInteger(qty) || qty < 1 || qty > stock) {
        showError('Invalid quantity for ' + row.dataset.name +
                  ': enter a whole number between 1 and ' + stock + '.');
        return;
      }
      additions.push({
        id: row.dataset.id,
        name: row.dataset.name,
        price: parseFloat(row.dataset.price),
        quantity: qty,
        stock: stock,
      });
    }

    // Pass 2: check merged totals against stock, then apply.
    for (const add of additions) {
      const existing = cart.find(function (i) { return i.id === add.id; });
      const resulting = (existing ? existing.quantity : 0) + add.quantity;
      if (resulting > add.stock) {
        showError('Not enough stock for ' + add.name + ' (available: ' + add.stock + ').');
        return;
      }
    }
    for (const add of additions) {
      const existing = cart.find(function (i) { return i.id === add.id; });
      if (existing) {
        existing.quantity += add.quantity;
      } else {
        cart.push({ id: add.id, name: add.name, price: add.price, quantity: add.quantity });
      }
    }

    // Untick the rows and reset their quantities to 1
    checked.forEach(function (row) {
      row.querySelector('.product-check').checked = false;
      row.querySelector('.product-qty').value = 1;
    });
    renderCart();
  });

  // ---------- Cart rendering ----------
  function renderCart() {
    cartList.textContent = ''; // clears old rows (textContent = no HTML parsing)
    let total = 0;

    cart.forEach(function (item, index) {
      const amount = item.price * item.quantity;
      total += amount;

      const row = document.createElement('div');
      row.className = 'cart-item';

      const label = document.createElement('span');
      label.textContent = item.name + ' x ' + item.quantity +
                          ' = ₹' + amount.toFixed(2);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = 'x';
      removeBtn.addEventListener('click', function () {
        cart.splice(index, 1);
        renderCart();
      });

      row.appendChild(label);
      row.appendChild(removeBtn);
      cartList.appendChild(row);
    });

    grandTotalEl.textContent = 'Total: ₹' + total.toFixed(2);
    // Server only needs id + quantity; prices are re-fetched from the DB
    cartData.value = JSON.stringify(cart.map(function (i) {
      return { product_id: i.id, quantity: i.quantity };
    }));
    generateBtn.disabled = cart.length === 0;
  }

  renderCart(); // start with an empty cart state
});
