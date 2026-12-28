# MovieFinder — Week 4 Weekend Project

A React + Tailwind CSS movie, series, and episode search application powered by the OMDB API, styled in a **Black & Emerald** theme.

## Features

- **Black & Emerald Theme**: Sleek dark UI (`neutral-950` / `neutral-900`) with emerald (`emerald-500` / `emerald-400`) accents.
- **Latest Episodes First**: Search results automatically prioritize `episode` results first, followed by other shows sorted by newest year.
- **Auto-Play Next Episode**: Detail page includes a 5-second auto-play countdown to the next item in the queue, with Pause/Play Next controls.
- **Search, Filters & Pagination**: Search by title, filter by type (`Episode`, `Series`, `Movie`) and year, view recent searches (last 5 in `localStorage`), and load more results.
- **Favourites**: Save/remove favourites with `localStorage` persistence and a live count badge in the navbar.

## API Setup

1. Get a free API key at [omdbapi.com](https://www.omdbapi.com/apikey.aspx).
2. Replace `YOUR_OMDB_API_KEY` in `src/pages/SearchPage.jsx` and `src/pages/DetailPage.jsx`.

## How to Run Locally

```bash
npm install
npm run dev
```
