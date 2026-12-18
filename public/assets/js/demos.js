// Each demo loads its own products from assets/data before this script.
// Orders and reservations are local simulations. Nothing leaves the browser.
const find = (selector) => document.querySelector(selector);
const findAll = (selector) => [...document.querySelectorAll(selector)];
const restaurant = document.body.classList.contains("restaurant");
const market = document.body.classList.contains("market");
const dialog = find("dialog");
const panel = find("#panel");
const filters = findAll(".tabs button");
const quantities = products.map(() => 0);

function toggleNavigation(open) {
  find("nav").classList.toggle("open", open);
  find(".toggle").setAttribute("aria-expanded", String(open));
}
find(".toggle").onclick = () => toggleNavigation(!find("nav").classList.contains("open"));
find("nav").onclick = () => toggleNavigation(false);
find(".close").onclick = () => dialog.close();

// Photo positions are numbered left to right, starting at zero.
function productCard(product, index) {
  const column = product.photo % 3;
  const row = Math.floor(product.photo / 3);
  return `
    <article>
      <div class="photo" role="img" aria-label="${product.name}"
           style="--x: ${column * 50}%; --y: ${row * 50}%"></div>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="item">
        <strong>$${product.price}</strong>
        <button class="qty" data-add="${index}">Add to basket</button>
      </div>
    </article>`;
}

function menuRow(product) {
  return `
    <div class="item">
      <div>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
      </div>
      <strong>$${product.price}</strong>
    </div>`;
}

function showCategory(selected) {
  filters.forEach((button) =>
    button.setAttribute("aria-pressed", String(button === selected)),
  );
  const showAll = !restaurant && selected === filters[0];
  const category = selected.textContent.trim();
  find("#items").innerHTML = products
    .map((product, index) => {
      if (!showAll && product.category !== category) return "";
      return restaurant ? menuRow(product) : productCard(product, index);
    })
    .join("");
  if (!restaurant) updateBasketButtons();
}

filters.forEach((button) => (button.onclick = () => showCategory(button)));
if (market)
  find("#shortcut").onclick = () =>
    showCategory(filters.find((button) => button.textContent.trim() === "Boxes"));

function updateBasketButtons() {
  const total = quantities.reduce((sum, count) => sum + count, 0);
  find(".float").hidden = total === 0;
  findAll(".action").forEach((button) => (button.textContent = `Basket (${total})`));
  findAll("[data-add]").forEach((button) => {
    const count = quantities[button.dataset.add];
    button.textContent = count ? `Add another (${count})` : "Add to basket";
  });
}

find("#items").onclick = (event) => {
  const index = event.target.dataset.add;
  if (index === undefined) return;
  quantities[index]++;
  updateBasketButtons();
};

function showBasket() {
  const rows = [];
  let total = 0;
  quantities.forEach((count, index) => {
    if (!count) return;
    const { name, price } = products[index];
    total += count * price;
    rows.push(`
      <div class="item">
        <div>${name}<br><strong>$${count * price}</strong></div>
        <div class="controls">
          <button class="qty" data-minus="${index}" aria-label="Remove one ${name}">−</button>
          ${count}
          <button class="qty" data-plus="${index}" aria-label="Add one ${name}">+</button>
        </div>
      </div>`);
  });
  panel.innerHTML = '<h2 id="heading">Your basket</h2>';
  if (!rows.length) {
    panel.innerHTML +=
      '<p>Your basket is empty.</p><a href="#shop" id="browse" class="btn">Start shopping</a>';
    find("#browse").onclick = () => dialog.close();
    return;
  }
  panel.innerHTML += `
    ${rows.join("")}
    <p><b>Pickup total &nbsp; $${total}</b></p>
    <button class="btn" id="next">Choose pickup time</button>`;
  find("#next").onclick = () => showSchedule(total);
}

panel.addEventListener("click", (event) => {
  const { minus, plus } = event.target.dataset;
  if (minus === undefined && plus === undefined) return;
  quantities[minus ?? plus] += minus !== undefined ? -1 : 1;
  updateBasketButtons();
  showBasket();
});

function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function showSchedule(total) {
  const earliest = tomorrow();
  const times = restaurant
    ? ["5:00 pm", "6:00 pm", "7:00 pm", "8:00 pm", "9:00 pm"]
    : market
      ? ["9:00 am", "11:00 am", "1:00 pm", "3:00 pm", "5:00 pm"]
      : ["8:00 am", "9:00 am", "10:00 am", "11:00 am", "12:00 pm"];
  const guestPicker = `
    <label>Guests
      <select name="guests">
        ${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}
      </select>
    </label>`;
  panel.innerHTML = `
    <h2 id="heading">${restaurant ? "Reserve a table" : "Pickup · $" + total}</h2>
    <p>Portfolio preview only. No real ${restaurant ? "reservation" : "order"} will be placed.</p>
    <form>
      <label>Date<input name="day" type="date" required min="${earliest}" value="${earliest}"></label>
      ${restaurant ? guestPicker : ""}
      <label>Time
        <select name="time">${times.map((time) => `<option>${time}</option>`).join("")}</select>
      </label>
      <button class="btn">Confirm demo ${restaurant ? "reservation" : "pickup"}</button>
    </form>`;
  find("form").onsubmit = (event) => {
    event.preventDefault();
    const fields = event.target.elements;
    const summary = restaurant
      ? "Table for " + fields.guests.value
      : "Pickup for $" + total;
    const message = `${summary} on ${fields.day.value} at ${fields.time.value}`;
    panel.innerHTML = `
      <h2 id="heading">Demo complete</h2>
      <p></p>
      <p>This was a simulation. Nothing was booked or charged.</p>`;
    find("#panel p").textContent = message;
    if (!restaurant) {
      quantities.fill(0);
      updateBasketButtons();
    }
  };
}

findAll(".action").forEach(
  (button) =>
    (button.onclick = () => {
      toggleNavigation(false);
      if (restaurant) showSchedule();
      else showBasket();
      dialog.showModal();
    }),
);
showCategory(filters[0]);
