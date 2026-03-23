// Load sidebar into page
async function loadSidebar() {
  const res = await fetch("components/sidebar.html");
  const data = await res.text();

  document.getElementById("sidebar-container").innerHTML = data;

  setActiveMenu();
}

// Highlight active page
function setActiveMenu() {
  const path = window.location.pathname;
  const page = path.split("/").pop().replace(".html", "");

  document.querySelectorAll(".nav-item").forEach(item => {
    if (item.dataset.page === page) {
      item.classList.add("active");
    }
  });
}

// Logout
function logout() {
  localStorage.clear();
  window.location.href = "/client/admin/login.html";
}

// Call on load
loadSidebar();