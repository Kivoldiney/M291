/**
 * Projet M291 – Danses classiques de l'Inde
 * -----------------------------------------
 * - Page d'accueil avec bouton "Découvrir les danses"
 * - Charge les données depuis dances.json (fetch)
 * - Remplit la liste déroulante
 * - Affiche les infos de la danse sélectionnée
 * - Gère le thème clair/sombre avec localStorage
 * - Ajoute des animations d'entrée via .enter
 * - Lit une musique différente pour chaque danse
 * - Lieu cliquable → ouvre Google Maps
 * - Met à jour la couleur d’accent en fonction de chaque danse
 */

// Récupération des éléments principaux du DOM
const SELECT = document.getElementById("selectDanse");
const FIGURE = document.getElementById("figure");
const DETAILS = document.getElementById("details");
const APP = document.getElementById("app");
const TOGGLE = document.getElementById("toggleTheme");

// Accueil
const WELCOME = document.getElementById("welcome");
const ENTER = document.getElementById("enterSite");

// 🎵 Audio
const AUDIO = document.getElementById("audio");
const PLAY_PAUSE = document.getElementById("playPause");
const AUDIO_TITLE = document.getElementById("audioTitle");

let currentDance = null;

// ----------------------
// Page d'accueil
// ----------------------
if (ENTER && WELCOME) {
  ENTER.addEventListener("click", () => {
    // cache la page d'accueil
    WELCOME.style.display = "none";
    // affiche l'app principale
    APP.removeAttribute("hidden");
    APP.style.opacity = "0";
    APP.style.transition = "opacity 0.4s ease";
    requestAnimationFrame(() => {
      APP.style.opacity = "1";
    });
  });
}

// ----------------------
// Gestion du thème
// ----------------------
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "light") {
  APP.classList.add("light");
  TOGGLE.setAttribute("aria-pressed", "true");
  TOGGLE.querySelector("span").textContent = "Thème sombre";
  TOGGLE.querySelector("i").classList.replace("fa-sun", "fa-moon");
}

TOGGLE.addEventListener("click", () => {
  APP.classList.toggle("light");
  const isLight = APP.classList.contains("light");

  TOGGLE.setAttribute("aria-pressed", String(isLight));
  TOGGLE.querySelector("span").textContent = isLight
    ? "Thème sombre"
    : "Thème clair";

  const icon = TOGGLE.querySelector("i");
  icon.className = "fa-regular " + (isLight ? "fa-moon" : "fa-sun");

  localStorage.setItem("theme", isLight ? "light" : "dark");
});

// ----------------------
// Animation utilitaire
// ----------------------
function animateOnce(el) {
  if (!el) return;
  el.classList.remove("enter");
  void el.offsetWidth;
  el.classList.add("enter");
}

// ----------------------
// Gestion des couleurs par danse
// ----------------------

// Convertit un hex "#rrggbb" en "rgba(r,g,b,alpha)"
function hexToRgba(hex, alpha) {
  if (!hex) return "";
  const h = hex.replace("#", "").trim();
  if (h.length !== 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Met à jour les variables CSS --accent et --accent-soft
function updateAccentColor(color) {
  if (!color) return;
  APP.style.setProperty("--accent", color);
  APP.style.setProperty("--accent-soft", hexToRgba(color, 0.16));
}

// ----------------------
// Gestion de la musique
// ----------------------
function updatePlayPauseButton() {
  if (!currentDance || !AUDIO.src) {
    PLAY_PAUSE.disabled = true;
    PLAY_PAUSE.querySelector("i").className = "fa-solid fa-play";
    PLAY_PAUSE.querySelector("span").textContent = "Lire la musique";
    return;
  }

  PLAY_PAUSE.disabled = false;

  if (AUDIO.paused) {
    PLAY_PAUSE.querySelector("i").className = "fa-solid fa-play";
    PLAY_PAUSE.querySelector("span").textContent = "Lire la musique";
  } else {
    PLAY_PAUSE.querySelector("i").className = "fa-solid fa-pause";
    PLAY_PAUSE.querySelector("span").textContent = "Pause";
  }
}

PLAY_PAUSE.addEventListener("click", () => {
  if (!currentDance || !AUDIO.src) return;

  if (AUDIO.paused) {
    AUDIO.play().catch(() => {});
  } else {
    AUDIO.pause();
  }
  updatePlayPauseButton();
});

AUDIO.addEventListener("ended", () => {
  updatePlayPauseButton();
  PLAY_PAUSE.querySelector("span").textContent = "Rejouer la musique";
});

AUDIO.addEventListener("error", () => {
  AUDIO_TITLE.textContent =
    "Impossible de charger cette musique (fichier manquant ou format non supporté).";
  PLAY_PAUSE.disabled = true;
});

// ----------------------
// Chargement JSON
// ----------------------
async function init() {
  try {
    const response = await fetch("./dances.json");
    if (!response.ok) throw new Error("HTTP " + response.status);

    const dances = await response.json();
    if (!Array.isArray(dances) || dances.length === 0)
      throw new Error("JSON vide");

    dances.forEach((d) => {
      const option = document.createElement("option");
      option.value = d.id;
      option.textContent = d.nom;
      SELECT.appendChild(option);
    });

    // Affichage première danse
    const first = dances[0];
    SELECT.value = first.id;
    render(first);

    // Changement de danse
    SELECT.addEventListener("change", () => {
      const selected = dances.find((d) => d.id === SELECT.value);
      if (selected) render(selected);
    });
  } catch (error) {
    DETAILS.innerHTML = `
      <div class="error">
        <h2>Impossible de charger les données</h2>
        <p>Erreur : <code>${error.message}</code></p>
        <p><code>fetch()</code> nécessite un serveur local.</p>
      </div>
    `;
  }
}

// ----------------------
// Affichage d'une danse
// ----------------------
function render(d) {
  currentDance = d;

  // Met à jour la couleur d’accent pour cette danse
  updateAccentColor(d.couleur);

  // -------- Image + Badges --------
  FIGURE.innerHTML = `
    <div class="image-wrapper">
      <img src="${d.image}" alt="Danse ${d.nom}">
    </div>

    <figcaption>
      <span class="badge">${d.nom}</span>

      <a class="badge soft"
         href="https://www.google.com/maps/search/${encodeURIComponent(
           d.region
         )}"
         target="_blank">
         <i class="fa-solid fa-location-dot"></i>
         ${d.region}
      </a>
    </figcaption>
  `;

  // -------- Détails --------
  DETAILS.innerHTML = `
    <h2>${d.nom}</h2>
    <p class="subtitle">${d.region}</p>

    <div class="rows">
      <div class="row">
        <i class="fa-solid fa-seedling"></i>
        <div><strong>Origine</strong><br>${d.origine}</div>
      </div>

      <div class="row">
        <i class="fa-solid fa-shirt"></i>
        <div><strong>Costume</strong><br>${d.costume}</div>
      </div>

      <div class="row">
        <i class="fa-solid fa-drum"></i>
        <div>
          <strong>Instruments</strong><br>
          ${d.instruments
            .map((i) => `<span class="chip">${i}</span>`)
            .join(" ")}
        </div>
      </div>

      <div class="row">
        <i class="fa-regular fa-clock"></i>
        <div><strong>Tempo / Tala</strong><br>${d.temps}</div>
      </div>
    </div>

    <p class="desc">${d.description}</p>
  `;

  // -------- Musique --------
  const wasPlaying =
    !AUDIO.paused && AUDIO.currentTime > 0 && !AUDIO.ended;

  if (d.audio) {
    AUDIO.src = d.audio;
    AUDIO_TITLE.textContent = d.titreAudio || `Musique pour ${d.nom}`;
    PLAY_PAUSE.disabled = false;

    if (wasPlaying) {
      AUDIO.play().catch(() => {});
    }
  } else {
    AUDIO.removeAttribute("src");
    AUDIO_TITLE.textContent = `Aucune musique disponible pour ${d.nom}.`;
    PLAY_PAUSE.disabled = true;
  }

  updatePlayPauseButton();

  // Animations
  animateOnce(FIGURE);
  animateOnce(DETAILS);
}

// ----------------------
document.addEventListener("DOMContentLoaded", init);
