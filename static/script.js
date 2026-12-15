const chatLog = document.getElementById("chat-log");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-btn");
const eraToggleBtn = document.getElementById("era-toggle-btn");
const pageTitle = document.getElementById("page-title");
const statusBar = document.getElementById("status-bar");
const counter = document.getElementById("counter");

// "Modernleştir" düğmesi hem görünümü hem de botun karakterini değiştirir:
// 1990 → RetroBot (kendini 1998'de sanır), 2030 → NeoBot (kendini 2030'larda sanır).
const ERA_CONTENT = {
  "1990": {
    botLabel: "RetroBot",
    greeting: "Selamlar, internet gezgini! Bugün seni buraya hangi rüzgar attı? " +
      "(Modemim bağlanırken biraz sabret lütfen... çrrrt... bziiiit...)",
    typingText: "yazıyor... (bziiit... çrrrt... bağlanılıyor...)",
    errorPrefix: "Hop! Modem bağlantısı koptu galiba. Tekrar dener misin?",
    placeholder: "Mesajını yaz ve ENTER'a bas...",
    sendLabel: "GÖNDER >>",
    pageTitle: "~*~ RetroBot 3000 ~*~ Resmi Ana Sayfa ~*~",
    toggleLabel: "✨ Modernleştir",
    statusIdle: "📞 Bağlı — 56 Kbps",
    statusBusy: "⏳ Veri aktarılıyor... lütfen telefonu kullanmayın!",
    statusError: "❌ Bağlantı koptu — tekrar çevirin",
  },
  "2030": {
    botLabel: "NeoBot",
    greeting: "Merhaba, bağlantı kuruldu! Nöral ağım seni tanımaya hazır. " +
      "(Kuantum çekirdek ısınıyor... senkronizasyon %100...)",
    typingText: "işleniyor... (nöral ağ hesaplıyor...)",
    errorPrefix: "Uyarı! Kuantum bağlantı kesildi. Tekrar dener misin?",
    placeholder: "Mesajını yaz ve Enter'a bas...",
    sendLabel: "GÖNDER →",
    pageTitle: "~ NeoBot 2030 ~ Nöral Sohbet Arayüzü ~",
    toggleLabel: "🕹️ 1990'a Dön",
    statusIdle: "● NÖRO-LİNK AKTİF — 12 Tbps",
    statusBusy: "◌ Nöral ağ hesaplıyor...",
    statusError: "✕ Kuantum bağlantı kesildi",
  },
};

let currentEra = localStorage.getItem("era") === "2030" ? "2030" : "1990";
let busy = false;

// Backend'in beklediği biçim: { role: "user" | "assistant", content: "..." }
const history = [];

function appendMessage(role, text, extraClass = "") {
  const div = document.createElement("div");
  div.className = "msg " + (role === "user" ? "user-msg" : "bot-msg") + " " + extraClass;
  const strong = document.createElement("strong");
  strong.textContent = (role === "user" ? "Sen" : ERA_CONTENT[currentEra].botLabel) + ": ";
  div.appendChild(strong);
  div.appendChild(formatText(text));
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
  return div;
}

// Metni güvenli şekilde ekler; modelin **kalın** yazdığı yerleri <b> yapar.
function formatText(text) {
  const fragment = document.createDocumentFragment();
  text.split(/(\*\*[^*]+\*\*)/g).forEach((part) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      const b = document.createElement("b");
      b.textContent = part.slice(2, -2);
      fragment.appendChild(b);
    } else if (part) {
      fragment.appendChild(document.createTextNode(part));
    }
  });
  return fragment;
}

function setBusy(isBusy) {
  busy = isBusy;
  chatInput.disabled = isBusy;
  sendBtn.disabled = isBusy;
  const content = ERA_CONTENT[currentEra];
  statusBar.textContent = isBusy ? content.statusBusy : content.statusIdle;
}

function applyEra(era) {
  currentEra = era;
  localStorage.setItem("era", era);
  const content = ERA_CONTENT[era];

  document.body.classList.toggle("future-mode", era === "2030");
  chatInput.placeholder = content.placeholder;
  sendBtn.textContent = content.sendLabel;
  pageTitle.textContent = content.pageTitle;
  eraToggleBtn.textContent = content.toggleLabel;
  statusBar.textContent = content.statusIdle;

  history.length = 0;
  chatLog.innerHTML = "";
  appendMessage("bot", content.greeting);
}

// Retro ziyaretçi sayacı: her ziyarette bir artar (sadece bu tarayıcıda)
function updateCounter() {
  const visits = Number(localStorage.getItem("visits") || 3741) + 1;
  localStorage.setItem("visits", visits);
  counter.textContent = String(visits).padStart(6, "0");
}

eraToggleBtn.addEventListener("click", () => {
  if (busy) return;
  applyEra(currentEra === "1990" ? "2030" : "1990");
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message || busy) return;

  appendMessage("user", message);
  chatInput.value = "";
  setBusy(true);

  const typingIndicator = appendMessage("bot", ERA_CONTENT[currentEra].typingText, "typing");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, era: currentEra }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = typeof data.detail === "string" ? data.detail : "Sunucu hatası: " + response.status;
      throw new Error(detail);
    }

    typingIndicator.remove();
    appendMessage("bot", data.reply);

    history.push({ role: "user", content: message });
    history.push({ role: "assistant", content: data.reply });
    setBusy(false);
  } catch (err) {
    typingIndicator.remove();
    appendMessage("bot", ERA_CONTENT[currentEra].errorPrefix + " (" + err.message + ")");
    setBusy(false);
    statusBar.textContent = ERA_CONTENT[currentEra].statusError;
  } finally {
    chatInput.focus();
  }
});

updateCounter();
applyEra(currentEra);
