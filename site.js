const searchForm = document.querySelector(".search-container");
const searchInputs = [
  document.querySelector("#artwork-search"),
  document.querySelector("#artwork-section-search"),
];
const categoryFilter = document.querySelector("#category-filter");
const sortSelect = document.querySelector("#sort-artworks");
const productGrid = document.querySelector(".product-grid");
const artworkCount = document.querySelector("#artwork-count");
const emptyResults = document.querySelector(".empty-results");
const artworkDialog = document.querySelector(".artwork-dialog");
const closeDialogButton = document.querySelector(".dialog-close");
const cartButton = document.querySelector(".cart-button");
const cartBadge = document.querySelector(".cart-badge");
const cartDialog = document.querySelector(".cart-dialog");
const cartItems = document.querySelector(".cart-items");
const cartTotal = document.querySelector(".cart-total");
const cartCloseButton = document.querySelector(".cart-close");
const checkoutDialog = document.querySelector(".checkout-dialog");
const checkoutNotice = document.querySelector(".checkout-notice");
const checkoutItems = document.querySelector(".checkout-items");
const checkoutTotal = document.querySelector(".checkout-total");
const checkoutForm = document.querySelector(".checkout-form");
const checkoutStatus = document.querySelector(".checkout-status");
const cart = [];
const productRowHeadings = [...productGrid.querySelectorAll(".product-row-heading")];
const productRows = [];
let currentProductRow = [];

for (const child of productGrid.children) {
  if (child.matches(".product-row-heading")) {
    if (currentProductRow.length > 0) {
      productRows.push(currentProductRow);
    }
    currentProductRow = [];
  } else if (child.matches(".product-card")) {
    currentProductRow.push(child);
  }
}
productRows.push(currentProductRow);

const originalCards = [...productGrid.querySelectorAll(".product-card")];

originalCards.forEach((card, index) => {
  card.dataset.originalOrder = index;
});

function updateArtworks() {
  const query = searchInputs[0].value.trim().toLocaleLowerCase();
  const category = categoryFilter.value;
  const sort = sortSelect.value;
  let visibleCount = 0;

  originalCards.forEach((card, index) => {
    const wasHidden = card.hidden;
    const cardText = card.textContent.toLocaleLowerCase();
    const cardCategory = card.querySelector(".product-category").textContent.trim().toLocaleLowerCase();
    const matches = cardText.includes(query)
      && (category === "all" || cardCategory === category);

    card.hidden = !matches;
    if (matches) {
      visibleCount += 1;
      if (wasHidden) {
        card.style.setProperty("--card-index", index);
        card.classList.remove("is-entering");
        void card.offsetWidth;
        card.classList.add("is-entering");
      }
    }
  });

  const compareCards = (first, second) => {
    if (sort === "name") {
      return first.querySelector("h3").textContent.localeCompare(second.querySelector("h3").textContent);
    }

    if (sort === "price-low" || sort === "price-high") {
      const priceDifference = Number(first.dataset.price) - Number(second.dataset.price);
      return sort === "price-low" ? priceDifference : -priceDifference;
    }
    return Number(first.dataset.originalOrder) - Number(second.dataset.originalOrder);
  };
  productRows.forEach((row, index) => {
    const sortedCards = [...row].sort(compareCards);
    const nextHeading = productRowHeadings[index + 1];
    sortedCards.forEach((card) => {
      if (nextHeading) {
        productGrid.insertBefore(card, nextHeading);
      } else {
        productGrid.append(card);
      }
    });
  });
  productRowHeadings.slice(1).forEach((heading, index) => {
    heading.hidden = productRows[index + 1].every((card) => card.hidden);
  });
  artworkCount.textContent = `${visibleCount} ${visibleCount === 1 ? "artwork" : "artworks"}`;
  if (emptyResults) emptyResults.hidden = visibleCount > 0;
}

productGrid.addEventListener("animationend", (event) => {
  if (event.animationName === "cardEnter") {
    event.target.classList.remove("is-entering");
  }
});

function openPreview(image, card) {
  const title = card ? card.querySelector("h3").textContent.trim() : "Featured artwork";
  const description = card
    ? card.querySelector(".product-description").textContent.trim()
    : "Featured digital artwork from the Creative-Archives collection.";
  const category = card
    ? card.querySelector(".product-category").textContent.trim()
    : "FEATURED ARTWORK";
  const price = card ? card.querySelector(".product-bottom strong").textContent.trim() : "";
  const dialogImage = artworkDialog.querySelector(".dialog-art");
  const dialogMeta = artworkDialog.querySelector(".dialog-meta");
  const dialogCartButton = artworkDialog.querySelector(".dialog-inquiry");

  artworkDialog.querySelector("#preview-title").textContent = title;
  artworkDialog.querySelector(".dialog-description").textContent = description;
  artworkDialog.querySelector(".product-category").textContent = category;
  artworkDialog.querySelector(".dialog-price").textContent = price;
  artworkDialog.querySelector(".dialog-price").hidden = !price;
  dialogCartButton.hidden = !card;
  dialogCartButton.dataset.title = title;
  dialogCartButton.dataset.price = card ? String(card.dataset.price) : "";
  dialogMeta.replaceChildren();
  if (card) {
    card.querySelectorAll(".product-meta > div").forEach((row) => {
      const copy = row.cloneNode(true);
      dialogMeta.append(copy);
    });
  }
  dialogImage.src = image.currentSrc || image.src;
  dialogImage.alt = image.alt;
  artworkDialog.showModal();
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateArtworks();
  document.querySelector("#products").scrollIntoView({ behavior: "auto" });
});

const backspaceScrollPositions = new WeakMap();

searchInputs.forEach((input) => {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Backspace") {
      backspaceScrollPositions.set(input, window.scrollY);
    }
  });

  input.addEventListener("input", () => {
    const scrollPosition = backspaceScrollPositions.get(input) ?? window.scrollY;
    backspaceScrollPositions.delete(input);
    const query = input.value;
    searchInputs.forEach((searchInput) => {
      if (searchInput !== input) searchInput.value = query;
    });
    updateArtworks();
    requestAnimationFrame(() => {
      window.scrollTo({ top: scrollPosition, left: window.scrollX, behavior: "instant" });
    });
  });
});
categoryFilter.addEventListener("change", updateArtworks);
sortSelect.addEventListener("change", updateArtworks);

productGrid.addEventListener("click", (event) => {
  const imageFrame = event.target.closest(".product-image");
  if (!imageFrame) return;
  openPreview(imageFrame.querySelector("img"), imageFrame.closest(".product-card"));
});

productGrid.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".product-image")) {
    event.preventDefault();
    openPreview(event.target.querySelector("img"), event.target.closest(".product-card"));
  }
});

document.querySelector(".hero-art").addEventListener("click", (event) => {
  openPreview(event.currentTarget, null);
});
document.querySelector(".hero-art").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openPreview(event.currentTarget, null);
  }
});

closeDialogButton.addEventListener("click", () => artworkDialog.close());
artworkDialog.addEventListener("click", (event) => {
  if (event.target === artworkDialog) artworkDialog.close();
});

function formatPesos(amount) {
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function renderCart() {
  cartItems.replaceChildren();

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "Your cart is empty.";
    cartItems.append(emptyMessage);
  } else {
    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const details = document.createElement("div");
      const title = document.createElement("strong");
      const price = document.createElement("span");
      title.textContent = item.title;
      price.textContent = formatPesos(item.price);
      details.append(title, price);

      const removeButton = document.createElement("button");
      removeButton.className = "cart-remove";
      removeButton.type = "button";
      removeButton.textContent = "Remove";
      removeButton.setAttribute("aria-label", `Remove ${item.title} from cart`);
      removeButton.addEventListener("click", () => {
        cart.splice(index, 1);
        renderCart();
      });

      row.append(details, removeButton);
      cartItems.append(row);
    });
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartBadge.textContent = String(cart.length);
  cartBadge.hidden = cart.length === 0;
  cartTotal.textContent = formatPesos(total);
}

function renderCheckoutSummary() {
  checkoutItems.replaceChildren();
  cart.forEach((item) => {
    const row = document.createElement("p");
    row.className = "checkout-summary-item";
    const title = document.createElement("span");
    const price = document.createElement("strong");
    title.textContent = item.title;
    price.textContent = formatPesos(item.price);
    row.append(title, price);
    checkoutItems.append(row);
  });
  checkoutTotal.textContent = formatPesos(cart.reduce((sum, item) => sum + item.price, 0));
}

function addToCart(button) {
  const title = button.dataset.title;
  const price = Number(button.dataset.price);
  if (!title || !Number.isFinite(price)) return;

  cart.push({ title, price });
  renderCart();
  cartButton.classList.remove("cart-added");
  void cartButton.offsetWidth;
  cartButton.classList.add("cart-added");
}

document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => addToCart(button));
});

cartButton.addEventListener("click", () => cartDialog.showModal());
cartCloseButton.addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (cart.length === 0) {
    checkoutNotice.textContent = "Your cart is empty. Add an artwork before checking out.";
    checkoutNotice.hidden = false;
    return;
  }

  checkoutNotice.hidden = true;
  renderCheckoutSummary();
  cartDialog.close();
  checkoutDialog.showModal();
});

document.querySelector(".checkout-close").addEventListener("click", () => checkoutDialog.close());
document.querySelector(".checkout-back").addEventListener("click", () => {
  checkoutDialog.close();
  cartDialog.showModal();
});
checkoutDialog.addEventListener("click", (event) => {
  if (event.target === checkoutDialog) checkoutDialog.close();
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.length === 0) {
    checkoutDialog.close();
    return;
  }

  checkoutStatus.textContent = "Email checkout is unavailable. Your order has not been submitted.";
  checkoutStatus.hidden = false;
});

const bookingDialog = document.querySelector(".booking-dialog");
const bookingForm = document.querySelector(".booking-form");
const bookingStatus = document.querySelector(".booking-status");
const bookingEmailFallback = document.querySelector(".booking-email-fallback");

document.querySelector(".booking-button").addEventListener("click", () => {
  bookingDialog.showModal();
});
document.querySelector(".booking-close").addEventListener("click", () => bookingDialog.close());
bookingDialog.addEventListener("click", (event) => {
  if (event.target === bookingDialog) bookingDialog.close();
});
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bookingForm.checkValidity()) {
    bookingForm.reportValidity();
    return;
  }

  const formData = new FormData(bookingForm);
  const name = String(formData.get("name")).trim();
  const email = String(formData.get("email")).trim();
  const session = String(formData.get("session"));
  const date = String(formData.get("date") || "Flexible");
  const details = String(formData.get("details")).trim();
  const subject = `Photography booking request - ${session}`;
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Session type: ${session}`,
    `Preferred date: ${date}`,
    "",
    details,
  ].join("\n");
  const emailUrl = `mailto:creativearchives@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  bookingStatus.textContent = "Your email app should open with this request. Review it there and send it to confirm your inquiry.";
  bookingStatus.hidden = false;
  bookingEmailFallback.href = emailUrl;
  bookingEmailFallback.hidden = false;
  window.location.href = emailUrl;
});

const elishaBookingDialog = document.querySelector(".elisha-booking-dialog");
const elishaBookingForm = document.querySelector(".elisha-booking-form");
const elishaBookingStatus = document.querySelector(".elisha-booking-status");
const elishaBookingEmailFallback = document.querySelector(".elisha-booking-email-fallback");

document.querySelector(".elisha-booking-button").addEventListener("click", () => {
  elishaBookingDialog.showModal();
});
document.querySelector(".elisha-booking-close").addEventListener("click", () => elishaBookingDialog.close());
elishaBookingDialog.addEventListener("click", (event) => {
  if (event.target === elishaBookingDialog) elishaBookingDialog.close();
});
elishaBookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!elishaBookingForm.checkValidity()) {
    elishaBookingForm.reportValidity();
    return;
  }

  const formData = new FormData(elishaBookingForm);
  const name = String(formData.get("name")).trim();
  const email = String(formData.get("email")).trim();
  const service = String(formData.get("service"));
  const date = String(formData.get("date"));
  const guests = String(formData.get("guests") || "Not specified");
  const details = String(formData.get("details")).trim();
  const subject = `Elisha booking inquiry - ${service}`;
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Service: ${service}`,
    `Event or delivery date: ${date}`,
    `Approximate guest count: ${guests}`,
    "",
    details,
  ].join("\n");
  const emailUrl = `mailto:creativearchives@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  elishaBookingStatus.textContent = "Your email app should open with this request. Review it there and send it to confirm your inquiry.";
  elishaBookingStatus.hidden = false;
  elishaBookingEmailFallback.href = emailUrl;
  elishaBookingEmailFallback.hidden = false;
  window.location.href = emailUrl;
});



renderCart();
updateArtworks();

const contactForm = document.querySelector(".contact-section .contact-form");
if (contactForm) {
  const contactError = contactForm.querySelector(".contact-form-error");

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    contactError.textContent = "";

    if (!contactForm.checkValidity()) {
      contactError.textContent = "Please complete all required fields and choose an artist.";
      contactForm.reportValidity();
      return;
    }

    const formData = new FormData(contactForm);
    const firstName = formData.get("firstName").trim();
    const artist = formData.get("artist");
    contactError.textContent = `Thank you, ${firstName}! Your message for ${artist} has been prepared.`;
    contactForm.reset();
  });
}