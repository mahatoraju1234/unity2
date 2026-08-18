import { auth, db, IMGBB_API_KEY } from "./firebase.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";
import { doc, getDoc, setDoc, collection, addDoc, getDocs, deleteDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");

onAuthStateChanged(auth, function (user) {
  if (user) {
    loginSection.style.display = "none";
    dashboardSection.style.display = "block";
    loadCurrentLogo();
    loadGalleryAdmin();
  } else {
    loginSection.style.display = "flex";
    dashboardSection.style.display = "none";
  }
});

loginForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  loginError.style.display = "none";
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (err) {
    loginError.textContent = "Email ya Password galat cha.";
    loginError.style.display = "block";
  }
});

logoutBtn.addEventListener("click", function () { signOut(auth); });

async function uploadToImgBB(file) {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch("https://api.imgbb.com/1/upload?key=" + IMGBB_API_KEY, {
    method: "POST",
    body: formData
  });
  const data = await res.json();
  if (!data.success) throw new Error("Upload failed");
  return data.data.url;
}

document.getElementById("logoForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const fileInput = document.getElementById("logoInput");
  if (!fileInput.files[0]) return;
  const btn = e.target.querySelector("button");
  btn.disabled = true;
  btn.textContent = "Uploading...";
  try {
    const url = await uploadToImgBB(fileInput.files[0]);
    await setDoc(doc(db, "unitylegal_settings", "logo"), { logoUrl: url, updatedAt: serverTimestamp() });
    await loadCurrentLogo();
    fileInput.value = "";
    alert("Logo upload bhayo!");
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "Upload Logo";
  }
});

async function loadCurrentLogo() {
  const snap = await getDoc(doc(db, "unitylegal_settings", "logo"));
  const preview = document.getElementById("currentLogoPreview");
  if (snap.exists() && snap.data().logoUrl) {
    preview.src = snap.data().logoUrl;
    preview.style.display = "block";
  } else {
    preview.style.display = "none";
  }
}

document.getElementById("photosForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const fileInput = document.getElementById("photosInput");
  const files = Array.from(fileInput.files);
  if (files.length === 0) return;
  const btn = e.target.querySelector("button");
  btn.disabled = true;
  btn.textContent = "Uploading...";
  try {
    for (const file of files) {
      const url = await uploadToImgBB(file);
      await addDoc(collection(db, "unitylegal_gallery"), { imageUrl: url, createdAt: serverTimestamp() });
    }
    fileInput.value = "";
    await loadGalleryAdmin();
    alert("Photo(s) upload bhayo!");
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "Upload Photos";
  }
});

async function loadGalleryAdmin() {
  const grid = document.getElementById("adminGalleryGrid");
  grid.innerHTML = "";
  const q = query(collection(db, "unitylegal_gallery"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  document.getElementById("photoCount").textContent = snap.size;
  snap.forEach(function (docSnap) {
    const data = docSnap.data();
    const div = document.createElement("div");
    div.className = "admin-gallery-item";
    div.innerHTML = '<img src="' + data.imageUrl + '" alt="photo"><button class="btn-delete" data-id="' + docSnap.id + '">Delete</button>';
    grid.appendChild(div);
  });
  grid.querySelectorAll(".btn-delete").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      if (!confirm("Yo photo delete garne?")) return;
      await deleteDoc(doc(db, "unitylegal_gallery", btn.dataset.id));
      loadGalleryAdmin();
    });
  });
}