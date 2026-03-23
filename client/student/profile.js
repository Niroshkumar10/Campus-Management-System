const BASE_URL = "http://localhost:8000";

async function loadProfile() {
  const studentId = localStorage.getItem("studentId");

  const res = await fetch(`${BASE_URL}/api/students/${studentId}`, {
    headers: {
      Authorization: localStorage.getItem("token")
    }
  });

  const data = await res.json();

  document.getElementById("name").innerText = data.name;
  document.getElementById("email").innerText = data.email;
  document.getElementById("phone").innerText = data.phone;
  document.getElementById("dept").innerText =
    data.departmentId?.name || "";
  document.getElementById("year").innerText = data.year;
}

loadProfile();