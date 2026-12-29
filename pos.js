// ==========================================
// 1. 預設超商商品資料（含條碼/QR編號與保存溫層）
// ==========================================
const defaultMenuData = [
  {
    id: 1,
    barcode: "471001001",
    category: "鮮食便當",
    name: "經典雞腿便當",
    price: 95,
    storage: "冷藏",
    stock: 12,
  },
  {
    id: 2,
    barcode: "471001002",
    category: "鮮食便當",
    name: "照燒雞肉丼",
    price: 89,
    storage: "冷藏",
    stock: 10,
  },
  {
    id: 3,
    barcode: "471001003",
    category: "鮮食便當",
    name: "奶油培根義大利麵",
    price: 79,
    storage: "冷藏",
    stock: 8,
  },
  {
    id: 4,
    barcode: "471001004",
    category: "御飯糰麵包",
    name: "鮪魚御飯糰",
    price: 32,
    storage: "冷藏",
    stock: 20,
  },
  {
    id: 5,
    barcode: "471001005",
    category: "御飯糰麵包",
    name: "鮭魚卵御飯糰",
    price: 42,
    storage: "冷藏",
    stock: 15,
  },
  {
    id: 6,
    barcode: "471001006",
    category: "御飯糰麵包",
    name: "肉鬆蛋三明治",
    price: 38,
    storage: "冷藏",
    stock: 14,
  },
  {
    id: 7,
    barcode: "471001007",
    category: "御飯糰麵包",
    name: "日式紅豆麵包",
    price: 28,
    storage: "常溫",
    stock: 18,
  },
  {
    id: 8,
    barcode: "471002001",
    category: "飲料咖啡",
    name: "中杯美式咖啡(冰)",
    price: 35,
    storage: "常溫",
    stock: 50,
  },
  {
    id: 9,
    barcode: "471002002",
    category: "飲料咖啡",
    name: "中杯拿鐵咖啡(熱)",
    price: 45,
    storage: "常溫",
    stock: 50,
  },
  {
    id: 10,
    barcode: "471002003",
    category: "飲料咖啡",
    name: "無糖綠茶 600ml",
    price: 25,
    storage: "冷藏",
    stock: 24,
  },
  {
    id: 11,
    barcode: "471002004",
    category: "飲料咖啡",
    name: "全脂鮮奶 936ml",
    price: 92,
    storage: "冷藏",
    stock: 10,
  },
  {
    id: 12,
    barcode: "471002005",
    category: "飲料咖啡",
    name: "礦泉水 600ml",
    price: 20,
    storage: "常溫",
    stock: 36,
  },
  {
    id: 13,
    barcode: "471003001",
    category: "零食泡麵",
    name: "洋芋片(原味)",
    price: 35,
    storage: "常溫",
    stock: 20,
  },
  {
    id: 14,
    barcode: "471003002",
    category: "零食泡麵",
    name: "紅燒牛肉碗麵",
    price: 55,
    storage: "常溫",
    stock: 16,
  },
  {
    id: 15,
    barcode: "471003003",
    category: "零食泡麵",
    name: "牛奶巧克力",
    price: 39,
    storage: "常溫",
    stock: 22,
  },
  {
    id: 16,
    barcode: "471004001",
    category: "冷凍冰品",
    name: "牛奶霜淇淋",
    price: 49,
    storage: "冷凍",
    stock: 30,
  },
  {
    id: 17,
    barcode: "471004002",
    category: "冷凍冰品",
    name: "冷凍鮮肉水餃",
    price: 69,
    storage: "冷凍",
    stock: 12,
  },
  {
    id: 18,
    barcode: "471005001",
    category: "日用品",
    name: "袖珍包衛生紙",
    price: 15,
    storage: "常溫",
    stock: 40,
  },
  {
    id: 19,
    barcode: "471005002",
    category: "日用品",
    name: "3號鹼性電池(2入)",
    price: 59,
    storage: "常溫",
    stock: 15,
  },
];

const presetCustomNotes = [
  "需要微波加熱",
  "附餐具",
  "不用吸管",
  "分開裝袋",
  "少冰",
  "去冰",
  "加糖",
  "熱飲杯套",
];

const presetPriceOptions = [
  { label: "購物袋", delta: 2 },
  { label: "升級大杯", delta: 10 },
  { label: "加一份冰塊", delta: 5 },
  { label: "自備杯折抵", delta: -5 },
  { label: "即期折抵", delta: -15 },
  { label: "組合優惠", delta: -10 },
];

function safeGetStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(
      key,
      typeof value === "string" ? value : JSON.stringify(value),
    );
  } catch (e) {
    // 忽略受限環境無法寫入 localStorage 的錯誤
  }
}

function safeGetIntStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const num = parseInt(raw, 10);
    return Number.isNaN(num) ? fallback : num;
  } catch (e) {
    return fallback;
  }
}

let menuData = safeGetStorage(
  "cvs_pos_menu_data",
  defaultMenuData.map((p) => ({ ...p })),
);
// 舊版資料自動補上預設庫存數量
if (Array.isArray(menuData)) {
  let migrated = false;
  menuData = menuData.map((p) => {
    if (typeof p.stock !== "number" || Number.isNaN(p.stock)) {
      const def = defaultMenuData.find(
        (d) => d.id === p.id || (p.barcode && d.barcode === p.barcode),
      );
      migrated = true;
      return { ...p, stock: def ? def.stock : 20 };
    }
    return p;
  });
  if (migrated) safeSetStorage("cvs_pos_menu_data", menuData);
}
let cart = [];
let currentCategory = "全部";
let orderHistory = safeGetStorage("cvs_pos_order_history", []);
let lastOrderSeq = safeGetIntStorage(
  "cvs_pos_last_order_seq",
  orderHistory.length,
);
let stockRecords = safeGetStorage("cvs_pos_stock_records", []);
let gasEndpoint = (() => {
  try {
    return localStorage.getItem("cvs_pos_gas_endpoint") || "";
  } catch (e) {
    return "";
  }
})();

let currentStorageType = "冷凍";
let currentStockFilter = "全部";
let toastTimeout = null;

let customTargetCartUid = null;
let selectedPresetNotes = new Set();
let selectedPriceOptionLabels = new Set();

let editingOrderId = null;
let editingOrderItems = [];
let currentReceiptOrder = null;

let html5QrCode = null;
let isScanning = false;
let confirmCallback = null;

function saveMenuData() {
  safeSetStorage("cvs_pos_menu_data", menuData);
}

function saveOrderHistory() {
  safeSetStorage("cvs_pos_order_history", orderHistory);
  safeSetStorage("cvs_pos_last_order_seq", String(lastOrderSeq));
}

function saveStockRecords() {
  safeSetStorage("cvs_pos_stock_records", stockRecords);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function findCategoryByItem(item) {
  if (item.category) return item.category;
  const found = menuData.find((m) => m.id === item.id || m.name === item.name);
  return found ? found.category : "其他";
}

function getDailyCategorySummary() {
  const validOrders = orderHistory.filter((o) => o.status !== "void");
  const summaryMap = {};

  validOrders.forEach((order) => {
    order.items.forEach((item) => {
      const cat = findCategoryByItem(item);
      if (!summaryMap[cat]) {
        summaryMap[cat] = { category: cat, qty: 0, amount: 0, items: {} };
      }
      const subtotal = item.price * item.qty;
      summaryMap[cat].qty += item.qty;
      summaryMap[cat].amount += subtotal;

      const displayLabel = item.customNote
        ? `${item.name}(${item.customNote})`
        : item.name;
      if (!summaryMap[cat].items[displayLabel]) {
        summaryMap[cat].items[displayLabel] = { qty: 0, amount: 0 };
      }
      summaryMap[cat].items[displayLabel].qty += item.qty;
      summaryMap[cat].items[displayLabel].amount += subtotal;
    });
  });

  const list = Object.values(summaryMap).sort((a, b) => b.amount - a.amount);
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  return { validCount: validOrders.length, totalRevenue, categories: list };
}

function init() {
  renderTabs();
  renderMenu();
  renderCart();
  updateStatsUI();

  const quickInput = document.getElementById("quick-barcode-input");
  if (quickInput) {
    quickInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleQuickBarcodeAdd();
      }
    });
  }

  const modalInput = document.getElementById("modal-barcode-input");
  if (modalInput) {
    modalInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleModalBarcodeSubmit();
      }
    });
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;

  toastMsg.innerText = message;
  toast.classList.remove("opacity-0", "pointer-events-none");
  toast.classList.add("opacity-100");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("opacity-100");
    toast.classList.add("opacity-0", "pointer-events-none");
  }, 2600);
}

function openConfirmModal(title, message, onConfirm) {
  document.getElementById("cf-title").innerText = title;
  document.getElementById("cf-message").innerText = message;
  confirmCallback = onConfirm;
  const modal = document.getElementById("confirm-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function resolveConfirmModal(confirmed) {
  const modal = document.getElementById("confirm-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  const cb = confirmCallback;
  confirmCallback = null;
  if (confirmed && typeof cb === "function") cb();
}

// ==========================================
// 2. 前台介面渲染（分類標籤 + 一條一條商品列條）
// ==========================================
function renderTabs() {
  const categories = [
    "全部",
    ...new Set(menuData.map((item) => item.category)),
  ];
  if (!categories.includes(currentCategory)) currentCategory = "全部";
  const tabsContainer = document.getElementById("category-tabs");

  tabsContainer.innerHTML = categories
    .map((cat) => {
      const isActive = cat === currentCategory;
      const activeClass = isActive
        ? "bg-[#ff6b35] text-white shadow-sm border-[#ff6b35]"
        : "bg-white text-slate-700 hover:bg-orange-50 border-slate-200";
      return `
        <button
          onclick="selectCategory('${escapeHtml(cat)}')"
          class="px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap border transition-all cursor-pointer ${activeClass}">
          ${escapeHtml(cat)}
        </button>
      `;
    })
    .join("");
}

function selectCategory(cat) {
  currentCategory = cat;
  renderTabs();
  renderMenu();
}

function getStorageBadge(storage) {
  if (storage === "冷凍") {
    return `<span class="inline-block bg-blue-50 text-blue-700 border border-blue-200 text-[14px] font-bold px-2 py-0.5 rounded-md">冷凍</span>`;
  }
  if (storage === "冷藏") {
    return `<span class="inline-block bg-cyan-50 text-cyan-700 border border-cyan-200 text-[14px] font-bold px-2 py-0.5 rounded-md">冷藏</span>`;
  }
  return `<span class="inline-block bg-amber-50 text-amber-700 border border-amber-200 text-[14px] font-bold px-2 py-0.5 rounded-md">常溫</span>`;
}

function getItemStock(item) {
  return typeof item.stock === "number" && !Number.isNaN(item.stock)
    ? item.stock
    : 0;
}

function getStockBadge(stock, inCart = 0) {
  const remaining = Math.max(0, stock - inCart);
  if (stock <= 0) {
    return `<span class="inline-block bg-rose-50 text-rose-600 border border-rose-200 text-[14px] font-bold px-2 py-0.5 rounded-md">售完</span>`;
  }
  if (remaining <= 5) {
    return `<span class="inline-block bg-amber-50 text-amber-700 border border-amber-200 text-[14px] font-bold px-2 py-0.5 rounded-md" title="結帳後剩餘 ${remaining} 件">庫存 ${stock}</span>`;
  }
  return `<span class="inline-block bg-slate-100 text-slate-700 border border-slate-200 text-[14px] font-bold px-2 py-0.5 rounded-md" title="結帳後剩餘 ${remaining} 件">庫存 ${stock}</span>`;
}

function renderMenu() {
  const listEl = document.getElementById("menu-list");
  if (!listEl) return;

  const filtered =
    currentCategory === "全部"
      ? menuData
      : menuData.filter((item) => item.category === currentCategory);

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="py-12 text-center text-slate-400 font-bold text-sm">此分類尚無商品</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((item) => {
      const stock = getItemStock(item);
      const isOut = stock <= 0;
      const totalInCart = cart
        .filter((c) => c.id === item.id)
        .reduce((sum, c) => sum + c.qty, 0);
      const countBadge =
        totalInCart > 0
          ? `<span class="bg-[#0f766e] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full ml-1.5">已選 ${totalInCart}</span>`
          : "";

      return `
        <div
          onclick="addToCart(${item.id})"
          class="product-row bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 grid grid-cols-12 gap-2 items-center shadow-2xs ${isOut ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}"
        >
          <div class="col-span-6 sm:col-span-4 min-w-0">
            <div class="flex items-center flex-wrap">
              <span class="font-bold text-sm sm:text-base text-[#2b2d42] truncate">${escapeHtml(item.name)}</span>
              ${countBadge}
            </div>
            <div class="text-[11px] text-slate-400 font-medium sm:hidden mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span>${escapeHtml(item.category)}</span>
              <span>·</span>
              <span class="font-mono">${escapeHtml(item.barcode || "-")}</span>
              ${getStockBadge(stock, totalInCart)}
            </div>
            <div class="hidden sm:block text-[11px] text-slate-400 font-medium">
              ${escapeHtml(item.category)}
            </div>
          </div>

          <div class="hidden sm:block sm:col-span-2 font-mono text-base text-slate-500 truncate">
            ${escapeHtml(item.barcode || "-")}
          </div>

          <div class="hidden sm:flex sm:col-span-1 justify-center">
            ${getStorageBadge(item.storage || "常溫")}
          </div>

          <div class="hidden sm:flex sm:col-span-2 justify-center">
            ${getStockBadge(stock, totalInCart)}
          </div>

          <div class="col-span-3 sm:col-span-1 text-right font-black text-base text-[#ff6b35]">
            $${item.price}
          </div>

          <div class="col-span-3 sm:col-span-2 flex justify-end items-center gap-1.5">
            <button
              type="button"
              onclick="event.stopPropagation(); openItemQrModal(${item.id})"
              class="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[11px] cursor-pointer transition"
              title="檢視此商品 QR Code"
            >
              QR
            </button>
            <button
              type="button"
              ${isOut ? "disabled" : ""}
              onclick="event.stopPropagation(); addToCart(${item.id})"
              class="px-2.5 py-1 ${isOut ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-[#2b2d42] hover:bg-slate-700 text-white cursor-pointer"} font-bold rounded-lg text-[11px] transition"
            >
              ${isOut ? "售完" : "加入"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

// ==========================================
// 3. 商品 QR Code / 條碼掃描邏輯
// ==========================================
function lookupProductByCode(rawText) {
  const code = String(rawText || "").trim();
  if (!code) return null;

  try {
    const parsed = JSON.parse(code);
    if (parsed && (parsed.barcode || parsed.id)) {
      const matchJson = menuData.find(
        (m) =>
          (parsed.barcode && String(m.barcode) === String(parsed.barcode)) ||
          (parsed.id && String(m.id) === String(parsed.id)),
      );
      if (matchJson) return matchJson;
    }
  } catch (e) {
    // 非 JSON 格式
  }

  return (
    menuData.find(
      (m) => String(m.barcode).toLowerCase() === code.toLowerCase(),
    ) ||
    menuData.find((m) => m.name.toLowerCase() === code.toLowerCase()) ||
    menuData.find((m) => m.name.toLowerCase().includes(code.toLowerCase())) ||
    null
  );
}

function handleQuickBarcodeAdd() {
  const input = document.getElementById("quick-barcode-input");
  const val = input.value.trim();
  if (!val) {
    showToast("請先輸入條碼、QR Code 或商品名稱");
    return;
  }

  const product = lookupProductByCode(val);
  if (!product) {
    showToast(`找不到符合「${val}」的商品`);
    return;
  }

  addToCart(product.id);
  input.value = "";
  showToast(`已掃碼加入：${product.name}`);
}

function openScanModal() {
  const demoContainer = document.getElementById("demo-scan-buttons");
  demoContainer.innerHTML = menuData
    .slice(0, 4)
    .map(
      (item) => `
    <button
      onclick="simulateScan('${escapeHtml(item.barcode)}')"
      class="py-2 px-2.5 bg-white hover:bg-orange-50 border border-slate-300 rounded-lg text-left cursor-pointer transition">
      <div class="text-xs font-bold text-[#2b2d42] truncate">${escapeHtml(item.name)}</div>
      <div class="text-[10px] text-slate-500 font-mono">${escapeHtml(item.barcode)} · $${item.price}</div>
    </button>
  `,
    )
    .join("");

  const modal = document.getElementById("scan-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeScanModal() {
  stopCameraScanner();
  const modal = document.getElementById("scan-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function simulateScan(barcode) {
  const product = lookupProductByCode(barcode);
  if (!product) return;
  addToCart(product.id);
  showToast(`掃碼成功：「${product.name}」已加入明細`);
}

function handleModalBarcodeSubmit() {
  const input = document.getElementById("modal-barcode-input");
  const val = input.value.trim();
  if (!val) return;
  const product = lookupProductByCode(val);
  if (!product) {
    showToast(`查無條碼 / QR「${val}」對應的商品`);
    return;
  }
  addToCart(product.id);
  input.value = "";
  showToast(`已加入「${product.name}」`);
}

function setCameraStatus(msg, isError = false) {
  const el = document.getElementById("camera-status-msg");
  if (!el) return;
  el.innerText = msg;
  el.className = isError
    ? "text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
    : "text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2";
}

function startCameraScanner() {
  if (typeof Html5Qrcode === "undefined") {
    setCameraStatus(
      "掃碼模組尚未載入完成，請改用上傳圖片或手動輸入條碼。",
      true,
    );
    return;
  }
  if (isScanning) return;

  const readerEl = document.getElementById("qr-reader");
  readerEl.innerHTML = "";
  html5QrCode = new Html5Qrcode("qr-reader");
  let lastDecoded = "";
  let lastTime = 0;

  html5QrCode
    .start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 210, height: 210 } },
      (decodedText) => {
        const now = Date.now();
        if (decodedText === lastDecoded && now - lastTime < 1500) return;
        lastDecoded = decodedText;
        lastTime = now;

        const product = lookupProductByCode(decodedText);
        if (product) {
          addToCart(product.id);
          setCameraStatus(
            `掃碼成功：已加入「${product.name} ($${product.price})」`,
          );
          showToast(`已掃碼加入：${product.name}`);
        } else {
          setCameraStatus(
            `讀到內容「${decodedText}」，但商品清單中查無此條碼`,
            true,
          );
          showToast(`查無商品條碼：${decodedText}`);
        }
      },
      () => {},
    )
    .then(() => {
      isScanning = true;
      setCameraStatus("鏡頭已開啟，請將商品 QR Code 或條碼對準畫面中央。");
    })
    .catch(() => {
      isScanning = false;
      readerEl.innerHTML = `<div class="p-4 text-slate-300 text-xs">無法存取鏡頭（可能為權限未開啟或非 HTTPS 網址）。<br/>請改用「上傳 QR Code 圖片掃碼」或「模擬掃碼」。</div>`;
      setCameraStatus(
        "無法開啟鏡頭：請確認網址為 HTTPS 並允許相機權限，或改用上傳圖片掃碼。",
        true,
      );
    });
}

function stopCameraScanner() {
  if (html5QrCode && isScanning) {
    html5QrCode
      .stop()
      .then(() => {
        html5QrCode.clear();
        isScanning = false;
        setCameraStatus("鏡頭已停止。");
      })
      .catch(() => {
        isScanning = false;
      });
  }
}

function scanQrFromImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (typeof Html5Qrcode === "undefined") {
    showToast("掃碼模組尚未載入，請稍後再試");
    return;
  }

  const scanner = new Html5Qrcode("qr-reader");
  scanner
    .scanFile(file, true)
    .then((decodedText) => {
      const product = lookupProductByCode(decodedText);
      if (product) {
        addToCart(product.id);
        setCameraStatus(`圖片掃碼成功：已加入「${product.name}」`);
        showToast(`圖片掃碼加入：${product.name}`);
      } else {
        setCameraStatus(
          `圖片內 QR 內容為「${decodedText}」，查無對應商品`,
          true,
        );
        showToast(`查無商品條碼：${decodedText}`);
      }
    })
    .catch(() => {
      setCameraStatus("圖片中無法辨識出 QR Code，請確認圖片清晰且完整。", true);
      showToast("圖片辨識失敗，請換一張更清晰的 QR Code 圖片");
    })
    .finally(() => {
      event.target.value = "";
    });
}

// ==========================================
// 4. 購物車與即時應收/找零連動
// ==========================================
function addToCart(id) {
  const product = menuData.find((p) => p.id === id);
  if (!product) return;

  const stock = getItemStock(product);
  const inCartQty = cart
    .filter((c) => c.id === id)
    .reduce((sum, c) => sum + c.qty, 0);

  if (stock <= 0) {
    showToast(`「${product.name}」目前已售完，請先補貨`);
    return;
  }
  if (inCartQty + 1 > stock) {
    showToast(`「${product.name}」庫存不足（目前剩餘 ${stock} 件）`);
    return;
  }

  const existingPlain = cart.find(
    (c) =>
      c.id === id &&
      (!c.customNote || c.customNote === "") &&
      (c.priceAdj || 0) === 0,
  );

  if (existingPlain) {
    existingPlain.qty += 1;
  } else {
    cart.push({
      cartUid: Date.now() + Math.random(),
      id: product.id,
      barcode: product.barcode || "",
      category: product.category,
      name: product.name,
      basePrice: product.price,
      unitPrice: product.price,
      qty: 1,
      customNote: "",
      priceAdj: 0,
    });
  }
  renderCart();
  renderMenu();
}

function changeQty(cartUid, delta) {
  const item = cart.find((c) => c.cartUid === cartUid);
  if (!item) return;

  if (delta > 0) {
    const product = menuData.find((p) => p.id === item.id);
    if (product) {
      const stock = getItemStock(product);
      const inCartQty = cart
        .filter((c) => c.id === item.id)
        .reduce((sum, c) => sum + c.qty, 0);
      if (inCartQty + delta > stock) {
        showToast(`「${product.name}」庫存不足（目前剩餘 ${stock} 件）`);
        return;
      }
    }
  }

  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((c) => c.cartUid !== cartUid);
  renderCart();
  renderMenu();
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  document.getElementById("co-cash-input").value = "";
  renderCart();
  renderMenu();
  showToast("已清空結帳明細");
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
}

function renderCart() {
  const list = document.getElementById("cart-list");
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-item-count").innerText = `${totalQty} 件`;

  if (cart.length === 0) {
    list.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-slate-400 py-8">
        <div class="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
          <svg class="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
        </div>
        <p class="text-sm font-bold text-slate-600">尚未加入商品</p>
        <p class="text-xs text-slate-400 mt-1">請掃描商品 QR Code 或點擊左側清單</p>
      </div>
    `;
    document.getElementById("cart-total").innerText = "0";
    updateCheckoutChange();
    return;
  }

  let total = 0;
  list.innerHTML = cart
    .map((item) => {
      const subtotal = item.unitPrice * item.qty;
      total += subtotal;
      const adjTag =
        item.priceAdj > 0
          ? `<span class="text-emerald-700 font-bold"> (+$${item.priceAdj})</span>`
          : item.priceAdj < 0
            ? `<span class="text-rose-600 font-bold"> (-$${Math.abs(item.priceAdj)})</span>`
            : "";
      const noteHtml = item.customNote
        ? `<div class="text-[11px] font-bold text-[#ff6b35] bg-orange-50 border border-orange-200 rounded-md px-2 py-0.5 mt-1 inline-block">${escapeHtml(item.customNote)}</div>`
        : "";

      return `
        <div class="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-100 gap-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-bold text-[#2b2d42] text-sm">${escapeHtml(item.name)}</span>
              <button onclick="openCustomModal(${item.cartUid})" class="px-2 py-0.5 bg-slate-200/80 hover:bg-slate-300 text-slate-700 rounded-md text-[10px] font-bold cursor-pointer">
                備註/折扣
              </button>
            </div>
            <div class="text-xs text-slate-500 font-medium mt-0.5">
              $${item.unitPrice}${adjTag} × ${item.qty} = <span class="text-[#ff6b35] font-bold">$${subtotal}</span>
            </div>
            ${noteHtml}
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button onclick="changeQty(${item.cartUid}, -1)" class="w-7 h-7 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 active:scale-90 font-black text-slate-700 flex items-center justify-center cursor-pointer">-</button>
            <span class="font-black text-sm min-w-[20px] text-center text-[#2b2d42]">${item.qty}</span>
            <button onclick="changeQty(${item.cartUid}, 1)" class="w-7 h-7 rounded-lg bg-[#2b2d42] hover:bg-slate-700 active:scale-90 font-black text-white flex items-center justify-center cursor-pointer">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  document.getElementById("cart-total").innerText = total;
  updateCheckoutChange();
  list.scrollTop = list.scrollHeight;
}

function openCustomModal(cartUid) {
  const item = cart.find((c) => c.cartUid === cartUid);
  if (!item) return;

  customTargetCartUid = cartUid;
  selectedPresetNotes = new Set();
  selectedPriceOptionLabels = new Set();

  document.getElementById("custom-item-name").innerText = item.name;
  document.getElementById("custom-base-price").innerText = item.basePrice;

  const existingTokens = (item.customNote || "")
    .split("、")
    .map((s) => s.trim())
    .filter(Boolean);

  const leftoverNotes = [];
  let presetAdjSum = 0;

  existingTokens.forEach((token) => {
    if (presetCustomNotes.includes(token)) {
      selectedPresetNotes.add(token);
    } else {
      const matchedOpt = presetPriceOptions.find((opt) => {
        const signStr =
          opt.delta >= 0 ? `+$${opt.delta}` : `-$${Math.abs(opt.delta)}`;
        return token === `${opt.label}(${signStr})`;
      });
      if (matchedOpt) {
        selectedPriceOptionLabels.add(matchedOpt.label);
        presetAdjSum += matchedOpt.delta;
      } else {
        leftoverNotes.push(token);
      }
    }
  });

  const manualAdjVal = (item.priceAdj || 0) - presetAdjSum;
  document.getElementById("custom-manual-note").value =
    leftoverNotes.join("、");
  document.getElementById("custom-manual-adj").value =
    manualAdjVal !== 0 ? manualAdjVal : "";

  renderCustomChips();
  recalculateCustomModal();

  const modal = document.getElementById("custom-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeCustomModal() {
  customTargetCartUid = null;
  const modal = document.getElementById("custom-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function renderCustomChips() {
  document.getElementById("custom-note-chips").innerHTML = presetCustomNotes
    .map((note) => {
      const active = selectedPresetNotes.has(note);
      const cls = active
        ? "bg-[#2b2d42] text-white border-[#2b2d42]"
        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50";
      return `
        <button type="button" onclick="togglePresetNote('${escapeHtml(note)}')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition ${cls}">
          ${escapeHtml(note)}
        </button>
      `;
    })
    .join("");

  document.getElementById("custom-price-chips").innerHTML = presetPriceOptions
    .map((opt) => {
      const active = selectedPriceOptionLabels.has(opt.label);
      const signText =
        opt.delta >= 0 ? `+$${opt.delta}` : `-$${Math.abs(opt.delta)}`;
      const deltaColor = opt.delta >= 0 ? "text-emerald-700" : "text-rose-600";
      const cls = active
        ? "bg-orange-100 text-[#2b2d42] border-[#ff6b35] ring-1 ring-[#ff6b35]"
        : "bg-white text-slate-700 border-slate-300 hover:bg-orange-50/50";
      return `
        <button type="button" onclick="togglePriceOption('${escapeHtml(opt.label)}')" class="px-2.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition flex justify-between items-center ${cls}">
          <span>${escapeHtml(opt.label)}</span>
          <span class="font-black ${active ? "text-[#ff6b35]" : deltaColor}">${signText}</span>
        </button>
      `;
    })
    .join("");
}

function togglePresetNote(note) {
  if (selectedPresetNotes.has(note)) selectedPresetNotes.delete(note);
  else selectedPresetNotes.add(note);
  renderCustomChips();
  recalculateCustomModal();
}

function togglePriceOption(label) {
  if (selectedPriceOptionLabels.has(label))
    selectedPriceOptionLabels.delete(label);
  else selectedPriceOptionLabels.add(label);
  renderCustomChips();
  recalculateCustomModal();
}

function stepManualAdj(step) {
  const input = document.getElementById("custom-manual-adj");
  const current = parseInt(input.value, 10) || 0;
  const next = current + step;
  input.value = next === 0 ? "" : next;
  recalculateCustomModal();
}

function getCustomModalCalculation() {
  const item = cart.find((c) => c.cartUid === customTargetCartUid);
  const basePrice = item ? item.basePrice : 0;

  const parts = [...selectedPresetNotes];
  let priceAdj = 0;

  presetPriceOptions.forEach((opt) => {
    if (selectedPriceOptionLabels.has(opt.label)) {
      priceAdj += opt.delta;
      const signStr =
        opt.delta >= 0 ? `+$${opt.delta}` : `-$${Math.abs(opt.delta)}`;
      parts.push(`${opt.label}(${signStr})`);
    }
  });

  const manualNote = document.getElementById("custom-manual-note").value.trim();
  if (manualNote) parts.push(manualNote);

  const manualAdj =
    parseInt(document.getElementById("custom-manual-adj").value, 10) || 0;
  priceAdj += manualAdj;

  const unitPrice = Math.max(0, basePrice + priceAdj);
  const actualAdj = unitPrice - basePrice;

  return { customNote: parts.join("、"), priceAdj: actualAdj, unitPrice };
}

function recalculateCustomModal() {
  const item = cart.find((c) => c.cartUid === customTargetCartUid);
  if (!item) return;

  const calc = getCustomModalCalculation();
  document.getElementById("custom-preview-desc").innerText =
    calc.customNote || "無備註";
  document.getElementById("custom-preview-unit-price").innerText =
    calc.unitPrice;

  const diffEl = document.getElementById("custom-preview-diff");
  if (calc.priceAdj > 0) {
    diffEl.innerText = `+$${calc.priceAdj}`;
    diffEl.className = "text-emerald-700 font-black";
  } else if (calc.priceAdj < 0) {
    diffEl.innerText = `-$${Math.abs(calc.priceAdj)}`;
    diffEl.className = "text-rose-600 font-black";
  } else {
    diffEl.innerText = "$0";
    diffEl.className = "text-slate-600 font-bold";
  }
}

function clearCustomizationsInModal() {
  selectedPresetNotes.clear();
  selectedPriceOptionLabels.clear();
  document.getElementById("custom-manual-note").value = "";
  document.getElementById("custom-manual-adj").value = "";
  renderCustomChips();
  recalculateCustomModal();
}

function saveCustomizations() {
  const item = cart.find((c) => c.cartUid === customTargetCartUid);
  if (!item) return;

  const calc = getCustomModalCalculation();
  item.customNote = calc.customNote;
  item.priceAdj = calc.priceAdj;
  item.unitPrice = calc.unitPrice;

  renderCart();
  closeCustomModal();
  showToast(`已更新「${item.name}」備註與單價 ($${item.unitPrice})`);
}

// ==========================================
// 5. 右側即時找零、結帳與 QR Code（修復中文 UTF-8 溢位問題）
// ==========================================
function setExactCash() {
  document.getElementById("co-cash-input").value = getCartTotal();
  updateCheckoutChange();
}

function setQuickCash(amount) {
  document.getElementById("co-cash-input").value = amount;
  updateCheckoutChange();
}

function updateCheckoutChange() {
  const total = getCartTotal();
  const inputEl = document.getElementById("co-cash-input");
  const rawVal = inputEl ? inputEl.value.trim() : "";
  const cashPaid = rawVal === "" ? null : parseInt(rawVal, 10);

  const box = document.getElementById("co-change-box");
  const label = document.getElementById("co-change-label");
  const hint = document.getElementById("co-change-hint");
  const valEl = document.getElementById("co-change-value");
  if (!box || !label || !hint || !valEl) return;

  if (cashPaid === null || Number.isNaN(cashPaid)) {
    box.className =
      "rounded-xl px-4 py-2.5 border border-slate-200 bg-slate-50/70 flex justify-between items-center transition";
    label.className = "text-sm font-bold text-slate-700";
    label.innerText = "應找金額";
    hint.className = "text-[10px] text-slate-500 hidden";
    hint.innerText = "";
    valEl.className = "text-2xl font-black text-slate-400";
    valEl.innerText = "$0";
    return;
  }

  const diff = cashPaid - total;
  if (diff < 0) {
    box.className =
      "rounded-xl px-4 py-2.5 border border-rose-300 bg-rose-50 flex justify-between items-center transition";
    label.className = "text-sm font-bold text-rose-700";
    label.innerText = "金額不足";
    hint.className = "text-[10px] text-rose-600 block";
    hint.innerText = `客人還少付 $${Math.abs(diff)}`;
    valEl.className = "text-2xl font-black text-rose-600";
    valEl.innerText = `-$${Math.abs(diff)}`;
  } else {
    box.className =
      "rounded-xl px-4 py-2.5 border border-emerald-300 bg-emerald-50 flex justify-between items-center transition";
    label.className = "text-sm font-bold text-emerald-800";
    label.innerText = "應找金額";
    hint.className = "text-[10px] text-emerald-700 block";
    hint.innerText =
      diff === 0 ? "剛剛好，無須找零" : `實收 $${cashPaid} － 應收 $${total}`;
    valEl.className = "text-2xl font-black text-emerald-700";
    valEl.innerText = `$${diff}`;
  }
}

function formatNowTime() {
  return new Date().toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function buildReceiptPlainText(orderObj) {
  const lines = [
    "【好鄰居便利超商】電子收據",
    `單號：#${orderObj.orderNum}`,
    `時間：${orderObj.time}`,
    "------------------------",
  ];
  orderObj.items.forEach((item) => {
    lines.push(`${item.name} x${item.qty}  $${item.price * item.qty}`);
    if (item.customNote) lines.push(`  ※ ${item.customNote}`);
  });
  lines.push("------------------------");
  if (orderObj.status === "void") {
    lines.push(`作廢金額：-$${orderObj.total}`);
  } else {
    lines.push(`總計金額：$${orderObj.total}`);
    if (typeof orderObj.cashPaid === "number") {
      lines.push(`實收現金：$${orderObj.cashPaid}`);
      lines.push(`應找金額：$${orderObj.change}`);
    }
  }
  lines.push("------------------------");
  lines.push("謝謝光臨，歡迎再度光臨！");
  return lines.join("\n");
}

// 精簡版 QR 內容（確保 UTF-8 字節數精簡，任何手機皆可秒掃）
function buildCompactQrPayload(orderObj) {
  const itemsText = orderObj.items
    .map((i) => `${i.name}x${i.qty}=$${i.price * i.qty}`)
    .join(", ");
  const header = `POS#${orderObj.orderNum} ${orderObj.time}\n`;
  const footer = `\n總計:$${orderObj.total} 實收:$${orderObj.cashPaid ?? orderObj.total} 找零:$${orderObj.change ?? 0}`;
  const full = `${header}${itemsText}${footer}`;
  // 若品項過多導致超過 QR 安全容量，自動截短品項列表
  if (full.length > 260) {
    return `${header}共${orderObj.items.reduce((s, i) => s + i.qty, 0)}件商品${footer}`;
  }
  return full;
}

// UTF-8 安全的字串轉 byte（避免 qrcode-generator / qrcodejs 中文亂碼或溢位）
function utf8ToBinaryString(str) {
  try {
    return unescape(encodeURIComponent(str));
  } catch (e) {
    return String(str || "");
  }
}

function renderQrCodeInto(containerEl, text, size = 168) {
  if (!containerEl) return;
  containerEl.innerHTML = "";
  const safeText = String(text || "").trim() || "POS-RECEIPT";

  // 優先使用 qrcode-generator（原生支援 SVG 與 UTF-8 byte mode，最穩定不出錯）
  if (typeof qrcode === "function") {
    try {
      const qr = qrcode(0, "L");
      qr.addData(utf8ToBinaryString(safeText), "Byte");
      qr.make();
      const svgTag = qr.createSvgTag({ scalable: true, margin: 2 });
      const wrapper = document.createElement("div");
      wrapper.style.width = `${size}px`;
      wrapper.style.height = `${size}px`;
      wrapper.innerHTML = svgTag;
      const svg = wrapper.querySelector("svg");
      if (svg) {
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));
        svg.style.width = `${size}px`;
        svg.style.height = `${size}px`;
        svg.style.display = "block";
      }
      containerEl.appendChild(wrapper);
      return;
    } catch (e) {
      // 若失敗則改用下方 qrcodejs 備援
    }
  }

  // 備援：使用 qrcodejs（將文字壓縮至安全長度並使用 CorrectLevel.L）
  if (typeof QRCode !== "undefined") {
    const candidates = [
      safeText,
      safeText.slice(0, 120),
      safeText.slice(0, 60),
    ];
    for (const candidate of candidates) {
      try {
        containerEl.innerHTML = "";
        new QRCode(containerEl, {
          text: candidate,
          width: size,
          height: size,
          colorDark: "#2b2d42",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.L,
        });
        return;
      } catch (e) {
        continue;
      }
    }
  }

  // 最終保底顯示（不留空白）
  containerEl.innerHTML = `<div class="text-xs text-slate-600 p-3 text-center break-all">${escapeHtml(safeText)}</div>`;
}

function finalizeCheckout(mode = "qr") {
  if (cart.length === 0) {
    showToast("請先加入商品再進行結帳");
    return;
  }

  const total = getCartTotal();
  const rawCash = document.getElementById("co-cash-input").value.trim();
  const cashPaid = rawCash === "" ? total : parseInt(rawCash, 10);

  if (Number.isNaN(cashPaid) || cashPaid < 0) {
    showToast("請輸入正確的付款金額");
    return;
  }

  if (cashPaid < total) {
    showToast(`實收金額不足，還差 $${total - cashPaid}`);
    return;
  }

  const change = cashPaid - total;
  const email = document.getElementById("co-customer-email").value.trim();
  const phone = document.getElementById("co-customer-phone").value.trim();

  lastOrderSeq += 1;
  const newOrder = {
    id: Date.now(),
    orderNum: lastOrderSeq,
    time: formatNowTime(),
    items: cart.map((i) => ({
      id: i.id,
      barcode: i.barcode || "",
      category: i.category,
      name: i.name,
      price: i.unitPrice,
      qty: i.qty,
      customNote: i.customNote || "",
    })),
    total,
    cashPaid,
    change,
    email,
    phone,
    status: "normal",
  };

  // 結帳前再次確認庫存並自動扣除購買數量
  const qtyByProductId = {};
  for (const c of cart) {
    qtyByProductId[c.id] = (qtyByProductId[c.id] || 0) + c.qty;
  }
  for (const [idStr, needQty] of Object.entries(qtyByProductId)) {
    const product = menuData.find((p) => p.id === Number(idStr));
    if (product && getItemStock(product) < needQty) {
      showToast(
        `「${product.name}」庫存不足（剩餘 ${getItemStock(product)} 件），請調整數量`,
      );
      return;
    }
  }
  for (const [idStr, buyQty] of Object.entries(qtyByProductId)) {
    const product = menuData.find((p) => p.id === Number(idStr));
    if (product) {
      product.stock = Math.max(0, getItemStock(product) - buyQty);
    }
  }
  saveMenuData();

  orderHistory.unshift(newOrder);
  saveOrderHistory();

  cart = [];
  document.getElementById("co-cash-input").value = "";
  document.getElementById("co-customer-email").value = "";
  document.getElementById("co-customer-phone").value = "";
  renderCart();
  renderMenu();
  updateStatsUI();

  if (mode === "print") {
    showToast(
      `單號 #${newOrder.orderNum} 結帳完成，庫存已扣除，開啟 58mm 列印畫面`,
    );
    openPrintPreviewModal(newOrder, "");
  } else {
    showToast(`單號 #${newOrder.orderNum} 結帳完成，庫存已扣除並產生 QR 明細`);
    openReceiptModal(newOrder);
  }
}

function openReceiptModal(orderObj) {
  currentReceiptOrder = orderObj;
  document.getElementById("rc-order-num").innerText = orderObj.orderNum;
  document.getElementById("rc-total").innerText = `$${orderObj.total}`;
  document.getElementById("rc-cash").innerText =
    `$${orderObj.cashPaid ?? orderObj.total}`;
  document.getElementById("rc-change").innerText = `$${orderObj.change ?? 0}`;
  document.getElementById("rc-email-input").value = orderObj.email || "";
  document.getElementById("rc-phone-input").value = orderObj.phone || "";

  const statusEl = document.getElementById("rc-send-status");
  statusEl.classList.add("hidden");
  statusEl.innerText = "";

  // 先顯示 Modal 再繪製 QR Code，確保容器尺寸正確
  const modal = document.getElementById("receipt-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");

  const qrPayload = buildCompactQrPayload(orderObj);
  renderQrCodeInto(document.getElementById("rc-qrcode-box"), qrPayload, 172);
}

function closeReceiptModal() {
  const modal = document.getElementById("receipt-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function printCurrentReceiptFromModal() {
  if (!currentReceiptOrder) return;
  openPrintPreviewModal(currentReceiptOrder, "");
}

function setReceiptSendStatus(msg, isError = false) {
  const el = document.getElementById("rc-send-status");
  el.classList.remove("hidden");
  el.innerText = msg;
  el.className = isError
    ? "text-[11px] font-bold text-rose-600 bg-rose-50 rounded-lg px-2.5 py-1.5"
    : "text-[11px] font-bold text-emerald-700 bg-emerald-50 rounded-lg px-2.5 py-1.5";
}

function sendReceiptViaEmail() {
  if (!currentReceiptOrder) return;
  const target = document.getElementById("rc-email-input").value.trim();
  if (!target || !target.includes("@")) {
    setReceiptSendStatus(
      "請先輸入正確的 Email 信箱地址（例如 name@example.com）",
      true,
    );
    showToast("請輸入正確的 Email 信箱");
    return;
  }

  const subject = `好鄰居便利超商 電子收據 - 單號 #${currentReceiptOrder.orderNum}`;
  const bodyText = buildReceiptPlainText(currentReceiptOrder);

  if (gasEndpoint && gasEndpoint.startsWith("https://")) {
    setReceiptSendStatus("正在透過 Google Apps Script 寄出 Email...");
    fetch(gasEndpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: target,
        subject,
        body: bodyText,
        orderNum: currentReceiptOrder.orderNum,
      }),
    })
      .then(() => {
        currentReceiptOrder.email = target;
        saveOrderHistory();
        setReceiptSendStatus(`已送出 Email 寄信請求至 ${target}`);
        showToast(`已寄出電子收據至 ${target}`);
      })
      .catch(() => {
        setReceiptSendStatus("自動寄信連線失敗，改為開啟本機信箱草稿", true);
        window.open(
          `mailto:${encodeURIComponent(target)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`,
          "_blank",
        );
      });
    return;
  }

  currentReceiptOrder.email = target;
  saveOrderHistory();
  window.open(
    `mailto:${encodeURIComponent(target)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`,
    "_blank",
  );
  setReceiptSendStatus(
    `已為 ${target} 開啟 Email 寄送視窗（亦可於「商品管理」填入 Apps Script 網址改為全自動寄信）`,
  );
  showToast("已開啟郵件應用程式");
}

function sendReceiptViaSms() {
  if (!currentReceiptOrder) return;
  const target = document
    .getElementById("rc-phone-input")
    .value.trim()
    .replace(/\s|-/g, "");
  if (!target || !/^\+?\d{8,15}$/.test(target)) {
    setReceiptSendStatus("請先輸入正確的手機號碼（例如 0912345678）", true);
    showToast("請輸入正確的手機號碼");
    return;
  }

  const bodyText = buildReceiptPlainText(currentReceiptOrder);
  currentReceiptOrder.phone = target;
  saveOrderHistory();

  window.open(
    `sms:${encodeURIComponent(target)}?body=${encodeURIComponent(bodyText)}`,
    "_blank",
  );
  setReceiptSendStatus(
    `已為手機 ${target} 開啟簡訊 App 草稿（純前端網頁無法背景自動發送簡訊）`,
  );
  showToast("已開啟簡訊應用程式");
}

function copyReceiptText() {
  if (!currentReceiptOrder) return;
  const text = buildReceiptPlainText(currentReceiptOrder);

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        showToast("已複製電子收據文字");
        setReceiptSendStatus(
          "已複製電子收據內容，可直接貼到 LINE / Email / 簡訊",
        );
      })
      .catch(() => fallbackCopyText(text));
  } else {
    fallbackCopyText(text);
  }
}

function fallbackCopyText(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand("copy");
    showToast("已複製電子收據文字");
    setReceiptSendStatus("已複製電子收據內容，可直接貼到 LINE / Email / 簡訊");
  } catch (e) {
    showToast("複製失敗，請手動下載收據");
  }
  document.body.removeChild(ta);
}

function downloadReceiptTxt() {
  if (!currentReceiptOrder) return;
  const text = "\uFEFF" + buildReceiptPlainText(currentReceiptOrder);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `收據_單號${currentReceiptOrder.orderNum}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("已下載電子收據文字檔");
}

// ==========================================
// 6. 感熱紙列印核心與預覽視窗
// ==========================================
function populatePrintArea(orderObj, tagLabel = "") {
  const tagWrap = document.getElementById("p-tag-wrap");
  const tagEl = document.getElementById("p-tag");
  if (tagLabel) {
    tagWrap.style.display = "block";
    tagEl.innerText = tagLabel;
  } else {
    tagWrap.style.display = "none";
  }

  document.getElementById("p-header-sub").innerHTML =
    `交易單號：<strong style="font-size: 18px;" id="p-order-num">#${orderObj.orderNum}</strong>`;
  document.getElementById("p-time").innerText = orderObj.time;

  document.getElementById("p-items").innerHTML = orderObj.items
    .map((item) => {
      const noteLine = item.customNote
        ? `<div class="receipt-sub">※ ${escapeHtml(item.customNote)}</div>`
        : "";
      return `
        <div class="receipt-row">
          <span>${escapeHtml(item.name)} x${item.qty}</span>
          <span>$${item.price * item.qty}</span>
        </div>
        ${noteLine}
      `;
    })
    .join("");

  const payWrap = document.getElementById("p-payment-wrap");
  const qrWrap = document.getElementById("p-qr-wrap");

  if (orderObj.status === "void") {
    document.getElementById("p-total-label").innerText = "作廢金額：";
    document.getElementById("p-total").innerText = `-$${orderObj.total}`;
    payWrap.style.display = "none";
    qrWrap.innerHTML = "";
    document.getElementById("p-footer").innerText = "※ 此單據已作廢 ※";
  } else {
    document.getElementById("p-total-label").innerText = "總計金額：";
    document.getElementById("p-total").innerText = `$${orderObj.total}`;
    payWrap.style.display = "block";
    document.getElementById("p-cash").innerText =
      `$${orderObj.cashPaid ?? orderObj.total}`;
    document.getElementById("p-change").innerText = `$${orderObj.change ?? 0}`;
    renderQrCodeInto(qrWrap, buildCompactQrPayload(orderObj), 108);
    document.getElementById("p-footer").innerText = "謝謝光臨，歡迎再度光臨！";
  }
}

function openPrintPreviewModal(orderObj, tagLabel = "") {
  populatePrintArea(orderObj, tagLabel);
  const paper = document.getElementById("print-preview-paper");
  paper.innerHTML = document.getElementById("receipt-print-area").innerHTML;

  const modal = document.getElementById("print-preview-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closePrintPreviewModal() {
  const modal = document.getElementById("print-preview-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function triggerWindowPrint() {
  window.print();
}

function printReceipt(orderObj, tagLabel = "") {
  openPrintPreviewModal(orderObj, tagLabel);
}

function updateStatsUI() {
  const summary = getDailyCategorySummary();
  document.getElementById("order-count").innerText = summary.validCount;
  document.getElementById("total-revenue").innerText =
    summary.totalRevenue.toLocaleString();
  document.getElementById("next-order-num").innerText = lastOrderSeq + 1;
}

// ==========================================
// 7. 每日營業額結算
// ==========================================
function openResetModal() {
  const summary = getDailyCategorySummary();
  document.getElementById("modal-orders").innerText = summary.validCount;
  document.getElementById("modal-revenue").innerText =
    summary.totalRevenue.toLocaleString();

  const summaryContainer = document.getElementById("modal-category-summary");
  if (summary.categories.length === 0) {
    summaryContainer.innerHTML = `<div class="p-3 text-center text-slate-400 text-xs">今日尚無有效訂單</div>`;
  } else {
    summaryContainer.innerHTML = summary.categories
      .map(
        (cat) => `
          <div class="p-2.5 flex justify-between items-center">
            <div>
              <span class="font-bold text-[#2b2d42]">${escapeHtml(cat.category)}</span>
              <span class="text-xs text-slate-500 ml-1">(${cat.qty} 件)</span>
            </div>
            <span class="font-black text-[#ff6b35]">$${cat.amount.toLocaleString()}</span>
          </div>
        `,
      )
      .join("");
  }

  const modal = document.getElementById("reset-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeResetModal() {
  const modal = document.getElementById("reset-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function printDailySettlement(shouldResetAfterPrint = false) {
  const summary = getDailyCategorySummary();

  document.getElementById("p-tag-wrap").style.display = "block";
  document.getElementById("p-tag").innerText = "今日結算單";
  document.getElementById("p-header-sub").innerHTML =
    `有效單數：<strong style="font-size: 14px;">${summary.validCount} 單</strong>`;
  document.getElementById("p-time").innerText = `結算時間：${formatNowTime()}`;
  document.getElementById("p-payment-wrap").style.display = "none";
  document.getElementById("p-qr-wrap").innerHTML = "";

  if (summary.categories.length === 0) {
    document.getElementById("p-items").innerHTML =
      `<div class="receipt-center" style="padding:6px 0;">今日無銷售紀錄</div>`;
  } else {
    document.getElementById("p-items").innerHTML = summary.categories
      .map((cat) => {
        const itemDetailStr = Object.entries(cat.items)
          .map(([name, info]) => `${escapeHtml(name)}x${info.qty}`)
          .join("、");
        return `
          <div class="receipt-row" style="font-weight:bold;">
            <span>[${escapeHtml(cat.category)}] ${cat.qty}件</span>
            <span>$${cat.amount}</span>
          </div>
          <div class="receipt-sub">${itemDetailStr}</div>
        `;
      })
      .join("");
  }

  document.getElementById("p-total-label").innerText = "今日營業額：";
  document.getElementById("p-total").innerText =
    `$${summary.totalRevenue.toLocaleString()}`;
  document.getElementById("p-footer").innerText = "--- 每日結算報表 ---";

  const paper = document.getElementById("print-preview-paper");
  paper.innerHTML = document.getElementById("receipt-print-area").innerHTML;
  const previewModal = document.getElementById("print-preview-modal");
  previewModal.classList.remove("hidden");
  previewModal.classList.add("flex");

  if (shouldResetAfterPrint) {
    orderHistory = [];
    lastOrderSeq = 0;
    saveOrderHistory();
    updateStatsUI();
    closeResetModal();
    showToast("結算單已準備列印，今日營業額已歸零");
  } else {
    showToast("已開啟 今日結算單預覽");
  }
}

function confirmResetDailyStats() {
  orderHistory = [];
  lastOrderSeq = 0;
  saveOrderHistory();
  updateStatsUI();
  closeResetModal();
  showToast("今日營業額與訂單紀錄已歸零");
}

// ==========================================
// 8. 商品進貨 / 溫層登錄
// ==========================================
function getLocalDatetimeInputString() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().slice(0, 16);
}

function openStockModal() {
  document.getElementById("stock-datetime").value =
    getLocalDatetimeInputString();
  document.getElementById("stock-menu-suggestions").innerHTML = menuData
    .map((m) => `<option value="${escapeHtml(m.name)}">`)
    .join("");

  selectStorageType("冷凍");
  renderStockRecords();

  const modal = document.getElementById("stock-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeStockModal() {
  const modal = document.getElementById("stock-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function selectStorageType(type) {
  currentStorageType = type;
  document.querySelectorAll(".storage-btn").forEach((btn) => {
    const btnType = btn.getAttribute("data-storage");
    btn.className =
      "storage-btn py-2 px-2 rounded-lg border text-xs font-black cursor-pointer transition";
    if (btnType === type) {
      if (type === "冷凍")
        btn.classList.add("bg-blue-600", "text-white", "border-blue-600");
      else if (type === "冷藏")
        btn.classList.add("bg-cyan-600", "text-white", "border-cyan-600");
      else btn.classList.add("bg-amber-500", "text-white", "border-amber-500");
    } else {
      btn.classList.add("bg-white", "text-slate-700", "border-slate-300");
    }
  });
}

function addStockRecord() {
  const dtVal = document.getElementById("stock-datetime").value;
  const itemName = document.getElementById("stock-item-name").value.trim();
  const qtyVal = document.getElementById("stock-qty").value.trim();
  const noteVal = document.getElementById("stock-note").value.trim();

  if (!dtVal || !itemName || !qtyVal) {
    showToast("請填寫日期時間、品項名稱與數量");
    return;
  }

  const record = {
    id: Date.now(),
    datetime: dtVal.replace("T", " "),
    storage: currentStorageType,
    itemName,
    qty: qtyVal,
    note: noteVal || "-",
  };

  stockRecords.unshift(record);
  saveStockRecords();

  // 若進貨品項符合現有商品，自動增加庫存數量
  const matchedProduct = menuData.find(
    (p) => p.name === itemName || (p.barcode && p.barcode === itemName),
  );
  const addQtyNum = parseInt(qtyVal, 10);
  let restockMsg = "";
  if (matchedProduct && !Number.isNaN(addQtyNum) && addQtyNum > 0) {
    matchedProduct.stock = getItemStock(matchedProduct) + addQtyNum;
    saveMenuData();
    renderMenu();
    restockMsg = `，庫存已自動 +${addQtyNum}（目前 ${matchedProduct.stock} 件）`;
  }

  document.getElementById("stock-item-name").value = "";
  document.getElementById("stock-qty").value = "";
  document.getElementById("stock-note").value = "";
  document.getElementById("stock-datetime").value =
    getLocalDatetimeInputString();

  renderStockRecords();
  showToast(
    `已登錄 [${record.storage}] ${record.itemName} (${record.qty})${restockMsg}`,
  );
}

function setStockFilter(filterType) {
  currentStockFilter = filterType;
  document.querySelectorAll(".stock-filter-btn").forEach((btn) => {
    const isTarget =
      btn.innerText.includes(filterType) ||
      (filterType === "全部" && btn.innerText.includes("全部"));
    btn.className = isTarget
      ? "stock-filter-btn px-3 py-1 rounded-lg text-xs font-bold bg-[#2b2d42] text-white cursor-pointer"
      : "stock-filter-btn px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 cursor-pointer";
  });
  renderStockRecords();
}

function renderStockRecords() {
  const tbody = document.getElementById("stock-record-list");
  const filtered =
    currentStockFilter === "全部"
      ? stockRecords
      : stockRecords.filter((r) => r.storage === currentStockFilter);

  document.getElementById("stock-total-count").innerText = filtered.length;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-slate-400 font-bold">目前沒有符合的登錄紀錄</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (r) => `
      <tr class="hover:bg-slate-50">
        <td class="py-2.5 px-2 text-xs font-medium text-slate-600 whitespace-nowrap">${escapeHtml(r.datetime)}</td>
        <td class="py-2.5 px-2 whitespace-nowrap">${getStorageBadge(r.storage)}</td>
        <td class="py-2.5 px-2 font-bold text-[#2b2d42]">${escapeHtml(r.itemName)}</td>
        <td class="py-2.5 px-2 font-extrabold text-sky-800">${escapeHtml(r.qty)}</td>
        <td class="py-2.5 px-2 text-xs text-slate-500">${escapeHtml(r.note)}</td>
        <td class="py-2.5 px-2 text-right">
          <button onclick="deleteStockRecord(${r.id})" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-md text-xs cursor-pointer">刪除</button>
        </td>
      </tr>
    `,
    )
    .join("");
}

function deleteStockRecord(id) {
  stockRecords = stockRecords.filter((r) => r.id !== id);
  saveStockRecords();
  renderStockRecords();
  showToast("已刪除該筆登錄紀錄");
}

function exportStockCSV() {
  if (stockRecords.length === 0) {
    showToast("目前沒有登錄紀錄可匯出");
    return;
  }
  const header = "\uFEFF日期時間,保存溫層,品項名稱,數量,備註/效期\n";
  const rows = stockRecords
    .map(
      (r) =>
        `"${r.datetime}","${r.storage}","${r.itemName}","${r.qty}","${r.note}"`,
    )
    .join("\n");
  const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `超商進貨與溫層登錄_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("已匯出 CSV 表格檔");
}

// ==========================================
// 9. 歷史訂單（電子 QR、列印預覽、改單、作廢）
// ==========================================
function openHistoryModal() {
  renderHistoryList();
  const modal = document.getElementById("history-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeHistoryModal() {
  const modal = document.getElementById("history-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function renderHistoryList() {
  const container = document.getElementById("history-order-list");
  if (orderHistory.length === 0) {
    container.innerHTML = `<div class="text-center text-slate-400 py-12 font-bold">目前尚無任何歷史訂單紀錄</div>`;
    return;
  }

  container.innerHTML = orderHistory
    .map((order) => {
      let statusBadge = `<span class="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-md text-xs font-bold">正常</span>`;
      let cardBorder = `border-slate-200 bg-white`;
      let priceStyle = `text-[#ff6b35]`;

      if (order.status === "edited") {
        statusBadge = `<span class="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-md text-xs font-bold">已更正</span>`;
        cardBorder = `border-amber-200 bg-amber-50/30`;
      } else if (order.status === "void") {
        statusBadge = `<span class="bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md text-xs font-bold">已作廢（已扣帳）</span>`;
        cardBorder = `border-rose-200 bg-rose-50/40 opacity-75`;
        priceStyle = `text-slate-400 line-through`;
      }

      const itemsSummary = order.items
        .map(
          (i) =>
            `${escapeHtml(i.name)}${i.customNote ? ` [${escapeHtml(i.customNote)}]` : ""} ×${i.qty}`,
        )
        .join("、");

      const payInfo =
        typeof order.cashPaid === "number"
          ? `<span class="text-xs text-slate-500 ml-2">實收 $${order.cashPaid} / 找零 $${order.change ?? 0}</span>`
          : "";

      return `
        <div class="p-4 rounded-xl border ${cardBorder} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div class="flex-1">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="font-black text-base text-[#2b2d42]">單號 #${order.orderNum}</span>
              ${statusBadge}
              <span class="text-xs text-slate-400">${escapeHtml(order.time)}</span>
            </div>
            <div class="text-sm text-slate-700 font-medium mb-1">${itemsSummary}</div>
            <div class="flex flex-wrap items-center">
              <span class="font-black text-base ${priceStyle}">金額：$${order.total}</span>
              ${payInfo}
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5 shrink-0">
            <button onclick="openHistoryReceiptQr(${order.id})" class="px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold rounded-lg text-xs cursor-pointer">
              電子 QR
            </button>
            <button onclick="reprintOrder(${order.id})" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs cursor-pointer">
              列印
            </button>
            ${
              order.status !== "void"
                ? `
                <button onclick="openEditOrderModal(${order.id})" class="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs cursor-pointer">
                  改單
                </button>
                <button onclick="voidOrder(${order.id})" class="px-2.5 py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-lg text-xs cursor-pointer">
                  作廢
                </button>
              `
                : ""
            }
          </div>
        </div>
      `;
    })
    .join("");
}

function openHistoryReceiptQr(orderId) {
  const order = orderHistory.find((o) => o.id === orderId);
  if (!order) return;
  openReceiptModal(order);
}

function reprintOrder(orderId) {
  const order = orderHistory.find((o) => o.id === orderId);
  if (!order) return;
  const tag =
    order.status === "void"
      ? "作廢單重印"
      : order.status === "edited"
        ? "更正單重印"
        : "補印單";
  printReceipt(order, tag);
}

function voidOrder(orderId) {
  const order = orderHistory.find((o) => o.id === orderId);
  if (!order || order.status === "void") return;

  openConfirmModal(
    "作廢訂單確認",
    `確定要作廢「單號 #${order.orderNum}（$${order.total}）」並從今日營業額扣除嗎？`,
    () => {
      order.status = "void";
      order.time = `${order.time} (作廢於 ${new Date().toLocaleTimeString("zh-TW", { hour12: false })})`;
      // 作廢訂單時自動把商品庫存加回
      for (const item of order.items || []) {
        const product = menuData.find(
          (p) =>
            p.id === item.id || (item.barcode && p.barcode === item.barcode),
        );
        if (product) {
          product.stock = getItemStock(product) + (item.qty || 0);
        }
      }
      saveMenuData();
      saveOrderHistory();
      renderMenu();
      updateStatsUI();
      renderHistoryList();
      showToast(
        `單號 #${order.orderNum} 已作廢，營業額已扣除 $${order.total}，庫存已加回`,
      );
    },
  );
}

function openEditOrderModal(orderId) {
  const order = orderHistory.find((o) => o.id === orderId);
  if (!order || order.status === "void") return;

  editingOrderId = orderId;
  editingOrderItems = order.items.map((i) => ({ ...i }));

  document.getElementById("edit-order-title").innerText = `#${order.orderNum}`;
  document.getElementById("edit-old-total").innerText = order.total;

  document.getElementById("edit-add-product-select").innerHTML = menuData
    .map(
      (m) =>
        `<option value="${m.id}">[${escapeHtml(m.category)}] ${escapeHtml(m.name)} ($${m.price})</option>`,
    )
    .join("");

  renderEditingOrderItems();

  const modal = document.getElementById("edit-order-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeEditOrderModal() {
  editingOrderId = null;
  editingOrderItems = [];
  const modal = document.getElementById("edit-order-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function renderEditingOrderItems() {
  const order = orderHistory.find((o) => o.id === editingOrderId);
  if (!order) return;

  const list = document.getElementById("edit-order-items-list");
  if (editingOrderItems.length === 0) {
    list.innerHTML = `<div class="text-center text-rose-500 text-sm py-6 font-bold">品項已清空（整筆取消請用「作廢」）</div>`;
  } else {
    list.innerHTML = editingOrderItems
      .map(
        (item, idx) => `
          <div class="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <div class="font-bold text-sm text-[#2b2d42]">${escapeHtml(item.name)}</div>
              ${item.customNote ? `<div class="text-[11px] font-bold text-[#ff6b35]">備註：${escapeHtml(item.customNote)}</div>` : ""}
              <div class="text-xs text-slate-500">$${item.price} × ${item.qty} = $${item.price * item.qty}</div>
            </div>
            <div class="flex items-center gap-2">
              <button onclick="changeEditItemQty(${idx}, -1)" class="w-7 h-7 rounded-md bg-white border border-slate-300 font-bold cursor-pointer">-</button>
              <span class="font-black text-sm min-w-[20px] text-center">${item.qty}</span>
              <button onclick="changeEditItemQty(${idx}, 1)" class="w-7 h-7 rounded-md bg-[#2b2d42] text-white font-bold cursor-pointer">+</button>
            </div>
          </div>
        `,
      )
      .join("");
  }

  const newTotal = editingOrderItems.reduce(
    (sum, i) => sum + i.price * i.qty,
    0,
  );
  const diff = newTotal - order.total;
  document.getElementById("edit-new-total").innerText = newTotal;
  document.getElementById("edit-diff-total").innerText =
    diff > 0 ? `+$${diff}` : diff < 0 ? `-$${Math.abs(diff)}` : "$0";
}

function changeEditItemQty(index, delta) {
  editingOrderItems[index].qty += delta;
  if (editingOrderItems[index].qty <= 0) editingOrderItems.splice(index, 1);
  renderEditingOrderItems();
}

function addItemToEditingOrder() {
  const productId = parseInt(
    document.getElementById("edit-add-product-select").value,
    10,
  );
  const product = menuData.find((m) => m.id === productId);
  if (!product) return;

  const existing = editingOrderItems.find(
    (i) => i.id === product.id && !i.customNote && i.price === product.price,
  );
  if (existing) existing.qty += 1;
  else {
    editingOrderItems.push({
      id: product.id,
      barcode: product.barcode || "",
      category: product.category,
      name: product.name,
      price: product.price,
      qty: 1,
      customNote: "",
    });
  }
  renderEditingOrderItems();
}

function saveEditedOrder(shouldPrint) {
  const order = orderHistory.find((o) => o.id === editingOrderId);
  if (!order) return;

  if (editingOrderItems.length === 0) {
    showToast("訂單至少需保留一項商品");
    return;
  }

  order.items = editingOrderItems.map((i) => ({ ...i }));
  order.total = editingOrderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  order.status = "edited";
  order.time = `${formatNowTime()} (更正)`;

  saveOrderHistory();
  updateStatsUI();
  renderHistoryList();

  const snapshot = { ...order };
  closeEditOrderModal();
  showToast(`單號 #${snapshot.orderNum} 已更新`);

  if (shouldPrint) printReceipt(snapshot, "更正單");
}

// ==========================================
// 10. 後台商品管理與 QR Code 產生
// ==========================================
function openAdminModal() {
  renderAdminMenu();
  const modal = document.getElementById("admin-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeAdminModal() {
  const modal = document.getElementById("admin-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  renderTabs();
  renderMenu();
}

function saveGasEndpoint() {
  gasEndpoint = document.getElementById("gas-endpoint-input").value.trim();
  safeSetStorage("cvs_pos_gas_endpoint", gasEndpoint);
  showToast(
    gasEndpoint ? "已儲存自動寄信 API 網址" : "已清除網址，改回 mailto 模式",
  );
}

function renderAdminMenu() {
  const categories = [...new Set(menuData.map((item) => item.category))];
  document.getElementById("category-suggestions").innerHTML = categories
    .map((cat) => `<option value="${escapeHtml(cat)}">`)
    .join("");

  document.getElementById("admin-menu-list").innerHTML = menuData
    .map(
      (item) => `
        <tr class="hover:bg-slate-50">
          <td class="py-2 px-2">
            <span class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-xs font-bold">${escapeHtml(item.category)}</span>
          </td>
          <td class="py-2 px-2 font-mono text-xs text-slate-600">${escapeHtml(item.barcode || "-")}</td>
          <td class="py-2 px-2 font-bold text-[#2b2d42]">${escapeHtml(item.name)}</td>
          <td class="py-2 px-2">
            <input type="number" value="${item.price}" min="0"
              onchange="updateMenuItemPrice(${item.id}, this.value)"
              class="w-20 px-2 py-1 border border-slate-300 rounded-md text-sm font-bold text-[#ff6b35]">
          </td>
          <td class="py-2 px-2">
            <input type="number" value="${getItemStock(item)}" min="0"
              onchange="updateMenuItemStock(${item.id}, this.value)"
              class="w-20 px-2 py-1 border border-slate-300 rounded-md text-sm font-bold ${getItemStock(item) <= 5 ? "text-rose-600 bg-rose-50" : "text-[#0f766e]"}">
          </td>
          <td class="py-2 px-2 text-right whitespace-nowrap space-x-1">
            <button onclick="openItemQrModal(${item.id})" class="px-2 py-1 bg-orange-50 hover:bg-orange-100 text-[#ff6b35] font-bold rounded-md text-xs cursor-pointer">
              QR
            </button>
            <button onclick="deleteMenuItem(${item.id})" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-md text-xs cursor-pointer">
              刪除
            </button>
          </td>
        </tr>
      `,
    )
    .join("");
}

function openItemQrModal(id) {
  const item = menuData.find((i) => i.id === id);
  if (!item) return;
  document.getElementById("iqr-name").innerText =
    `${item.name} ($${item.price})`;
  document.getElementById("iqr-code").innerText =
    item.barcode || String(item.id);

  const modal = document.getElementById("item-qr-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");

  renderQrCodeInto(
    document.getElementById("iqr-box"),
    item.barcode || String(item.id),
    170,
  );
}

function closeItemQrModal() {
  const modal = document.getElementById("item-qr-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function addNewMenuItem() {
  const catInput = document.getElementById("new-item-category");
  const barcodeInput = document.getElementById("new-item-barcode");
  const nameInput = document.getElementById("new-item-name");
  const priceInput = document.getElementById("new-item-price");
  const stockInput = document.getElementById("new-item-stock");

  const category = catInput.value.trim();
  const name = nameInput.value.trim();
  const price = parseInt(priceInput.value, 10);
  const rawStock = stockInput ? stockInput.value.trim() : "";
  const stock = rawStock === "" ? 20 : parseInt(rawStock, 10);
  const newId =
    menuData.length > 0 ? Math.max(...menuData.map((i) => i.id)) + 1 : 1;
  const barcode =
    barcodeInput.value.trim() || `471009${String(newId).padStart(3, "0")}`;

  if (
    !category ||
    !name ||
    Number.isNaN(price) ||
    price < 0 ||
    Number.isNaN(stock) ||
    stock < 0
  ) {
    showToast("請完整填寫分類、商品名稱、正確價格與庫存");
    return;
  }

  menuData.push({
    id: newId,
    barcode,
    category,
    name,
    price,
    storage: "常溫",
    stock,
  });
  saveMenuData();

  catInput.value = "";
  barcodeInput.value = "";
  nameInput.value = "";
  priceInput.value = "";
  if (stockInput) stockInput.value = "";

  renderAdminMenu();
  renderTabs();
  renderMenu();
  showToast(`已新增「${name} ($${price}，庫存 ${stock} 件)」`);
}

function updateMenuItemPrice(id, newPriceVal) {
  const price = parseInt(newPriceVal, 10);
  if (Number.isNaN(price) || price < 0) {
    showToast("價格格式不正確");
    renderAdminMenu();
    return;
  }
  const item = menuData.find((i) => i.id === id);
  if (item) {
    item.price = price;
    saveMenuData();
    renderMenu();
    showToast(`已更新「${item.name}」價格為 $${price}`);
  }
}

function updateMenuItemStock(id, newStockVal) {
  const stock = parseInt(newStockVal, 10);
  if (Number.isNaN(stock) || stock < 0) {
    showToast("庫存數量格式不正確");
    renderAdminMenu();
    return;
  }
  const item = menuData.find((i) => i.id === id);
  if (item) {
    item.stock = stock;
    saveMenuData();
    renderMenu();
    renderAdminMenu();
    showToast(`已更新「${item.name}」庫存為 ${stock} 件`);
  }
}

function deleteMenuItem(id) {
  const item = menuData.find((i) => i.id === id);
  if (!item) return;

  menuData = menuData.filter((i) => i.id !== id);
  cart = cart.filter((c) => c.id !== id);
  saveMenuData();

  renderAdminMenu();
  renderTabs();
  renderMenu();
  renderCart();
  showToast(`已刪除「${item.name}」`);
}
function exportMenuCSV() {
  if (!menuData || menuData.length === 0) {
    showToast("目前沒有商品資料可匯出");
    return;
  }

  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = "\uFEFF分類,條碼/QR,商品名稱,保存溫層,價格,庫存\n";
  const rows = menuData
    .map((item) =>
      [
        item.category || "",
        item.barcode || "",
        item.name || "",
        item.storage || "常溫",
        item.price ?? 0,
        item.stock ?? 0,
      ]
        .map(escape)
        .join(","),
    )
    .join("\n");

  const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `超商商品與庫存清單_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`已匯出 ${menuData.length} 筆商品至 CSV 試算表`);
}

function exportMenuBackup() {
  const blob = new Blob([JSON.stringify(menuData, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `convenience_pos_products_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("商品備份檔已下載");
}

function importMenuBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (!Array.isArray(imported)) throw new Error("格式錯誤");
      menuData = imported;
      saveMenuData();
      renderAdminMenu();
      renderTabs();
      renderMenu();
      showToast("商品清單已成功還原");
    } catch (err) {
      showToast("匯入失敗：檔案格式不正確");
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

function resetDefaultMenu() {
  openConfirmModal(
    "恢復預設商品確認",
    "確定要清除所有自訂商品修改，恢復成系統預設的超商商品清單嗎？",
    () => {
      menuData = [...defaultMenuData];
      saveMenuData();
      renderAdminMenu();
      renderTabs();
      renderMenu();
      showToast("已恢復預設超商商品");
    },
  );
}

init();
