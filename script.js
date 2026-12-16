
// ======================================
// MAHALLA360 - ASOSIY JAVASCRIPT
// ======================================

const $ = id => document.getElementById(id);

const STORAGE_KEY = "mahalla360_issues";
const VOTE_KEY = "mahalla360_votes";
const THEME_KEY = "mahalla360_theme";

const categories = {
  "Yo'llar": "🛣️",
  "Chiqindilar": "🗑️",
  "Yoritish": "💡",
  "Suv": "💧",
  "Elektr": "⚡",
  "Obodonlashtirish": "🌳",
  "Boshqa": "📌"
};

const demoIssues = [
  {
    id:1001,
    title:"Ko'chadagi chiroqlar ishlamayapti",
    category:"Yoritish",
    address:"Yangi hayot MFY, 5-ko'cha",
    description:"Ko'chamizdagi bir nechta tungi chiroqlar ishlamayapti. Kechqurun yurish qiyinlashmoqda. Ushbu muammoni ko'rib chiqishingizni so'raymiz.",
    name:"Aziz",
    phone:"",
    status:"Jarayonda",
    votes:18,
    date:"2026-12-12",
    image:"",
    demo:true
  },
  {
    id:1002,
    title:"Yo'lda chuqurlar paydo bo'lgan",
    category:"Yo'llar",
    address:"Bog'bon MFY, Mustaqillik ko'chasi",
    description:"Yo'lning ayrim qismlarida chuqurlar paydo bo'lgan. Avtomobillar va piyodalar uchun noqulaylik tug'dirmoqda.",
    name:"Madina",
    phone:"",
    status:"Yangi",
    votes:32,
    date:"2026-12-13",
    image:"",
    demo:true
  },
  {
    id:1003,
    title:"Chiqindilar o'z vaqtida olinmayapti",
    category:"Chiqindilar",
    address:"Navbahor MFY, 12-uy",
    description:"Chiqindi qutilari to'lib ketgan. Hududni tozalash bo'yicha yordam kerak.",
    name:"Sardor",
    phone:"",
    status:"Yangi",
    votes:25,
    date:"2026-12-14",
    image:"",
    demo:true
  },
  {
    id:1004,
    title:"Ichimlik suvi bosimi past",
    category:"Suv",
    address:"Istiqlol MFY, 3-ko'cha",
    description:"Bir necha kundan beri ichimlik suvi bosimi juda past. Aholiga noqulaylik tug'dirmoqda.",
    name:"Dilnoza",
    phone:"",
    status:"Jarayonda",
    votes:14,
    date:"2026-12-10",
    image:"",
    demo:true
  },
  {
    id:1005,
    title:"Bolalar maydonchasini ta'mirlash kerak",
    category:"Obodonlashtirish",
    address:"Yoshlik MFY, markaziy hudud",
    description:"Bolalar maydonchasidagi ayrim jihozlar eskirgan. Hududni obodonlashtirish kerak.",
    name:"Jasur",
    phone:"",
    status:"Hal qilindi",
    votes:41,
    date:"2026-12-08",
    image:"",
    demo:true
  },
  {
    id:1006,
    title:"Ko'chada elektr uzilishi",
    category:"Elektr",
    address:"Do'stlik MFY, 7-ko'cha",
    description:"Hududda elektr ta'minoti bilan bog'liq muammo kuzatilmoqda.",
    name:"Malika",
    phone:"",
    status:"Yangi",
    votes:12,
    date:"2026-12-15",
    image:"",
    demo:true
  }
];

let issues = loadIssues();
let votes = JSON.parse(localStorage.getItem(VOTE_KEY) || "[]");
let selectedCategory = "all";
let currentDetailId = null;
let isAdmin = false;

// Xavfsiz matn chiqarish
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  })[char]);
}

function loadIssues() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch(error) {
    console.error("Saqlangan ma'lumotni o'qib bo'lmadi",error);
  }

  localStorage.setItem(STORAGE_KEY,JSON.stringify(demoIssues));
  return [...demoIssues];
}

function saveIssues() {
  try {
    localStorage.setItem(STORAGE_KEY,JSON.stringify(issues));
    return true;
  } catch(error) {
    showToast("Xotira to'ldi. Kichikroq rasm ishlating.");
    return false;
  }
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  },2800);
}

function formatDate(date) {
  const d = new Date(date + "T00:00:00");
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("uz-UZ",{
    day:"2-digit",
    month:"long",
    year:"numeric"
  });
}

function getStatusClass(status) {
  if (status === "Hal qilindi") return "status-done";
  if (status === "Jarayonda") return "status-progress";
  return "status-new";
}

function getCategoryIcon(category) {
  return categories[category] || "📌";
}

// ======================================
// STATISTIKA
// ======================================

function updateStats() {
  const total = issues.length;
  const pending = issues.filter(i =>
    i.status === "Yangi" || i.status === "Jarayonda"
  ).length;
  const done = issues.filter(i =>
    i.status === "Hal qilindi"
  ).length;
  const totalVotes = issues.reduce((sum,i) =>
    sum + Number(i.votes || 0),0
  );

  $("totalStat").textContent = total;
  $("pendingStat").textContent = pending;
  $("doneStat").textContent = done;
  $("votesStat").textContent = totalVotes;
}

// ======================================
// MUAMMOLARNI CHIQARISH
// ======================================

function renderIssues() {
  const search = $("searchInput").value.toLowerCase().trim();
  const category = $("categoryFilter").value;
  const status = $("statusFilter").value;

  const filtered = issues.filter(issue => {
    const text = [
      issue.title,
      issue.address,
      issue.description,
      issue.category
    ].join(" ").toLowerCase();

    const matchesSearch = text.includes(search);
    const matchesCategory =
      category === "all" || issue.category === category;
    const matchesChip =
      selectedCategory === "all" || issue.category === selectedCategory;
    const matchesStatus =
      status === "all" || issue.status === status;

    return matchesSearch && matchesCategory &&
      matchesChip && matchesStatus;
  });

  $("resultCount").textContent =
    filtered.length + " ta murojaat";

  $("emptyState").hidden = filtered.length > 0;

  $("issueGrid").innerHTML = filtered.map(issue => {
    const voted = votes.includes(issue.id);
    const image = issue.image
      ? `<img src="${escapeHTML(issue.image)}" alt="Muammo rasmi">`
      : `<span>${getCategoryIcon(issue.category)}</span>`;

    return `
      <article class="issue-card">
        <div class="issue-image">
          ${image}
          <span class="issue-category">
            ${escapeHTML(issue.category)}
          </span>
        </div>

        <div class="issue-body">
          <span class="issue-status ${getStatusClass(issue.status)}">
            ${escapeHTML(issue.status)}
          </span>

          <h3>${escapeHTML(issue.title)}</h3>

          <p class="issue-description">
            ${escapeHTML(issue.description)}
          </p>

          <div class="issue-location">
            📍 ${escapeHTML(issue.address)}
          </div>

          <div class="issue-footer">
            <span class="issue-date">
              ${formatDate(issue.date)}
            </span>

            <div class="issue-actions">
              <button class="vote-btn ${voted ? "voted" : ""}"
                data-vote="${issue.id}"
                aria-label="Ovoz berish">
                ${voted ? "♥" : "♡"} ${issue.votes}
              </button>

              <button class="detail-btn"
                data-detail="${issue.id}">
                Batafsil ↗
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");

  updateStats();
}

// ======================================
// FILTER VA QIDIRUV
// ======================================

$("searchInput").addEventListener("input",renderIssues);
$("categoryFilter").addEventListener("change",renderIssues);
$("statusFilter").addEventListener("change",renderIssues);

$("categoryChips").addEventListener("click",event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  selectedCategory = button.dataset.category;

  document.querySelectorAll(".chip").forEach(chip => {
    chip.classList.toggle("active",chip === button);
  });

  $("categoryFilter").value = selectedCategory;
  renderIssues();
});

// ======================================
// MODALLAR
// ======================================

function openModal(id) {
  $(id).classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeModal(id) {
  $(id).classList.remove("show");

  if (!document.querySelector(".modal.show")) {
    document.body.style.overflow = "";
  }
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click",() => {
    closeModal(button.dataset.close);
  });
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click",event => {
    if (event.target === modal) closeModal(modal.id);
  });
});

document.addEventListener("keydown",event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal.show").forEach(modal => {
      closeModal(modal.id);
    });
  }
});

function openReport() {
  $("reportForm").reset();
  openModal("reportModal");
}

["reportBtn","reportHero","reportCta","emptyReportBtn"].forEach(id => {
  $(id).addEventListener("click",openReport);
});

// ======================================
// RASMNI O'QISH
// ======================================

function readImage(file) {
  return new Promise((resolve,reject) => {
    if (!file) return resolve("");

    if (!file.type.startsWith("image/")) {
      return reject(new Error("Faqat rasm fayli tanlang."));
    }

    if (file.size > 2 * 1024 * 1024) {
      return reject(new Error("Rasm hajmi 2 MB dan kichik bo'lishi kerak."));
    }

    const reader = new FileReader();

    reader.onload = () => {
      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(new Error("Rasmni o'qib bo'lmadi."));
    };

    reader.readAsDataURL(file);
  });
}

// ======================================
// YANGI MUROJAAT YUBORISH
// ======================================

$("reportForm").addEventListener("submit",async event => {
  event.preventDefault();

  const title = $("issueTitle").value.trim();
  const category = $("issueCategory").value;
  const address = $("issueAddress").value.trim();
  const description = $("issueDescription").value.trim();
  const name = $("reporterName").value.trim();
  const phone = $("reporterPhone").value.trim();

  if (!title || !category || !address || !description || !name) {
    showToast("Majburiy maydonlarni to'ldiring.");
    return;
  }

  if (phone && !/^\+?[0-9]{9,15}$/.test(phone.replace(/\s/g,""))) {
    showToast("Telefon raqamini to'g'ri kiriting.");
    return;
  }

  const file = $("issueImage").files[0];

  try {
    const image = await readImage(file);

    const newIssue = {
      id:Date.now(),
      title,
      category,
      address,
      description,
      name,
      phone,
      image,
      status:"Yangi",
      votes:0,
      date:new Date().toISOString().slice(0,10),
      demo:false
    };

    issues.unshift(newIssue);

    if (!saveIssues()) {
      issues.shift();
      return;
    }

    $("reportForm").reset();
    closeModal("reportModal");
    renderIssues();

    showToast("✓ Murojaatingiz muvaffaqiyatli saqlandi!");
  } catch(error) {
    showToast(error.message);
  }
});

// ======================================
// OVOZ BERISH
// ======================================

$("issueGrid").addEventListener("click",event => {
  const button = event.target.closest("[data-vote]");
  if (!button) return;

  const id = Number(button.dataset.vote);
  const issue = issues.find(i => i.id === id);

  if (!issue) return;

  if (votes.includes(id)) {
    showToast("Siz bu murojaatga avval ovoz bergansiz.");
    return;
  }

  issue.votes = Number(issue.votes || 0) + 1;
  votes.push(id);

  try {
    localStorage.setItem(VOTE_KEY,JSON.stringify(votes));

    if (!saveIssues()) {
      issue.votes--;
      votes = votes.filter(v => v !== id);
      localStorage.setItem(VOTE_KEY,JSON.stringify(votes));
      return;
    }

    renderIssues();
    showToast("✓ Ovozingiz qabul qilindi!");
  } catch(error) {
    issue.votes--;
    votes = votes.filter(v => v !== id);
    showToast("Ovozni saqlab bo'lmadi.");
  }
});

// ======================================
// MUAMMO TAFSILOTLARI
// ======================================

function openDetails(id) {
  const issue = issues.find(i => i.id === id);
  if (!issue) return;

  currentDetailId = id;

  const image = issue.image
    ? `<img class="detail-photo" src="${escapeHTML(issue.image)}" alt="Muammo rasmi">`
    : "";

  $("detailContent").innerHTML = `
    <div class="eyebrow">MUROJAAT № ${issue.id}</div>
    <div class="detail-hero">${getCategoryIcon(issue.category)}</div>
    <span class="issue-status ${getStatusClass(issue.status)}">
      ${escapeHTML(issue.status)}
    </span>
    <h2>${escapeHTML(issue.title)}</h2>
    ${image}

    <div class="detail-row">
      <b>📂 Kategoriya</b>
      <span>${escapeHTML(issue.category)}</span>
    </div>

    <div class="detail-row">
      <b>📍 Manzil</b>
      <span>${escapeHTML(issue.address)}</span>
    </div>

    <div class="detail-row">
      <b>📝 Muammo tavsifi</b>
      <span>${escapeHTML(issue.description)}</span>
    </div>

    <div class="detail-row">
      <b>👤 Muallif</b>
      <span>${escapeHTML(issue.name)}</span>
    </div>

    <div class="detail-row">
      <b>📅 Yuborilgan sana</b>
      <span>${formatDate(issue.date)}</span>
    </div>

    <div class="detail-row">
      <b>♥ Ovozlar</b>
      <span>${issue.votes}</span>
    </div>

    <button class="primary-btn full-width" id="detailVote">
      ♥ Ushbu murojaatni qo'llab-quvvatlash
    </button>
  `;

  openModal("detailModal");

  $("detailVote").addEventListener("click",() => {
    const current = issues.find(i => i.id === currentDetailId);
    if (!current) return;

    if (votes.includes(current.id)) {
      showToast("Siz allaqachon ovoz bergansiz.");
      return;
    }

    current.votes++;
    votes.push(current.id);

    try {
      localStorage.setItem(VOTE_KEY,JSON.stringify(votes));
      if (!saveIssues()) return;

      renderIssues();
      openDetails(current.id);
      showToast("Ovozingiz qabul qilindi!");
    } catch(error) {
      current.votes--;
      votes = votes.filter(v => v !== current.id);
      showToast("Ovozni saqlab bo'lmadi.");
    }
  });
}

$("issueGrid").addEventListener("click",event => {
  const button = event.target.closest("[data-detail]");
  if (button) openDetails(Number(button.dataset.detail));
});

// ======================================
// ADMIN PANELI
// ======================================

// Demo parol: 360admin
// Bu haqiqiy xavfsiz server autentifikatsiyasi emas.

function renderAdmin() {
  const content = $("adminContent");

  if (!isAdmin) {
    content.innerHTML = `
      <div class="admin-login">
        <p class="admin-tip">
          Demo boshqaruv paneliga kirish uchun parolni kiriting.
          Taqdimot uchun demo parol: <b>360admin</b>
        </p>
        <label>Admin paroli</label>
        <input type="password" id="adminPassword" placeholder="Parolni kiriting">
        <button class="primary-btn full-width" id="adminLoginBtn">Kirish</button>
      </div>
    `;

    $("adminLoginBtn").addEventListener("click",() => {
      if ($("adminPassword").value === "360admin") {
        isAdmin = true;
        renderAdmin();
        showToast("Admin rejimi yoqildi.");
      } else {
        showToast("Parol noto'g'ri!");
      }
    });

    $("adminPassword").addEventListener("keydown",event => {
      if (event.key === "Enter") $("adminLoginBtn").click();
    });

    return;
  }

  content.innerHTML = `
    <div class="admin-tip">
      Admin rejimi faol. Murojaatlarning holatini o'zgartirishingiz mumkin.
    </div>
    <button class="outline-btn" id="adminLogout" style="margin:15px 0">
      Admin rejimidan chiqish
    </button>
    ${issues.map(issue => `
      <div class="admin-row">
        <strong>${escapeHTML(issue.title)}</strong>
        <small>${escapeHTML(issue.address)}</small>
        <label>Holatni o'zgartirish</label>
        <select data-status-id="${issue.id}">
          <option ${issue.status==="Yangi"?"selected":""}>Yangi</option>
          <option ${issue.status==="Jarayonda"?"selected":""}>Jarayonda</option>
          <option ${issue.status==="Hal qilindi"?"selected":""}>Hal qilindi</option>
        </select>
        <button data-delete-id="${issue.id}">Murojaatni o'chirish</button>
      </div>
    `).join("")}
  `;

  $("adminLogout").addEventListener("click",() => {
    isAdmin = false;
    renderAdmin();
    showToast("Admin rejimidan chiqildi.");
  });
}

$("adminBtn").addEventListener("click",() => {
  renderAdmin();
  openModal("adminModal");
});

$("adminContent").addEventListener("change",event => {
  const select = event.target.closest("[data-status-id]");
  if (!select || !isAdmin) return;

  const id = Number(select.dataset.statusId);
  const issue = issues.find(i => i.id === id);

  if (!issue) return;

  const oldStatus = issue.status;
  issue.status = select.value;

  if (!saveIssues()) {
    issue.status = oldStatus;
    renderAdmin();
    return;
  }

  renderIssues();
  renderAdmin();
  showToast("Murojaat holati yangilandi!");
});

$("adminContent").addEventListener("click",event => {
  const button = event.target.closest("[data-delete-id]");
  if (!button || !isAdmin) return;

  const id = Number(button.dataset.deleteId);
  const issue = issues.find(i => i.id === id);

  if (!issue) return;

  const confirmed = confirm(
    '"' + issue.title + '" murojaatini o'chirmoqchimisiz?'
  );

  if (!confirmed) return;

  const oldIssues = issues;
  issues = issues.filter(i => i.id !== id);

  if (!saveIssues()) {
    issues = oldIssues;
    return;
  }

  votes = votes.filter(v => v !== id);
  localStorage.setItem(VOTE_KEY,JSON.stringify(votes));

  renderIssues();
  renderAdmin();
  showToast("Murojaat o'chirildi.");
});

// ======================================
// TUNGI VA KUNDUZGI REJIM
// ======================================

function setTheme(theme) {
  document.body.classList.toggle("dark",theme === "dark");
  $("themeBtn").textContent = theme === "dark" ? "🌙" : "☀️";
  localStorage.setItem(THEME_KEY,theme);
}

$("themeBtn").addEventListener("click",() => {
  const next = document.body.classList.contains("dark")
    ? "light" : "dark";
  setTheme(next);
});

// ======================================
// MOBIL MENYU
// ======================================

$("menuBtn").addEventListener("click",() => {
  $("menuBtn").closest(".header").querySelector(".navigation")
    .classList.toggle("open");
});

document.querySelectorAll(".navigation a").forEach(link => {
  link.addEventListener("click",() => {
    document.querySelector(".navigation").classList.remove("open");
  });
});

// ======================================
// SAYTNI ISHGA TUSHIRISH
// ======================================

setTheme(localStorage.getItem(THEME_KEY) || "light");
renderIssues();
updateStats();

console.log("MAHALLA360 muvaffaqiyatli ishga tushdi!");
