// ==========================================
// 1. 預設早餐店菜單與特製選項設定
// ==========================================
const defaultMenuData = [
  { id: 1, category: "蛋餅類", name: "原味蛋餅", price: 30 },
  { id: 2, category: "蛋餅類", name: "起司蛋餅", price: 40 },
  { id: 3, category: "蛋餅類", name: "培根蛋餅", price: 45 },
  { id: 4, category: "蛋餅類", name: "鮪魚蛋餅", price: 45 },
  { id: 5, category: "蛋餅類", name: "薯餅起司蛋餅", price: 55 },
  { id: 6, category: "漢堡吐司", name: "豬肉滿福堡", price: 50 },
  { id: 7, category: "漢堡吐司", name: "卡啦雞腿堡", price: 65 },
  { id: 8, category: "漢堡吐司", name: "火腿蛋吐司", price: 40 },
  { id: 9, category: "漢堡吐司", name: "總匯三明治", price: 65 },
  { id: 10, category: "點心類", name: "蘿蔔糕", price: 35 },
  { id: 11, category: "點心類", name: "薯餅 (2片)", price: 35 },
  { id: 12, category: "點心類", name: "熱狗 (3條)", price: 25 },
  { id: 13, category: "飲料類", name: "冰紅茶 (中)", price: 20 },
  { id: 14, category: "飲料類", name: "冰紅茶 (大)", price: 25 },
  { id: 15, category: "飲料類", name: "無糖豆漿", price: 25 },
  { id: 16, category: "飲料類", name: "鮮奶茶 (大)", price: 40 },
  { id: 17, category: "飲料類", name: "美式咖啡", price: 45 },
];

// 常見特製文字選項（可依店內習慣修改）
const presetCustomNotes = [
  "不要抹沙拉醬",
  "不要小黃瓜",
  "不要洋蔥",
  "不要番茄醬",
  "切半",
  "去冰",
  "少冰",
  "微糖",
  "半糖",
];

// 常見加價 / 扣減金額選項（delta 可為正數加價或負數扣錢）
const presetPriceOptions = [
  { label: "小黃瓜加倍", delta: 10 },
  { label: "餐點加大", delta: 15 },
  { label: "加蛋", delta: 15 },
  { label: "加起司", delta: 10 },
  { label: "加培根", delta: 20 },
  { label: "扣醬/少料", delta: -5 },
];

let menuData = JSON.parse(localStorage.getItem("pos_menu_data")) || [
  ...defaultMenuData,
];

// ==========================================
// 2. 系統狀態、歷史訂單與進貨登錄讀取
// ==========================================
let cart = []; // 每筆結構：{ cartUid, id, category, name, basePrice, unitPrice, qty, customNote, priceAdj }
let currentCategory = "全部";
let orderHistory = JSON.parse(localStorage.getItem("pos_order_history")) || [];
let lastOrderSeq =
  parseInt(localStorage.getItem("pos_last_order_seq")) || orderHistory.length;
let stockRecords = JSON.parse(localStorage.getItem("pos_stock_records")) || [];
let currentStorageType = "冷凍";
let currentStockFilter = "全部";
let toastTimeout = null;

// 特製視窗暫存狀態
let customTargetCartUid = null;
let selectedPresetNotes = new Set();
let selectedPriceOptionLabels = new Set();

// 編輯歷史訂單暫存變數
let editingOrderId = null;
let editingOrderItems = [];

function saveMenuData() {
  localStorage.setItem("pos_menu_data", JSON.stringify(menuData));
}

function saveOrderHistory() {
  localStorage.setItem("pos_order_history", JSON.stringify(orderHistory));
  localStorage.setItem("pos_last_order_seq", lastOrderSeq);
}

function saveStockRecords() {
  localStorage.setItem("pos_stock_records", JSON.stringify(stockRecords));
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
        summaryMap[cat] = {
          category: cat,
          qty: 0,
          amount: 0,
          items: {},
        };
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

  return {
    validCount: validOrders.length,
    totalRevenue,
    categories: list,
  };
}

function init() {
  renderTabs();
  renderMenu();
  renderCart();
  updateStatsUI();
}

function showToast(icon, message) {
  const toast = document.getElementById("toast");
  const toastIcon = document.getElementById("toast-icon");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastIcon || !toastMsg) return;

  toastIcon.innerText = icon;
  toastMsg.innerText = message;

  toast.classList.remove("opacity-0", "pointer-events-none");
  toast.classList.add("opacity-100");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("opacity-100");
    toast.classList.add("opacity-0", "pointer-events-none");
  }, 2400);
}

// ==========================================
// 3. 前台介面渲染邏輯
// ==========================================
function renderTabs() {
  const categories = [
    "全部",
    ...new Set(menuData.map((item) => item.category)),
  ];
  if (!categories.includes(currentCategory)) {
    currentCategory = "全部";
  }
  const tabsContainer = document.getElementById("category-tabs");

  tabsContainer.innerHTML = categories
    .map((cat) => {
      const isActive = cat === currentCategory;
      const activeClass = isActive
        ? "bg-[#ff6b35] text-white shadow-md border-[#ff6b35]"
        : "bg-white text-slate-700 hover:bg-orange-50 border-slate-200";
      return `
            <button
                onclick="selectCategory('${cat}')"
                class="px-4 py-2 rounded-xl font-bold text-sm md:text-base whitespace-nowrap border transition-all cursor-pointer ${activeClass}">
                ${cat}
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

function renderMenu() {
  const grid = document.getElementById("menu-grid");
  const filtered =
    currentCategory === "全部"
      ? menuData
      : menuData.filter((item) => item.category === currentCategory);

  grid.innerHTML = filtered
    .map((item) => {
      // 統計該品項在購物車內的總數量
      const totalInCart = cart
        .filter((c) => c.id === item.id)
        .reduce((sum, c) => sum + c.qty, 0);

      const badge =
        totalInCart > 0
          ? `<span class="absolute -top-2 -right-2 bg-[#2ec4b6] text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center shadow-md">${totalInCart}</span>`
          : "";

      return `
            <div onclick="addToCart(${item.id})" class="menu-card relative bg-white border-2 border-slate-100 hover:border-[#ff6b35]/50 rounded-2xl p-4 flex flex-col justify-between items-center text-center cursor-pointer shadow-xs hover:shadow-md min-h-[105px]">
                ${badge}
                <span class="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md mb-1">${item.category}</span>
                <div class="font-bold text-base md:text-lg text-[#2b2d42] leading-snug my-1">${item.name}</div>
                <div class="font-black text-lg text-[#ff6b35]">$${item.price}</div>
            </div>
        `;
    })
    .join("");
}

// ==========================================
// 4. 購物車與餐點特製邏輯
// ==========================================
function addToCart(id) {
  const product = menuData.find((p) => p.id === id);
  if (!product) return;

  // 尋找「無特製且無金額調整」的同款餐點累加；若有特製則另外分開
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

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.cartUid !== cartUid);
  }
  renderCart();
  renderMenu();
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  renderCart();
  renderMenu();
  showToast("🗑️", "已清空點餐明細");
}

function renderCart() {
  const list = document.getElementById("cart-list");
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-item-count").innerText = `${totalQty} 項`;

  if (cart.length === 0) {
    list.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-slate-400 py-8">
                <svg class="w-12 h-12 mb-2 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
                <p class="text-sm font-medium">尚未點選任何餐點</p>
            </div>
        `;
    document.getElementById("cart-total").innerText = "0";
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
        ? `<div class="text-xs font-bold text-[#ff6b35] bg-orange-50 border border-orange-200 rounded-md px-2 py-0.5 mt-1 inline-block">特製：${item.customNote}</div>`
        : "";

      return `
            <div class="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-100 gap-2">
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="font-bold text-[#2b2d42] text-sm md:text-base">${item.name}</span>
                        <button onclick="openCustomModal(${item.cartUid})" class="px-2 py-0.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-md text-[11px] font-black cursor-pointer">
                            ✏️ 特製
                        </button>
                    </div>
                    <div class="text-xs text-slate-500 font-medium mt-0.5">
                        $${item.unitPrice}${adjTag} × ${item.qty} = <span class="text-[#ff6b35] font-bold">$${subtotal}</span>
                    </div>
                    ${noteHtml}
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button onclick="changeQty(${item.cartUid}, -1)" class="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 active:scale-90 font-black text-slate-700 flex items-center justify-center cursor-pointer">-</button>
                    <span class="font-black text-base min-w-[20px] text-center text-[#2b2d42]">${item.qty}</span>
                    <button onclick="changeQty(${item.cartUid}, 1)" class="w-8 h-8 rounded-lg bg-[#2b2d42] hover:bg-slate-700 active:scale-90 font-black text-white flex items-center justify-center cursor-pointer">+</button>
                </div>
            </div>
        `;
    })
    .join("");

  document.getElementById("cart-total").innerText = total;
  list.scrollTop = list.scrollHeight;
}

// 打開特製視窗並還原該品項既有設定
function openCustomModal(cartUid) {
  const item = cart.find((c) => c.cartUid === cartUid);
  if (!item) return;

  customTargetCartUid = cartUid;
  selectedPresetNotes = new Set();
  selectedPriceOptionLabels = new Set();

  document.getElementById("custom-item-name").innerText = item.name;
  document.getElementById("custom-base-price").innerText = item.basePrice;

  // 拆解既有 customNote 對應到預設標籤與自訂文字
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
      // 檢查是否符合「標籤(+$10)」或「標籤(-$5)」格式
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
  const noteContainer = document.getElementById("custom-note-chips");
  noteContainer.innerHTML = presetCustomNotes
    .map((note) => {
      const active = selectedPresetNotes.has(note);
      const cls = active
        ? "bg-[#2b2d42] text-white border-[#2b2d42]"
        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50";
      return `
            <button type="button" onclick="togglePresetNote('${note}')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition ${cls}">
                ${note}
            </button>
        `;
    })
    .join("");

  const priceContainer = document.getElementById("custom-price-chips");
  priceContainer.innerHTML = presetPriceOptions
    .map((opt) => {
      const active = selectedPriceOptionLabels.has(opt.label);
      const signText =
        opt.delta >= 0 ? `+$${opt.delta}` : `-$${Math.abs(opt.delta)}`;
      const deltaColor = opt.delta >= 0 ? "text-emerald-700" : "text-rose-600";
      const cls = active
        ? "bg-orange-100 text-[#2b2d42] border-[#ff6b35] ring-1 ring-[#ff6b35]"
        : "bg-white text-slate-700 border-slate-300 hover:bg-orange-50/50";

      return `
            <button type="button" onclick="togglePriceOption('${opt.label}')" class="px-2.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition flex justify-between items-center ${cls}">
                <span>${opt.label}</span>
                <span class="font-black ${active ? "text-[#ff6b35]" : deltaColor}">${signText}</span>
            </button>
        `;
    })
    .join("");
}

function togglePresetNote(note) {
  if (selectedPresetNotes.has(note)) {
    selectedPresetNotes.delete(note);
  } else {
    selectedPresetNotes.add(note);
  }
  renderCustomChips();
  recalculateCustomModal();
}

function togglePriceOption(label) {
  if (selectedPriceOptionLabels.has(label)) {
    selectedPriceOptionLabels.delete(label);
  } else {
    selectedPriceOptionLabels.add(label);
  }
  renderCustomChips();
  recalculateCustomModal();
}

function stepManualAdj(step) {
  const input = document.getElementById("custom-manual-adj");
  const current = parseInt(input.value) || 0;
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
  if (manualNote) {
    parts.push(manualNote);
  }

  const manualAdj =
    parseInt(document.getElementById("custom-manual-adj").value) || 0;
  priceAdj += manualAdj;

  const unitPrice = Math.max(0, basePrice + priceAdj);
  const actualAdj = unitPrice - basePrice;

  return {
    customNote: parts.join("、"),
    priceAdj: actualAdj,
    unitPrice,
  };
}

function recalculateCustomModal() {
  const item = cart.find((c) => c.cartUid === customTargetCartUid);
  if (!item) return;

  const calc = getCustomModalCalculation();
  document.getElementById("custom-preview-desc").innerText =
    calc.customNote || "無特製";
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
  showToast("✅", `已更新「${item.name}」特製與單價 ($${item.unitPrice})`);
}

// ==========================================
// 5. 結帳與感熱紙列印核心函式
// ==========================================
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

function printReceipt(orderObj, tagLabel = "") {
  const tagWrap = document.getElementById("p-tag-wrap");
  const tagEl = document.getElementById("p-tag");
  if (tagLabel) {
    tagWrap.style.display = "block";
    tagEl.innerText = tagLabel;
  } else {
    tagWrap.style.display = "none";
  }

  document.getElementById("p-header-sub").innerHTML =
    `取餐單號：<strong style="font-size: 20px;" id="p-order-num">#${orderObj.orderNum}</strong>`;
  document.getElementById("p-time").innerText = orderObj.time;

  document.getElementById("p-items").innerHTML = orderObj.items
    .map((item) => {
      const noteLine = item.customNote
        ? `<div class="receipt-sub">※ ${item.customNote}</div>`
        : "";
      return `
            <div class="receipt-row">
                <span>${item.name} x${item.qty}</span>
                <span>$${item.price * item.qty}</span>
            </div>
            ${noteLine}
        `;
    })
    .join("");

  if (orderObj.status === "void") {
    document.getElementById("p-total-label").innerText = "作廢金額：";
    document.getElementById("p-total").innerText = `-$${orderObj.total}`;
    document.getElementById("p-footer").innerText =
      "※ 此單據已作廢，請勿製作 ※";
  } else {
    document.getElementById("p-total-label").innerText = "總計金額：";
    document.getElementById("p-total").innerText = `$${orderObj.total}`;
    document.getElementById("p-footer").innerText =
      "謝謝光臨，祝您有美好的一天！";
  }

  setTimeout(() => {
    window.print();
  }, 150);
}

function checkout() {
  if (cart.length === 0) {
    showToast("⚠️", "請先點選餐點再進行結帳！");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  lastOrderSeq += 1;

  const newOrder = {
    id: Date.now(),
    orderNum: lastOrderSeq,
    time: formatNowTime(),
    items: cart.map((i) => ({
      id: i.id,
      category: i.category,
      name: i.name,
      price: i.unitPrice,
      qty: i.qty,
      customNote: i.customNote || "",
    })),
    total: total,
    status: "normal",
  };

  orderHistory.unshift(newOrder);
  saveOrderHistory();

  updateStatsUI();
  cart = [];
  renderCart();
  renderMenu();

  showToast("✅", `單號 #${newOrder.orderNum} 結帳完成，正在列印...`);
  printReceipt(newOrder, "");
}

function updateStatsUI() {
  const summary = getDailyCategorySummary();
  document.getElementById("order-count").innerText = summary.validCount;
  document.getElementById("total-revenue").innerText =
    summary.totalRevenue.toLocaleString();
  document.getElementById("next-order-num").innerText = lastOrderSeq + 1;
}

// ==========================================
// 6. 每日營業額結算、類別明細列印與歸零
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
                    <span class="font-bold text-[#2b2d42]">${cat.category}</span>
                    <span class="text-xs text-slate-500 ml-1">(${cat.qty} 份)</span>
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
    `有效單數：<strong style="font-size: 15px;">${summary.validCount} 單</strong>`;
  document.getElementById("p-time").innerText = `結算時間：${formatNowTime()}`;

  if (summary.categories.length === 0) {
    document.getElementById("p-items").innerHTML =
      `<div class="receipt-center" style="padding:6px 0;">今日無下單紀錄</div>`;
  } else {
    document.getElementById("p-items").innerHTML = summary.categories
      .map((cat) => {
        const itemDetailStr = Object.entries(cat.items)
          .map(([name, info]) => `${name}x${info.qty}`)
          .join("、");
        return `
                <div class="receipt-row" style="font-weight:bold;">
                    <span>[${cat.category}] ${cat.qty}份</span>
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

  showToast("🖨️", "正在列印今日結算單（含類別與總營業額）...");

  setTimeout(() => {
    window.print();
    if (shouldResetAfterPrint) {
      orderHistory = [];
      lastOrderSeq = 0;
      saveOrderHistory();
      updateStatsUI();
      closeResetModal();
      showToast("📊", "結算單已列印，今日營業額已歸零");
    }
  }, 150);
}

function confirmResetDailyStats() {
  orderHistory = [];
  lastOrderSeq = 0;
  saveOrderHistory();
  updateStatsUI();
  closeResetModal();
  showToast("📊", "今日營業額與訂單紀錄已結算歸零");
}

// ==========================================
// 7. 菜單 / 食材登錄（日期時間・冷凍・冷藏）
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
    .map((m) => `<option value="${m.name}">`)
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
    showToast("⚠️", "請填寫日期時間、品項名稱與數量！");
    return;
  }

  const formattedTime = dtVal.replace("T", " ");
  const record = {
    id: Date.now(),
    datetime: formattedTime,
    storage: currentStorageType,
    itemName: itemName,
    qty: qtyVal,
    note: noteVal || "-",
  };

  stockRecords.unshift(record);
  saveStockRecords();

  document.getElementById("stock-item-name").value = "";
  document.getElementById("stock-qty").value = "";
  document.getElementById("stock-note").value = "";
  document.getElementById("stock-datetime").value =
    getLocalDatetimeInputString();

  renderStockRecords();
  showToast(
    "✅",
    `已登錄 [${record.storage}] ${record.itemName} (${record.qty})`,
  );
}

function setStockFilter(filterType) {
  currentStockFilter = filterType;
  document.querySelectorAll(".stock-filter-btn").forEach((btn) => {
    const isTarget =
      btn.innerText.includes(filterType) ||
      (filterType === "全部" && btn.innerText.includes("全部"));
    if (isTarget) {
      btn.className =
        "stock-filter-btn px-3 py-1 rounded-lg text-xs font-bold bg-[#2b2d42] text-white cursor-pointer";
    } else {
      btn.className =
        "stock-filter-btn px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 cursor-pointer";
    }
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
    .map((r) => {
      let badgeHtml = `<span class="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md text-xs font-black">❄️ 冷凍</span>`;
      if (r.storage === "冷藏") {
        badgeHtml = `<span class="bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded-md text-xs font-black">🧊 冷藏</span>`;
      } else if (r.storage === "常溫") {
        badgeHtml = `<span class="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md text-xs font-black">🌡️ 常溫</span>`;
      }

      return `
            <tr class="hover:bg-slate-50">
                <td class="py-2.5 px-2 text-xs font-medium text-slate-600 whitespace-nowrap">${r.datetime}</td>
                <td class="py-2.5 px-2 whitespace-nowrap">${badgeHtml}</td>
                <td class="py-2.5 px-2 font-bold text-[#2b2d42]">${r.itemName}</td>
                <td class="py-2.5 px-2 font-extrabold text-sky-800">${r.qty}</td>
                <td class="py-2.5 px-2 text-xs text-slate-500">${r.note}</td>
                <td class="py-2.5 px-2 text-right">
                    <button onclick="deleteStockRecord(${r.id})" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-md text-xs cursor-pointer">
                        刪除
                    </button>
                </td>
            </tr>
        `;
    })
    .join("");
}

function deleteStockRecord(id) {
  stockRecords = stockRecords.filter((r) => r.id !== id);
  saveStockRecords();
  renderStockRecords();
  showToast("🗑️", "已刪除該筆登錄紀錄");
}

function exportStockCSV() {
  if (stockRecords.length === 0) {
    showToast("⚠️", "目前沒有登錄紀錄可匯出");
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
  a.download = `早餐店進貨與冷凍冷藏登錄_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("📊", "已匯出 CSV 表格檔");
}

// ==========================================
// 8. 歷史訂單：重印、修改更正、作廢調帳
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
        .map((i) => {
          const noteStr = i.customNote ? ` [${i.customNote}]` : "";
          return `${i.name}${noteStr} ×${i.qty}`;
        })
        .join("、");

      return `
            <div class="p-4 rounded-xl border ${cardBorder} shadow-2xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="font-black text-lg text-[#2b2d42]">單號 #${order.orderNum}</span>
                        ${statusBadge}
                        <span class="text-xs text-slate-400">${order.time}</span>
                    </div>
                    <div class="text-sm text-slate-700 font-medium mb-1">${itemsSummary}</div>
                    <div class="font-black text-base ${priceStyle}">金額：$${order.total}</div>
                </div>

                <div class="flex flex-wrap gap-2 shrink-0">
                    <button onclick="reprintOrder(${order.id})" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs cursor-pointer">
                        🖨️ 重印
                    </button>
                    ${
                      order.status !== "void"
                        ? `
                        <button onclick="openEditOrderModal(${order.id})" class="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs cursor-pointer">
                            ✏️ 改單
                        </button>
                        <button onclick="voidOrder(${order.id})" class="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-lg text-xs cursor-pointer">
                            🚫 作廢調帳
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

function reprintOrder(orderId) {
  const order = orderHistory.find((o) => o.id === orderId);
  if (!order) return;
  const tag =
    order.status === "void"
      ? "作廢單重印"
      : order.status === "edited"
        ? "更正單重印"
        : "補印單";
  showToast("🖨️", `正在重印單號 #${order.orderNum}...`);
  printReceipt(order, tag);
}

function voidOrder(orderId) {
  const order = orderHistory.find((o) => o.id === orderId);
  if (!order || order.status === "void") return;

  if (
    !confirm(
      `確定要作廢「單號 #${order.orderNum}（$${order.total}）」並從今日營業額扣除嗎？`,
    )
  ) {
    return;
  }

  order.status = "void";
  order.time = `${order.time} (作廢於 ${new Date().toLocaleTimeString("zh-TW", { hour12: false })})`;
  saveOrderHistory();
  updateStatsUI();
  renderHistoryList();

  showToast(
    "🚫",
    `單號 #${order.orderNum} 已作廢，營業額已扣除 $${order.total}`,
  );

  if (confirm("是否要列印一張「作廢通知單」給內場廚房？")) {
    printReceipt(order, "作廢通知單");
  }
}

function openEditOrderModal(orderId) {
  const order = orderHistory.find((o) => o.id === orderId);
  if (!order || order.status === "void") return;

  editingOrderId = orderId;
  editingOrderItems = order.items.map((i) => ({ ...i }));

  document.getElementById("edit-order-title").innerText = `#${order.orderNum}`;
  document.getElementById("edit-old-total").innerText = order.total;

  const select = document.getElementById("edit-add-product-select");
  select.innerHTML = menuData
    .map(
      (m) =>
        `<option value="${m.id}">[${m.category}] ${m.name} ($${m.price})</option>`,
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
    list.innerHTML = `<div class="text-center text-rose-500 text-sm py-6 font-bold">品項已清空（若要整筆取消請按「作廢調帳」）</div>`;
  } else {
    list.innerHTML = editingOrderItems
      .map(
        (item, idx) => `
            <div class="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                    <div class="font-bold text-sm text-[#2b2d42]">${item.name}</div>
                    ${item.customNote ? `<div class="text-[11px] font-bold text-[#ff6b35]">特製：${item.customNote}</div>` : ""}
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
  const diffText =
    diff > 0 ? `+$${diff}` : diff < 0 ? `-$${Math.abs(diff)}` : "$0";

  document.getElementById("edit-new-total").innerText = newTotal;
  document.getElementById("edit-diff-total").innerText = diffText;
}

function changeEditItemQty(index, delta) {
  editingOrderItems[index].qty += delta;
  if (editingOrderItems[index].qty <= 0) {
    editingOrderItems.splice(index, 1);
  }
  renderEditingOrderItems();
}

function addItemToEditingOrder() {
  const productId = parseInt(
    document.getElementById("edit-add-product-select").value,
  );
  const product = menuData.find((m) => m.id === productId);
  if (!product) return;

  const existing = editingOrderItems.find(
    (i) => i.id === product.id && !i.customNote && i.price === product.price,
  );
  if (existing) {
    existing.qty += 1;
  } else {
    editingOrderItems.push({
      id: product.id,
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
    showToast("⚠️", "訂單至少需保留一項餐點，若要整筆取消請用「作廢調帳」");
    return;
  }

  const newTotal = editingOrderItems.reduce(
    (sum, i) => sum + i.price * i.qty,
    0,
  );
  order.items = editingOrderItems.map((i) => ({ ...i }));
  order.total = newTotal;
  order.status = "edited";
  order.time = `${formatNowTime()} (更正)`;

  saveOrderHistory();
  updateStatsUI();
  renderHistoryList();

  const updatedOrderSnapshot = { ...order };
  closeEditOrderModal();
  showToast(
    "✅",
    `單號 #${updatedOrderSnapshot.orderNum} 已更新，營業額已自動調整`,
  );

  if (shouldPrint) {
    printReceipt(updatedOrderSnapshot, "更正單");
  }
}

// ==========================================
// 9. 後台菜單管理功能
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

function renderAdminMenu() {
  const categories = [...new Set(menuData.map((item) => item.category))];
  document.getElementById("category-suggestions").innerHTML = categories
    .map((cat) => `<option value="${cat}">`)
    .join("");

  const tbody = document.getElementById("admin-menu-list");
  tbody.innerHTML = menuData
    .map(
      (item) => `
        <tr class="hover:bg-slate-50">
            <td class="py-2 px-2">
                <span class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-xs font-bold">${item.category}</span>
            </td>
            <td class="py-2 px-2 font-bold text-[#2b2d42]">${item.name}</td>
            <td class="py-2 px-2">
                <input type="number" value="${item.price}" min="0"
                    onchange="updateMenuItemPrice(${item.id}, this.value)"
                    class="w-20 px-2 py-1 border border-slate-300 rounded-md text-sm font-bold text-[#ff6b35]">
            </td>
            <td class="py-2 px-2 text-right">
                <button onclick="deleteMenuItem(${item.id})" class="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-md text-xs cursor-pointer">
                    刪除
                </button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function addNewMenuItem() {
  const catInput = document.getElementById("new-item-category");
  const nameInput = document.getElementById("new-item-name");
  const priceInput = document.getElementById("new-item-price");

  const category = catInput.value.trim();
  const name = nameInput.value.trim();
  const price = parseInt(priceInput.value);

  if (!category || !name || isNaN(price) || price < 0) {
    showToast("⚠️", "請完整填寫分類、餐點名稱與正確價格！");
    return;
  }

  const newId =
    menuData.length > 0 ? Math.max(...menuData.map((i) => i.id)) + 1 : 1;
  menuData.push({ id: newId, category, name, price });
  saveMenuData();

  catInput.value = "";
  nameInput.value = "";
  priceInput.value = "";

  renderAdminMenu();
  renderTabs();
  renderMenu();
  showToast("✅", `已新增「${name} ($${price})」`);
}

function updateMenuItemPrice(id, newPriceVal) {
  const price = parseInt(newPriceVal);
  if (isNaN(price) || price < 0) {
    showToast("⚠️", "價格格式不正確");
    renderAdminMenu();
    return;
  }
  const item = menuData.find((i) => i.id === id);
  if (item) {
    item.price = price;
    saveMenuData();
    renderMenu();
    showToast("💾", `已更新「${item.name}」價格為 $${price}`);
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
  showToast("🗑️", `已刪除「${item.name}」`);
}

function exportMenuBackup() {
  const blob = new Blob([JSON.stringify(menuData, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `breakfast_menu_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("💾", "菜單備份檔已下載");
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
      showToast("✅", "菜單已成功還原！");
    } catch (err) {
      showToast("⚠️", "匯入失敗：檔案格式不正確");
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

function resetDefaultMenu() {
  if (confirm("確定要清除所有自訂修改，恢復成系統預設菜單嗎？")) {
    menuData = [...defaultMenuData];
    saveMenuData();
    renderAdminMenu();
    renderTabs();
    renderMenu();
    showToast("🔄", "已恢復預設菜單");
  }
}

init();
