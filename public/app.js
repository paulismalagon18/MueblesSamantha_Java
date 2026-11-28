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
const pedidosCol = collection(db, "pedidos");

const SESSION_KEY = "ms_auth_user_v3";
const LOCAL_MUEBLES_KEY = "ms_local_muebles_v3";
const LOCAL_CLIENTES_KEY = "ms_local_clientes_v3";
const LOCAL_PEDIDOS_KEY = "ms_local_pedidos_v3";

const ADMIN_CREDENTIAL = {
  email: "admin@mueblessamantha.com",
  password: "Admin2026*",
  nombre: "Administrador Muebles Samantha"
};

const defaultClientes = [
  {
    nombre: "Cliente Demostración",
    cedula: "1010101010",
    fechaNacimiento: "1998-05-15",
    email: "cliente@mueblessamantha.com",
    password: "Cliente2026*"
  }
];

const defaultMuebles = [
  {
    nombre: "Sofá Chester Azul",
    categoria: "Salas",
    precio: 1200000,
    stock: 5,
    icono: "fa-couch",
    descripcion: "Sofá de tres puestos tapizado en terciopelo azul marino de alta resistencia, estructura en madera inmunizada y patas torneadas."
  },
  {
    nombre: "Silla Comedor Roble",
    categoria: "Comedores",
    precio: 350000,
    stock: 12,
    icono: "fa-chair",
    descripcion: "Silla ergonómica fabricada en madera de roble macizo con asiento acolchado en tela antifluidos y acabado natural."
  },
  {
    nombre: "Cama King Size",
    categoria: "Alcobas",
    precio: 2500000,
    stock: 4,
    icono: "fa-bed",
    descripcion: "Cama King Size con cabecero capitoneado de lujo, base reforzada en madera natural y garantía estructural de 2 años."
  },
  {
    nombre: "Sofá en L Gris",
    categoria: "Salas",
    precio: 1800000,
    stock: 6,
    icono: "fa-couch",
    descripcion: "Sofá esquinero modular en tono gris neutro, cojines de espuma de alta densidad y diseño ideal para salas modernas."
  }
];

const screenLogin = document.getElementById("screen-login");
const screenRegister = document.getElementById("screen-register");
const screenError = document.getElementById("screen-error");
const screenApp = document.getElementById("screen-app");

const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const btnOpenRegister = document.getElementById("btn-open-register");
const btnBackLogin = document.getElementById("btn-back-login");
const publicRegisterForm = document.getElementById("public-register-form");
const regNombre = document.getElementById("reg-nombre");
const regCedula = document.getElementById("reg-cedula");
const regFecha = document.getElementById("reg-fecha");
const regEmail = document.getElementById("reg-email");
const regPassword = document.getElementById("reg-password");
const btnReintentar = document.getElementById("btn-reintentar");
const btnLogout = document.getElementById("btn-logout");

const dbBadge = document.getElementById("db-badge");
const roleBadge = document.getElementById("role-badge");
const activeUserLabel = document.getElementById("active-user-label");
const heroSubtitle = document.getElementById("hero-subtitle");
const toastBox = document.getElementById("toast-box");
const navBtns = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view-section");
const adminElements = document.querySelectorAll(".admin-only");

const catalogoGrid = document.getElementById("catalogo-grid");
const searchMueble = document.getElementById("search-mueble");
const filterCat = document.getElementById("filter-cat");
const detalleContent = document.getElementById("detalle-content");
const btnVolverCatalogo = document.getElementById("btn-volver-catalogo");

const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const checkoutForm = document.getElementById("checkout-form");
const buyNombre = document.getElementById("buy-nombre");
const buyCiudad = document.getElementById("buy-ciudad");
const buyMetodo = document.getElementById("buy-metodo");
const purchaseReceipt = document.getElementById("purchase-receipt");

const kpiIngresos = document.getElementById("kpi-ingresos");
const kpiPedidos = document.getElementById("kpi-pedidos");
const kpiUnidades = document.getElementById("kpi-unidades");
const kpiClientes = document.getElementById("kpi-clientes");
const kpiMuebles = document.getElementById("kpi-muebles");
const ventasTbody = document.getElementById("ventas-tbody");

const muebleForm = document.getElementById("mueble-form");
const muebleFormTitle = document.getElementById("mueble-form-title");
const muebleIdInput = document.getElementById("mueble-id");
const mNombre = document.getElementById("m-nombre");
const mCategoria = document.getElementById("m-categoria");
const mPrecio = document.getElementById("m-precio");
const mStock = document.getElementById("m-stock");
const mDescripcion = document.getElementById("m-descripcion");
const adminMueblesTbody = document.getElementById("admin-muebles-tbody");

const clienteForm = document.getElementById("cliente-form");
const cNombre = document.getElementById("c-nombre");
const cCedula = document.getElementById("c-cedula");
const cFecha = document.getElementById("c-fecha");
const cEmail = document.getElementById("c-email");
const cPassword = document.getElementById("c-password");
const clientesTbody = document.getElementById("clientes-tbody");

let mueblesList = [];
let clientesList = [];
let pedidosList = [];
let cartItems = [];
let firestoreOk = true;

function cleanUrlQuery() {
  if (window.location.search) {
    window.history.replaceState({}, "", window.location.pathname);
  }
}

function showToast(msg) {
  if (!toastBox) return;
  toastBox.textContent = msg;
  toastBox.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastBox.classList.add("hidden"), 3800);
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
  screenRegister?.classList.toggle("hidden", target !== "register");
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

function isAdmin() {
  return getAuthUser()?.role === "admin";
}

function applyRolePermissions() {
  const admin = isAdmin();
  const user = getAuthUser();
  adminElements.forEach((el) => {
    el.classList.toggle("hidden", !admin);
  });

  if (roleBadge) {
    roleBadge.textContent = admin ? "ADMINISTRADOR" : "CLIENTE";
  }

  if (heroSubtitle) {
    heroSubtitle.textContent = admin
      ? "Panel Administrativo — Ventas, Inventario y Clientes"
      : "Diseños exclusivos y confort garantizado — Tienda en Línea";
  }

  if (buyNombre && user?.nombre && !admin) {
    buyNombre.value = user.nombre;
  }

  const activeNav = document.querySelector(".nav-btn.active");
  if (!admin && activeNav && activeNav.classList.contains("admin-only")) {
    switchToView("catalogo");
  }
}

function completeLogin(email, role, nombre = "") {
  const clean = String(email || "").trim().toLowerCase();
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email: clean, role, nombre }));
  loginForm?.reset();
  publicRegisterForm?.reset();
  cleanUrlQuery();
  checkAuthAndRender();
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return [...fallback];
    }
    return parsed;
  } catch (_) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return [...fallback];
  }
}

function writeLocal(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getDefaultClientesWithIds() {
  return defaultClientes.map((c, i) => ({ id: `loc-c-${i + 1}`, ...c }));
}

function getDefaultMueblesWithIds() {
  return defaultMuebles.map((m, i) => ({ id: `loc-m-${i + 1}`, ...m }));
}

async function fetchAllClientesForAuth() {
  let merged = readLocal(LOCAL_CLIENTES_KEY, getDefaultClientesWithIds());
  if (merged.length === 0) {
    merged = getDefaultClientesWithIds();
    writeLocal(LOCAL_CLIENTES_KEY, merged);
  }
  try {
    const snap = await getDocs(clientesCol);
    const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const byEmail = new Map();
    [...merged, ...remote].forEach((c) => {
      if (c.email) byEmail.set(String(c.email).toLowerCase(), c);
    });
    return Array.from(byEmail.values());
  } catch (_) {
    return merged;
  }
}

function checkAuthAndRender() {
  cleanUrlQuery();
  const user = getAuthUser();
  if (!user) {
    showOnlyScreen("login");
    return;
  }
  if (activeUserLabel) activeUserLabel.textContent = user.email;
  applyRolePermissions();
  showOnlyScreen("app");
  loadAppData();
}

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = (loginEmail?.value || "").trim().toLowerCase();
  const pass = (loginPassword?.value || "").trim();

  if (email === ADMIN_CREDENTIAL.email && pass === ADMIN_CREDENTIAL.password) {
    completeLogin(email, "admin", ADMIN_CREDENTIAL.nombre);
    return;
  }

  const allClients = await fetchAllClientesForAuth();
  const foundClient = allClients.find(
    (c) => String(c.email || "").trim().toLowerCase() === email && String(c.password || "") === pass
  );

  if (foundClient) {
    completeLogin(email, "user", foundClient.nombre || "");
    return;
  }

  showOnlyScreen("error");
});

btnOpenRegister?.addEventListener("click", () => {
  showOnlyScreen("register");
});

btnBackLogin?.addEventListener("click", () => {
  showOnlyScreen("login");
});

publicRegisterForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = (regNombre?.value || "").trim();
  const cedula = (regCedula?.value || "").trim();
  const fechaNacimiento = regFecha?.value || "";
  const email = (regEmail?.value || "").trim().toLowerCase();
  const password = (regPassword?.value || "").trim();

  if (!nombre || !cedula || !email || password.length < 6) {
    alert("Completa todos los campos y usa una contraseña de al menos 6 caracteres.");
    return;
  }

  if (email === ADMIN_CREDENTIAL.email) {
    alert("Ese correo está reservado para administración.");
    return;
  }

  const allClients = await fetchAllClientesForAuth();
  if (allClients.some((c) => String(c.email || "").toLowerCase() === email)) {
    alert("Ya existe una cuenta registrada con ese correo electrónico.");
    return;
  }

  const payload = { nombre, cedula, fechaNacimiento, email, password };
  let savedId = `loc-c-${Date.now()}`;

  try {
    const created = await addDoc(clientesCol, payload);
    savedId = created.id;
  } catch (_) {
    // Continúa con respaldo local si Firestore no responde
  }

  const currentLocal = readLocal(LOCAL_CLIENTES_KEY, getDefaultClientesWithIds());
  writeLocal(LOCAL_CLIENTES_KEY, [...currentLocal, { id: savedId, ...payload }]);

  completeLogin(email, "user", nombre);
  setTimeout(() => showToast(`¡Bienvenido, ${nombre}! Tu cuenta fue creada correctamente.`), 250);
});

btnReintentar?.addEventListener("click", () => {
  showOnlyScreen("login");
});

btnLogout?.addEventListener("click", () => {
  cartItems = [];
  purchaseReceipt?.classList.add("hidden");
  sessionStorage.removeItem(SESSION_KEY);
  showOnlyScreen("login");
});

function switchToView(viewName) {
  const adminViews = ["dashboard", "muebles", "clientes"];
  if (adminViews.includes(viewName) && !isAdmin()) {
    viewName = "catalogo";
  }
  navBtns.forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  views.forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
}

navBtns.forEach((btn) => {
  btn.addEventListener("click", () => switchToView(btn.dataset.view));
});

btnVolverCatalogo?.addEventListener("click", () => {
  switchToView("catalogo");
});

async function loadAppData() {
  try {
    const [mSnap, cSnap, pSnap] = await Promise.all([
      getDocs(mueblesCol),
      getDocs(clientesCol),
      getDocs(pedidosCol)
    ]);

    mueblesList = mSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    clientesList = cSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    pedidosList = pSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (mueblesList.length === 0) {
      for (const item of defaultMuebles) {
        const created = await addDoc(mueblesCol, item);
        mueblesList.push({ id: created.id, ...item });
      }
    }

    if (clientesList.length === 0) {
      const localC = readLocal(LOCAL_CLIENTES_KEY, getDefaultClientesWithIds());
      for (const c of localC) {
        const { id: _ignore, ...rest } = c;
        const created = await addDoc(clientesCol, rest);
        clientesList.push({ id: created.id, ...rest });
      }
    }

    writeLocal(LOCAL_MUEBLES_KEY, mueblesList);
    writeLocal(LOCAL_CLIENTES_KEY, clientesList);
    if (pedidosList.length > 0) writeLocal(LOCAL_PEDIDOS_KEY, pedidosList);

    firestoreOk = true;
    if (dbBadge) dbBadge.textContent = "Conectado a Firestore";
  } catch (_) {
    firestoreOk = false;
    if (dbBadge) dbBadge.textContent = "Respaldo Local";
    mueblesList = readLocal(LOCAL_MUEBLES_KEY, getDefaultMueblesWithIds());
    clientesList = readLocal(LOCAL_CLIENTES_KEY, getDefaultClientesWithIds());
    pedidosList = readLocal(LOCAL_PEDIDOS_KEY, []);
  }

  if (mueblesList.length === 0) {
    mueblesList = getDefaultMueblesWithIds();
  }

  renderCatalogo();
  renderCart();
  if (isAdmin()) {
    renderAdminMueblesTable();
    renderClientes();
    renderDashboard();
  }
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
  const admin = isAdmin();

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
        <div class="product-clickable" onclick="window.verDetalleProducto('${m.id}')">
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
          <div class="card-main-actions">
            <button type="button" class="btn-detail" onclick="window.verDetalleProducto('${m.id}')">Ver Producto</button>
            <button type="button" class="btn-buy" onclick="window.agregarCarrito('${m.id}', 1)">Agregar</button>
          </div>
          ${
            admin
              ? `
            <div class="card-crud-actions">
              <button type="button" class="btn-mini-edit" onclick="window.prepararEdicion('${m.id}')">Editar</button>
              <button type="button" class="btn-mini-del" onclick="window.eliminarMueble('${m.id}')">Eliminar</button>
            </div>
          `
              : ""
          }
        </div>
      </article>
    `
    )
    .join("");
}

window.verDetalleProducto = function (id) {
  const item = mueblesList.find((m) => String(m.id) === String(id));
  if (!item || !detalleContent) return;

  const descripcion =
    item.descripcion ||
    `Mueble de la línea ${item.categoria || "Hogar"} fabricado por Muebles Samantha con maderas seleccionadas, acabados de alta calidad y respaldo garantizado.`;

  detalleContent.innerHTML = `
    <div class="detail-layout">
      <div class="detail-visual">
        <i class="fas ${item.icono || getCategoryIcon(item.categoria)} fa-5x"></i>
        <span style="font-weight:bold;font-size:15px;">Línea ${item.categoria || "Muebles"}</span>
      </div>
      <div>
        <span class="detail-badge">${item.categoria || "Muebles"}</span>
        <h2 class="detail-title">${item.nombre}</h2>
        <div class="detail-price">${formatCOP(item.precio)}</div>
        <p class="detail-desc">${descripcion}</p>
        <ul class="detail-specs">
          <li><i class="fas fa-box-open"></i> <strong>Disponibilidad:</strong> ${item.stock ?? 0} unidades en inventario</li>
          <li><i class="fas fa-shield-alt"></i> <strong>Garantía:</strong> 2 años en estructura y acabados</li>
          <li><i class="fas fa-truck"></i> <strong>Entrega:</strong> Envío seguro a domicilio en Bogotá y todo el país</li>
        </ul>
        <div class="detail-buy-bar">
          <label for="detail-qty" style="font-weight:bold;font-size:14px;">Cantidad:</label>
          <input type="number" id="detail-qty" min="1" max="${Math.max(1, Number(item.stock ?? 1))}" value="1" />
          <button type="button" class="btn-buy" style="max-width:240px;padding:12px 20px;" onclick="window.agregarDesdeDetalle('${item.id}')">
            <i class="fas fa-cart-plus"></i> Agregar al Carrito
          </button>
        </div>
      </div>
    </div>
  `;

  navBtns.forEach((b) => b.classList.remove("active"));
  views.forEach((v) => v.classList.toggle("active", v.id === "view-detalle"));
};

window.agregarDesdeDetalle = function (id) {
  const qtyInput = document.getElementById("detail-qty");
  const qty = Math.max(1, Number(qtyInput?.value || 1));
  window.agregarCarrito(id, qty);
};

function getQtyInCart(id) {
  const found = cartItems.find((c) => String(c.id) === String(id));
  return found ? found.qty : 0;
}

window.agregarCarrito = function (id, cantidad = 1) {
  const item = mueblesList.find((m) => String(m.id) === String(id));
  if (!item) return;

  const stockDisp = Number(item.stock ?? 0);
  const currentQty = getQtyInCart(id);
  const addQty = Math.max(1, Number(cantidad || 1));

  if (stockDisp <= 0 || currentQty + addQty > stockDisp) {
    showToast(`Stock insuficiente para "${item.nombre}". Disponible: ${stockDisp}.`);
    return;
  }

  const existing = cartItems.find((c) => String(c.id) === String(id));
  if (existing) {
    existing.qty += addQty;
  } else {
    cartItems.push({
      id: item.id,
      nombre: item.nombre,
      precio: Number(item.precio || 0),
      qty: addQty
    });
  }

  renderCart();
  showToast(`"${item.nombre}" (${addQty}) agregado al carrito.`);
};

window.cambiarCantidadCarrito = function (id, delta) {
  const idx = cartItems.findIndex((c) => String(c.id) === String(id));
  if (idx === -1) return;

  const mueble = mueblesList.find((m) => String(m.id) === String(id));
  const maxStock = Number(mueble?.stock ?? 99);
  const nextQty = cartItems[idx].qty + delta;

  if (nextQty <= 0) {
    cartItems.splice(idx, 1);
  } else if (nextQty > maxStock) {
    showToast(`Stock máximo alcanzado (${maxStock}).`);
    return;
  } else {
    cartItems[idx].qty = nextQty;
  }

  renderCart();
};

function renderCart() {
  if (!cartItemsEl || !cartTotalEl) return;

  if (cartItems.length === 0) {
    cartItemsEl.innerHTML = `<p style="color:var(--text-muted);font-size:14px;">Tu carrito está vacío. Selecciona productos del catálogo para realizar tu pedido.</p>`;
    cartTotalEl.textContent = formatCOP(0);
    return;
  }

  let total = 0;
  cartItemsEl.innerHTML = cartItems
    .map((item) => {
      const subtotal = Number(item.precio) * Number(item.qty);
      total += subtotal;
      return `
        <div class="cart-item-row">
          <div>
            <strong>${item.nombre}</strong> — ${formatCOP(item.precio)} c/u
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="btn-mini-edit" style="flex:none;padding:5px 10px;" onclick="window.cambiarCantidadCarrito('${item.id}', -1)">-</button>
            <strong>${item.qty}</strong>
            <button type="button" class="btn-mini-edit" style="flex:none;padding:5px 10px;" onclick="window.cambiarCantidadCarrito('${item.id}', 1)">+</button>
            <span style="min-width:110px;text-align:right;font-weight:bold;">${formatCOP(subtotal)}</span>
          </div>
        </div>
      `;
    })
    .join("");

  cartTotalEl.textContent = formatCOP(total);
}

checkoutForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (cartItems.length === 0) {
    showToast("Agrega al menos un mueble al carrito antes de finalizar la compra.");
    return;
  }

  const comprador = (buyNombre?.value || "").trim();
  const direccion = (buyCiudad?.value || "").trim();
  const metodo = buyMetodo?.value || "PSE / Transferencia";

  if (!comprador || !direccion) {
    showToast("Por favor completa el nombre del comprador y la dirección de entrega.");
    return;
  }

  let totalCompra = 0;
  const detalleItems = [];
  const itemsComprados = cartItems.map((c) => ({ ...c }));

  for (const item of itemsComprados) {
    const muebleActual = mueblesList.find((m) => String(m.id) === String(item.id));
    const currentStock = Number(muebleActual?.stock ?? 0);
    const nextStock = Math.max(0, currentStock - Number(item.qty));
    const subtotal = Number(item.precio) * Number(item.qty);
    totalCompra += subtotal;
    detalleItems.push(`${item.nombre} (x${item.qty}) — ${formatCOP(subtotal)}`);

    if (firestoreOk && !String(item.id).startsWith("loc-")) {
      try {
        await updateDoc(doc(db, "muebles", item.id), { stock: nextStock });
      } catch (_) {
        firestoreOk = false;
      }
    }
  }

  const updatedLocalMuebles = mueblesList.map((m) => {
    const bought = itemsComprados.find((c) => String(c.id) === String(m.id));
    if (!bought) return m;
    return { ...m, stock: Math.max(0, Number(m.stock ?? 0) - Number(bought.qty)) };
  });
  writeLocal(LOCAL_MUEBLES_KEY, updatedLocalMuebles);
  mueblesList = updatedLocalMuebles;

  const orderCode = `MS-${Math.floor(100000 + Math.random() * 900000)}`;
  const fechaLegible = new Date().toLocaleString("es-CO");
  const pedidoPayload = {
    orden: orderCode,
    comprador,
    correo: getAuthUser()?.email || "",
    direccion,
    metodoPago: metodo,
    items: itemsComprados,
    total: totalCompra,
    fecha: fechaLegible
  };

  if (firestoreOk) {
    try {
      const created = await addDoc(pedidosCol, pedidoPayload);
      pedidoPayload.id = created.id;
    } catch (_) {
      firestoreOk = false;
    }
  }

  pedidosList = [pedidoPayload, ...pedidosList];
  writeLocal(LOCAL_PEDIDOS_KEY, pedidosList);

  if (purchaseReceipt) {
    purchaseReceipt.classList.remove("hidden");
    purchaseReceipt.innerHTML = `
      <h3 style="color:var(--navy);margin-bottom:8px;">Pedido Confirmado — Orden #${orderCode}</h3>
      <p style="font-size:14px;margin-bottom:6px;"><strong>Cliente:</strong> ${comprador} (${pedidoPayload.correo})</p>
      <p style="font-size:14px;margin-bottom:6px;"><strong>Dirección de entrega:</strong> ${direccion}</p>
      <p style="font-size:14px;margin-bottom:8px;"><strong>Método de pago:</strong> ${metodo}</p>
      <ul style="margin-left:18px;margin-bottom:10px;font-size:14px;">
        ${detalleItems.map((d) => `<li>${d}</li>`).join("")}
      </ul>
      <p style="font-size:16px;color:var(--navy);"><strong>Total pagado: ${formatCOP(totalCompra)}</strong></p>
    `;
  }

  cartItems = [];
  checkoutForm.reset();
  if (getAuthUser()?.nombre && !isAdmin() && buyNombre) {
    buyNombre.value = getAuthUser().nombre;
  }
  renderCatalogo();
  renderCart();
  if (isAdmin()) {
    renderAdminMueblesTable();
    renderDashboard();
  }
  showToast(`Pedido #${orderCode} registrado con éxito.`);
  purchaseReceipt?.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

function renderDashboard() {
  if (!isAdmin()) return;

  let ingresos = 0;
  let unidades = 0;
  pedidosList.forEach((p) => {
    ingresos += Number(p.total || 0);
    (p.items || []).forEach((it) => {
      unidades += Number(it.qty || 0);
    });
  });

  if (kpiIngresos) kpiIngresos.textContent = formatCOP(ingresos);
  if (kpiPedidos) kpiPedidos.textContent = String(pedidosList.length);
  if (kpiUnidades) kpiUnidades.textContent = String(unidades);
  if (kpiClientes) kpiClientes.textContent = String(clientesList.length);
  if (kpiMuebles) kpiMuebles.textContent = String(mueblesList.length);

  if (!ventasTbody) return;
  if (pedidosList.length === 0) {
    ventasTbody.innerHTML = `<tr><td colspan="6">Aún no se han registrado ventas.</td></tr>`;
    return;
  }

  ventasTbody.innerHTML = pedidosList
    .map((p) => {
      const resumenItems = (p.items || []).map((i) => `${i.nombre} (x${i.qty})`).join(", ");
      return `
        <tr>
          <td><strong>${p.orden || "-"}</strong></td>
          <td>${p.fecha || "-"}</td>
          <td>${p.comprador || "-"}<br><small style="color:var(--text-muted);">${p.correo || ""}</small></td>
          <td>${resumenItems || "-"}</td>
          <td>${p.metodoPago || "-"}</td>
          <td><strong>${formatCOP(p.total)}</strong></td>
        </tr>
      `;
    })
    .join("");
}

function renderAdminMueblesTable() {
  if (!adminMueblesTbody || !isAdmin()) return;
  if (mueblesList.length === 0) {
    adminMueblesTbody.innerHTML = `<tr><td colspan="5">No hay muebles en inventario.</td></tr>`;
    return;
  }
  adminMueblesTbody.innerHTML = mueblesList
    .map(
      (m) => `
      <tr>
        <td><strong>${m.nombre}</strong></td>
        <td>${m.categoria}</td>
        <td>${formatCOP(m.precio)}</td>
        <td>${m.stock ?? 0}</td>
        <td>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn-mini-edit" onclick="window.prepararEdicion('${m.id}')">Editar</button>
            <button type="button" class="btn-mini-del" onclick="window.eliminarMueble('${m.id}')">Eliminar</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

window.prepararEdicion = function (id) {
  if (!isAdmin()) return;
  const item = mueblesList.find((m) => String(m.id) === String(id));
  if (!item) return;
  muebleIdInput.value = item.id;
  mNombre.value = item.nombre || "";
  mCategoria.value = item.categoria || "Salas";
  mPrecio.value = item.precio ?? 0;
  mStock.value = item.stock ?? 0;
  if (mDescripcion) mDescripcion.value = item.descripcion || "";
  muebleFormTitle.textContent = "Editar Mueble";
  switchToView("muebles");
};

window.eliminarMueble = async function (id) {
  if (!isAdmin()) return;
  if (!confirm("¿Eliminar este mueble del catálogo?")) return;
  if (firestoreOk && !String(id).startsWith("loc-")) {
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
  renderAdminMueblesTable();
  renderDashboard();
  showToast("Mueble eliminado.");
};

muebleForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!isAdmin()) return;

  const payload = {
    nombre: mNombre.value.trim(),
    categoria: mCategoria.value,
    precio: Number(mPrecio.value),
    stock: Number(mStock.value),
    descripcion: (mDescripcion?.value || "").trim(),
    icono: getCategoryIcon(mCategoria.value)
  };
  const editId = muebleIdInput.value;

  if (firestoreOk && !String(editId).startsWith("loc-")) {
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
  showToast("Mueble guardado.");
});

searchMueble?.addEventListener("input", renderCatalogo);
filterCat?.addEventListener("change", renderCatalogo);

function renderClientes() {
  if (!clientesTbody || !isAdmin()) return;
  if (clientesList.length === 0) {
    clientesTbody.innerHTML = `<tr><td colspan="5">Aún no hay clientes registrados.</td></tr>`;
    return;
  }
  clientesTbody.innerHTML = clientesList
    .map(
      (c) => `
      <tr>
        <td><strong>${c.nombre}</strong></td>
        <td>${c.cedula}</td>
        <td>${c.email || "-"}</td>
        <td>${c.fechaNacimiento || "-"}</td>
        <td><button type="button" class="btn-mini-del" onclick="window.eliminarCliente('${c.id}')">Eliminar</button></td>
      </tr>
    `
    )
    .join("");
}

window.eliminarCliente = async function (id) {
  if (!isAdmin()) return;
  if (firestoreOk && !String(id).startsWith("loc-")) {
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
  renderDashboard();
  showToast("Cliente eliminado.");
};

clienteForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!isAdmin()) return;

  const payload = {
    nombre: cNombre.value.trim(),
    cedula: cCedula.value.trim(),
    fechaNacimiento: cFecha.value,
    email: cEmail.value.trim().toLowerCase(),
    password: cPassword.value.trim()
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