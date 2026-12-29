(() => {
  const storageKey = "aurorabike-cart";
  const whatsappNumber = "358449792330";
  const localeStrings = {
    en: {
      cart: "Cart",
      addToCart: "Add to cart",
      added: "Added",
      cartTitle: "Your cart",
      cartIntro: "Review your bicycles and parts before contacting us to arrange payment.",
      checkout: "Checkout",
      emptyTitle: "Your cart is empty",
      emptyMessage: "Browse our used bikes and parts, then add items to your cart.",
      browseBikes: "Browse bikes",
      browseParts: "Browse parts",
      itemsTitle: "Items",
      summaryTitle: "Order summary",
      subtotal: "Subtotal",
      paymentNote: "No payment is taken on this website. We will confirm availability, delivery or pickup, and payment method with you on WhatsApp.",
      nameLabel: "Name (optional)",
      contactLabel: "Email or phone (optional)",
      noteLabel: "Delivery or order note (optional)",
      whatsappButton: "Continue with WhatsApp",
      continueShopping: "Continue shopping",
      remove: "Remove",
      decrease: "Decrease quantity",
      increase: "Increase quantity",
      unavailable: "This item is no longer listed. Please remove it from your cart.",
      storageError: "Your cart could not be saved in this browser. Check your browser storage settings and try again.",
      orderIntro: "Hello, I would like to order:",
      orderTotal: "Estimated total",
      orderFooter: "Please confirm availability, delivery or pickup, and how I can pay. I understand this message is an order request, not a payment confirmation.",
      quantity: "Qty",
      customerName: "Name",
      customerContact: "Contact",
      orderNote: "Note"
    },
    fi: {
      cart: "Ostoskori",
      addToCart: "Lisää ostoskoriin",
      added: "Lisätty",
      cartTitle: "Ostoskori",
      cartIntro: "Tarkista pyörät ja osat ennen kuin sovit maksusta kanssamme.",
      checkout: "Kassa",
      emptyTitle: "Ostoskori on tyhjä",
      emptyMessage: "Tutustu käytettyihin pyöriin ja osiin ja lisää tuotteita ostoskoriin.",
      browseBikes: "Selaa pyöriä",
      browseParts: "Selaa osia",
      itemsTitle: "Tuotteet",
      summaryTitle: "Tilauksen yhteenveto",
      subtotal: "Välisummaa",
      paymentNote: "Tällä sivustolla ei käsitellä maksuja. Vahvistamme saatavuuden, toimituksen tai noudon ja maksutavan WhatsAppissa.",
      nameLabel: "Nimi (valinnainen)",
      contactLabel: "Sähköposti tai puhelin (valinnainen)",
      noteLabel: "Toimitus- tai tilaushuomio (valinnainen)",
      whatsappButton: "Jatka WhatsAppiin",
      continueShopping: "Jatka ostoksia",
      remove: "Poista",
      decrease: "Vähennä määrää",
      increase: "Lisää määrää",
      storageError: "Ostoskoria ei voitu tallentaa selaimeen. Tarkista selaimen tallennusasetukset ja yritä uudelleen.",
      orderIntro: "Hei, haluaisin tilata:",
      orderTotal: "Arvioitu yhteensä",
      orderFooter: "Vahvistattehan saatavuuden, toimituksen tai noudon ja maksutavan. Ymmärrän, että tämä on tilauspyyntö eikä maksuvahvistus.",
      quantity: "Määrä",
      customerName: "Nimi",
      customerContact: "Yhteystieto",
      orderNote: "Huomio"
    },
    zh: {
      cart: "购物车",
      addToCart: "加入购物车",
      added: "已添加",
      cartTitle: "购物车",
      cartIntro: "请核对自行车和配件，然后联系客服确认订单及付款方式。",
      checkout: "结账",
      emptyTitle: "购物车是空的",
      emptyMessage: "浏览二手自行车和配件，并将商品加入购物车。",
      browseBikes: "选购自行车",
      browseParts: "选购配件",
      itemsTitle: "商品",
      summaryTitle: "订单摘要",
      subtotal: "小计",
      paymentNote: "本网站不会收取款项。客服会通过 WhatsApp 确认库存、配送或自取方式及付款方式。",
      nameLabel: "姓名（选填）",
      contactLabel: "邮箱或电话（选填）",
      noteLabel: "配送或订单备注（选填）",
      whatsappButton: "继续使用 WhatsApp",
      continueShopping: "继续购物",
      remove: "移除",
      decrease: "减少数量",
      increase: "增加数量",
      storageError: "无法在此浏览器中保存购物车。请检查浏览器存储设置后重试。",
      orderIntro: "你好，我想订购以下商品：",
      orderTotal: "预估总价",
      orderFooter: "请确认库存、配送或自取方式以及付款方式。此消息仅为订单请求，不代表付款已完成。",
      quantity: "数量",
      customerName: "姓名",
      customerContact: "联系方式",
      orderNote: "备注"
    }
  };

  function getLanguage() {
    const language = document.documentElement.lang.slice(0, 2);
    return localeStrings[language] ? language : "en";
  }

  function text(key) {
    return localeStrings[getLanguage()][key] || localeStrings.en[key];
  }

  function readCart() {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new TypeError("Saved cart is not an array.");
      return parsed.filter((item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        (item.kind === "part" || item.kind === "bike")
      );
    } catch (error) {
      console.warn("Could not read the saved shopping cart.", error);
      return [];
    }
  }

  function saveCart(cart) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(cart));
      window.dispatchEvent(new Event("aurorabike-cart-change"));
      return true;
    } catch (error) {
      console.error("Could not save the shopping cart.", error);
      window.alert(text("storageError"));
      return false;
    }
  }

  function formatPrice(price) {
    return new Intl.NumberFormat(getLanguage() === "zh" ? "zh-FI" : getLanguage() === "fi" ? "fi-FI" : "en-FI", {
      style: "currency",
      currency: "EUR"
    }).format(price);
  }

  function updateCartLink() {
    const link = document.querySelector(".store-cart-link");
    if (!link) return;
    const count = readCart().reduce((total, item) => total + item.quantity, 0);
    link.querySelector(".store-cart-label").textContent = text("cart");
    link.querySelector(".store-cart-count").textContent = String(count);
    link.setAttribute("aria-label", `${text("cart")}, ${count}`);
  }

  function addProduct(product, button) {
    const cart = readCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      if (product.kind === "part") existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    if (!saveCart(cart)) return;
    button.textContent = text("added");
    window.setTimeout(() => {
      button.textContent = text("addToCart");
    }, 1200);
  }

  function createAddButton(product) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cart-add-button";
    button.textContent = text("addToCart");
    button.dataset.productName = product.name;
    button.setAttribute("aria-label", `${text("addToCart")}: ${product.name}`);
    button.addEventListener("click", () => addProduct(product, button));
    return button;
  }

  function addPartsButtons() {
    document.querySelectorAll(".parts-table tbody tr").forEach((row) => {
      if (row.querySelector(".cart-add-button")) return;
      const cells = row.querySelectorAll("td");
      if (cells.length < 3) return;
      const name = cells[1].textContent.trim();
      const price = Number(cells[2].textContent.trim().replace(",", "."));
      if (!name || !Number.isFinite(price) || price < 0) return;
      const actionCell = document.createElement("td");
      actionCell.append(createAddButton({
        id: `part:${name.toLocaleLowerCase()}`,
        name,
        price,
        kind: "part"
      }));
      row.append(actionCell);
    });
  }

  function addBikeButtons() {
    document.querySelectorAll(".used-card:not(.sold-bike)").forEach((card) => {
      const actions = card.querySelector(".used-actions");
      const heading = card.querySelector(".used-ad h2");
      const priceElement = card.querySelector(".used-ad-price");
      if (!actions || !heading || !priceElement || actions.querySelector(".cart-add-button")) return;
      const priceMatch = priceElement.textContent.match(/([0-9]+(?:[.,][0-9]{1,2})?)/);
      const price = priceMatch ? Number(priceMatch[1].replace(",", ".")) : NaN;
      if (!Number.isFinite(price) || price < 0) return;
      const name = heading.textContent.replace(/\s*\|\s*€\s*[\d.]+\s*$/, "").trim();
      const id = card.querySelector(".used-gallery")?.dataset.gallery;
      if (!name || !id) return;
      actions.prepend(createAddButton({
        id: `bike:${id}`,
        name,
        price,
        kind: "bike"
      }));
    });
  }

  function renderCart() {
    updateCartLink();
    document.querySelectorAll(".cart-add-button").forEach((button) => {
      button.textContent = text("addToCart");
      button.setAttribute("aria-label", `${text("addToCart")}: ${button.dataset.productName}`);
    });
    const page = document.querySelector("[data-cart-page]");
    if (!page) return;

    page.querySelectorAll("[data-cart-copy]").forEach((element) => {
      element.textContent = text(element.dataset.cartCopy);
    });

    const cart = readCart();
    const empty = document.getElementById("cart-empty");
    const content = document.getElementById("cart-content");
    empty.hidden = cart.length > 0;
    content.hidden = cart.length === 0;
    if (!cart.length) return;

    const items = document.getElementById("cart-items");
    items.replaceChildren();
    cart.forEach((item) => {
      const row = document.createElement("article");
      row.className = "cart-item";

      const details = document.createElement("div");
      details.className = "cart-item-details";
      const name = document.createElement("h3");
      name.textContent = item.name;
      const price = document.createElement("p");
      price.textContent = formatPrice(item.price);
      details.append(name, price);

      const controls = document.createElement("div");
      controls.className = "cart-item-controls";
      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.className = "cart-quantity-button";
      decrease.dataset.cartAction = "decrease";
      decrease.dataset.cartId = item.id;
      decrease.textContent = "-";
      decrease.setAttribute("aria-label", text("decrease"));
      const quantity = document.createElement("span");
      quantity.textContent = `${text("quantity")}: ${item.quantity}`;
      const increase = document.createElement("button");
      increase.type = "button";
      increase.className = "cart-quantity-button";
      increase.dataset.cartAction = "increase";
      increase.dataset.cartId = item.id;
      increase.textContent = "+";
      increase.setAttribute("aria-label", text("increase"));
      increase.hidden = item.kind === "bike";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "cart-remove-button";
      remove.dataset.cartAction = "remove";
      remove.dataset.cartId = item.id;
      remove.textContent = text("remove");
      controls.append(decrease, quantity, increase, remove);

      const lineTotal = document.createElement("strong");
      lineTotal.className = "cart-item-total";
      lineTotal.textContent = formatPrice(item.price * item.quantity);
      row.append(details, controls, lineTotal);
      items.append(row);
    });

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById("cart-subtotal").textContent = formatPrice(Math.round(total * 100) / 100);
  }

  function changeQuantity(id, action) {
    const cart = readCart();
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;
    if (action === "remove" || (action === "decrease" && item.quantity === 1)) {
      saveCart(cart.filter((entry) => entry.id !== id));
      return;
    }
    if (action === "increase" && item.kind === "part") item.quantity += 1;
    if (action === "decrease" && item.quantity > 1) item.quantity -= 1;
    saveCart(cart);
  }

  function sendOrder(event) {
    event.preventDefault();
    const cart = readCart();
    if (!cart.length) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const lines = [
      text("orderIntro"),
      "",
      ...cart.map((item) => `- ${item.name} x${item.quantity} — ${formatPrice(item.price * item.quantity)}`),
      "",
      `${text("orderTotal")}: ${formatPrice(cart.reduce((sum, item) => sum + item.price * item.quantity, 0))}`
    ];
    const name = String(formData.get("name") || "").trim();
    const contact = String(formData.get("contact") || "").trim();
    const note = String(formData.get("note") || "").trim();
    if (name) lines.push(`${text("customerName")}: ${name}`);
    if (contact) lines.push(`${text("customerContact")}: ${contact}`);
    if (note) lines.push(`${text("orderNote")}: ${note}`);
    lines.push("", text("orderFooter"));

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function addCartNavigation() {
    const navigation = document.querySelector(".navbar");
    const links = navigation && navigation.querySelector(".nav-links");
    if (!links || links.querySelector(".store-cart-link")) return;
    const inBlog = window.location.pathname.includes("/blog/");
    const prefix = inBlog ? "../" : "";
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = "store-cart-link";
    link.href = `${prefix}cart.html`;
    const label = document.createElement("span");
    label.className = "store-cart-label";
    label.textContent = text("cart");
    const count = document.createElement("span");
    count.className = "store-cart-count";
    count.setAttribute("aria-hidden", "true");
    link.append(label, count);
    item.append(link);
    links.append(item);
  }

  addCartNavigation();
  addPartsButtons();
  addBikeButtons();
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (button) changeQuantity(button.dataset.cartId, button.dataset.cartAction);
  });
  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) checkoutForm.addEventListener("submit", sendOrder);
  window.addEventListener("aurorabike-cart-change", renderCart);
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) renderCart();
  });
  const languageSelect = document.querySelector(".site-language-select");
  if (languageSelect) languageSelect.addEventListener("change", renderCart);
  renderCart();
})();
