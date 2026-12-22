# WeatherNow — Live Weather Dashboard

A responsive weather dashboard built with HTML5, CSS3, and Vanilla JavaScript using the OpenWeatherMap API.

## Features

- **City Search & Autocomplete**: Search any city worldwide with Enter/button support and autocomplete from your last 10 searches.
- **Current Weather**: Displays city, country code, local date/time, temperature, weather icon, feels-like temperature, humidity, wind speed, and pressure.
- **5-Day Forecast**: 5-day summary cards (horizontally scrollable on mobile).
- **Celsius / Fahrenheit Toggle**: Converts all temperatures locally without extra API calls and saves your preference in `localStorage`.
- **Search History**: Saves the last 10 searched cities as clickable chips with a "Clear History" button.
- **Dynamic Backgrounds**: Adapts the background gradient to sunny, cloudy, rainy, snowy, or night conditions.
- **Geolocation**: "Use My Location" button using the browser's Geolocation API.
- **Offline Cache**: Caches the last successful response in `localStorage` and displays it with a "Last updated" notice if offline.

## API Setup

1. Sign up for a free API key at [openweathermap.org](https://openweathermap.org/api).
2. Open `js/app.js` and replace `YOUR_OPENWEATHERMAP_API_KEY` with your key.

## How to Run Locally

Open `index.html` in your browser, or run:

```bash
npx serve .
```
