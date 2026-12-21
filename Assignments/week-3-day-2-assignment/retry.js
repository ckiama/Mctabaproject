// Week 3, Day 2 Assignment — Task 3: Fetch with Retry and Exponential Backoff
// Plus Bonus Challenge: Rate-Limited Concurrent Fetcher

// Fetches a URL and retries on failure with exponential backoff (1s, 2s, 4s).
async function fetchWithRetry(url, maxRetries = 3) {
  const startTime = Date.now();

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      console.log(`Attempt ${attempt} of ${maxRetries}: Success!`);
      return data;
    } catch (error) {
      if (attempt === maxRetries) {
        const elapsed = Date.now() - startTime;
        console.log(`Attempt ${attempt} of ${maxRetries} failed.`);
        throw new Error(
          `Failed after ${maxRetries} attempts (${elapsed}ms elapsed): ${error.message}`
        );
      }
      const waitTime = Math.pow(2, attempt - 1) * 1000; // 1000ms, 2000ms, 4000ms
      console.log(
        `Attempt ${attempt} of ${maxRetries} failed. Retrying in ${waitTime}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
}

// Fetches an array of URLs with at most maxConcurrent requests running at once,
// preserving the original input order in the returned array.
async function rateLimitedFetch(urls, maxConcurrent = 3) {
  const results = new Array(urls.length);
  let nextIndex = 0;
  let completed = 0;

  console.log(`Fetching ${Math.min(maxConcurrent, urls.length)} of ${urls.length} URLs...`);

  async function worker() {
    while (nextIndex < urls.length) {
      const currentIndex = nextIndex++;
      const response = await fetch(urls[currentIndex]);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${urls[currentIndex]}`);
      }
      results[currentIndex] = await response.json();
      completed++;
      console.log(`Completed: ${completed}/${urls.length}`);
    }
  }

  const workers = Array.from(
    { length: Math.min(maxConcurrent, urls.length) },
    () => worker()
  );
  await Promise.all(workers);
  return results;
}

async function run() {
  // Test 1: Valid URL
  const validUrl = "https://jsonplaceholder.typicode.com/posts/1";
  console.log(`Fetching ${validUrl}...`);
  try {
    const data = await fetchWithRetry(validUrl);
    console.log("Data:", { userId: data.userId, id: data.id, title: data.title });
  } catch (err) {
    console.log("Error:", err.message);
  }

  console.log("");

  // Test 2: Invalid URL (retries with exponential backoff)
  const invalidUrl = "https://jsonplaceholder.typicode.com/nonexistent";
  console.log(`Fetching ${invalidUrl}...`);
  try {
    await fetchWithRetry(invalidUrl);
  } catch (err) {
    console.log("Error:", err.message);
  }

  // Bonus: Rate-limited fetch of 10 URLs with max concurrency of 3
  console.log("\n=== Bonus: rateLimitedFetch (10 URLs, maxConcurrent = 3) ===");
  const postUrls = Array.from(
    { length: 10 },
    (_, i) => `https://jsonplaceholder.typicode.com/posts/${i + 1}`
  );
  const posts = await rateLimitedFetch(postUrls, 3);
  console.log(
    "Fetched post IDs in order:",
    posts.map((p) => p.id).join(", ")
  );
}

run();
