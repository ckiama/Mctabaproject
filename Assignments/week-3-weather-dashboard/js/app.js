// WeatherNow — Live Weather Dashboard
// Replace with your own free OpenWeatherMap API key from https://openweathermap.org/api
const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const STORAGE_KEYS = {
  history: "weathernow_history_v1",
  unit: "weathernow_unit_v1",
  cache: "weathernow_cache_v1",
};

const state = {
  unit: localStorage.getItem(STORAGE_KEYS.unit) || "C", // "C" or "F"
  currentData: null,
  forecastList: [],
};

// DOM Elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const citySuggestions = document.getElementById("city-suggestions");
const historyBar = document.getElementById("history-bar");
const historyChips = document.getElementById("history-chips");
const clearHistoryBtn = document.getElementById("clear-history-btn");
const unitToggleBtn = document.getElementById("unit-toggle");
const unitLabel = document.getElementById("unit-label");
const geoBtn = document.getElementById("geo-btn");

const offlineBanner = document.getElementById("offline-banner");
const lastUpdatedText = document.getElementById("last-updated-text");
const errorBox = document.getElementById("error-box");
const errorMessage = document.getElementById("error-message");
const loadingSkeleton = document.getElementById("loading-skeleton");
const weatherContent = document.getElementById("weather-content");

// ==========================================
// Temperature Formatting & Unit Conversion
// ==========================================
function formatTemp(celsius) {
  if (state.unit === "F") {
    return `${Math.round((celsius * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

function updateUnitUI() {
  unitLabel.textContent = `°${state.unit}`;
  if (state.currentData) {
    renderCurrentWeather(state.currentData);
    renderForecast(state.forecastList);
  }
}

// ==========================================
// Dynamic Background by Weather & Time
// ==========================================
function applyDynamicBackground(weatherMain, iconCode) {
  document.body.classList.remove(
    "weather-sunny",
    "weather-cloudy",
    "weather-rainy",
    "weather-snowy",
    "weather-night"
  );

  if (iconCode && iconCode.endsWith("n")) {
    document.body.classList.add("weather-night");
    return;
  }

  const main = (weatherMain || "").toLowerCase();
  if (main.includes("clear")) document.body.classList.add("weather-sunny");
  else if (main.includes("rain") || main.includes("drizzle") || main.includes("thunder")) {
    document.body.classList.add("weather-rainy");
  } else if (main.includes("snow")) {
    document.body.classList.add("weather-snowy");
  } else {
    document.body.classList.add("weather-cloudy");
  }
}

// ==========================================
// Search History (localStorage, max 10)
// ==========================================
function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.history)) || [];
  } catch {
    return [];
  }
}

function saveToHistory(city) {
  const clean = city.trim();
  if (!clean) return;
  const history = loadHistory().filter((c) => c.toLowerCase() !== clean.toLowerCase());
  history.unshift(clean);
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(0, 10)));
  renderHistory();
}

function renderHistory() {
  const history = loadHistory();
  historyChips.innerHTML = "";
  citySuggestions.innerHTML = "";

  if (history.length === 0) {
    historyBar.hidden = true;
    return;
  }

  historyBar.hidden = false;
  history.forEach((city) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "history-chip";
    chip.textContent = city;
    chip.addEventListener("click", () => fetchWeatherByCity(city));
    historyChips.appendChild(chip);

    const option = document.createElement("option");
    option.value = city;
    citySuggestions.appendChild(option);
  });
}

// ==========================================
// API Fetching & Offline Cache
// ==========================================
function showLoading(isLoading) {
  loadingSkeleton.hidden = !isLoading;
  if (isLoading) {
    errorBox.hidden = true;
    weatherContent.hidden = true;
    offlineBanner.hidden = true;
  }
}

function showError(msg) {
  loadingSkeleton.hidden = true;
  weatherContent.hidden = true;
  errorMessage.textContent = msg;
  errorBox.hidden = false;
}

async function fetchWeatherByCity(city) {
  const query = encodeURIComponent(city.trim());
  await fetchWeatherData(
    `${BASE_URL}/weather?q=${query}&appid=${API_KEY}&units=metric`,
    `${BASE_URL}/forecast?q=${query}&appid=${API_KEY}&units=metric`
  );
}

async function fetchWeatherByCoords(lat, lon) {
  await fetchWeatherData(
    `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
    `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
  );
}

async function fetchWeatherData(currentUrl, forecastUrl) {
  showLoading(true);
  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl),
    ]);

    if (currentRes.status === 404 || forecastRes.status === 404) {
      throw new Error("City not found. Try a different search.");
    }
    if (currentRes.status === 401) {
      throw new Error("Invalid API key. Add your OpenWeatherMap API key in js/app.js.");
    }
    if (currentRes.status === 429) {
      throw new Error("API rate limit reached. Please wait a moment and try again.");
    }
    if (!currentRes.ok || !forecastRes.ok) {
      throw new Error("Unable to fetch weather data right now.");
    }

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    // Filter 3-hour forecast entries to one reading per day (preferring 12:00:00)
    const dailyForecast = extractDailyForecast(forecastData.list);

    state.currentData = currentData;
    state.forecastList = dailyForecast;

    // Cache for offline mode
    localStorage.setItem(
      STORAGE_KEYS.cache,
      JSON.stringify({
        timestamp: Date.now(),
        currentData,
        forecastList: dailyForecast,
      })
    );

    saveToHistory(currentData.name);
    renderCurrentWeather(currentData);
    renderForecast(dailyForecast);
    showLoading(false);
    weatherContent.hidden = false;
  } catch (err) {
    // If network failed, try offline cache
    if (err.name === "TypeError" || !navigator.onLine) {
      const cached = loadCache();
      if (cached) {
        state.currentData = cached.currentData;
        state.forecastList = cached.forecastList;
        renderCurrentWeather(cached.currentData);
        renderForecast(cached.forecastList);
        showLoading(false);
        weatherContent.hidden = false;
        const minsAgo = Math.max(1, Math.round((Date.now() - cached.timestamp) / 60000));
        lastUpdatedText.textContent = `Last updated: ${minsAgo} minute(s) ago.`;
        offlineBanner.hidden = false;
        return;
      }
    }
    showError(err.message);
  }
}

function loadCache() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.cache));
  } catch {
    return null;
  }
}

function extractDailyForecast(list) {
  const noonEntries = list.filter((item) => item.dt_txt.includes("12:00:00"));
  if (noonEntries.length >= 5) return noonEntries.slice(0, 5);

  const seenDates = new Set();
  const daily = [];
  for (const item of list) {
    const date = item.dt_txt.split(" ")[0];
    if (!seenDates.has(date)) {
      seenDates.add(date);
      daily.push(item);
    }
    if (daily.length === 5) break;
  }
  return daily;
}

// ==========================================
// Rendering
// ==========================================
function renderCurrentWeather(data) {
  const {
    name,
    sys: { country },
    main: { temp, feels_like, humidity, pressure },
    wind: { speed },
    weather: [{ main: weatherMain, description, icon }],
  } = data;

  document.getElementById("city-name").textContent = `${name}, ${country}`;
  document.getElementById("current-datetime").textContent = new Date().toLocaleString([], {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  document.getElementById("weather-desc").textContent = description;
  document.getElementById("weather-icon").src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  document.getElementById("weather-icon").alt = description;
  document.getElementById("current-temp").textContent = formatTemp(temp);
  document.getElementById("feels-like").textContent = formatTemp(feels_like);
  document.getElementById("humidity").textContent = `${humidity}%`;
  document.getElementById("wind-speed").textContent = `${speed} m/s`;
  document.getElementById("pressure").textContent = `${pressure} hPa`;

  applyDynamicBackground(weatherMain, icon);
}

function renderForecast(days) {
  const grid = document.getElementById("forecast-grid");
  grid.innerHTML = "";

  days.forEach((day) => {
    const date = new Date(day.dt * 1000);
    const dayName = date.toLocaleDateString([], { weekday: "short" });
    const {
      main: { temp_max, temp_min },
      weather: [{ description, icon }],
    } = day;

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <div class="forecast-day">${dayName}</div>
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}" />
      <div class="forecast-temps">${formatTemp(temp_max)} / ${formatTemp(temp_min)}</div>
      <div class="forecast-cond">${description}</div>
    `;
    grid.appendChild(card);
  });
}

// ==========================================
// Event Listeners
// ==========================================
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!cityInput.value.trim()) return;
  fetchWeatherByCity(cityInput.value);
  cityInput.value = "";
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.history);
  renderHistory();
});

unitToggleBtn.addEventListener("click", () => {
  state.unit = state.unit === "C" ? "F" : "C";
  localStorage.setItem(STORAGE_KEYS.unit, state.unit);
  updateUnitUI();
});

geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
    () => showError("Location access denied. Please search for a city manually.")
  );
});

// Initialize
renderHistory();
updateUnitUI();
