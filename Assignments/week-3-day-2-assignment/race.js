// Week 3, Day 2 Assignment — Task 2: API Race

const endpoints = [
  { label: "posts", url: "https://jsonplaceholder.typicode.com/posts/1" },
  { label: "users", url: "https://jsonplaceholder.typicode.com/users/1" },
  { label: "todos", url: "https://jsonplaceholder.typicode.com/todos/1" },
];

// Fetches a URL and records how many milliseconds the request took.
async function timedFetch(label, url) {
  const start = Date.now();
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${label} failed with HTTP ${response.status}`);
  }
  const data = await response.json();
  const duration = Date.now() - start;
  return { label, data, duration };
}

async function run() {
  // 1. Promise.all() — fetch all 3 simultaneously and measure total time
  const startTime = Date.now();
  const results = await Promise.all(
    endpoints.map((ep) => timedFetch(ep.label, ep.url))
  );
  const totalTime = Date.now() - startTime;

  const [postResult, userResult, todoResult] = results;

  console.log("=== Promise.all Results ===");
  console.log("Post:", {
    userId: postResult.data.userId,
    id: postResult.data.id,
    title: postResult.data.title,
  });
  console.log("User:", {
    id: userResult.data.id,
    name: userResult.data.name,
    email: userResult.data.email,
  });
  console.log("Todo:", {
    userId: todoResult.data.userId,
    id: todoResult.data.id,
    title: todoResult.data.title,
    completed: todoResult.data.completed,
  });
  console.log(`All completed in: ${totalTime}ms`);

  // 2. Promise.race() — determine which API responds first
  const winner = await Promise.race(
    endpoints.map((ep) => timedFetch(ep.label, ep.url))
  );
  console.log("\n=== Promise.race Winner ===");
  console.log(`Fastest API: ${winner.label} (${winner.duration}ms)`);

  // 3. Individual timings from the parallel run
  console.log("\n=== Individual Timings ===");
  results.forEach((r) => {
    console.log(`${r.label}: ${r.duration}ms`);
  });

  // 4. Promise.allSettled() — handle partial failures gracefully
  console.log("\n=== Promise.allSettled (with 1 failing URL) ===");
  const mixedEndpoints = [
    ...endpoints,
    { label: "broken", url: "https://jsonplaceholder.typicode.com/nonexistent-404" },
  ];

  const settled = await Promise.allSettled(
    mixedEndpoints.map((ep) => timedFetch(ep.label, ep.url))
  );

  settled.forEach((outcome, index) => {
    const label = mixedEndpoints[index].label;
    if (outcome.status === "fulfilled") {
      console.log(`${label}: fulfilled (${outcome.value.duration}ms)`);
    } else {
      console.log(`${label}: rejected (${outcome.reason.message})`);
    }
  });
}

run();
