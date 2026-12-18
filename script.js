
const $ = (id) => document.getElementById(id);

const STORAGE_DATA = "cardcraftHarshithData";
const STORAGE_SETTINGS = "cardcraftHarshithSettings";

const defaultData = {
  name: "Harshith Varma",
  title: "",
  company: "",
  email: "",
  phone: "",
  address: "",
  website: "",
  logo: "",
  custom: []
};

const defaultSettings = {
  template: "minimalist",
  bgColor: "#ffffff",
  textColor: "#172033",
  accentColor: "#2563eb",
  font: "DM Sans",
  logoPos: "left",
  format: "png",
  qr: "show"
};

let cardData = { ...defaultData };
let settings = { ...defaultSettings };

// INITIALIZE
document.addEventListener("DOMContentLoaded", () => {
  loadSavedData();
  populateForm();
  setupEventListeners();
  renderCustomFields();
  updatePreview();
});

// LOAD SAVED DATA
function loadSavedData() {
  try {
    const savedData = JSON.parse(
      localStorage.getItem(STORAGE_DATA) || "null"
    );

    const savedSettings = JSON.parse(
      localStorage.getItem(STORAGE_SETTINGS) || "null"
    );

    if (savedData && typeof savedData === "object") {
      cardData = { ...defaultData, ...savedData };
    }

    if (savedSettings && typeof savedSettings === "object") {
      settings = { ...defaultSettings, ...savedSettings };
    }

  } catch (error) {
    console.warn("Saved CardCraft data could not be read.", error);
  }
}

// POPULATE FORM
function populateForm() {
  [
    "name",
    "title",
    "company",
    "email",
    "phone",
    "address",
    "website"
  ].forEach((id) => {
    $(id).value = cardData[id] || "";
  });

  $("template").value = settings.template;
  $("font").value = settings.font;

  $("bgColor").value = settings.bgColor;
  $("textColor").value = settings.textColor;
  $("accentColor").value = settings.accentColor;

  $("qrToggle").value = settings.qr;

  if (cardData.logo) {
    $("logoHint").textContent =
      "Logo uploaded. Choose another to replace it.";
  }
}

// EVENT LISTENERS
function setupEventListeners() {

  // FORM INPUTS
  [
    "name",
    "title",
    "company",
    "email",
    "phone",
    "address",
    "website"
  ].forEach((id) => {

    $(id).addEventListener("input", () => {
      cardData[id] = $(id).value.trim();

      saveData();
      updatePreview();
    });

  });

  // TEMPLATE SELECTION
  $("template").addEventListener("change", (event) => {
    settings.template = event.target.value;

    saveSettings();
    updatePreview();
  });

  // FONT SELECTION
  $("font").addEventListener("change", (event) => {
    settings.font = event.target.value;

    saveSettings();
    updatePreview();
  });

  // COLOR PICKERS
  ["bgColor", "textColor", "accentColor"].forEach((id) => {

    $(id).addEventListener("input", (event) => {
      settings[id] = event.target.value;

      saveSettings();
      updatePreview();
    });

  });

  // QR CODE TOGGLE
  $("qrToggle").addEventListener("change", (event) => {
    settings.qr = event.target.value;

    saveSettings();
    updatePreview();
  });

  // CUSTOM FIELDS
  $("addField").addEventListener("click", addCustomField);

  // LOGO UPLOAD
  $("logo").addEventListener("change", handleLogoUpload);

  $("removeLogo").addEventListener("click", removeLogo);

  // DOWNLOAD
  $("downloadBtn").addEventListener("click", downloadCard);

  // COLOR PRESETS
  document.querySelectorAll(".preset").forEach((button) => {

    button.addEventListener("click", () => {
      applyColorScheme(button.dataset.preset);
    });

  });

  // LOGO ALIGNMENT
  document.querySelectorAll(".position-btn").forEach((button) => {

    button.addEventListener("click", () => {

      settings.logoPos = button.dataset.position;

      document.querySelectorAll(".position-btn").forEach((item) => {
        item.classList.toggle("active", item === button);
      });

      saveSettings();
      updatePreview();

    });

  });

  // DRAG AND DROP LOGO
  const dropZone = $("dropZone");

  ["dragenter", "dragover"].forEach((eventName) => {

    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.add("dragover");
    });

  });

  ["dragleave", "drop"].forEach((eventName) => {

    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.remove("dragover");
    });

  });

  dropZone.addEventListener("drop", (event) => {

    const file = event.dataTransfer.files[0];

    if (file) {
      readLogoFile(file);
    }

  });

  // RESTORE LOGO ALIGNMENT
  document.querySelectorAll(".position-btn").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.position === settings.logoPos
    );
  });

}

// SAVE DATA
function saveData() {
  try {
    localStorage.setItem(
      STORAGE_DATA,
      JSON.stringify(cardData)
    );
  } catch (error) {
    console.warn("Could not save card data.", error);
  }
}

function saveSettings() {
  localStorage.setItem(
    STORAGE_SETTINGS,
    JSON.stringify(settings)
  );
}

// LOGO UPLOAD
function handleLogoUpload(event) {

  const file = event.target.files &&
    event.target.files[0];

  if (file) {
    readLogoFile(file);
  }

}

function readLogoFile(file) {

  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert("Please choose a logo smaller than 2 MB.");
    return;
  }

  const reader = new FileReader();

  reader.onload = (event) => {

    cardData.logo = event.target.result;

    $("logoHint").textContent = file.name;

    saveData();
    updatePreview();

  };

  reader.readAsDataURL(file);

}

// REMOVE LOGO
function removeLogo() {

  cardData.logo = "";

  $("logo").value = "";

  $("logoHint").textContent =
    "Drop an image here or browse your files";

  saveData();
  updatePreview();

}

// ADD CUSTOM FIELD
function addCustomField() {

  if (cardData.custom.length >= 6) {
    alert("You can add up to 6 custom fields.");
    return;
  }

  cardData.custom.push({
    label: "",
    value: "",
    type: "text"
  });

  renderCustomFields();

  saveData();

}

// RENDER CUSTOM FIELDS
function renderCustomFields() {

  const container = $("customFields");

  container.innerHTML = "";

  cardData.custom.forEach((field, index) => {

    const wrapper = document.createElement("div");

    wrapper.className = "custom-field";
    wrapper.dataset.index = index;

    const header = document.createElement("div");

    header.className = "custom-field-header";

    const labelInput = document.createElement("input");

    labelInput.type = "text";
    labelInput.placeholder = "Field label (e.g. LinkedIn)";
    labelInput.maxLength = 35;
    labelInput.value = field.label || "";

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "delete-field";
    deleteButton.textContent = "×";

    deleteButton.setAttribute(
      "aria-label",
      "Delete custom field"
    );

    deleteButton.addEventListener("click", () => {

      cardData.custom.splice(index, 1);

      saveData();
      renderCustomFields();
      updatePreview();

    });

    header.append(labelInput, deleteButton);

    // FIELD TYPE BUTTONS
    const typeRow = document.createElement("div");

    typeRow.className = "custom-field-type";

    ["text", "link", "social"].forEach((type) => {

      const button = document.createElement("button");

      button.type = "button";

      button.className =
        "field-type" +
        (field.type === type ? " active" : "");

      button.textContent =
        type[0].toUpperCase() + type.slice(1);

      button.addEventListener("click", () => {

        field.type = type;

        renderCustomFields();
        updatePreview();
        saveData();

      });

      typeRow.appendChild(button);

    });

    // FIELD VALUE
    const valueInput = document.createElement("input");

    valueInput.type =
      field.type === "link" ? "url" : "text";

    valueInput.placeholder =
      field.type === "social"
        ? "@username"
        : field.type === "link"
          ? "https://..."
          : "Field value";

    valueInput.value = field.value || "";

    labelInput.addEventListener("input", () => {

      field.label = labelInput.value;

      saveData();
      updatePreview();

    });

    valueInput.addEventListener("input", () => {

      field.value = valueInput.value;

      saveData();
      updatePreview();

    });

    wrapper.append(
      header,
      typeRow,
      valueInput
    );

    container.appendChild(wrapper);

  });

}

// COLOR PRESETS
function applyColorScheme(name) {

  const schemes = {

    professional: {
      bgColor: "#ffffff",
      textColor: "#172033",
      accentColor: "#2563eb"
    },

    creative: {
      bgColor: "#26384c",
      textColor: "#ffffff",
      accentColor: "#e45d4b"
    },

    elegant: {
      bgColor: "#faf7ef",
      textColor: "#2d2b27",
      accentColor: "#b99750"
    },

    modern: {
      bgColor: "#111318",
      textColor: "#ffffff",
      accentColor: "#42d6a4"
    }

  };

  const scheme = schemes[name];

  if (!scheme) return;

  Object.assign(settings, scheme);

  $("bgColor").value = settings.bgColor;
  $("textColor").value = settings.textColor;
  $("accentColor").value = settings.accentColor;

  saveSettings();
  updatePreview();

}

// SAFE TEXT
function safeText(value) {

  return String(value || "").replace(
    /[&<>"']/g,
    (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]
  );

}

// FORMAT WEBSITE
function formatWebsite(value) {

  return String(value || "")
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/\/$/, "");

}

// UPDATE LIVE PREVIEW
function updatePreview() {

  const preview = $("cardPreview");

  preview.className =
    `business-card template-${settings.template} logo-${settings.logoPos}`;

  preview.style.setProperty("--card-bg", settings.bgColor);
  preview.style.setProperty("--card-text", settings.textColor);
  preview.style.setProperty("--card-accent", settings.accentColor);

  preview.style.backgroundColor = settings.bgColor;
  preview.style.color = settings.textColor;

  preview.style.fontFamily =
    `"${settings.font}", sans-serif`;

  $("previewName").textContent =
    cardData.name || "Harshith Varma";

  $("previewTitle").textContent =
    cardData.title || "Your professional title";

  $("previewCompany").textContent =
    (cardData.company || "YOUR COMPANY").toUpperCase();

  // LOGO PREVIEW
  const logo = $("previewLogo");

  logo.innerHTML = cardData.logo
    ? `<img src="${cardData.logo}" alt="Uploaded logo">`
    : "<span>LOGO</span>";

  // CONTACT DETAILS
  const contacts = [];

  if (cardData.email) {
    contacts.push(["✉", cardData.email]);
  }

  if (cardData.phone) {
    contacts.push(["☎", cardData.phone]);
  }

  if (cardData.address) {
    contacts.push(["⌖", cardData.address]);
  }

  if (cardData.website) {
    contacts.push([
      "↗",
      formatWebsite(cardData.website)
    ]);
  }

  // CUSTOM DETAILS
  cardData.custom.forEach((field) => {

    if (field.label && field.value) {

      contacts.push([
        "•",
        `${field.label}: ${field.value}`
      ]);

    }

  });

  const contactContainer = $("previewContacts");

  contactContainer.innerHTML = "";

  if (!contacts.length) {

    [
      ["✉", "hello@example.com"],
      ["☎", "+91 98765 43210"],
      ["⌖", "Hyderabad, India"]
    ].forEach(([icon, text]) => {
      contacts.push([icon, text]);
    });

  }

  contacts.forEach(([icon, text]) => {

    const row = document.createElement("p");

    const symbol = document.createElement("span");

    symbol.className = "contact-icon";
    symbol.textContent = icon;

    const value = document.createElement("span");

    value.textContent = text;

    row.append(symbol, value);

    contactContainer.appendChild(row);

  });

  // QR CODE
  $("qrWrap").style.display =
    settings.qr === "show" ? "flex" : "none";

  generateQRCode();

}

// GENERATE QR CODE
function generateQRCode() {

  const container = $("qrcode");

  container.innerHTML = "";

  if (
    settings.qr !== "show" ||
    typeof QRCode === "undefined"
  ) {
    return;
  }

  const vcard = [

    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${cardData.name || "Harshith Varma"}`,
    `ORG:${cardData.company || ""}`,
    `TITLE:${cardData.title || ""}`,
    `EMAIL:${cardData.email || ""}`,
    `TEL:${cardData.phone || ""}`,
    `ADR:;;${cardData.address || ""};;;;`,
    `URL:${cardData.website || ""}`,
    "END:VCARD"

  ].join("\n");

  new QRCode(container, {

    text: vcard,
    width: 54,
    height: 54,

    colorDark: settings.textColor,
    colorLight: "#ffffff",

    correctLevel: QRCode.CorrectLevel.M

  });

}

// SUCCESS NOTIFICATION
function showNotification(message) {

  const notification = document.createElement("div");

  notification.className = "success-notification";

  notification.textContent = message;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 2800);

}

// DOWNLOAD BUSINESS CARD
async function downloadCard() {

  if (typeof html2canvas === "undefined") {

    alert(
      "The download library did not load. Check your internet connection and refresh."
    );

    return;

  }

  const button = $("downloadBtn");

  const format = $("format").value;

  const oldText = button.textContent;

  const overlay = document.createElement("div");

  overlay.className = "loading-overlay";

  overlay.innerHTML =
    '<div class="loading-spinner" aria-label="Preparing download"></div>';

  document.body.appendChild(overlay);

  button.disabled = true;

  button.textContent = "Preparing...";

  try {

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    await new Promise((resolve) =>
      setTimeout(resolve, 150)
    );

    const canvas = await html2canvas(
      $("cardPreview"),
      {
        scale: 3,
        useCORS: true,
        backgroundColor: settings.bgColor,
        logging: false
      }
    );

    const mime =
      format === "jpg"
        ? "image/jpeg"
        : "image/png";

    const dataUrl = canvas.toDataURL(mime, 0.94);

    const link = document.createElement("a");

    link.href = dataUrl;

    link.download =
      `cardcraft-${(
        cardData.name || "business-card"
      )
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.${format}`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    showNotification(
      "Your business card has been downloaded."
    );

  } catch (error) {

    console.error("Card export failed:", error);

    alert(
      "Could not export the card. Please try again."
    );

  } finally {

    overlay.remove();

    button.disabled = false;

    button.textContent = oldText;

  }

}
