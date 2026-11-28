import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC5FY5-yLaB4BiHuI9KvtYD-7PV4STIODw",
  authDomain: "muebles-samantha.firebaseapp.com",
  projectId: "muebles-samantha",
  storageBucket: "muebles-samantha.firebasestorage.app",
  messagingSenderId: "778080831934",
  appId: "1:778080831934:web:f4a0c1cea72da5b54711ef",
  measurementId: "G-LTY03TN1V9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const mueblesCol = collection(db, "muebles");
const clientesCol = collection(db, "clientes");

const SESSION_KEY = "ms_auth_user_v1";
const LOCAL_MUEBLES_KEY = "ms_local_muebles_v1";
const LOCAL_CLIENTES_KEY = "ms_local_clientes_v1";

const defaultMuebles = [
  { nombre: "Sofá Chester Azul", categoria: "Salas", precio: 1200000, stock: 5, icono: "fa-couch" },
  { nombre: "Silla Comedor Roble", categoria: "Comedores", precio: 350000, stock: 12, icono: "fa-chair" },
  { nombre: "Cama King Size", categoria: "Alcobas", precio: 2500000, stock: 4, icono: "fa-bed" },
  { nombre: "Sofá en L Gris", categoria: "Salas", precio: 1800000, stock: 6, icono: "fa-couch" }
];

const screenLogin = document.getElementById("screen-login");
const screenError = document.getElementById("screen-error");
const screenApp = document.getElementById("screen-app");

const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const btnDemoAccess = document.getElementById("btn-demo-access");
const btnReintentar = document.getElementById("btn-reintentar");
const btnLogout = document.getElementById("btn-logout");

const dbBadge = document.getElementById("db-badge");
const activeUserLabel = document.getElementById("active-user-label");
const toastBox = document.getElementById("toast-box");
const navBtns = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view-section");

const catalogoGrid = document.getElementById("catalogo-grid");
const searchMueble = document.getElementById("search-mueble");
const filterCat = document.getElementById("filter-cat");
const muebleForm = document.getElementById("mueble-form");
const muebleFormTitle = document.getElementById("mueble-form-title");
const muebleIdInput = document.getElementById("mueble-id");
const mNombre = document.getElementById("m-nombre");
const mCategoria = document.getElementById("m-categoria");
const mPrecio = document.getElementById("m-precio");
const mStock = document.getElementById("m-stock");

const clienteForm = document.getElementById("cliente-form");
const cNombre = document.getElementById("c-nombre");
const cCedula = document.getElementById("c-cedula");
const cFecha = document.getElementById("c-fecha");
const clientesTbody = document.getElementById("clientes-tbody");

let mueblesList = [];
let clientesList = [];
let firestoreOk = true;

function showToast(msg) {
  if (!toastBox) return;
  toastBox.textContent = msg;
  toastBox.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastBox.classList.add("hidden"), 3200);
}

function formatCOP(val) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(Number(val || 0));
}

function showOnlyScreen(target) {
  screenLogin?.classList.toggle("hidden", target !== "login");
  screenError?.classList.toggle("hidden", target !== "error");
  screenApp?.classList.toggle("hidden", target !== "app");
}

function getAuthUser() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function completeLogin(email) {
  const clean = String(email || "").trim().toLowerCase();
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email: clean }));
  loginForm?.reset();
  checkAuthAndRender();
}

function checkAuthAndRender() {
  const user = getAuthUser();
  if (!user) {
    showOnlyScreen("login");
    return;
  }
  if (activeUserLabel) activeUserLabel.textContent = user.email;
  showOnlyScreen("app");
  loadAppData();
}

loginForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = (loginEmail?.value || "").trim().toLowerCase();
  const pass = (loginPassword?.value || "").trim();
  if (!email.includes("@") || pass.length < 4) {
    showOnlyScreen("error");
    return;
  }
  completeLogin(email);
});

btnDemoAccess?.addEventListener("click", () => {
  completeLogin("admin@mueblessamantha.com");
});

btnReintentar?.addEventListener("click", () => {
  showOnlyScreen("login");
});

btnLogout?.addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  showOnlyScreen("login");
});

function switchToView(viewName) {
  navBtns.forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  views.forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
}

navBtns.forEach((btn) => {
  btn.addEventListener("click", () => switchToView(btn.dataset.view));
});

function readLocal(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return [...fallback];
  }
  return JSON.parse(raw);
}

function writeLocal(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

async function loadAppData() {
  try {
    const [mSnap, cSnap] = await Promise.all([getDocs(mueblesCol), getDocs(clientesCol)]);
    mueblesList = mSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    clientesList = cSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (mueblesList.length === 0) {
      for (const item of defaultMuebles) {
        const created = await addDoc(mueblesCol, item);
        mueblesList.push({ id: created.id, ...item });
      }
    }

    firestoreOk = true;
    if (dbBadge) dbBadge.textContent = "Conectado a Firestore";
  } catch (_) {
    firestoreOk = false;
    if (dbBadge) dbBadge.textContent = "Respaldo Local";
    mueblesList = readLocal(
      LOCAL_MUEBLES_KEY,
      defaultMuebles.map((m, i) => ({ id: `loc-m-${i + 1}`, ...m }))
    );
    clientesList = readLocal(LOCAL_CLIENTES_KEY, []);
  }

  renderCatalogo();
  renderClientes();
}

function getCategoryIcon(cat) {
  if (cat === "Comedores") return "fa-chair";
  if (cat === "Alcobas") return "fa-bed";
  return "fa-couch";
}

function renderCatalogo() {
  if (!catalogoGrid) return;
  const query = (searchMueble?.value || "").trim().toLowerCase();
  const cat = filterCat?.value || "Todas";

  const filtered = mueblesList.filter((m) => {
    const okName = String(m.nombre || "").toLowerCase().includes(query);
    const okCat = cat === "Todas" || m.categoria === cat;
    return okName && okCat;
  });

  if (filtered.length === 0) {
    catalogoGrid.innerHTML = `<p>No hay muebles que coincidan con el filtro.</p>`;
    return;
  }

  catalogoGrid.innerHTML = filtered
    .map(
      (m) => `
      <article class="product-card">
        <div>
          <div class="product-image">
            <i class="fas ${m.icono || getCategoryIcon(m.categoria)} fa-3x"></i>
            <span style="font-size:12px;font-weight:bold;">${m.categoria || "Muebles"}</span>
          </div>
          <div class="product-info">
            <h3>${m.nombre}</h3>
            <div class="product-meta">Stock disponible: <strong>${m.stock ?? 0}</strong></div>
            <span class="price">${formatCOP(m.precio)}</span>
          </div>
        </div>
        <div style="padding: 0 18px 18px;">
          <button type="button" class="btn-buy" onclick="window.agregarCarrito('${m.id}')">Agregar al Carrito</button>
          <div class="card-crud-actions">
            <button type="button" class="btn-mini-edit" onclick="window.prepararEdicion('${m.id}')">Editar</button>
            <button type="button" class="btn-mini-del" onclick="window.eliminarMueble('${m.id}')">Eliminar</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

window.agregarCarrito = async function (id) {
  const item = mueblesList.find((m) => String(m.id) === String(id));
  if (!item) return;
  if (Number(item.stock) <= 0) {
    showToast(`Sin stock disponible para "${item.nombre}".`);
    return;
  }
  const nextStock = Number(item.stock) - 1;
  if (firestoreOk) {
    try {
      await updateDoc(doc(db, "muebles", item.id), { stock: nextStock });
      await loadAppData();
      showToast(`"${item.nombre}" agregado. Stock restante: ${nextStock}.`);
      return;
    } catch (_) {
      firestoreOk = false;
    }
  }
  const updated = mueblesList.map((m) => (String(m.id) === String(id) ? { ...m, stock: nextStock } : m));
  writeLocal(LOCAL_MUEBLES_KEY, updated);
  mueblesList = updated;
  renderCatalogo();
  showToast(`"${item.nombre}" agregado. Stock restante: ${nextStock}.`);
};

window.prepararEdicion = function (id) {
  const item = mueblesList.find((m) => String(m.id) === String(id));
  if (!item) return;
  muebleIdInput.value = item.id;
  mNombre.value = item.nombre || "";
  mCategoria.value = item.categoria || "Salas";
  mPrecio.value = item.precio ?? 0;
  mStock.value = item.stock ?? 0;
  muebleFormTitle.textContent = "Editar Mueble";
  switchToView("muebles");
};

window.eliminarMueble = async function (id) {
  if (!confirm("¿Eliminar este mueble del catálogo?")) return;
  if (firestoreOk) {
    try {
      await deleteDoc(doc(db, "muebles", id));
      await loadAppData();
      showToast("Mueble eliminado de Firestore.");
      return;
    } catch (_) {
      firestoreOk = false;
    }
  }
  const updated = mueblesList.filter((m) => String(m.id) !== String(id));
  writeLocal(LOCAL_MUEBLES_KEY, updated);
  mueblesList = updated;
  renderCatalogo();
  showToast("Mueble eliminado.");
};

muebleForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    nombre: mNombre.value.trim(),
    categoria: mCategoria.value,
    precio: Number(mPrecio.value),
    stock: Number(mStock.value),
    icono: getCategoryIcon(mCategoria.value)
  };
  const editId = muebleIdInput.value;

  if (firestoreOk) {
    try {
      if (editId) {
        await updateDoc(doc(db, "muebles", editId), payload);
        showToast("Mueble actualizado en Firestore.");
      } else {
        await addDoc(mueblesCol, payload);
        showToast("Mueble guardado en Firestore.");
      }
      muebleForm.reset();
      muebleIdInput.value = "";
      muebleFormTitle.textContent = "Registrar Nuevo Mueble";
      await loadAppData();
      switchToView("catalogo");
      return;
    } catch (_) {
      firestoreOk = false;
    }
  }

  const current = readLocal(LOCAL_MUEBLES_KEY, mueblesList);
  if (editId) {
    writeLocal(LOCAL_MUEBLES_KEY, current.map((m) => (String(m.id) === String(editId) ? { ...m, ...payload } : m)));
  } else {
    writeLocal(LOCAL_MUEBLES_KEY, [...current, { id: `loc-m-${Date.now()}`, ...payload }]);
  }
  muebleForm.reset();
  muebleIdInput.value = "";
  muebleFormTitle.textContent = "Registrar Nuevo Mueble";
  await loadAppData();
  switchToView("catalogo");
  showToast("Mueble guardado.");
});

searchMueble?.addEventListener("input", renderCatalogo);
filterCat?.addEventListener("change", renderCatalogo);

function renderClientes() {
  if (!clientesTbody) return;
  if (clientesList.length === 0) {
    clientesTbody.innerHTML = `<tr><td colspan="4">Aún no hay clientes registrados.</td></tr>`;
    return;
  }
  clientesTbody.innerHTML = clientesList
    .map(
      (c) => `
      <tr>
        <td><strong>${c.nombre}</strong></td>
        <td>${c.cedula}</td>
        <td>${c.fechaNacimiento || "-"}</td>
        <td><button type="button" class="btn-mini-del" onclick="window.eliminarCliente('${c.id}')">Eliminar</button></td>
      </tr>
    `
    )
    .join("");
}

window.eliminarCliente = async function (id) {
  if (firestoreOk) {
    try {
      await deleteDoc(doc(db, "clientes", id));
      await loadAppData();
      showToast("Cliente eliminado.");
      return;
    } catch (_) {
      firestoreOk = false;
    }
  }
  const updated = clientesList.filter((c) => String(c.id) !== String(id));
  writeLocal(LOCAL_CLIENTES_KEY, updated);
  clientesList = updated;
  renderClientes();
  showToast("Cliente eliminado.");
};

clienteForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    nombre: cNombre.value.trim(),
    cedula: cCedula.value.trim(),
    fechaNacimiento: cFecha.value
  };

  if (firestoreOk) {
    try {
      await addDoc(clientesCol, payload);
      clienteForm.reset();
      await loadAppData();
      showToast("Cliente guardado en Firestore.");
      return;
    } catch (_) {
      firestoreOk = false;
    }
  }

  const current = readLocal(LOCAL_CLIENTES_KEY, clientesList);
  writeLocal(LOCAL_CLIENTES_KEY, [...current, { id: `loc-c-${Date.now()}`, ...payload }]);
  clienteForm.reset();
  await loadAppData();
  showToast("Cliente guardado.");
});

checkAuthAndRender();