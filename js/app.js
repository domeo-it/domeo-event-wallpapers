// The page: select an event and a phone, show one preview for each layout, download the PNG.
(function () {
  const events = window.DOMEO_EVENTS;
  const phones = window.DOMEO_PHONES;
  const profile = window.DOMEO_PROFILE;
  const { LAYOUTS, render } = window.DomeoWallpaper;

  const eventSelect = document.getElementById("event");
  const phoneSelect = document.getElementById("phone");
  const lockCheck = document.getElementById("lock");
  const gallery = document.getElementById("gallery");
  const template = document.getElementById("card");

  // The URL can select the event and the phone: ?event=sinergie-2026&phone=android
  const params = new URLSearchParams(location.search);

  function fillSelect(select, items, selected) {
    for (const item of items) {
      const option = new Option(item.label || item.name, item.id);
      option.selected = item.id === selected;
      select.add(option);
    }
  }

  fillSelect(eventSelect, events, params.get("event") || events[0].id);
  fillSelect(phoneSelect, phones, params.get("phone") || phones[0].id);
  if (params.get("lock") === "0") lockCheck.checked = false;

  function lockDate(event) {
    // The preview shows the day of the event, for example "venerdì 27 novembre".
    const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(event.shortDate || "");
    if (!match) return "";
    const date = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
    return date.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
  }

  async function download(canvas, fileName) {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    const file = new File([blob], fileName, { type: "image/png" });
    // On a phone, the share sheet lets the user save the image in the photos.
    const touch = matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function update() {
    const event = events.find((e) => e.id === eventSelect.value);
    const phone = phones.find((p) => p.id === phoneSelect.value);
    gallery.replaceChildren();
    for (const layout of LAYOUTS) {
      const card = template.content.firstElementChild.cloneNode(true);
      const canvas = card.querySelector("canvas");
      const lock = card.querySelector(".lock");
      lock.hidden = !lockCheck.checked;
      lock.dataset.tone = layout.tone;
      card.querySelector(".lock__date").textContent = lockDate(event);
      card.querySelector(".card__name").textContent = layout.label;
      const fileName = `domeo-${event.id}-${layout.id}-${phone.width}x${phone.height}.png`;
      card.querySelector(".btn").addEventListener("click", () => download(canvas, fileName));
      gallery.append(card);
      await render(canvas, layout.id, event, profile, phone);
    }
    document.body.dataset.ready = "true";
  }

  eventSelect.addEventListener("change", update);
  phoneSelect.addEventListener("change", update);
  lockCheck.addEventListener("change", () => {
    gallery.querySelectorAll(".lock").forEach((lock) => (lock.hidden = !lockCheck.checked));
  });

  update();
})();
