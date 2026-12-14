"use strict";

const content = document.getElementById("content");
const home = content.innerHTML;
const categories = [
  "Efterlyses", "Gratis", "Kan reddes", "Bytte"
];

const demoItems = [
  {id:"1", title:"Boremaskine", category:"Gratis",
   description:"Brugt, men fungerer fint.", location:"København"},
  {id:"2", title:"Træstol", category:"Kan reddes",
   description:"Skal limes og slibes.", location:"Odense"},
  {id:"3", title:"Haveredskaber", category:"Efterlyses",
   description:"Søger en rive og en spade.", location:"Roskilde"},
  {id:"4", title:"Blomsterpotter", category:"Bytte",
   description:"Byttes gerne til planter.", location:"Aarhus"}
];

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let items = load("gh-demo-items", demoItems);
let favorites = load("gh-demo-favorites", []);
let currentPage = "Opdag";
let homeScroll = 0;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function action(text, callback) {
  const button = element("button", text);
  button.type = "button";
  button.addEventListener("click", callback);
  return button;
}

function renderItems(list, target = content) {
  if (!list.length) {
    target.append(element("p", "Ingen opslag fundet."));
    return;
  }

  list.forEach(item => {
    const card = element("article", "", "listing");
    card.append(
      element("small", item.category),
      element("h3", item.title),
      element("p", item.description),
      element("p", item.location)
    );

    const selected = favorites.includes(item.id);

    const favorite = action(
      selected ? "Fjern favorit" : "Gem som favorit",
      () => {
        favorites = favorites.includes(item.id)
          ? favorites.filter(id => id !== item.id)
          : [...favorites, item.id];

        save("gh-demo-favorites", favorites);
        const active = favorites.includes(item.id);
        favorite.textContent = active
          ? "Fjern favorit" : "Gem som favorit";
        favorite.setAttribute("aria-pressed", String(active));

        if (currentPage === "Favoritter") {
          showPage("Favoritter");
        }
      }
    );

    favorite.setAttribute("aria-pressed", String(selected));
    card.append(favorite);
    target.append(card);
  });
}

function renderSearch() {
  const label = element("label", "Søg efter ting");
  const input = document.createElement("input");
  input.type = "search";
  input.id = "gh-search";
  input.placeholder = "F.eks. værktøj";
  label.htmlFor = input.id;

  const results = element("section");
  results.setAttribute("aria-live", "polite");

  function update() {
    const query = input.value.toLocaleLowerCase("da");
    results.replaceChildren();
    renderItems(items.filter(item =>
      [item.title, item.description, item.category, item.location]
        .join(" ").toLocaleLowerCase("da").includes(query)
    ), results);
  }

  input.addEventListener("input", update);
  content.append(label, input, results);
  update();
}

function renderForm() {
  const form = document.createElement("form");

  function field(labelText, tag, name) {
    const label = element("label", labelText);
    const input = document.createElement(tag);
    input.id = "gh-" + name;
    input.name = name;
    input.required = true;
    label.htmlFor = input.id;
    form.append(label, input);
    return input;
  }

  const category = field("Type", "select", "category");
  categories.forEach(name => {
    const option = element("option", name);
    option.value = name;
    category.append(option);
  });

  const title = field("Titel", "input", "title");
  const description = field("Beskrivelse", "textarea", "description");
  const location = field("By", "input", "location");

  title.maxLength = 100;
  description.maxLength = 1000;
  location.maxLength = 80;

  const submit = element("button", "Opret testopslag", "primary");
  submit.type = "submit";
  form.append(submit);

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (![title, description, location].every(
      input => input.value.trim()
    )) return;

    items.unshift({
      id: Date.now().toString(),
      category: category.value,
      title: title.value.trim(),
      description: description.value.trim(),
      location: location.value.trim()
    });

    save("gh-demo-items", items);
    showPage(category.value);
  });

  content.append(
    element("p", "Brug kun fiktive testoplysninger."),
    form
  );
}

function showPage(page) {
  if (currentPage === "Opdag") {
    homeScroll = content.scrollTop;
  }

  currentPage = page;

  const activeTab = categories.includes(page)
    ? "Opdag"
    : ["Søg", "Giv", "Favoritter", "Profil"].includes(page)
      ? page : "Opdag";

  document.querySelectorAll("nav button").forEach(button => {
    if (button.dataset.page === activeTab) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  if (page === "Opdag") {
    content.innerHTML = home;
    content.scrollTop = homeScroll;
    content.focus({preventScroll:true});
    return;
  }

  content.replaceChildren(element("h2", page));

  if (categories.includes(page)) {
    renderItems(items.filter(item => item.category === page));
  } else if (page === "Søg") {
    renderSearch();
  } else if (page === "Giv") {
    renderForm();
  } else if (page === "Favoritter") {
    renderItems(items.filter(item => favorites.includes(item.id)));
  } else if (page === "Mine ting") {
    renderPersonalItems();
  } else if (page === "Lokale fællesskaber") {
    renderCommunities();
  } else if (["Lån og udlån", "Fælles projekter",
              "Reparation", "Fælles hjælp"].includes(page)) {
    renderCommunityFeature(page);
  } else if (page === "Profil") {
    content.append(
      element("p", "Demoprofil"),
      element("p", "Testdata gemmes kun i denne browser."),
      action("Nulstil testdata", () => {
        if (!confirm("Vil du nulstille alle lokale testdata?")) return;
        localStorage.removeItem("gh-demo-items");
        localStorage.removeItem("gh-demo-favorites");
        items = demoItems.map(item => ({...item}));
        favorites = [];
        localStorage.removeItem("gh-demo-personal");
        localStorage.removeItem("gh-demo-communities");
        personalItems = [];
        communities = [];

        showPage("Opdag");
      })
    );
  } else {
    content.append(element("p",
      "Denne funktion er endnu ikke tilgængelig i testversionen."));
  }

  content.scrollTop = 0;
  content.focus({preventScroll:true});
}

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-page]");
  if (button) showPage(button.dataset.page);
});
