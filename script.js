// =========================
// script.js
// =========================
let favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

const cardsContainer = document.getElementById("cardsContainer");
const categoryList = document.getElementById("categoryList");
const searchInput = document.getElementById("searchInput");
const resultsCount = document.getElementById("resultsCount");
const sortSelect = document.getElementById("sortSelect");
const themeToggle = document.getElementById("themeToggle");
const resetFilters = document.getElementById("resetFilters");

// =========================
// LOCAL STORAGE KEYS
// =========================

const STORAGE_KEYS = {
    search: "searchValue",
    category: "selectedCategory",
    filter: "selectedFilter",
    theme: "selectedTheme",
    page: "currentPage",
    sort: "selectedSort"
};

// =========================
// DEFAULT VALUES
// =========================

let websites = [];

let currentCategory =
    localStorage.getItem(STORAGE_KEYS.category) || "All";

let currentFilter =
    localStorage.getItem(STORAGE_KEYS.filter) || "all";

let currentPage =
    parseInt(localStorage.getItem(STORAGE_KEYS.page)) || 1;

const cardsPerPage = 6;

// =========================
// RESTORE SEARCH
// =========================

searchInput.value =
    localStorage.getItem(STORAGE_KEYS.search) || "";

// =========================
// RESTORE SORT
// =========================

sortSelect.value =
    localStorage.getItem(STORAGE_KEYS.sort) || "rating";

// =========================
// RESTORE THEME
// =========================

const savedTheme =
    localStorage.getItem(STORAGE_KEYS.theme);

if(savedTheme === "light"){
    document.body.classList.add("light-theme");
}

// =========================
// FETCH DATA
// =========================

fetch("data.json")
    .then(res => res.json())
    .then(data => {

        websites = data.map(site => ({

            ...site,

            searchData: `
      ${site.name}
      ${site.description}
      ${site.category}
      ${site.tags.join(" ")}
    `.toLowerCase()

        }));

        renderCategories();
        renderCards();

    });

// =========================
// SAVE STATE
// =========================

function saveState(){

    localStorage.setItem(
        STORAGE_KEYS.search,
        searchInput.value
    );

    localStorage.setItem(
        STORAGE_KEYS.category,
        currentCategory
    );

    localStorage.setItem(
        STORAGE_KEYS.filter,
        currentFilter
    );

    localStorage.setItem(
        STORAGE_KEYS.page,
        currentPage
    );

    localStorage.setItem(
        STORAGE_KEYS.sort,
        sortSelect.value
    );

}

// =========================
// RENDER CATEGORIES
// =========================

function renderCategories(){

    const categories = [
        "All",
        ...new Set(websites.map(w => w.category))
    ];

    categoryList.innerHTML = "";

    categories.forEach(category => {

        const li = document.createElement("li");

        li.textContent = category;

        if(category === currentCategory){
            li.classList.add("active");
        }

        li.addEventListener("click", () => {

            currentCategory = category;

            currentPage = 1;

            saveState();

            renderCategories();
            renderCards();

        });

        categoryList.appendChild(li);

    });

}

// =========================
// FILTER LOGIC
// =========================

function getFilteredWebsites(){

    let filtered = [...websites];

    const search =
        searchInput.value.toLowerCase().trim();

    // ================= SEARCH =================

    if(search){

        filtered = filtered.filter(site => {

            return site.searchData.includes(search);

        });

    }

    // ================= CATEGORY =================

    if(currentCategory !== "All"){

        filtered = filtered.filter(site =>
            site.category === currentCategory
        );

    }

    // ================= FILTER =================

    if(currentFilter === "free"){

        filtered = filtered.filter(site =>
            site.free
        );

    }

    if(currentFilter === "paid"){

        filtered = filtered.filter(site =>
            !site.free
        );

    }

    // ================= SORT =================

    if(sortSelect.value === "rating"){

        filtered.sort((a,b) =>
            b.rating - a.rating
        );

    }

    if(sortSelect.value === "name"){

        filtered.sort((a,b) =>
            a.name.localeCompare(b.name)
        );

    }

    return filtered;

}

// =========================
// RENDER CARDS
// =========================

function renderCards(){

    const filtered = getFilteredWebsites();

    resultsCount.innerText =
        `${filtered.length} websites found`;

    const totalPages =
        Math.ceil(filtered.length / cardsPerPage);

    // FIX PAGE OVERFLOW

    if(currentPage > totalPages){
        currentPage = 1;
    }

    const start =
        (currentPage - 1) * cardsPerPage;

    const end =
        start + cardsPerPage;

    const paginated =
        filtered.slice(start, end);

    cardsContainer.innerHTML = "";

    const fragment = document.createDocumentFragment();

    paginated.forEach(site => {

        const card = document.createElement("div");

        card.className = "card glass";

        card.innerHTML = `

      <img
        src="${site.image}"
        class="card-image"
        loading="lazy"
      >

      <div class="card-content">

        <div class="card-top">

          <div class="card-title">
            ${site.name}
          </div>

          <div class="favorite-btn" onclick="toggleFavorite('${site.name}')">
            ${favorites.includes(site.name) ? "❤️" : "🤍"}
          </div>

        </div>

        <div class="card-description">
          ${site.description}
        </div>

        <div class="tags">

          ${site.tags.map(tag =>
            `<div class="tag">${tag}</div>`
        ).join("")}

        </div>

        <div class="card-footer">

          <a href="${site.url}"
             target="_blank"
             class="visit-btn">
             Visit Website
          </a>

          <div class="badge ${site.free ? 'free' : 'paid'}">
            ${site.free ? 'FREE' : 'PAID'}
          </div>

        </div>

        <div class="rating">
          ⭐ ${site.rating}/5
        </div>

      </div>

    `;

        fragment.appendChild(card);

    });

    cardsContainer.appendChild(fragment);

    document.getElementById("pageInfo")
        .innerText =
        `${currentPage} / ${totalPages || 1}`;

    saveState();

}

function debounce(func, delay){

    let timer;

    return function(...args){

        clearTimeout(timer);

        timer = setTimeout(() => {
            func.apply(this, args);
        }, delay);

    };

}

// =========================
// SEARCH
// =========================

searchInput.addEventListener("input", debounce(() => {

    currentPage = 1;
    saveState();
    renderCards();

}, 300));

// =========================
// FILTER BUTTONS
// =========================

document.querySelectorAll(".filter-btn")
    .forEach(button => {

        if(button.dataset.filter === currentFilter){
            button.classList.add("active");
        }

        button.addEventListener("click", () => {

            document.querySelectorAll(".filter-btn")
                .forEach(btn =>
                    btn.classList.remove("active")
                );

            button.classList.add("active");

            currentFilter =
                button.dataset.filter;

            currentPage = 1;

            saveState();

            renderCards();

        });

    });

// =========================
// SORT
// =========================

sortSelect.addEventListener("change", () => {

    currentPage = 1;

    saveState();

    renderCards();

});

// =========================
// PAGINATION
// =========================

document.getElementById("prevPage")
    .addEventListener("click", () => {

        if(currentPage > 1){

            currentPage--;

            saveState();

            renderCards();

        }

    });

document.getElementById("nextPage")
    .addEventListener("click", () => {

        const totalPages =
            Math.ceil(
                getFilteredWebsites().length /
                cardsPerPage
            );

        if(currentPage < totalPages){

            currentPage++;

            saveState();

            renderCards();

        }

    });

// =========================
// THEME TOGGLE
// =========================

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-theme");

    const isLight =
        document.body.classList.contains("light-theme");

    localStorage.setItem(
        STORAGE_KEYS.theme,
        isLight ? "light" : "dark"
    );

});

// =========================
// RESET BUTTON
// =========================

resetFilters.addEventListener("click", () => {

    // RESET VALUES

    searchInput.value = "";

    currentCategory = "All";

    currentFilter = "all";

    currentPage = 1;

    sortSelect.value = "rating";

    // RESET FILTER BUTTONS

    document.querySelectorAll(".filter-btn")
        .forEach(btn =>
            btn.classList.remove("active")
        );

    document.querySelector(
        '.filter-btn[data-filter="all"]'
    ).classList.add("active");

    // REMOVE STORAGE

    localStorage.removeItem(STORAGE_KEYS.search);
    localStorage.removeItem(STORAGE_KEYS.category);
    localStorage.removeItem(STORAGE_KEYS.filter);
    localStorage.removeItem(STORAGE_KEYS.page);
    localStorage.removeItem(STORAGE_KEYS.sort);

    renderCategories();
    renderCards();

});

function saveFavorites(){
    localStorage.setItem("favorites", JSON.stringify(favorites));
}

function toggleFavorite(siteName){

    if(favorites.includes(siteName)){
        favorites = favorites.filter(f => f !== siteName);
    } else {
        favorites.push(siteName);
    }

    saveFavorites();
    renderCards();
}