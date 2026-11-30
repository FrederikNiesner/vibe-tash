const sleeves = {
  purple: {
    brand: "HAY",
    color: "Purple / Multi",
    swatch: "linear-gradient(145deg, #8262c8 60%, #ed8cbd 60%)",
    url: "https://www.connox.de/products/hay-multi-laptop-cover?variant=57412719903064",
  },
  blue: {
    brand: "HAY",
    color: "Midnight Blue / Multi",
    swatch: "linear-gradient(145deg, #263d6b 60%, #93a6d9 60%)",
    url: "https://www.connox.de/products/hay-multi-laptop-cover?variant=57412719837528",
  },
  lilac: {
    brand: "LUKKILY",
    color: "Cord Lilac",
    swatch: "repeating-linear-gradient(90deg, #a685d2 0 2px, #bba1dd 2px 6px)",
    url: "https://lukkily.de/products/laptop-case-cord-lilac",
  },
  pink: {
    brand: "LUKKILY",
    color: "Cord Pink",
    swatch: "repeating-linear-gradient(90deg, #ce4a84 0 2px, #e56ea3 2px 6px)",
    url: "https://lukkily.de/products/laptop-case-canvas-leo-light-brown-kopie",
  },
};

const card = document.querySelector("#card");
const counter = document.querySelector("#counter");
const progress = document.querySelector("#progress");
const firstCard = card.innerHTML;
let index = -1;
let selected = null;
const answers = new Map();
let guessChecked = false;
let chosenSleeve = null;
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

function questionContent(current) {
  if (current.options) {
    return `
      <div class="choices" role="group" aria-labelledby="title">
        ${current.options.map(([label], option) => `
          <button type="button" class="choice" data-choice="${option}" aria-pressed="false">
            <span class="letter" aria-hidden="true">${String.fromCharCode(65 + option)}</span>
            <span>${label}</span>
          </button>
        `).join("")}
      </div>`;
  }
  if (current.type === "guess") {
    return `
      <div class="year-race" role="group" aria-labelledby="title" aria-describedby="hint">
        ${current.years.map((year, lane) => `
          <div class="year-lane">
            <button type="button" class="year-target" data-year="${year}" style="--lane: ${lane}">${year}</button>
          </div>
        `).join("")}
      </div>
      <p class="feedback" id="feedback" role="status"></p>`;
  }
  return `<div class="spoken"><p>${current.prompt}</p></div>`;
}

function showCard() {
  selected = null;
  gesture = null;
  guessChecked = false;
  updateProgress();
  if (index < 0) {
    card.className = "card intro";
    card.style.removeProperty("--card");
    card.innerHTML = firstCard;
  } else if (index < cards.length) {
    const current = cards[index];
    const ready = current.type === "spoken" || current.type === "action";
    const hint = ready ? "Wenn ihr fertig seid, tippt auf den Button oder wischt nach links."
      : current.type === "guess" ? "Erwisch die richtige Jahreszahl, um weiterzukommen."
      : "Wähle zuerst eine Antwort.";
    card.className = "card slide-in";
    card.style.setProperty("--card", current.color);
    card.innerHTML = `
      <p class="eyebrow">${current.label}</p>
      <h1 id="title" tabindex="-1">${current.question}</h1>
      ${questionContent(current)}
      <button class="primary" id="next" type="button" ${ready ? "" : "disabled"}>
        ${current.type === "action" ? "Tanz geschafft" : current.type === "spoken" ? "Hab ich erzählt" : index === cards.length - 1 ? "Taschen entdecken" : "Weiter"}
      </button>
      <p class="hint" id="hint">${hint}</p>
    `;
  } else {
    showResult();
  }
  document.querySelector("#title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function rankSleeves() {
  return Object.entries(sleeves).map(([key, sleeve]) => {
    const matches = [];
    let points = 0;
    cards.forEach((current, position) => {
      if (!current.options || !current.criterion) return;
      const option = current.options[answers.get(position)];
      const weight = option?.[1]?.[key];
      if (!weight) return;
      points += weight;
      matches.push({ label: current.criterion, weight });
    });
    matches.sort((a, b) => b.weight - a.weight);
    return { key, sleeve, points, matches };
  }).sort((a, b) => b.points - a.points);
}

function showResult() {
  const ranking = rankSleeves();
  chosenSleeve = ranking[0].key;
  card.className = "card result slide-in";
  card.style.setProperty("--card", "#ffda79");
  card.innerHTML = `
    <p class="eyebrow">Geburtstagsfinale</p>
    <h1 id="title" tabindex="-1">Welche Tasche wird’s?</h1>
    <p class="description">Material, Ausstattung und Farbe zählen am meisten. Traumtrip und Lieblingsort geben jeweils einen Stilpunkt. Tippe auf die Tasche, die du lieber hättest.</p>
    <ol class="ranking" aria-label="Rangliste der Laptoptaschen">
      ${ranking.map(({ key, sleeve, points, matches }) => {
        const rank = ranking.findIndex(item => item.points === points) + 1;
        return `
          <li>
            <button type="button" class="rank-choice" data-sleeve="${key}" aria-pressed="${key === chosenSleeve}">
              <span class="rank-swatch" style="--swatch: ${sleeve.swatch}" aria-hidden="true">${rank}</span>
              <span class="rank-info">
                <strong>${rank}. Platz · ${sleeve.brand} ${sleeve.color}</strong>
                <span>${matches.map(match => match.label).join(" · ") || "Keine Punkte aus deiner Auswahl"}</span>
              </span>
              <span class="rank-score">${points} Pkt.</span>
            </button>
          </li>`;
      }).join("")}
    </ol>
    <div id="picked"></div>
    <p class="hint">Prüfe vor dem Kauf die Maße deines MacBooks.</p>
    <button class="secondary" id="restart" type="button">Noch mal spielen</button>
  `;
  updatePickedSleeve();
}

function updatePickedSleeve() {
  const sleeve = sleeves[chosenSleeve];
  for (const button of card.querySelectorAll("[data-sleeve]")) {
    button.setAttribute("aria-pressed", button.dataset.sleeve === chosenSleeve);
  }
  document.querySelector("#picked").innerHTML = `
    <p class="picked-note" role="status">Deine Wahl: <strong>${sleeve.brand} · ${sleeve.color}</strong></p>
    <a class="primary" href="${sleeve.url}" rel="noreferrer">Diese Laptoptasche ansehen</a>
  `;
}

function enableNext() {
  document.querySelector("#next").disabled = false;
  document.querySelector("#hint").textContent = "Tippe auf den Button oder wische nach links über die Karte.";
}

function advance() {
  const current = cards[index];
  if (!current) return;
  if (current.options && selected === null) return;
  if (current.type === "guess" && !guessChecked) return;
  if (current.options) answers.set(index, selected);
  index++;
  showCard();
}

function catchYear(button) {
  if (guessChecked || button.disabled) return;
  const current = cards[index];
  const feedback = document.querySelector("#feedback");
  const correct = button.dataset.year === current.answer;
  if (!correct) {
    button.classList.add("missed");
    button.disabled = true;
    feedback.textContent = "Daneben! Versuch’s mit einer anderen Jahreszahl.";
    if (button === document.activeElement) {
      card.querySelector(".year-target:enabled").focus({ preventScroll: true });
    }
    return;
  }
  guessChecked = true;
  feedback.textContent = "Erwischt! " + current.reveal;
  button.classList.add("caught");
  card.querySelector(".year-race").classList.add("solved");
  for (const target of card.querySelectorAll(".year-target")) target.disabled = true;
  enableNext();
  document.querySelector("#next").focus({ preventScroll: true });
}

card.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.id === "start") {
    index = 0;
    showCard();
  } else if (button.dataset.year) {
    catchYear(button);
  } else if (button.dataset.choice !== undefined) {
    selected = Number(button.dataset.choice);
    for (const choice of card.querySelectorAll(".choice")) {
      choice.setAttribute("aria-pressed", choice === button);
    }
    enableNext();
  } else if (button.id === "next") {
    advance();
  } else if (button.dataset.sleeve) {
    chosenSleeve = button.dataset.sleeve;
    updatePickedSleeve();
  } else if (button.id === "restart") {
    index = -1;
    answers.clear();
    showCard();
  }
});

card.addEventListener("pointerdown", event => {
  if (!cards[index] || !event.isPrimary || event.pointerType !== "touch" || event.target.closest(".year-target")) return;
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

const music = document.querySelector("#quiz-music");
const musicToggle = document.querySelector("#music-toggle");
const musicStatus = document.querySelector("#music-status");

function updateMusicToggle() {
  musicToggle.setAttribute("aria-pressed", !music.paused);
}

music.addEventListener("play", updateMusicToggle);
music.addEventListener("pause", updateMusicToggle);
musicToggle.addEventListener("click", async () => {
  musicStatus.textContent = "";
  if (!music.paused) {
    music.pause();
    return;
  }
  try {
    await music.play();
  } catch (error) {
    updateMusicToggle();
    if (error.name !== "AbortError") {
      musicStatus.textContent = "Die Quizmusik konnte gerade nicht starten.";
    }
  }
});
