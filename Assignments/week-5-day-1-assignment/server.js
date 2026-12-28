import express from "express";

const app = express();
const PORT = 3000;

// Parse incoming JSON request bodies
app.use(express.json());

let cities = [
  { id: 1, name: "Nairobi", county: "Nairobi", population: 4397073 },
  { id: 2, name: "Mombasa", county: "Mombasa", population: 1208333 },
  { id: 3, name: "Kisumu", county: "Kisumu", population: 610082 },
  { id: 4, name: "Nakuru", county: "Nakuru", population: 570674 },
  { id: 5, name: "Eldoret", county: "Uasin Gishu", population: 475716 },
  { id: 6, name: "Thika", county: "Kiambu", population: 279429 },
  { id: 7, name: "Malindi", county: "Kilifi", population: 207253 },
  { id: 8, name: "Kitale", county: "Trans-Nzoia", population: 220111 },
];

// Task 1: GET /api/cities with optional county and minPopulation filters
app.get("/api/cities", (req, res) => {
  let result = cities;

  if (req.query.county) {
    const countyQuery = req.query.county.toLowerCase();
    result = result.filter((c) => c.county.toLowerCase() === countyQuery);
  }

  if (req.query.minPopulation) {
    const minPop = Number(req.query.minPopulation);
    if (!Number.isNaN(minPop)) {
      result = result.filter((c) => c.population > minPop);
    }
  }

  res.status(200).json({
    success: true,
    count: result.length,
    data: result,
  });
});

// Bonus: GET /api/cities/:id — returns a single city by ID
app.get("/api/cities/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const city = cities.find((c) => c.id === id);

  if (!city) {
    return res.status(404).json({
      success: false,
      error: `City with ID ${req.params.id} not found`,
    });
  }

  res.status(200).json({
    success: true,
    data: city,
  });
});

// Task 2: POST /api/cities — creates a new city with validation
app.post("/api/cities", (req, res) => {
  const { name, county, population } = req.body;

  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof county !== "string" ||
    county.trim() === ""
  ) {
    return res.status(400).json({
      success: false,
      error: "Name and county are required",
    });
  }

  if (typeof population !== "number" || population <= 0) {
    return res.status(400).json({
      success: false,
      error: "Population must be a positive number",
    });
  }

  const newId = cities.length > 0 ? Math.max(...cities.map((c) => c.id)) + 1 : 1;
  const newCity = {
    id: newId,
    name: name.trim(),
    county: county.trim(),
    population,
  };

  cities.push(newCity);

  res.status(201).json({
    success: true,
    data: newCity,
  });
});

// Bonus: PATCH /api/cities/:id — partial update
app.patch("/api/cities/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const city = cities.find((c) => c.id === id);

  if (!city) {
    return res.status(404).json({
      success: false,
      error: `City with ID ${req.params.id} not found`,
    });
  }

  const { name, county, population } = req.body;
  if (typeof name === "string" && name.trim() !== "") city.name = name.trim();
  if (typeof county === "string" && county.trim() !== "") city.county = county.trim();
  if (typeof population === "number" && population > 0) city.population = population;

  res.status(200).json({
    success: true,
    data: city,
  });
});

// Task 3: DELETE /api/cities/:id — removes a city by ID
app.delete("/api/cities/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = cities.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: `City with ID ${req.params.id} not found`,
    });
  }

  const [deletedCity] = cities.splice(index, 1);

  res.status(200).json({
    success: true,
    message: "City deleted",
    data: deletedCity,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
