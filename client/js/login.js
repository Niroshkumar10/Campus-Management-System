async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch("http://localhost:8000/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("name", data.user.name);
    localStorage.setItem("role", data.user.role);
    localStorage.setItem("studentId", data.user._id);

    if (data.user.role === "admin") {
      window.location.href = "/client/admin/dashboard.html";
    } else {
      alert("Only admin UI created now");
    }
  } else {
    alert(data.msg || "Login failed");
  }
}