const STORAGE_KEY = "ruah-inventory-phase1";
const SESSION_KEY = "ruah-admin-session";
const LOW_STOCK_THRESHOLD = 5;
const ADMIN_USER = "admin";
const ADMIN_PASSWORD = "admin123";

const seedInventory = [
  {
    id: "jersey-1",
    equipo: "Barcelona",
    categoria: "Club",
    seleccion_o_club: "FC Barcelona",
    temporada: "23/24",
    tipo: "Local",
    edicion: "Standard",
    jugador: "Lewandowski",
    dorsal: "9",
    talla: "L",
    precio: 129.99,
    stock: 4,
    imagen: createPoster("FCB", "#a60f2d", "#edc84b"),
  },
  {
    id: "jersey-2",
    equipo: "Barcelona",
    categoria: "Club",
    seleccion_o_club: "FC Barcelona",
    temporada: "23/24",
    tipo: "Visitante",
    edicion: "Authentic",
    jugador: "Pedri",
    dorsal: "8",
    talla: "M",
    precio: 139.99,
    stock: 8,
    imagen: createPoster("PED", "#0b4f3c", "#f1e4c8"),
  },
  {
    id: "jersey-3",
    equipo: "Real Madrid",
    categoria: "Club",
    seleccion_o_club: "Real Madrid CF",
    temporada: "23/24",
    tipo: "Local",
    edicion: "Standard",
    jugador: "Bellingham",
    dorsal: "5",
    talla: "M",
    precio: 134.99,
    stock: 2,
    imagen: createPoster("RMCF", "#f5f0e7", "#0d0d0d"),
  },
  {
    id: "jersey-4",
    equipo: "Argentina",
    categoria: "Selección",
    seleccion_o_club: "Selección Argentina",
    temporada: "24",
    tipo: "Local",
    edicion: "Authentic",
    jugador: "Messi",
    dorsal: "10",
    talla: "M",
    precio: 149.99,
    stock: 6,
    imagen: createPoster("ARG", "#5bb7f2", "#ffffff"),
  },
  {
    id: "jersey-5",
    equipo: "Argentina",
    categoria: "Selección",
    seleccion_o_club: "Selección Argentina",
    temporada: "24",
    tipo: "Visitante",
    edicion: "Standard",
    jugador: "Álvarez",
    dorsal: "9",
    talla: "S",
    precio: 129.99,
    stock: 3,
    imagen: createPoster("AFA", "#1a6fb8", "#eaf6ff"),
  },
  {
    id: "jersey-6",
    equipo: "Brasil",
    categoria: "Selección",
    seleccion_o_club: "Seleção Brasileira",
    temporada: "24",
    tipo: "Local",
    edicion: "Standard",
    jugador: "Vinicius Jr.",
    dorsal: "7",
    talla: "L",
    precio: 124.99,
    stock: 1,
    imagen: createPoster("BRA", "#f1c40f", "#1d6d3a"),
  },
];

const state = {
  authenticated: Boolean(sessionStorage.getItem(SESSION_KEY)),
  jerseys: loadInventoryFromStorage(),
  selectedTeam: null,
  searchTerm: "",
  detailMode: false,
  formMode: "create",
  editingId: null,
  dispatch: { items: [] },
};

const loginPanel = document.getElementById("login-panel");
const dashboardPanel = document.getElementById("dashboard");
const loginForm = document.getElementById("login-form");
const logoutButton = document.getElementById("logout-button");
const refreshButton = document.getElementById("refresh-button");
const clearSearchButton = document.getElementById("clear-search-button");
const newButton = document.getElementById("new-button");
const detailNewButton = document.getElementById("detail-new-button");
const searchInput = document.getElementById("search-input");
const jerseyDialog = document.getElementById("jersey-dialog");
const jerseyForm = document.getElementById("jersey-form");
const dialogTitle = document.getElementById("dialog-title");
const dialogClose = document.getElementById("dialog-close");
const sessionTitle = document.getElementById("session-title");
const sessionSubtitle = document.getElementById("session-subtitle");
const totalStock = document.getElementById("total-stock");
const threshold = document.getElementById("threshold");
const teamCount = document.getElementById("team-count");
const dashboardHint = document.getElementById("dashboard-hint");
const teamGrid = document.getElementById("team-grid");
const jerseyTable = document.getElementById("jersey-table");
const lowStockList = document.getElementById("low-stock-list");
const detailPanel = document.getElementById("detail-panel");
const detailTitle = document.getElementById("detail-title");
const detailMeta = document.getElementById("detail-meta");
const detailPill = document.getElementById("detail-pill");
const detailTable = document.getElementById("detail-table");
const detailEmpty = document.getElementById("detail-empty");
const detailContent = document.getElementById("detail-content");
const backButton = document.getElementById("back-button");
const teamTemplate = document.getElementById("team-card-template");
const lowStockTemplate = document.getElementById("low-stock-template");
const detailRowTemplate = document.getElementById("detail-row-template");
const dispatchButton = document.getElementById("dispatch-button");
const dispatchDialog = document.getElementById("dispatch-dialog");
const dispatchItemsBody = document.getElementById("dispatch-items-body");
const dispatchClose = document.getElementById("dispatch-close");
const dispatchConfirm = document.getElementById("dispatch-confirm");
const dispatchPdf = document.getElementById("dispatch-pdf");

function createPoster(label, primary, secondary) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${primary}"/>
          <stop offset="100%" stop-color="${secondary}"/>
        </linearGradient>
      </defs>
      <rect width="280" height="280" rx="32" fill="url(#g)"/>
      <circle cx="214" cy="72" r="56" fill="rgba(255,255,255,0.12)"/>
      <circle cx="62" cy="214" r="68" fill="rgba(255,255,255,0.14)"/>
      <text x="50%" y="52%" text-anchor="middle" font-size="54" font-family="Georgia, serif" fill="white" font-weight="700">${label}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function loadInventoryFromStorage() {
  const serialized = localStorage.getItem(STORAGE_KEY);
  if (!serialized) {
    return seedInventory.map((item) => ({ ...item }));
  }

  try {
    const parsed = JSON.parse(serialized);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fall back to seed data below.
  }

  return seedInventory.map((item) => ({ ...item }));
}

function saveInventory() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.jerseys));
}

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value) || 0);
}

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getVisibleJerseys() {
  return state.jerseys.filter((jersey) => {
    const matchesSearch = !state.searchTerm || normalize(jersey.jugador).includes(normalize(state.searchTerm));
    const matchesTeam = !state.selectedTeam || jersey.equipo === state.selectedTeam;
    return matchesSearch && matchesTeam;
  });
}

function getDashboardTeams() {
  const groups = new Map();

  state.jerseys.forEach((jersey) => {
    const current = groups.get(jersey.equipo) || { equipo: jersey.equipo, items: 0, total_stock: 0, categoria: jersey.categoria };
    current.items += 1;
    current.total_stock += Number(jersey.stock) || 0;
    groups.set(jersey.equipo, current);
  });

  return Array.from(groups.values()).sort((left, right) => left.equipo.localeCompare(right.equipo));
}

function getLowStockItems(items = getVisibleJerseys()) {
  return items.filter((jersey) => Number(jersey.stock) <= LOW_STOCK_THRESHOLD);
}

function toggleDashboard(isAuthenticated) {
  loginPanel.classList.toggle("hidden", isAuthenticated);
  dashboardPanel.classList.toggle("hidden", !isAuthenticated);
  state.authenticated = isAuthenticated;
  sessionTitle.textContent = isAuthenticated ? "Sesión activa" : "Sesión pendiente";
  sessionSubtitle.textContent = isAuthenticated ? "Listo para administrar inventario local." : "Inicia sesión con el admin único para continuar.";
}

function renderApp() {
  if (!state.authenticated) {
    return;
  }

  const visibleJerseys = getVisibleJerseys();
  const teams = getDashboardTeams();
  const lowStockItems = getLowStockItems(visibleJerseys);

  totalStock.textContent = state.jerseys.reduce((sum, jersey) => sum + (Number(jersey.stock) || 0), 0);
  threshold.textContent = LOW_STOCK_THRESHOLD;
  teamCount.textContent = teams.length;
  dashboardHint.textContent = state.selectedTeam ? `Vista filtrada por ${state.selectedTeam}.` : `Mostrando ${visibleJerseys.length} camisetas visibles y ${lowStockItems.length} alertas.`;

  teamGrid.innerHTML = "";
  teams.forEach((team) => {
    const node = teamTemplate.content.cloneNode(true);
    node.querySelector(".team-name").textContent = team.equipo;
    node.querySelector(".team-stock").textContent = `${team.total_stock} unidades`;
    node.querySelector(".team-items").textContent = `${team.items} referencias`;
    node.querySelector(".team-card").addEventListener("click", () => openTeamDetail(team.equipo));
    teamGrid.appendChild(node);
  });

  renderGlobalTable(visibleJerseys);
  renderLowStockList(lowStockItems);
  renderDetailView();
}

function renderGlobalTable(items) {
  jerseyTable.innerHTML = "";

  items.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>
        <div class="table-person">
          <img class="jersey-thumb" src="${escapeHtml(item.imagen)}" alt="${escapeHtml(item.jugador)}" />
          <div>
            <strong>${escapeHtml(item.jugador)}</strong><br />
            <small>${escapeHtml(item.seleccion_o_club)}</small>
          </div>
        </div>
      </td>
      <td>${escapeHtml(item.equipo)}</td>
      <td>${escapeHtml(item.tipo)}</td>
      <td>${escapeHtml(item.edicion)}</td>
      <td>${escapeHtml(item.talla)}</td>
      <td>${money(item.precio)}</td>
      <td>${item.stock}</td>
      <td></td>
    `;

    const actionsCell = row.lastElementChild;
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'row-actions';

    actionsContainer.appendChild(buildActionButton("Detalle", () => openTeamDetail(item.equipo), "ghost"));
    actionsContainer.appendChild(buildActionButton("Editar", () => openEditDialog(item), "ghost"));
    actionsContainer.appendChild(buildActionButton("-1", () => adjustStock(item.id, -1), "chip-button warn"));
    actionsContainer.appendChild(buildActionButton("+1", () => adjustStock(item.id, 1), "chip-button"));
    actionsContainer.appendChild(buildActionButton("Eliminar", () => deleteJersey(item.id), "chip-button danger"));

    // dispatch controls: cantidad y botón Agregar al despacho
    const dispatchControls = document.createElement('div');
    dispatchControls.className = 'row-actions dispatch-controls';
    const qtyInput = document.createElement('input');
    qtyInput.type = 'number';
    qtyInput.min = '1';
    qtyInput.value = '1';
    qtyInput.style.width = '64px';
    qtyInput.className = 'dispatch-input';
    const addBtn = buildActionButton('Agregar a despacho', () => addToDispatch(item.id, qtyInput.value), 'chip-button');
    dispatchControls.appendChild(qtyInput);
    dispatchControls.appendChild(addBtn);

    actionsContainer.appendChild(dispatchControls);
    actionsCell.appendChild(actionsContainer);

    jerseyTable.appendChild(row);
  });

  if (items.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = '<td colspan="8" class="empty-table">No hay resultados para el filtro actual.</td>';
    jerseyTable.appendChild(row);
  }
}

function renderLowStockList(items) {
  lowStockList.innerHTML = "";

  if (items.length === 0) {
    lowStockList.innerHTML = '<article class="low-stock-item"><div><strong>Sin alertas</strong><p class="player-meta">El filtro actual no muestra camisetas por debajo del umbral.</p></div></article>';
    return;
  }

  items.forEach((item) => {
    const node = lowStockTemplate.content.cloneNode(true);
    node.querySelector(".player-name").textContent = `${item.jugador} #${item.dorsal}`;
    node.querySelector(".player-meta").textContent = `${item.equipo} · talla ${item.talla}`;
    node.querySelector(".stock-pill").textContent = `${item.stock} en stock`;
    node.querySelector(".stock-pill").classList.add(item.stock === 0 ? "pill-low" : "pill-ok");
    lowStockList.appendChild(node);
  });
}

function renderDetailView() {
  if (!state.selectedTeam) {
    detailTitle.textContent = "Selecciona un equipo";
    detailMeta.textContent = "Haz clic en una tarjeta para abrir la vista detallada.";
    detailPill.textContent = "Detalle vacío";
    detailEmpty.classList.remove("hidden");
    detailContent.classList.add("hidden");
    backButton.classList.add("hidden");
    return;
  }

  const teamItems = state.jerseys.filter((jersey) => jersey.equipo === state.selectedTeam);
  const totalStockTeam = teamItems.reduce((sum, jersey) => sum + (Number(jersey.stock) || 0), 0);
  const lowStockTeam = teamItems.filter((jersey) => Number(jersey.stock) <= LOW_STOCK_THRESHOLD).length;

  detailTitle.textContent = state.selectedTeam;
  detailMeta.textContent = `${teamItems.length} camisetas · ${totalStockTeam} unidades totales · ${lowStockTeam} alertas por stock bajo`;
  detailPill.textContent = state.selectedTeam;
  detailEmpty.classList.add("hidden");
  detailContent.classList.remove("hidden");
  backButton.classList.remove("hidden");

  detailTable.innerHTML = "";

  teamItems.forEach((item) => {
    const row = detailRowTemplate.content.cloneNode(true).querySelector("tr");
    row.querySelector(".player-name").textContent = item.jugador;
    row.querySelector(".player-dorsal").textContent = item.dorsal;
    row.querySelector(".player-size").textContent = item.talla;
    row.querySelector(".player-stock").textContent = item.stock;
    row.querySelector(".player-price").textContent = money(item.precio);

    const alertCell = row.querySelector(".player-alert");
    alertCell.innerHTML = Number(item.stock) <= LOW_STOCK_THRESHOLD ? '<span class="stock-pill pill-low">Stock bajo</span>' : '<span class="stock-pill pill-ok">OK</span>';

    const actionCell = row.querySelector(".row-actions");
    actionCell.appendChild(buildActionButton("Editar", () => openEditDialog(item), "chip-button"));
    actionCell.appendChild(buildActionButton("-1", () => adjustStock(item.id, -1), "chip-button warn"));
    actionCell.appendChild(buildActionButton("+1", () => adjustStock(item.id, 1), "chip-button"));

    // dispatch controls inside detail view
    const dControls = document.createElement('div');
    dControls.style.display = 'flex';
    dControls.style.gap = '6px';
    const dQty = document.createElement('input');
    dQty.type = 'number';
    dQty.min = '1';
    dQty.value = '1';
    dQty.style.width = '64px';
    dQty.className = 'dispatch-input';
    const dAdd = buildActionButton('Agregar a despacho', () => addToDispatch(item.id, dQty.value), 'chip-button');
    dControls.appendChild(dQty);
    dControls.appendChild(dAdd);
    actionCell.appendChild(dControls);

    detailTable.appendChild(row);
  });
}

function buildActionButton(label, onClick, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `button ${className}`.trim();
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function openTeamDetail(teamName) {
  state.selectedTeam = teamName;
  state.searchTerm = "";
  searchInput.value = "";
  renderApp();
  detailPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeTeamDetail() {
  state.selectedTeam = null;
  renderApp();
}

function openDialog(title) {
  dialogTitle.textContent = title;
  jerseyDialog.showModal();
  document.body.classList.add("is-locked");
}

function clearForm() {
  jerseyForm.reset();
  jerseyForm.elements.id.value = "";
  jerseyForm.elements.categoria.value = "Club";
}

function openCreateDialog() {
  state.formMode = "create";
  state.editingId = null;
  clearForm();
  openDialog("Nueva camiseta");
}

function openEditDialog(item) {
  state.formMode = "edit";
  state.editingId = item.id;
  clearForm();
  jerseyForm.elements.id.value = item.id;
  jerseyForm.elements.equipo.value = item.equipo;
  jerseyForm.elements.categoria.value = item.categoria;
  jerseyForm.elements.edicion.value = item.edicion;
  jerseyForm.elements.jugador.value = item.jugador;
  jerseyForm.elements.dorsal.value = item.dorsal;
  jerseyForm.elements.talla.value = item.talla;
  jerseyForm.elements.precio.value = item.precio;
  jerseyForm.elements.stock.value = item.stock;
  openDialog(`Editar ${item.jugador}`);
}

function closeDialog() {
  jerseyDialog.close();
  document.body.classList.remove("is-locked");
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(file);
  });
}

async function buildJerseyFromForm() {
  const formData = new FormData(jerseyForm);
  const id = formData.get("id") || crypto.randomUUID();
  const existing = state.jerseys.find((item) => item.id === id);

  const equipo = String(formData.get("equipo") || "").trim();
  const categoria = String(formData.get("categoria") || "").trim();
  const edicion = String(formData.get("edicion") || "").trim();
  const jugador = String(formData.get("jugador") || "").trim();
  const dorsal = String(formData.get("dorsal") || "").trim();
  const talla = String(formData.get("talla") || "").trim();
  const precio = Number(formData.get("precio") || 0);
  const stock = Number(formData.get("stock") || 0);

  // create a simple poster image if none exists
  const image = existing?.imagen || createPoster((equipo || jugador || "---").slice(0, 3).toUpperCase(), "#0b4f3c", "#f1e4c8");

  return {
    id,
    equipo,
    categoria,
    seleccion_o_club: equipo,
    temporada: "",
    tipo: "",
    edicion,
    jugador,
    dorsal,
    talla,
    precio,
    stock,
    imagen: image,
  };
}

function validateJersey(item) {
  const requiredFields = [
    ["equipo", item.equipo],
    ["categoria", item.categoria],
    ["edicion", item.edicion],
    ["jugador", item.jugador],
    ["dorsal", item.dorsal],
    ["talla", item.talla],
  ];

  for (const [field, value] of requiredFields) {
    if (!String(value || "").trim()) {
      throw new Error(`El campo ${field} es obligatorio.`);
    }
  }

  if (!(item.precio > 0)) {
    throw new Error("El precio debe ser mayor que cero.");
  }

  if (item.stock < 0) {
    throw new Error("El stock no puede ser negativo.");
  }
}

async function submitJersey(event) {
  event.preventDefault();

  try {
    const nextItem = await buildJerseyFromForm();
    validateJersey(nextItem);

    const index = state.jerseys.findIndex((item) => item.id === nextItem.id);
    if (index >= 0) {
      state.jerseys[index] = { ...state.jerseys[index], ...nextItem };
    } else {
      state.jerseys.unshift(nextItem);
    }

    saveInventory();
    closeDialog();
    clearForm();
    state.selectedTeam = nextItem.equipo;
    renderApp();
  } catch (error) {
    window.alert(error.message);
  }
}

function deleteJersey(id) {
  const jersey = state.jerseys.find((item) => item.id === id);
  if (!jersey) {
    return;
  }

  const confirmed = window.confirm(`¿Eliminar a ${jersey.jugador} del inventario?`);
  if (!confirmed) {
    return;
  }

  state.jerseys = state.jerseys.filter((item) => item.id !== id);
  saveInventory();

  if (state.selectedTeam === jersey.equipo && !state.jerseys.some((item) => item.equipo === jersey.equipo)) {
    state.selectedTeam = null;
  }

  renderApp();
}

function adjustStock(id, delta) {
  const jersey = state.jerseys.find((item) => item.id === id);
  if (!jersey) {
    return;
  }

  const nextStock = Math.max(0, (Number(jersey.stock) || 0) + delta);
  jersey.stock = nextStock;
  saveInventory();
  renderApp();
}

function findDispatchItem(id) {
  return state.dispatch.items.find((it) => it.id === id);
}

function addToDispatch(id, qty) {
  qty = Number(qty) || 0;
  if (qty <= 0) {
    window.alert("Cantidad inválida");
    return;
  }

  const jersey = state.jerseys.find((j) => j.id === id);
  if (!jersey) return;
  const existingQty = findDispatchItem(id)?.qty || 0;
  if (qty + existingQty > Number(jersey.stock)) {
    window.alert("No hay suficiente stock disponible para ese item.");
    return;
  }

  const existing = findDispatchItem(id);
  if (existing) {
    existing.qty += qty;
  } else {
    state.dispatch.items.push({ id: jersey.id, jugador: jersey.jugador, dorsal: jersey.dorsal, talla: jersey.talla, precio: jersey.precio, qty });
  }

  renderDispatchDialog();
}

function updateDispatchQty(id, qty) {
  qty = Number(qty) || 0;
  const item = findDispatchItem(id);
  if (!item) return;
  const jersey = state.jerseys.find((j) => j.id === id);
  if (qty > Number(jersey.stock)) {
    window.alert("Cantidad supera el stock disponible.");
    return;
  }
  if (qty <= 0) {
    removeFromDispatch(id);
    return;
  }
  item.qty = qty;
  renderDispatchDialog();
}

function removeFromDispatch(id) {
  state.dispatch.items = state.dispatch.items.filter((it) => it.id !== id);
  renderDispatchDialog();
}

function renderDispatchDialog() {
  if (!dispatchItemsBody) return;
  dispatchItemsBody.innerHTML = "";
  const items = state.dispatch.items || [];
  let total = 0;

  if (items.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = '<td colspan="7" class="empty-table">El carrito está vacío.</td>';
    dispatchItemsBody.appendChild(row);
    return;
  }

  items.forEach((it) => {
    const subtotal = (Number(it.precio) || 0) * Number(it.qty || 0);
    total += subtotal;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(it.jugador)}</td>
      <td>${escapeHtml(it.dorsal)}</td>
      <td>${escapeHtml(it.talla)}</td>
      <td><input type="number" min="1" value="${it.qty}" data-id="${it.id}" class="dispatch-qty" /></td>
      <td>${money(it.precio)}</td>
      <td>${money(subtotal)}</td>
      <td></td>
    `;

    const actionsCell = tr.querySelector("td:last-child");
    const removeBtn = buildActionButton("Quitar", () => removeFromDispatch(it.id), "chip-button danger");
    actionsCell.appendChild(removeBtn);

    dispatchItemsBody.appendChild(tr);
  });

  const totalRow = document.createElement("tr");
  totalRow.innerHTML = `<td colspan="5" style="text-align:right"><strong>Total</strong></td><td>${money(total)}</td><td></td>`;
  dispatchItemsBody.appendChild(totalRow);

  // attach listeners to qty inputs
  Array.from(dispatchItemsBody.querySelectorAll(".dispatch-qty")).forEach((input) => {
    input.addEventListener("change", (e) => {
      const id = e.target.dataset.id;
      const val = Number(e.target.value) || 0;
      updateDispatchQty(id, val);
    });
  });
}

function confirmDispatch() {
  if (!state.dispatch.items.length) {
    window.alert("El carrito está vacío.");
    return;
  }

  // validate stock again
  for (const it of state.dispatch.items) {
    const jersey = state.jerseys.find((j) => j.id === it.id);
    if (!jersey || Number(it.qty) > Number(jersey.stock)) {
      window.alert(`Stock insuficiente para ${it.jugador}`);
      return;
    }
  }

  // apply stock changes
  state.dispatch.items.forEach((it) => {
    adjustStock(it.id, -Number(it.qty));
  });

  // save a report copy in localStorage
  const report = {
    id: `despacho-${Date.now()}`,
    date: new Date().toISOString(),
    items: state.dispatch.items.map((i) => ({ ...i })),
  };
  saveDispatchReport(report);

  // generate and download PDF automatically
  createDispatchPDF(report);

  // clear cart and close
  state.dispatch.items = [];
  renderDispatchDialog();
  if (dispatchDialog && dispatchDialog.close) dispatchDialog.close();
  window.alert("Despacho confirmado y stock actualizado.");
}

function createDispatchPDF(report) {
  // build a simple element
  const container = document.createElement("div");
  container.style.fontFamily = 'Arial, Helvetica, sans-serif';
  container.style.padding = '12px';

  const header = document.createElement('div');
  // small inline SVG logo
  const logoSvg = `<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\"><rect rx=\"12\" width=\"64\" height=\"64\" fill=\"#0b4f3c\"/><text x=\"50%\" y=\"55%\" font-size=\"26\" font-family=\"Georgia, serif\" fill=\"#fff\" text-anchor=\"middle\">R</text></svg>`;
  const logoData = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg)}`;
  const numero = report.number ? `Despacho Nº ${escapeHtml(String(report.number))}` : '';
  header.innerHTML = `<div style=\"display:flex;align-items:center;gap:12px;margin-bottom:8px;\"><img src=\"${logoData}\" alt=\"logo\" style=\"width:48px;height:48px;border-radius:8px;\"/><div><h2 style=\"margin:0\">Reporte de despacho</h2><div style=\"color:#666;font-size:0.95rem\">${numero}</div></div></div><p style=\"margin:6px 0 12px;color:#444\">Id: ${escapeHtml(report.id)} · Fecha: ${escapeHtml(new Date(report.date).toLocaleString())}</p>`;
  container.appendChild(header);

  const table = document.createElement('table');
  table.style.width = '100%';
  table.style.borderCollapse = 'collapse';
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th style="text-align:left">Jugador</th><th>Dorsal</th><th>Talla</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr>';
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  let total = 0;
  report.items.forEach((it) => {
    const subtotal = Number(it.qty) * Number(it.precio);
    total += subtotal;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(it.jugador)}</td><td>${escapeHtml(it.dorsal)}</td><td>${escapeHtml(it.talla)}</td><td>${it.qty}</td><td>${money(it.precio)}</td><td>${money(subtotal)}</td>`;
    tbody.appendChild(tr);
  });
  const foot = document.createElement('tr');
  foot.innerHTML = `<td colspan="5" style="text-align:right"><strong>Total</strong></td><td>${money(total)}</td>`;
  tbody.appendChild(foot);
  table.appendChild(tbody);
  container.appendChild(table);

  // use html2pdf if available
  const filename = `${report.id}.pdf`;
  if (window.html2pdf) {
    html2pdf().from(container).set({ filename }).save();
  } else {
    // fallback: open print
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(container.outerHTML);
      w.document.close();
      w.print();
    } else {
      window.alert('No se pudo generar el PDF.');
    }
  }
}

function saveDispatchReport(report) {
  try {
    const key = 'ruah-dispatches';
    // increment and attach a sequential dispatch number
    const counterKey = 'ruah-dispatch-counter';
    const rawCounter = Number(localStorage.getItem(counterKey) || 0);
    const nextNumber = rawCounter + 1;
    localStorage.setItem(counterKey, String(nextNumber));
    report.number = nextNumber;

    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    arr.unshift(report);
    localStorage.setItem(key, JSON.stringify(arr));
  } catch (e) {
    console.error('No se pudo guardar el reporte', e);
  }
}

function resetToSeed() {
  state.jerseys = seedInventory.map((item) => ({ ...item }));
  saveInventory();
  state.selectedTeam = null;
  state.searchTerm = "";
  searchInput.value = "";
  renderApp();
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "").trim();

  if (username !== ADMIN_USER || password !== ADMIN_PASSWORD) {
    window.alert("Credenciales inválidas.");
    return;
  }

  sessionStorage.setItem(SESSION_KEY, "authenticated");
  toggleDashboard(true);
  renderApp();
});

logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  toggleDashboard(false);
});

refreshButton.addEventListener("click", () => {
  state.jerseys = loadInventoryFromStorage();
  renderApp();
});

clearSearchButton.addEventListener("click", () => {
  state.searchTerm = "";
  searchInput.value = "";
  renderApp();
});

newButton.addEventListener("click", openCreateDialog);
detailNewButton.addEventListener("click", openCreateDialog);
dialogClose.addEventListener("click", closeDialog);
backButton.addEventListener("click", closeTeamDetail);
jerseyForm.addEventListener("submit", submitJersey);
searchInput.addEventListener("input", () => {
  state.searchTerm = searchInput.value.trim();
  renderApp();
});

// dispatch UI handlers
if (dispatchButton) {
  dispatchButton.addEventListener('click', () => {
    state.dispatch = state.dispatch || { items: [] };
    renderDispatchDialog();
    if (dispatchDialog && dispatchDialog.showModal) dispatchDialog.showModal();
    document.body.classList.add('is-locked');
  });
}

if (dispatchClose) {
  dispatchClose.addEventListener('click', () => {
    if (dispatchDialog && dispatchDialog.close) dispatchDialog.close();
    document.body.classList.remove('is-locked');
  });
}

if (dispatchConfirm) {
  dispatchConfirm.addEventListener('click', () => {
    confirmDispatch();
    document.body.classList.remove('is-locked');
  });
}

if (dispatchPdf) {
  dispatchPdf.addEventListener('click', () => {
    const items = state.dispatch.items || [];
    if (!items.length) {
      window.alert('El carrito está vacío.');
      return;
    }
    const report = { id: `despacho-preview-${Date.now()}`, date: new Date().toISOString(), items: items.map(i => ({ ...i })) };
    createDispatchPDF(report);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (jerseyDialog.open) {
      closeDialog();
    } else if (state.selectedTeam) {
      closeTeamDetail();
    }
  }
});

window.addEventListener("beforeunload", saveInventory);

if (state.authenticated) {
  toggleDashboard(true);
  renderApp();
} else {
  toggleDashboard(false);
}

if (state.jerseys.length === 0) {
  resetToSeed();
}
