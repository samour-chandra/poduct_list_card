const li = document.querySelector(".orderList");
const cardContianer = document.querySelector(".header__left");

let myData = [];
const orderArray = [];

const stateData = {
  orderList: [],
  recipes: [],
};

const state = new Proxy(stateData, {
  get: (obj, key) => obj[key],
  set: (obj, key, value) => {
    obj[key] = value;
    renderRecipes();
    return true;
  },
});

const fetchData = async function () {
  const res = await fetch("./data.json");
  const data = await res.json();
  state.recipes = data;
  myData = data;
};

function renderRecipes() {
  cardContianer.innerHTML = ""; // Clear previous cards
  state.recipes.forEach((item, i) => {
    item.id = `card${i + 1}`;
    item.amount = 1;
    const isInOrderList = state.orderList.find((el) => el.id === item.id);
    const markup = `
      <div class="card__main ${isInOrderList ? "active" : ""}" id="${item.id}">
        <img src="${item.image.desktop}" alt="food image" class="card__image" />
        <button data-product-id="${item.id}" class="card__add-btn">
          <img src="./images/icon-add-to-cart.svg" alt="icon cart" class="card__add-icon" />
          add to card
        </button>
        <div id="${item.id}" class="card__add-calc">
          <img src="./images/icon-decrement-quantity.svg" alt="" class="card__icon-decrement" />
          <span>${item.amount}</span>
          <img src="./images/icon-increment-quantity.svg" alt="" class="card__icon-increment" />
        </div>
        <div class="card__body">
          <span class="Desert__company">${item.category}</span>
          <h3 id="card10${i + 1}" class="Desert__name">${item.name}</h3>
          <span class="Desert__price">${item.price}$</span>
        </div>
      </div>
    `;
    cardContianer.insertAdjacentHTML("beforeend", markup);
  });

  cardCalcButton(); //  Attach listeners after rendering
}

li.addEventListener("click", function (e) {
  const closeBtn = e.target.closest(".orderList__close");
  if (!closeBtn) return;

  const id = closeBtn.dataset.cardId;
  const index = orderArray.findIndex((item) => item.id === id);
  if (index !== -1) orderArray.splice(index, 1);

  calculteItems(orderArray);
  document.querySelector(".order__items").textContent = orderArray.length;
  document.getElementById(`${id}`).classList.remove("visible");
  closeBtn.parentElement.remove();
});

cardContianer.addEventListener("click", function (e) {
  const cardBtn = e.target.closest(".card__add-btn");
  if (!cardBtn) return;

  const currentRecipe = findArray(cardBtn);
  const alreadyAdded = orderArray.find((item) => item.id === currentRecipe.id);
  if (alreadyAdded) return;

  orderArray.push(currentRecipe);
  addRecipe(currentRecipe);
  state.orderList = [...state.orderList, currentRecipe];
});

const addRecipe = function (recipe) {
  const html = `
    <li class="orderList__items">
      <h1 class="orderList__heading">${recipe.name}</h1>
      <span id="amount__${recipe.id}" class="orderList__qantity">${recipe.amount}X</span>
      <span class="orderList__pricePerpice">${recipe.price}$</span>
      <span id="price__${recipe.id}" class="orderList__priceTotal">${recipe.price}$</span>
      <i data-card-id="${recipe.id}" class="fa-solid fa-xmark-circle orderList__close"></i>
    </li>
  `;
  document.querySelector(".order__delevery").classList.remove("invisible");
  document.querySelector(".orderList__empty-image").style.display = "none";
  document.querySelector(".orderList__empty-text").style.display = "none";
  document.querySelector(".orderList").insertAdjacentHTML("afterbegin", html);
  document.querySelector(
    ".order__items"
  ).textContent = `(${orderArray.length})`;
  calculteItems(orderArray);
};

const findArray = function (cardBtn) {
  const id = cardBtn.dataset.productId;
  return myData.find((item) => item.id === id);
};

const cardCalcButton = function () {
  document.querySelectorAll(".card__main").forEach((el) => {
    el.addEventListener("click", function (e) {
      const cardBtn = e.target.closest(".card__icon-decrement");
      const btnIncrement = e.target.closest(".card__icon-increment");

      if (cardBtn || btnIncrement) {
        const parentId = e.target.parentElement.id;
        const target = orderArray.find((obj) => obj.id === parentId);
        if (!target) return;

        if (cardBtn) {
          target.amount = target.amount > 1 ? target.amount - 1 : 1;
        }
        if (btnIncrement) {
          target.amount += 1;
        }

        document.getElementById(`price__${target.id}`).textContent = `${
          target.amount * target.price
        }$`;
        document.getElementById(
          `amount__${target.id}`
        ).textContent = `${target.amount}X`;
        e.target.parentElement.querySelector("span").textContent =
          target.amount;
        calculteItems(orderArray);
      }
    });
  });
};

const calculteItems = function (data) {
  const totalPrice = data.reduce(
    (sum, item) => sum + item.price * item.amount,
    0
  );
  document.querySelector(".total__money").textContent = `$${totalPrice}`;
};

fetchData();
