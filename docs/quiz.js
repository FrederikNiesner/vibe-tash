const sleeves = {
  purple: {
    brand: "HAY",
    name: "Multi Laptop Cover",
    color: "Purple / Multi",
    note: "Ein Farbtupfer für eure nächsten kleinen Abenteuer.",
    swatch: "linear-gradient(145deg, #8262c8 60%, #ed8cbd 60%)",
    url: "https://www.connox.de/products/hay-multi-laptop-cover?variant=57412719903064",
  },
  blue: {
    brand: "HAY",
    name: "Multi Laptop Cover",
    color: "Midnight Blue / Multi",
    note: "Für Café-Tage, spontane Ausflüge und alles dazwischen.",
    swatch: "linear-gradient(145deg, #263d6b 60%, #93a6d9 60%)",
    url: "https://www.connox.de/products/hay-multi-laptop-cover?variant=57412719837528",
  },
  lilac: {
    brand: "LUKKILY",
    name: "Laptop Case",
    color: "Cord Lilac",
    note: "Weicher Cord in Flieder für dein neues MacBook.",
    swatch: "repeating-linear-gradient(90deg, #a685d2 0 2px, #bba1dd 2px 6px)",
    url: "https://lukkily.de/products/laptop-case-cord-lilac",
  },
  pink: {
    brand: "LUKKILY",
    name: "Laptop Case",
    color: "Cord Pink",
    note: "Weicher Cord in Pink für eine Extraportion gute Laune.",
    swatch: "repeating-linear-gradient(90deg, #ce4a84 0 2px, #e56ea3 2px 6px)",
    url: "https://lukkily.de/products/laptop-case-canvas-leo-light-brown-kopie",
  },
};

const cards = [
  {
    label: "Antippen · Unser perfekter Tag",
    question: "Was würden wir mit einem freien Samstag machen?",
    color: "#ffda79",
    options: [
      ["Einen spontanen Ausflug machen", "purple"],
      ["Kaffee trinken und draufloslaufen", "blue"],
      ["Lange frühstücken und zu Hause bleiben", "lilac"],
      ["Musik aufdrehen und tanzen", "pink"],
    ],
  },
  {
    label: "Laut antworten · Weißt du noch?",
    question: "Welche Erinnerung an uns bringt dich sofort zum Lachen?",
    color: "#c5b7ff",
    prompt: "Erzähl die Geschichte in einem Satz. Kann dein Gegenüber schon vorher erraten, welche du meinst?",
  },
  {
    label: "Antippen · Bauchgefühl",
    question: "Welche Farbe hätte ein Fotoalbum von uns?",
    color: "#bef0d0",
    options: [
      ["Mutiges Lila mit Farbmix", "purple"],
      ["Tiefes Mitternachtsblau", "blue"],
      ["Sanftes Flieder", "lilac"],
      ["Knalliges Pink", "pink"],
    ],
  },
  {
    label: "Laut antworten · Insiderwissen",
    question: "Welchen Satz sagt eine Person von uns ständig?",
    color: "#ffc4d8",
    prompt: "Sag den Satz laut. Bonus, wenn du ihn genauso betonst wie die Person, die ihn immer sagt.",
  },
  {
    label: "Antippen · Letzte Karte",
    question: "Was passt am besten zu unserer nächsten gemeinsamen Mission?",
    color: "#b9dcff",
    options: [
      ["Mut zur Farbe und ein spontaner Plan", "purple"],
      ["Ein leichtes Gepäck und ein neues Ziel", "blue"],
      ["Ein gemütlicher Ort und ganz viel Zeit", "lilac"],
      ["Ein bunter Plan und lautes Lachen", "pink"],
    ],
  },
];

const card = document.querySelector("#card");
const counter = document.querySelector("#counter");
const progress = document.querySelector("#progress");
const firstCard = card.innerHTML;
let index = -1;
let selected = null;
let answers = [];
let gesture = null;

function updateProgress() {
  progress.hidden = index < 0;
  progress.setAttribute("aria-valuenow", Math.max(0, index));
  progress.innerHTML = cards.map((_, step) =>
    step < index ? '<span class="done"></span>' : "<span></span>"
  ).join("");
  if (index < 0) counter.textContent = cards.length + " KARTEN";
  else if (index < cards.length) counter.textContent = (index + 1) + " / " + cards.length;
  else counter.textContent = "GESCHAFFT";
}

function showCard() {
  selected = null;
  updateProgress();
  if (index < 0) {
    card.className = "card intro";
    card.style.removeProperty("--card");
    card.innerHTML = firstCard;
  } else if (index < cards.length) {
    const current = cards[index];
    card.className = "card slide-in";
    card.style.setProperty("--card", current.color);
    card.innerHTML = `
      <p class="eyebrow">${current.label}</p>
      <h1 id="title" tabindex="-1">${current.question}</h1>
      ${current.options ? `
        <div class="choices" role="group" aria-labelledby="title">
          ${current.options.map(([label, key], option) => `
            <button type="button" class="choice" data-choice="${key}" aria-pressed="false">
              <span class="letter" aria-hidden="true">${String.fromCharCode(65 + option)}</span>
              <span>${label}</span>
            </button>
          `).join("")}
        </div>
      ` : `<div class="spoken"><p>${current.prompt}</p></div>`}
      <button class="primary" id="next" type="button" ${current.options ? "disabled" : ""}>
        ${current.prompt ? "Hab ich erzählt" : index === cards.length - 1 ? "Überraschung aufdecken" : "Weiter"}
      </button>
      <p class="hint" id="hint">${current.options ? "Wähle zuerst eine Antwort." : "Nach dem Erzählen kannst du auch nach links wischen."}</p>
    `;
  } else {
    showResult();
  }
  document.querySelector("#title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function showResult() {
  const votes = Object.fromEntries(Object.keys(sleeves).map(key => [key, 0]));
  for (const answer of answers) votes[answer]++;
  const highest = Math.max(...Object.values(votes));
  const winner = answers.slice().reverse().find(key => votes[key] === highest);
  const sleeve = sleeves[winner];
  card.className = "card result slide-in";
  card.style.setProperty("--card", "#ffda79");
  card.style.setProperty("--swatch", sleeve.swatch);
  card.innerHTML = `
    <p class="eyebrow">Deine Überraschung</p>
    <h1 id="title" tabindex="-1">Ein Match für dein MacBook!</h1>
    <div class="sleeve" aria-hidden="true"><span>♥</span></div>
    <p class="eyebrow">${sleeve.brand} · ${sleeve.color}</p>
    <p class="description"><strong>${sleeve.name}</strong><br>${sleeve.note}</p>
    <a class="primary" href="${sleeve.url}" rel="noreferrer">Zur Laptoptasche</a>
    <p class="hint">Prüfe vor dem Kauf die Maße deines MacBooks.</p>
    <button class="secondary" id="restart" type="button">Noch mal spielen</button>
  `;
}

function advance() {
  const current = cards[index];
  if (!current || (current.options && !selected)) return;
  if (selected) answers.push(selected);
  index++;
  showCard();
}

card.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.id === "start") {
    index = 0;
    showCard();
  } else if (button.dataset.choice) {
    selected = button.dataset.choice;
    for (const choice of card.querySelectorAll(".choice")) {
      choice.setAttribute("aria-pressed", choice === button);
    }
    document.querySelector("#next").disabled = false;
    document.querySelector("#hint").textContent = "Tippe auf den Button oder wische nach links.";
  } else if (button.id === "next") {
    advance();
  } else if (button.id === "restart") {
    index = -1;
    answers = [];
    showCard();
  }
});

card.addEventListener("pointerdown", event => {
  if (!cards[index] || !event.isPrimary || event.pointerType !== "touch") return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
});

card.addEventListener("pointercancel", () => { gesture = null; });

card.addEventListener("pointerup", event => {
  if (!gesture || gesture.id !== event.pointerId) return;
  const left = gesture.x - event.clientX;
  const vertical = Math.abs(gesture.y - event.clientY);
  gesture = null;
  if (left > 65 && left > vertical * 1.5) advance();
});
