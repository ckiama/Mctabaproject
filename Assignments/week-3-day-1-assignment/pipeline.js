// Week 3, Day 1 Assignment — Task 2: Data Processing Pipeline

const listings = [
  { name: "Cozy Studio Westlands", price: 3500, rating: 4.8, neighborhood: "Westlands", amenities: ["wifi", "kitchen", "parking"] },
  { name: "Modern Apartment Kilimani", price: 6000, rating: 4.9, neighborhood: "Kilimani", amenities: ["wifi", "pool", "gym", "kitchen"] },
  { name: "Budget Room Eastleigh", price: 1500, rating: 4.2, neighborhood: "Eastleigh", amenities: ["wifi"] },
  { name: "Luxury Penthouse Kilimani", price: 15000, rating: 4.7, neighborhood: "Kilimani", amenities: ["wifi", "pool", "gym", "kitchen", "parking", "balcony"] },
  { name: "Garden Cottage Karen", price: 8000, rating: 4.6, neighborhood: "Karen", amenities: ["wifi", "kitchen", "garden", "parking"] },
  { name: "Artist Loft Westlands", price: 4500, rating: 4.5, neighborhood: "Westlands", amenities: ["wifi", "kitchen"] },
  { name: "Family Home Karen", price: 12000, rating: 4.9, neighborhood: "Karen", amenities: ["wifi", "kitchen", "garden", "parking", "pool"] },
  { name: "Studio Near CBD", price: 2000, rating: 3.9, neighborhood: "CBD", amenities: ["wifi"] },
  { name: "Riverside Apartment", price: 5500, rating: 4.4, neighborhood: "Westlands", amenities: ["wifi", "kitchen", "gym"] },
  { name: "Backpacker Hostel Westlands", price: 800, rating: 4.1, neighborhood: "Westlands", amenities: ["wifi"] },
];

// Filters listings by neighborhood and max price, sorts by rating descending,
// takes the top 5, and formats each as a readable summary string.
function findTopListings(listings, neighborhood, maxPrice) {
  return listings
    .filter((l) => l.neighborhood === neighborhood)
    .filter((l) => l.price <= maxPrice)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5)
    .map(
      (l) =>
        `⭐ ${l.rating} — ${l.name} (KES ${l.price.toLocaleString("en-US")}/night) — ${l.amenities.join(", ")}`
    );
}

console.log("Top listings in Westlands under KES 5,000:");
findTopListings(listings, "Westlands", 5000).forEach((item, i) => {
  console.log(`${i + 1}. ${item}`);
});

console.log("\nTop listings in Kilimani under KES 10,000:");
findTopListings(listings, "Kilimani", 10000).forEach((item, i) => {
  console.log(`${i + 1}. ${item}`);
});
