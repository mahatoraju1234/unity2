import { db } from "./firebase.js";
import { doc, getDoc, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

async function loadLogo() {
  try {
    const snap = await getDoc(doc(db, "unitylegal_settings", "logo"));
    if (snap.exists() && snap.data().logoUrl) {
      const img = document.getElementById("logoImg");
      const placeholder = document.getElementById("logoPlaceholder");
      img.src = snap.data().logoUrl;
      img.style.display = "block";
      placeholder.style.display = "none";
    }
  } catch (e) {
    console.error("Logo load error:", e);
  }
}

async function loadGallery() {
  const galleryGrid = document.getElementById("galleryGrid");
  const emptyMsg = document.getElementById("galleryEmpty");
  try {
    const q = query(collection(db, "unitylegal_gallery"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) return;
    emptyMsg.style.display = "none";
    galleryGrid.style.display = "grid";
    snap.forEach(function (docSnap) {
      const data = docSnap.data();
      const div = document.createElement("div");
      div.className = "gallery-item";
      div.innerHTML = '<img src="' + data.imageUrl + '" alt="Unity Legal Associates">';
      galleryGrid.appendChild(div);
    });
  } catch (e) {
    console.error("Gallery load error:", e);
  }
}

loadLogo();
loadGallery();