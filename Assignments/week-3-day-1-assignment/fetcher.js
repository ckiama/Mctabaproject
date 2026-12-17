// Week 3, Day 1 Assignment — Task 3: Error-Resilient Data Fetcher

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Fetches JSON from a URL with up to 3 attempts and a 1-second delay between retries.
async function resilientFetch(url, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    console.log(`Attempt ${attempt} of ${maxRetries} for ${url}...`);
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (err) {
      if (attempt < maxRetries) {
        await delay(1000);
      }
    }
  }

  return {
    success: false,
    error: `Failed after ${maxRetries} attempts`,
    url,
    attempts: maxRetries,
  };
}

async function run() {
  const validUrl = "https://jsonplaceholder.typicode.com/posts/1";
  const validResult = await resilientFetch(validUrl);
  if (validResult.success === false) {
    console.log("❌ Failed:", validResult);
  } else {
    console.log("✅ Success:", validResult);
  }

  console.log("");

  const invalidUrl = "https://jsonplaceholder.typicode.com/invalid-endpoint-that-404s";
  const invalidResult = await resilientFetch(invalidUrl);
  if (invalidResult.success === false) {
    console.log("❌ Failed:", invalidResult);
  } else {
    console.log("✅ Success:", invalidResult);
  }
}

run();
