/* BRUMA — tienda: catálogo, carrito (localStorage), paneles y checkout simulado. */
/* Requiere products.js cargado antes de este archivo. */

(function () {
  'use strict';

  if (typeof BRUMA_PRODUCTS === 'undefined') return;

  var CART_KEY = 'bruma_cart_v1';
  var PROMO_KEY = 'bruma_promo_v1';
  var SHIPPING_COST = 3.90;
  var FREE_SHIPPING_THRESHOLD = 40;
  var PROMO_CODE = 'BRUMA10';
  var PROMO_RATE = 0.10;

  var fmt = function (n) {
    return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  };

  /* ---------- Datos de carrito ---------- */
  function getCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderAll();
  }
  function getPromo() {
    return localStorage.getItem(PROMO_KEY) || null;
  }
  function setPromo(code) {
    if (code) localStorage.setItem(PROMO_KEY, code);
    else localStorage.removeItem(PROMO_KEY);
  }

  function findProduct(id) {
    for (var i = 0; i < BRUMA_PRODUCTS.length; i++) {
      if (BRUMA_PRODUCTS[i].id === id) return BRUMA_PRODUCTS[i];
    }
    return null;
  }
  function findWeight(product, label) {
    for (var i = 0; i < product.weights.length; i++) {
      if (product.weights[i].label === label) return product.weights[i];
    }
    return product.weights[0];
  }

  function addToCart(productId, weightLabel, qty) {
    var product = findProduct(productId);
    if (!product) return;
    var weight = findWeight(product, weightLabel);
    var cart = getCart();
    var line = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].productId === productId && cart[i].weightLabel === weight.label) { line = cart[i]; break; }
    }
    if (line) {
      line.qty += qty;
    } else {
      cart.push({ productId: productId, weightLabel: weight.label, qty: qty });
    }
    saveCart(cart);
    openPanel(panelCart);
  }
  function removeLine(index) {
    var cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
  }
  function setLineQty(index, qty) {
    var cart = getCart();
    if (!cart[index]) return;
    if (qty < 1) { cart.splice(index, 1); }
    else { cart[index].qty = qty; }
    saveCart(cart);
  }
  function clearCart() {
    saveCart([]);
    setPromo(null);
  }

  function computeTotals(cart) {
    var subtotal = 0;
    var itemCount = 0;
    cart.forEach(function (line) {
      var product = findProduct(line.productId);
      if (!product) return;
      var weight = findWeight(product, line.weightLabel);
      subtotal += weight.price * line.qty;
      itemCount += line.qty;
    });
    var promo = getPromo();
    var discount = promo === PROMO_CODE ? subtotal * PROMO_RATE : 0;
    var afterDiscount = subtotal - discount;
    var shipping = subtotal === 0 ? 0 : (afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST);
    var total = afterDiscount + shipping;
    return { subtotal: subtotal, discount: discount, shipping: shipping, total: total, itemCount: itemCount, promo: promo };
  }

  /* ---------- Paneles accesibles (detalle / carrito / checkout) ---------- */
  var overlay = document.querySelector('.panel-overlay');
  var openPanelEl = null;
  var lastFocused = null;

  function focusableEls(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function onPanelKeydown(event) {
    if (!openPanelEl) return;
    if (event.key === 'Escape') {
      closePanel(openPanelEl);
      return;
    }
    if (event.key === 'Tab') {
      var focusable = focusableEls(openPanelEl);
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
  function onOverlayClick() {
    if (openPanelEl) closePanel(openPanelEl);
  }

  function openPanel(panel) {
    if (!panel) return;
    if (openPanelEl && openPanelEl !== panel) {
      openPanelEl.classList.remove('is-open');
      openPanelEl.setAttribute('aria-hidden', 'true');
    }
    lastFocused = document.activeElement;
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    document.body.classList.add('panel-open');
    openPanelEl = panel;
    var focusable = focusableEls(panel);
    if (focusable.length) focusable[0].focus();
    document.addEventListener('keydown', onPanelKeydown);
    overlay.addEventListener('click', onOverlayClick);
  }
  function closePanel(panel) {
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-open');
    document.body.classList.remove('panel-open');
    document.removeEventListener('keydown', onPanelKeydown);
    overlay.removeEventListener('click', onOverlayClick);
    openPanelEl = null;
    if (lastFocused) lastFocused.focus();
  }

  var panelProduct = document.getElementById('panel-product');
  var panelCart = document.getElementById('panel-cart');
  var panelCheckout = document.getElementById('panel-checkout');

  [panelProduct, panelCart, panelCheckout].forEach(function (panel) {
    if (!panel) return;
    panel.querySelectorAll('[data-panel-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closePanel(panel); });
    });
  });

  document.querySelectorAll('[data-cart-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openPanel(panelCart); });
  });

  /* ---------- Render: catálogo ---------- */
  var CATEGORY_LABELS = { all: 'Todos', blends: 'Blends', 'origen-unico': 'Origen único', microlotes: 'Microlotes' };

  function weightOptionsMarkup(product, name) {
    return product.weights.map(function (w, i) {
      var id = name + '-' + product.id + '-' + i;
      return '' +
        '<input type="radio" name="' + name + '-' + product.id + '" id="' + id + '" value="' + w.label + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<label for="' + id + '">' + w.label + ' — ' + fmt(w.price) + '</label>';
    }).join('');
  }

  function productMediaMarkup(product) {
    var inner = product.image
      ? '<div class="photo"><img src="' + product.image + '" alt="Bolsa de café BRUMA ' + product.name + '" loading="lazy"></div>'
      : '<div class="placeholder"><p class="t-label placeholder__label">Imagen: ' + product.name + ' — pendiente</p></div>';
    return '' +
      '<button type="button" class="shop-item__media media-zoom" data-open-detail="' + product.id + '" aria-label="Ver detalle de ' + product.name + '">' +
        inner +
      '</button>';
  }

  function renderFeatured() {
    var slot = document.getElementById('featured-slot');
    if (!slot) return;
    var product = BRUMA_PRODUCTS.filter(function (p) { return p.featured; })[0];
    if (!product) return;
    slot.innerHTML = '' +
      '<div class="feature-block">' +
        productMediaMarkup(product) +
        '<div class="feature-block__body">' +
          '<span class="t-label section__kicker">Producto destacado</span>' +
          '<button type="button" class="shop-item__name-btn" data-open-detail="' + product.id + '">' +
            '<h3 class="t-display" style="margin:0;">' + product.name + '</h3>' +
          '</button>' +
          '<p class="t-body-lg t-muted">' + product.description + '</p>' +
          '<dl class="shop-item__facts">' +
            '<div><dt class="t-label">Origen</dt><dd class="t-body-md">' + product.origin + '</dd></div>' +
            '<div><dt class="t-label">Proceso</dt><dd class="t-body-md">' + product.process + '</dd></div>' +
            '<div><dt class="t-label">Notas de cata</dt><dd class="t-body-md">' + product.notes + '</dd></div>' +
            '<div><dt class="t-label">Perfil</dt><dd class="t-body-md">' + product.profile + '</dd></div>' +
          '</dl>' +
          '<form class="shop-item__form" data-add-form="' + product.id + '">' +
            '<div class="option-list" role="radiogroup" aria-label="Formato">' + weightOptionsMarkup(product, 'weight') + '</div>' +
            '<button type="submit" class="btn btn--primary">Añadir a la cesta</button>' +
          '</form>' +
        '</div>' +
      '</div>';
  }

  function renderCatalogList(filter) {
    var list = document.getElementById('catalog-list');
    if (!list) return;
    var items = BRUMA_PRODUCTS.filter(function (p) { return !p.featured; });
    if (filter && filter !== 'all') {
      items = items.filter(function (p) { return p.category === filter; });
    }
    list.innerHTML = items.map(function (product, i) {
      var reverse = i % 2 === 1 ? ' feature-block--reverse' : '';
      return '' +
        '<div class="feature-block' + reverse + ' shop-item">' +
          productMediaMarkup(product) +
          '<div class="feature-block__body">' +
            '<span class="t-label section__kicker">' + product.categoryLabel + ' · ' + product.origin + '</span>' +
            '<button type="button" class="shop-item__name-btn" data-open-detail="' + product.id + '">' +
              '<h3 class="t-headline" style="margin:0;">' + product.name + '</h3>' +
            '</button>' +
            '<p class="t-body-md t-muted">' + product.notes + '</p>' +
            '<form class="shop-item__form" data-add-form="' + product.id + '">' +
              '<span class="menu-item__price" style="display:block;">' + fmt(product.weights[0].price) + ' · ' + product.weights[0].label + '</span>' +
              '<button type="submit" class="btn btn--secondary">Añadir a la cesta</button>' +
            '</form>' +
          '</div>' +
        '</div>';
    }).join('') || '<p class="t-body-md t-muted">No hay cafés en esta categoría por ahora.</p>';
  }

  function currentFilter() {
    var active = document.querySelector('[data-filters] [aria-pressed="true"]');
    return active ? active.getAttribute('data-filter') : 'all';
  }

  var filtersEl = document.querySelector('[data-filters]');
  if (filtersEl) {
    filtersEl.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-filter]');
      if (!btn) return;
      filtersEl.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      renderCatalogList(btn.getAttribute('data-filter'));
      bindCatalogEvents();
    });
  }

  /* Delegación de eventos: abrir detalle y enviar formularios de "añadir" */
  document.addEventListener('click', function (event) {
    var opener = event.target.closest('[data-open-detail]');
    if (opener) {
      renderProductDetail(opener.getAttribute('data-open-detail'));
      openPanel(panelProduct);
    }
  });
  function bindCatalogEvents() {
    document.querySelectorAll('[data-add-form]').forEach(function (form) {
      if (form.dataset.bound) return;
      form.dataset.bound = 'true';
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var id = form.getAttribute('data-add-form');
        var checked = form.querySelector('input[type="radio"]:checked');
        var weightLabel = checked ? checked.value : findProduct(id).weights[0].label;
        addToCart(id, weightLabel, 1);
      });
    });
  }

  /* ---------- Render: detalle de producto ---------- */
  function renderProductDetail(id) {
    var product = findProduct(id);
    var body = document.getElementById('panel-product-body');
    if (!product || !body) return;
    var detailMedia = product.image
      ? '<div class="photo" style="--ratio:4/5;"><img src="' + product.image + '" alt="Bolsa de café BRUMA ' + product.name + '" loading="lazy"></div>'
      : '<div class="placeholder" style="--ratio:4/5;"><p class="t-label placeholder__label">Imagen: ' + product.name + ' — pendiente</p></div>';
    body.innerHTML = '' +
      detailMedia +
      '<span class="t-label section__kicker" style="margin-top:24px;">' + product.categoryLabel + '</span>' +
      '<h2 class="t-display" style="margin:0 0 12px;">' + product.name + '</h2>' +
      '<p class="t-body-lg t-muted">' + product.description + '</p>' +
      '<dl class="shop-item__facts">' +
        '<div><dt class="t-label">Origen</dt><dd class="t-body-md">' + product.origin + '</dd></div>' +
        '<div><dt class="t-label">Proceso</dt><dd class="t-body-md">' + product.process + '</dd></div>' +
        '<div><dt class="t-label">Notas de cata</dt><dd class="t-body-md">' + product.notes + '</dd></div>' +
        '<div><dt class="t-label">Perfil de tueste</dt><dd class="t-body-md">' + product.profile + '</dd></div>' +
      '</dl>' +
      '<form class="shop-item__form shop-item__form--detail" data-detail-form="' + product.id + '">' +
        '<div>' +
          '<span class="t-label">Formato</span>' +
          '<div class="option-list" role="radiogroup" aria-label="Formato">' + weightOptionsMarkup(product, 'dweight') + '</div>' +
        '</div>' +
        '<div>' +
          '<span class="t-label" id="qty-label-' + product.id + '">Cantidad</span>' +
          '<div class="qty-stepper" role="group" aria-labelledby="qty-label-' + product.id + '">' +
            '<button type="button" class="qty-stepper__btn" data-qty-decrease aria-label="Reducir cantidad">−</button>' +
            '<span class="qty-stepper__value" data-qty-value>1</span>' +
            '<button type="button" class="qty-stepper__btn" data-qty-increase aria-label="Aumentar cantidad">+</button>' +
          '</div>' +
        '</div>' +
        '<button type="submit" class="btn btn--primary">Añadir a la cesta</button>' +
      '</form>';

    var qtyValueEl = body.querySelector('[data-qty-value]');
    var qty = 1;
    body.querySelector('[data-qty-decrease]').addEventListener('click', function () {
      qty = Math.max(1, qty - 1);
      qtyValueEl.textContent = qty;
    });
    body.querySelector('[data-qty-increase]').addEventListener('click', function () {
      qty = qty + 1;
      qtyValueEl.textContent = qty;
    });
    body.querySelector('[data-detail-form]').addEventListener('submit', function (event) {
      event.preventDefault();
      var checked = body.querySelector('input[type="radio"]:checked');
      var weightLabel = checked ? checked.value : product.weights[0].label;
      addToCart(product.id, weightLabel, qty);
    });
  }

  /* ---------- Render: carrito (mini-cart / cesta) ---------- */
  function renderCartPanel() {
    var body = document.getElementById('panel-cart-body');
    var footer = document.getElementById('panel-cart-footer');
    if (!body || !footer) return;
    var cart = getCart();

    if (!cart.length) {
      body.innerHTML = '<p class="t-body-md t-muted">Tu cesta está vacía todavía.</p>';
      footer.innerHTML = '<button type="button" class="btn btn--secondary" data-panel-close>Seguir viendo el café</button>';
      bindPanelCloseButtons(footer);
      return;
    }

    body.innerHTML = cart.map(function (line, index) {
      var product = findProduct(line.productId);
      if (!product) return '';
      var weight = findWeight(product, line.weightLabel);
      var lineMedia = product.image
        ? '<div class="photo" style="--ratio:1/1;"><img src="' + product.image + '" alt="" loading="lazy"></div>'
        : '<div class="placeholder" style="--ratio:1/1;"><span class="t-label placeholder__label">' + product.name.slice(0, 1) + '</span></div>';
      return '' +
        '<div class="cart-line">' +
          '<div class="cart-line__media">' + lineMedia + '</div>' +
          '<div class="cart-line__info">' +
            '<span class="t-body-md">' + product.name + '</span>' +
            '<span class="t-label t-muted">' + weight.label + '</span>' +
            '<div class="qty-stepper qty-stepper--sm" role="group" aria-label="Cantidad de ' + product.name + '">' +
              '<button type="button" class="qty-stepper__btn" data-line-decrease="' + index + '" aria-label="Reducir cantidad de ' + product.name + '">−</button>' +
              '<span class="qty-stepper__value">' + line.qty + '</span>' +
              '<button type="button" class="qty-stepper__btn" data-line-increase="' + index + '" aria-label="Aumentar cantidad de ' + product.name + '">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-line__end">' +
            '<span class="menu-item__price">' + fmt(weight.price * line.qty) + '</span>' +
            '<button type="button" class="cart-line__remove link-underline t-label" data-line-remove="' + index + '">Eliminar</button>' +
          '</div>' +
        '</div>';
    }).join('');

    var totals = computeTotals(cart);
    var promoBlock = '' +
      '<form class="promo-form" data-promo-form>' +
        '<label class="t-label" for="promo-input">Código promocional</label>' +
        '<div class="promo-form__row">' +
          '<input type="text" id="promo-input" name="promo" placeholder="BRUMA10" autocomplete="off">' +
          '<button type="submit" class="btn btn--secondary">Aplicar</button>' +
        '</div>' +
        (totals.promo ? '<p class="t-label" style="color:var(--color-coffee);margin-top:8px;">Código ' + totals.promo + ' aplicado: -10%</p>' : '') +
      '</form>';

    footer.innerHTML = '' +
      promoBlock +
      '<div class="cart-totals">' +
        '<div class="cart-totals__row"><span>Subtotal</span><span>' + fmt(totals.subtotal) + '</span></div>' +
        (totals.discount > 0 ? '<div class="cart-totals__row"><span>Descuento</span><span>−' + fmt(totals.discount) + '</span></div>' : '') +
        '<div class="cart-totals__row"><span>Envío</span><span>' + (totals.shipping === 0 ? 'Gratis' : fmt(totals.shipping)) + '</span></div>' +
        '<div class="cart-totals__row cart-totals__row--total"><span>Total</span><span>' + fmt(totals.total) + '</span></div>' +
        (totals.shipping > 0 ? '<p class="t-label t-muted">A ' + fmt(FREE_SHIPPING_THRESHOLD - (totals.subtotal - totals.discount)) + ' del envío gratis.</p>' : '') +
      '</div>' +
      '<button type="button" class="btn btn--primary" data-go-checkout>Finalizar compra</button>' +
      '<button type="button" class="link-underline t-label" data-clear-cart style="align-self:center;">Vaciar cesta</button>';

    body.querySelectorAll('[data-line-decrease]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = Number(btn.getAttribute('data-line-decrease'));
        setLineQty(i, getCart()[i].qty - 1);
      });
    });
    body.querySelectorAll('[data-line-increase]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = Number(btn.getAttribute('data-line-increase'));
        setLineQty(i, getCart()[i].qty + 1);
      });
    });
    body.querySelectorAll('[data-line-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeLine(Number(btn.getAttribute('data-line-remove')));
      });
    });

    var promoForm = footer.querySelector('[data-promo-form]');
    if (promoForm) {
      promoForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = promoForm.querySelector('#promo-input');
        var value = (input.value || '').trim().toUpperCase();
        if (value === PROMO_CODE) {
          setPromo(PROMO_CODE);
          renderAll();
        } else {
          input.setAttribute('aria-invalid', 'true');
          input.focus();
        }
      });
    }
    var checkoutBtn = footer.querySelector('[data-go-checkout]');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function () {
        renderCheckout();
        openPanel(panelCheckout);
      });
    }
    var clearBtn = footer.querySelector('[data-clear-cart]');
    if (clearBtn) {
      clearBtn.addEventListener('click', clearCart);
    }
  }

  function bindPanelCloseButtons(container) {
    container.querySelectorAll('[data-panel-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closePanel(panelCart); });
    });
  }

  /* ---------- Render: checkout + confirmación ---------- */
  function renderCheckout() {
    var body = document.getElementById('panel-checkout-body');
    if (!body) return;
    var cart = getCart();
    var totals = computeTotals(cart);

    var summary = cart.map(function (line) {
      var product = findProduct(line.productId);
      if (!product) return '';
      var weight = findWeight(product, line.weightLabel);
      return '<div class="cart-totals__row"><span>' + product.name + ' (' + weight.label + ') × ' + line.qty + '</span><span>' + fmt(weight.price * line.qty) + '</span></div>';
    }).join('');

    body.innerHTML = '' +
      '<div class="cart-totals">' +
        summary +
        '<div class="divider" style="margin:12px 0;"></div>' +
        '<div class="cart-totals__row"><span>Subtotal</span><span>' + fmt(totals.subtotal) + '</span></div>' +
        (totals.discount > 0 ? '<div class="cart-totals__row"><span>Descuento (' + PROMO_CODE + ')</span><span>−' + fmt(totals.discount) + '</span></div>' : '') +
        '<div class="cart-totals__row"><span>Envío</span><span>' + (totals.shipping === 0 ? 'Gratis' : fmt(totals.shipping)) + '</span></div>' +
        '<div class="cart-totals__row cart-totals__row--total"><span>Total</span><span>' + fmt(totals.total) + '</span></div>' +
      '</div>' +
      '<form class="checkout-form" data-checkout-form novalidate>' +
        '<div class="field"><label for="co-name">Nombre completo</label><input type="text" id="co-name" name="name" required autocomplete="name"></div>' +
        '<div class="field"><label for="co-email">Email</label><input type="email" id="co-email" name="email" required autocomplete="email"></div>' +
        '<div class="field"><label for="co-address">Dirección de envío</label><input type="text" id="co-address" name="address" required autocomplete="street-address"></div>' +
        '<div class="checkout-form__row">' +
          '<div class="field"><label for="co-city">Ciudad</label><input type="text" id="co-city" name="city" required autocomplete="address-level2"></div>' +
          '<div class="field"><label for="co-zip">Código postal</label><input type="text" id="co-zip" name="zip" required autocomplete="postal-code" inputmode="numeric"></div>' +
        '</div>' +
        '<fieldset class="field">' +
          '<legend class="t-label">Método de pago</legend>' +
          '<div class="option-list option-list--block" role="radiogroup" aria-label="Método de pago">' +
            '<input type="radio" name="payment" id="pay-card" value="Tarjeta" checked><label for="pay-card">Tarjeta</label>' +
            '<input type="radio" name="payment" id="pay-bizum" value="Bizum"><label for="pay-bizum">Bizum</label>' +
            '<input type="radio" name="payment" id="pay-cod" value="Contra reembolso"><label for="pay-cod">Contra reembolso</label>' +
          '</div>' +
        '</fieldset>' +
        '<p class="t-label t-muted">Demo — este checkout es una simulación y no procesa pagos reales.</p>' +
        '<button type="submit" class="btn btn--primary" ' + (cart.length ? '' : 'disabled') + '>Realizar pedido</button>' +
      '</form>';

    var form = body.querySelector('[data-checkout-form]');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var orderNumber = 'BRM-' + Date.now().toString().slice(-6);
      var name = form.querySelector('#co-name').value;
      body.innerHTML = '' +
        '<div class="checkout-confirmation">' +
          '<span class="t-label section__kicker">Pedido confirmado</span>' +
          '<h2 class="t-display">Gracias por elegir BRUMA.</h2>' +
          '<p class="t-body-lg t-muted">Hemos registrado el pedido de ' + name + '. Este es un checkout simulado: no se ha realizado ningún cargo real.</p>' +
          '<p class="t-headline" style="margin-top:24px;">Nº de pedido: ' + orderNumber + '</p>' +
          '<button type="button" class="btn btn--primary" data-confirm-close style="margin-top:32px;">Volver a la tienda</button>' +
        '</div>';
      clearCart();
      body.querySelector('[data-confirm-close]').addEventListener('click', function () {
        closePanel(panelCheckout);
      });
    });
  }

  /* ---------- Badge del carrito en la cabecera ---------- */
  function renderBadge() {
    var totals = computeTotals(getCart());
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = String(totals.itemCount);
      el.hidden = totals.itemCount === 0;
    });
  }

  function renderAll() {
    renderBadge();
    renderCartPanel();
  }

  /* ---------- Inicio ---------- */
  renderFeatured();
  renderCatalogList('all');
  bindCatalogEvents();
  renderAll();
})();
