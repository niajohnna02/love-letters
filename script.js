const nameInput = document.getElementById("nameInput");
const feelingsInput = document.getElementById("feelingsInput");
const fromThoughtsBtn = document.getElementById("fromThoughtsBtn");
const randomBtn = document.getElementById("randomBtn");
const letterBox = document.getElementById("letterBox");
const letterTextEl = document.getElementById("letterText");
const copyBtn = document.getElementById("copyBtn");
const saveBtn = document.getElementById("saveBtn");
const downloadPdfBtn = document.getElementById("downloadPdfBtn");
const statusMsg = document.getElementById("statusMsg");

const toggleSavedBtn = document.getElementById("toggleSavedBtn");
const savedContent = document.getElementById("savedContent");
const savedChevron = document.getElementById("savedChevron");
const savedList = document.getElementById("savedList");
const savedEmptyText = document.getElementById("savedEmptyText");

const STORAGE_KEY = "lovergirl_saved_letters_v1";

const petNames = [
  "my love",
  "angel",
  "pretty girl",
  "sweetheart",
  "darling",
  "my soft thing",
  "beloved",
  "my favorite daydream"
];

// uses your own text
const guidedTemplates = [
  `Dear {{name}},\n\nI’ve been wanting to say this to you, but it always gets stuck in my throat instead. So I’m writing it here:\n\n{{feelings}}\n\nWith all the softness in my heart,\nme ♡`,
  `Hi {{name}},\n\nIf I could be honest for a moment, this is what’s been living in my chest lately:\n\n{{feelings}}\n\nI don’t know what any of it means yet, I just know it feels a lot like you.\n\nAlways,\nme.`,
  `To {{name}},\n\nThese are the words I keep rewriting in my head, over and over:\n\n{{feelings}}\n\nMaybe it’s messy and imperfect, but it’s real. And it’s yours.\n\nTenderly,\nme.`
];

// fully random letters
const randomTemplates = [
  `My dear {{name}},\n\nSometimes I wish you knew how softly I think of you. I don't always have the words, but my heart keeps whispering your name in every quiet moment.\n\nWith all my softness,\nme ♡`,
  `Hi {{name}},\n\nI tell myself I'm okay, but the truth is that a part of me still aches for the version of us that never got to exist. If love is a language, then every sentence I write somehow circles back to you.\n\nAlways a little yours,\neven from far away.`,
  `Hey {{name}},\n\nI don't know what you've done to me, but lately my thoughts keep wandering back to you. If you were here right now, I'd pull you close, smile way too hard, and pretend I wasn't completely obsessed.\n\nCome closer next time, okay? ✧`,
  `{{name}},\n\nYou deserve a love that feels like soft blankets and warm light—steady, gentle, and sure. Not the kind that leaves you guessing or hurting. Please remember: your heart is not too much. Your tenderness is not a burden.\n\nSomeone will be so lucky to hold you right.`,
  `Dear {{name}},\n\nIf love were a sky, you'd be the sunset I never get tired of watching. There's something about you that feels like the quiet part of a song—soft, unforgettable, and endlessly replayed in my mind.\n\nAlways thinking of you,\nme.`,
  `Sweet {{name}},\n\nOne day, someone will look at you and finally understand every soft, complicated, beautiful piece of who you are. Until then, I hope you remember that you are allowed to be your own first great love.\n\nWith all my heart,\nme.`,
  `To {{name}},\n\nIn another universe, maybe we're sitting on a late-night train, sharing earbuds and secrets, laughing about how scared we both were to admit how much we cared. I like to think every version of me still chooses you.\n\nWith a little bit of starlight,\nme.`
];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildDisplayName() {
  const raw = nameInput.value.trim();
  if (!raw) return pickRandom(petNames);
  return raw;
}

// keep feelings to a reasonable length so it doesn't explode the layout
function prepareFeelingsText(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const maxChars = 450;
  if (trimmed.length <= maxChars) return trimmed;
  return trimmed.slice(0, maxChars) + "…";
}

function typeWriter(text, element) {
  element.textContent = "";
  letterBox.classList.remove("empty");
  element.classList.add("typing");
  let i = 0;

  function step() {
    if (i <= text.length) {
      element.textContent = text.slice(0, i);
      i++;
      setTimeout(step, 18); // typing speed
    } else {
      element.classList.remove("typing");
    }
  }

  step();
}

// ---------- generation buttons ----------

// generate letter from your own thoughts
fromThoughtsBtn.addEventListener("click", () => {
  statusMsg.textContent = "";
  const feelings = prepareFeelingsText(feelingsInput.value);

  if (!feelings) {
    statusMsg.textContent = "try writing a little bit about how you feel first 💗";
    return;
  }

  const name = buildDisplayName();
  const template = pickRandom(guidedTemplates);
  const letter = template
    .replace(/{{name}}/g, name)
    .replace(/{{feelings}}/g, feelings);

  typeWriter(letter, letterTextEl);
});

// fully random love letter
randomBtn.addEventListener("click", () => {
  statusMsg.textContent = "";
  const name = buildDisplayName();
  const template = pickRandom(randomTemplates);
  const letter = template.replace(/{{name}}/g, name);
  typeWriter(letter, letterTextEl);
});

// ---------- copy ----------
copyBtn.addEventListener("click", async () => {
  const text = letterTextEl.textContent || "";
  if (!text || text.includes("your love letter will appear here")) {
    statusMsg.textContent = "nothing to copy yet, pretty girl ♡";
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    statusMsg.textContent = "letter copied to your clipboard ✧";
  } catch (err) {
    statusMsg.textContent =
      "couldn't copy, but you can select it manually ♡";
  }
});

// ---------- saved letters (localStorage) ----------

function getSavedLetters() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function setSavedLetters(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function formatDateShort(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function refreshSavedUI() {
  const letters = getSavedLetters();
  savedList.innerHTML = "";

  if (!letters.length) {
    savedEmptyText.style.display = "block";
    return;
  }
  savedEmptyText.style.display = "none";

  letters
    .slice()
    .reverse()
    .forEach((item) => {
      const li = document.createElement("li");
      li.className = "saved-item";

      const btn = document.createElement("button");
      btn.className = "saved-button";
      const snippet =
        item.content.length > 60
          ? item.content.slice(0, 60) + "…"
          : item.content;

      btn.innerHTML = `
        <span>${snippet}</span>
        <span class="saved-meta">${formatDateShort(item.createdAt)}</span>
      `;

      btn.addEventListener("click", () => {
        letterBox.classList.remove("empty");
        letterTextEl.classList.remove("typing");
        letterTextEl.textContent = item.content;
        statusMsg.textContent = "opened from your pink letter box ♡";
      });

      li.appendChild(btn);
      savedList.appendChild(li);
    });
}

// save current letter
saveBtn.addEventListener("click", () => {
  const text = letterTextEl.textContent || "";
  if (!text || text.includes("your love letter will appear here")) {
    statusMsg.textContent = "generate a letter first before saving ♡";
    return;
  }

  const letters = getSavedLetters();
  const newItem = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    content: text
  };
  letters.push(newItem);
  setSavedLetters(letters);
  refreshSavedUI();
  statusMsg.textContent = "letter tucked safely into your pink box 🗝️";
});

// toggle drawer open/closed
toggleSavedBtn.addEventListener("click", () => {
  const isOpen = savedContent.classList.toggle("open");
  if (isOpen) {
    savedContent.style.maxHeight = savedContent.scrollHeight + "px";
    savedChevron.textContent = "▴";
  } else {
    savedContent.style.maxHeight = "0";
    savedChevron.textContent = "▾";
  }
});

// ---------- PDF download ----------

downloadPdfBtn.addEventListener("click", () => {
  const text = letterTextEl.textContent || "";
  if (!text || text.includes("your love letter will appear here")) {
    statusMsg.textContent = "nothing to download yet, pretty girl ♡";
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    statusMsg.textContent = "pdf library didn't load — try refreshing the page ♡";
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    unit: "pt",
    format: "a4"
  });

  const marginX = 72; // 1 inch
  const marginTop = 90;
  const maxWidth = 450;

  doc.setFont("times", "normal");
  doc.setFontSize(14);

  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, marginX, marginTop);

  doc.save("love-letter.pdf");
  statusMsg.textContent = "pdf downloaded — like real stationery ✧";
});

// initial load
refreshSavedUI();
