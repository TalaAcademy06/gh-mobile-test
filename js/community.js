"use strict";

let personalItems = load("gh-demo-personal", []);
let communities = load("gh-demo-communities", []);

function renderCollection(config) {
  const form = document.createElement("form");
  const label = element("label", config.label);
  const input = document.createElement("input");

  input.id = config.key + "-name";
  input.required = true;
  input.maxLength = 100;
  label.htmlFor = input.id;

  const submit = element("button", config.submit, "primary");
  submit.type = "submit";

  form.append(label, input, submit);

  form.addEventListener("submit", event => {
    event.preventDefault();

    const name = input.value.trim();
    if (!name) return;

    config.items.push({
      id: Date.now().toString(),
      name: name
    });

    save(config.key, config.items);
    showPage(config.page);
  });

  content.append(
    element("p", config.description),
    form
  );

  content.append(element("h3", config.heading));

  if (!config.items.length) {
    content.append(element("p", "Ingen registreringer endnu."));
  }

  config.items.forEach(item => {
    const card = element("article", "", "listing");
    card.append(element("h3", item.name));

    card.append(action("Fjern", () => {
      if (!confirm("Vil du fjerne denne registrering?")) return;

      const index = config.items.findIndex(
        entry => entry.id === item.id
      );

      if (index >= 0) config.items.splice(index, 1);

      save(config.key, config.items);
      showPage(config.page);
    }));

    content.append(card);
  });
}

function renderPersonalItems() {
  renderCollection({
    key: "gh-demo-personal",
    page: "Mine ting",
    items: personalItems,
    label: "Hvad vil du registrere?",
    submit: "Tilføj ting",
    heading: "Mine registrerede ting",
    description:
      "Få overblik over dine ting. Brug kun fiktive testdata."
  });
}

function renderCommunities() {
  renderCollection({
    key: "gh-demo-communities",
    page: "Lokale fællesskaber",
    items: communities,
    label: "Fællesskabets navn",
    submit: "Opret testfællesskab",
    heading: "Mine fællesskaber",
    description:
      "Private fællesskaber med inviterede medlemmer. Denne demo opretter kun lokale testregistreringer."
  });
}

function renderCommunityFeature(page) {
  const descriptions = {
    "Lån og udlån":
      "Gratis udlån skal foregå mellem medlemmer af private fællesskaber.",
    "Fælles projekter":
      "Samarbejd om lokale bygge-, genbrugs- og reparationsprojekter.",
    "Reparation":
      "Hjælp hinanden med at reparere ting og forlænge deres levetid.",
    "Fælles hjælp":
      "Del viden, erfaring og praktisk hjælp i dit lokale fællesskab."
  };

  content.append(
    element("p", descriptions[page]),
    element("p", "Medlemsfunktioner er endnu ikke aktive."),
    action("Mine fællesskaber", () => {
      showPage("Lokale fællesskaber");
    })
  );
}
