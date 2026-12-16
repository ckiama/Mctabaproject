// app.js

// --- Helper: show status messages ---
function showStatus(message, type) {
  const statusEl = document.getElementById("status");
  statusEl.textContent = message;
  statusEl.className = type; // "loading", "success", or "error"
}

// --- Fetch a single user's posts (returns a Promise) ---
async function fetchUserPosts(userId) {
  const response = await fetch(
    `https://jsonplaceholder.typicode.com/posts?userId=${userId}`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch posts for user ${userId}`);
  }

  return response.json();
}

// --- Main function: load and display users ---
async function loadUsers() {
  const button = document.getElementById("loadBtn");
  const userList = document.getElementById("user-list");

  // Disable button during loading
  button.disabled = true;
  button.textContent = "Loading...";
  userList.innerHTML = "";

  showStatus("Fetching users from API...", "loading");

  try {
    // Step 1: Fetch all users
    const response = await fetch("https://jsonplaceholder.typicode.com/users");

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const users = await response.json();

    // Step 2: Fetch posts for the first 5 users in parallel
    const selectedUsers = users.slice(0, 5);
    const postResults = await Promise.all(
      selectedUsers.map((user) => fetchUserPosts(user.id))
    );

    // Step 3: Combine user data with their post counts
    const usersWithPosts = selectedUsers.map((user, index) => ({
      ...user,
      postCount: postResults[index].length,
    }));

    // Step 4: Display results
    showStatus(
      `Successfully loaded ${usersWithPosts.length} users with post counts.`,
      "success"
    );

    userList.innerHTML = usersWithPosts
      .map(
        (user) => `
        <div class="user-card">
          <h3>${user.name}</h3>
          <p><span class="label">Email:</span> ${user.email}</p>
          <p><span class="label">Company:</span> ${user.company.name}</p>
          <p><span class="label">City:</span> ${user.address.city}</p>
          <p><span class="label">Posts:</span> ${user.postCount} published</p>
        </div>
      `
      )
      .join("");
  } catch (error) {
    showStatus(`Error: ${error.message}. Check your connection and try again.`, "error");
    console.error("Full error:", error);
  } finally {
    // Re-enable button whether we succeeded or failed
    button.disabled = false;
    button.textContent = "Load Users";
  }
}
