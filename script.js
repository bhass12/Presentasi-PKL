"use strict";

const deck = document.getElementById("deck");
const slides = Array.from(deck.querySelectorAll(".s"));
const progressBar = document.getElementById("bar");
const counter = document.getElementById("ct");
const previousButton = document.getElementById("pv");
const nextButton = document.getElementById("nx");
const organizationDescription = document.getElementById("od");
const uiuxImageButton = document.querySelector(".uiux-image");
const uiuxViewer = document.getElementById("uiux-viewer");
const uiuxViewerCloseButton = uiuxViewer.querySelector(".uiux-viewer-close");
const documentationViewer = document.getElementById("documentation-viewer");
const documentationViewerImage = documentationViewer.querySelector("img");
const documentationViewerCloseButton = documentationViewer.querySelector(
  ".uiux-viewer-close",
);
const canvas = document.getElementById("cv");
const canvasContext = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let currentSlide = -1;
let codeTypingTimer;
let counterTimers = [];
let pointerX = -999;
let pointerY = -999;
let touchStartX = 0;
let canvasCells = [];
let canvasTheme = "";
const cellSize = 40;

function fitSlide(slide) {
  const content = slide.querySelector(".content");
  if (!content) return;

  content.classList.remove("tight");
  content.style.setProperty("--fit", 1);

  let height = Math.max(1, content.scrollHeight);
  let width = Math.max(1, content.scrollWidth);
  let scale = Math.min(1, content.clientHeight / height, content.clientWidth / width);

  if (scale < 1) {
    content.classList.add("tight");
    height = Math.max(1, content.scrollHeight);
    width = Math.max(1, content.scrollWidth);
    scale = Math.min(1, content.clientHeight / height, content.clientWidth / width);
  }

  content.style.setProperty("--fit", scale);
}

function fitCurrentSlide() {
  if (currentSlide >= 0) fitSlide(slides[currentSlide]);
}

function animateCounters(slide) {
  counterTimers.forEach(window.clearInterval);
  counterTimers = [];

  slide.querySelectorAll("[data-n]").forEach((element) => {
    const target = Number(element.dataset.n);
    let value = 0;

    if (reducedMotion.matches) {
      element.textContent = target;
      return;
    }

    const timer = window.setInterval(() => {
      value += Math.ceil(target / 30);
      if (value >= target) {
        value = target;
        window.clearInterval(timer);
      }
      element.textContent = value;
    }, 35);

    counterTimers.push(timer);
  });
}

function typeCode(slide) {
  window.clearInterval(codeTypingTimer);
  const codeBlock = slide.querySelector("#code");
  if (!codeBlock) return;

  const code = codeBlock.dataset.t;
  let position = 0;
  codeBlock.textContent = "";

  if (reducedMotion.matches) {
    codeBlock.textContent = code;
    return;
  }

  codeTypingTimer = window.setInterval(() => {
    position += 1;
    codeBlock.textContent = code.slice(0, position);
    if (position >= code.length) window.clearInterval(codeTypingTimer);
  }, 28);
}

function goToSlide(index) {
  const nextIndex = Math.max(0, Math.min(slides.length - 1, index));
  if (nextIndex === currentSlide) return;

  currentSlide = nextIndex;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("on", slideIndex === currentSlide);
    slide.classList.toggle("pv", slideIndex < currentSlide);
  });

  const slide = slides[currentSlide];
  canvasTheme = slide.dataset.th;
  document.body.className = canvasTheme;
  counter.textContent = `${currentSlide + 1}/${slides.length}`;
  progressBar.style.width = `${((currentSlide + 1) / slides.length) * 100}%`;
  window.history.replaceState(null, "", `#s${currentSlide + 1}`);

  window.requestAnimationFrame(() => {
    fitSlide(slide);
    if (slide.classList.contains("slide-impression")) renderCurveGallery();
  });
  animateCounters(slide);
  typeCode(slide);
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvasCells = [];

  for (let x = 0; x < canvas.width / cellSize; x += 1) {
    for (let y = 0; y < canvas.height / cellSize; y += 1) {
      const edge = Math.max(
        Math.abs((x * cellSize) / canvas.width - 0.5),
        Math.abs((y * cellSize) / canvas.height - 0.5),
      ) * 2;

      if (Math.random() < 0.05 + edge * 0.2) {
        canvasCells.push({
          x: x * cellSize,
          y: y * cellSize,
          phase: Math.random() * 9,
          orange: Math.random() < 0.4,
          scale: Math.random() < 0.2 ? 1 : 0.55,
        });
      }
    }
  }
}

function animateCanvas(time) {
  canvasContext.clearRect(0, 0, canvas.width, canvas.height);
  const darkTheme = canvasTheme === "bl";

  canvasCells.forEach((cell) => {
    const distance = Math.hypot(
      cell.x + cellSize / 2 - pointerX,
      cell.y + cellSize / 2 - pointerY,
    );
    const pointerGlow = distance < 150 ? 1 - distance / 150 : 0;
    const pulse = 0.15 + 0.3 * Math.sin(time / 900 + cell.phase) ** 2;
    const opacity = Math.min(1, pulse * cell.scale + pointerGlow * 0.8);
    const size = cellSize * cell.scale * (1 + pointerGlow * 0.2);

    canvasContext.fillStyle = darkTheme
      ? cell.orange ? "#ffa66e" : "#ffffff"
      : cell.orange ? "#ff7b3a" : "#3d63dd";
    canvasContext.globalAlpha = opacity * (darkTheme ? 0.55 : 0.45);
    canvasContext.fillRect(
      cell.x + (cellSize - size) / 2,
      cell.y + (cellSize - size) / 2,
      size - 3,
      size - 3,
    );
  });

  if (!reducedMotion.matches) window.requestAnimationFrame(animateCanvas);
}

deck.addEventListener("click", (event) => {
  const accordion = event.target.closest(".ai");
  if (accordion) {
    const container = accordion.parentElement;
    if (container.classList.contains("months")) {
      const items = Array.from(container.querySelectorAll(".ai"));
      const shouldOpen = !items.every((item) => item.classList.contains("on"));
      items.forEach((item) => {
        item.classList.toggle("on", shouldOpen);
      });
    } else {
      container.querySelectorAll(".ai").forEach((item) => {
        item.classList.toggle("on", item === accordion);
      });
    }
    window.setTimeout(() => fitSlide(accordion.closest(".s")), 500);
  }

  const organizationButton = event.target.closest(".nd");
  if (organizationButton) {
    deck.querySelectorAll(".nd").forEach((button) => {
      button.classList.toggle("sel", button === organizationButton);
    });

    const title = document.createElement("strong");
    title.textContent = organizationButton.textContent.trim();
    organizationDescription.replaceChildren(
      title,
      document.createTextNode(`: ${organizationButton.dataset.description}`),
    );
  }

  const swatch = event.target.closest(".sw");
  if (swatch) {
    document.documentElement.style.setProperty(
      "--blue",
      swatch.dataset.color || "#3d63dd",
    );
  }
});

uiuxImageButton.addEventListener("click", () => {
  const modalImage = uiuxViewer.querySelector("img[data-full-src]");
  if (modalImage && modalImage.dataset.fullSrc) {
    modalImage.src = modalImage.dataset.fullSrc;
    delete modalImage.dataset.fullSrc;
  }
  uiuxViewer.showModal();
  uiuxViewerCloseButton.focus();
});

uiuxViewerCloseButton.addEventListener("click", () => uiuxViewer.close());

uiuxViewer.addEventListener("click", (event) => {
  if (event.target === uiuxViewer) uiuxViewer.close();
});

document.querySelectorAll(".doc-photo").forEach((photoButton) => {
  photoButton.addEventListener("click", () => {
    const previewImage = photoButton.querySelector("img");
    documentationViewerImage.src = previewImage.currentSrc || previewImage.src;
    documentationViewerImage.alt = previewImage.alt;
    documentationViewer.showModal();
    documentationViewerCloseButton.focus();
  });
});

documentationViewerCloseButton.addEventListener("click", () =>
  documentationViewer.close(),
);

documentationViewer.addEventListener("click", (event) => {
  if (event.target === documentationViewer) documentationViewer.close();
});

window.addEventListener("mousemove", (event) => {
  pointerX = event.clientX;
  pointerY = event.clientY;

  document.querySelectorAll(".s.on .pup").forEach((pupil) => {
    const bounds = pupil.getBoundingClientRect();
    const angle = Math.atan2(pointerY - bounds.y, pointerX - bounds.x);
    pupil.style.transform = `translate(${Math.cos(angle) * 4}px, ${Math.sin(angle) * 4}px)`;
  });
});

previousButton.addEventListener("click", () => goToSlide(currentSlide - 1));
nextButton.addEventListener("click", () => goToSlide(currentSlide + 1));

window.addEventListener("keydown", (event) => {
  if (uiuxViewer.open || documentationViewer.open) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (uiuxViewer.open) uiuxViewer.close();
      if (documentationViewer.open) documentationViewer.close();
    }
    return;
  }
  if (["ArrowRight", "PageDown"].includes(event.key)) goToSlide(currentSlide + 1);
  if (["ArrowLeft", "PageUp"].includes(event.key)) goToSlide(currentSlide - 1);
});

window.addEventListener("touchstart", (event) => {
  touchStartX = event.touches[0].clientX;
}, { passive: true });

window.addEventListener("touchend", (event) => {
  if (uiuxViewer.open) return;
  const difference = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(difference) > 70) {
    goToSlide(currentSlide + (difference < 0 ? 1 : -1));
  }
});

window.addEventListener("resize", () => {
  resizeCanvas();
  if (reducedMotion.matches) animateCanvas(0);
  window.requestAnimationFrame(() => {
    fitCurrentSlide();
    renderCurveGallery();
  });
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    fitCurrentSlide();
    renderCurveGallery();
  });
}

resizeCanvas();
if (reducedMotion.matches) animateCanvas(0);
else window.requestAnimationFrame(animateCanvas);

const galleryCurve = document.querySelector(".slide-impression .gallery-curve");
const galleryStage = galleryCurve ? galleryCurve.querySelector(".gallery-stage") : null;
const galleryCards = galleryStage ? Array.from(galleryStage.querySelectorAll(".ph")) : [];
let galleryOffset = 0;
let galleryLastTime = 0;
let galleryPaused = false;
let galleryDragging = false;
let galleryDragY = 0;
let galleryFocusedCard = null;
let galleryResetTimer = 0;

function renderCurveGallery() {
  if (!galleryCurve || !galleryStage || galleryCards.length === 0) return;

  const boxHeight = galleryCurve.clientHeight;
  if (!boxHeight) return;

  const count = galleryCards.length;
  const perspective = boxHeight * 0.82;
  const slotAngle = (28 * Math.PI) / 180;
  const cardHeight = galleryCards[0].offsetHeight;
  const desiredGap = boxHeight * 0.074;
  const sinSlotAngle = Math.sin(slotAngle);
  const cosSlotAngle = Math.cos(slotAngle);
  const radius = (
    perspective * (desiredGap + cardHeight * (1 + cosSlotAngle) / 2)
  ) / (
    perspective * sinSlotAngle
    + (1 - cosSlotAngle) * (desiredGap + cardHeight / 2)
  );
  const zCenter = radius;
  // Compensate for perspective and tilt to preserve the previous visible gap.
  const gapCorrection = desiredGap * 0.5;

  galleryStage.style.perspective = `${perspective.toFixed(1)}px`;

  galleryCards.forEach((card, index) => {
    const raw = (((index + galleryOffset) % count) + count) % count;
    const slot = raw >= count / 2 ? raw - count : raw;
    const angle = slot * slotAngle;
    const y = radius * Math.sin(angle) + slot * gapCorrection;
    const z = zCenter - radius * Math.cos(angle);
    const degrees = (angle * 180) / Math.PI;
    const visible = Math.abs(slot) <= 2.35;

    card.style.opacity = visible ? "1" : "0";
    card.style.pointerEvents = visible ? "auto" : "none";
    card.style.zIndex = String(Math.round(100 + Math.abs(slot) * 10));
    card.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(${degrees.toFixed(2)}deg)`;
  });
}

function clearGalleryFocus() {
  if (!galleryFocusedCard) return false;

  galleryFocusedCard.classList.remove("is-centered");
  galleryFocusedCard = null;
  return true;
}

function animateCurveGallery(time) {
  if (reducedMotion.matches) return;
  if (!galleryLastTime) galleryLastTime = time;

  const delta = Math.min(0.05, (time - galleryLastTime) / 1000);
  galleryLastTime = time;

  if (
    galleryCurve.closest(".s").classList.contains("on")
    && !galleryPaused
    && !galleryDragging
  ) {
    galleryOffset += delta * 0.14;
    renderCurveGallery();
  }

  window.requestAnimationFrame(animateCurveGallery);
}

if (galleryCurve) {
  galleryCards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (galleryFocusedCard) return;
      galleryFocusedCard = card;
      card.classList.add("is-centered");
    });
  });
  galleryCurve.addEventListener("mouseenter", () => {
    window.clearTimeout(galleryResetTimer);
    galleryResetTimer = 0;
    galleryPaused = true;
    galleryCurve.classList.add("is-hovering");
  });
  galleryCurve.addEventListener("mouseleave", () => {
    if (!clearGalleryFocus()) {
      galleryCurve.classList.remove("is-hovering");
      galleryPaused = false;
      return;
    }

    if (reducedMotion.matches) {
      galleryCurve.classList.remove("is-hovering");
      galleryPaused = false;
      return;
    }

    galleryResetTimer = window.setTimeout(() => {
      galleryCurve.classList.remove("is-hovering");
      galleryPaused = false;
      galleryResetTimer = 0;
    }, 500);
  });
  galleryCurve.addEventListener("wheel", (event) => {
    event.preventDefault();
    clearGalleryFocus();
    galleryOffset -= event.deltaY * 0.0018;
    renderCurveGallery();
  }, { passive: false });
  galleryCurve.addEventListener("pointerdown", (event) => {
    clearGalleryFocus();
    galleryDragging = true;
    galleryDragY = event.clientY;
    galleryCurve.classList.add("dragging");
    galleryCurve.setPointerCapture(event.pointerId);
  });
  galleryCurve.addEventListener("pointermove", (event) => {
    if (!galleryDragging) return;
    const deltaY = event.clientY - galleryDragY;
    galleryDragY = event.clientY;
    galleryOffset += deltaY * 0.0045;
    renderCurveGallery();
  });

  const stopGalleryDrag = () => {
    galleryDragging = false;
    galleryCurve.classList.remove("dragging");
  };
  galleryCurve.addEventListener("pointerup", stopGalleryDrag);
  galleryCurve.addEventListener("pointercancel", stopGalleryDrag);
  renderCurveGallery();
  if (!reducedMotion.matches) window.requestAnimationFrame(animateCurveGallery);
}

document.querySelectorAll(".project-ribbon-track").forEach((track) => {
  const items = Array.from(track.children);
  for (let repeat = 0; repeat < 5; repeat += 1) {
    items.forEach((item) => {
      track.appendChild(item.cloneNode(true));
    });
  }
});

const mascotSvgs = {
  oyen: "<svg viewBox=\"0 0 160 172\" role=\"img\" aria-label=\"Oyen\"><g class=\"el-mk-bd\"><polygon points=\"30,36 62,52 34,72\" fill=\"#E8590C\"/><polygon points=\"130,36 98,52 126,72\" fill=\"#E8590C\"/><circle cx=\"80\" cy=\"96\" r=\"52\" fill=\"#FF7A3D\"/><circle cx=\"44\" cy=\"108\" r=\"8\" fill=\"#FFB08A\"/><circle cx=\"116\" cy=\"108\" r=\"8\" fill=\"#FFB08A\"/><g class=\"el-mk-eyesb\"><circle cx=\"62\" cy=\"88\" r=\"14\" fill=\"#fff\"/><circle cx=\"98\" cy=\"88\" r=\"14\" fill=\"#fff\"/><g class=\"el-mk-dart\"><circle cx=\"69\" cy=\"89\" r=\"6.5\" fill=\"#1B2540\"/><circle cx=\"91\" cy=\"89\" r=\"6.5\" fill=\"#1B2540\"/></g></g><ellipse cx=\"82\" cy=\"120\" rx=\"6\" ry=\"8\" fill=\"#FF5C7A\"/><path d=\"M69 111 Q80 119 91 111\" stroke=\"#1B2540\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"/><circle class=\"el-mk-a1\" cx=\"40\" cy=\"130\" r=\"9\" fill=\"#FF7A3D\"/><circle class=\"el-mk-a2\" cx=\"120\" cy=\"130\" r=\"9\" fill=\"#FF7A3D\"/><rect x=\"44\" y=\"130\" width=\"72\" height=\"36\" rx=\"6\" fill=\"#1B2540\"/><circle cx=\"80\" cy=\"148\" r=\"6\" fill=\"#4263EB\"/><rect x=\"38\" y=\"164\" width=\"84\" height=\"5\" rx=\"2.5\" fill=\"#5B6785\"/></g></svg>",
  biru: "<svg viewBox=\"0 0 160 172\" role=\"img\" aria-label=\"Biru\"><g class=\"el-mk-bd\"><line x1=\"80\" y1=\"60\" x2=\"80\" y2=\"36\" stroke=\"#1B2540\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle class=\"el-mk-gl\" cx=\"80\" cy=\"26\" r=\"14\" fill=\"#FFD166\"/><circle class=\"el-mk-bu\" cx=\"80\" cy=\"26\" r=\"8\" fill=\"#FFD166\"/><rect x=\"28\" y=\"58\" width=\"104\" height=\"92\" rx=\"40\" fill=\"#4263EB\"/><circle cx=\"24\" cy=\"110\" r=\"9\" fill=\"#4263EB\"/><circle class=\"el-mk-arm\" cx=\"136\" cy=\"110\" r=\"9\" fill=\"#4263EB\"/><circle cx=\"42\" cy=\"122\" r=\"7\" fill=\"#FF7A3D\"/><circle cx=\"122\" cy=\"124\" r=\"6\" fill=\"#FF7A3D\"/><circle cx=\"60\" cy=\"96\" r=\"17\" fill=\"#fff\"/><circle cx=\"104\" cy=\"100\" r=\"10\" fill=\"#fff\"/><g class=\"el-mk-look\"><circle cx=\"62\" cy=\"97\" r=\"8\" fill=\"#1B2540\"/><circle cx=\"104\" cy=\"101\" r=\"5\" fill=\"#1B2540\"/></g><ellipse cx=\"82\" cy=\"128\" rx=\"11\" ry=\"9\" fill=\"#1B2540\"/><rect x=\"77\" y=\"119\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#fff\"/><rect x=\"46\" y=\"148\" width=\"20\" height=\"10\" rx=\"5\" fill=\"#1B2540\"/><rect x=\"94\" y=\"148\" width=\"20\" height=\"10\" rx=\"5\" fill=\"#1B2540\"/></g></svg>",
  kopi: "<svg viewBox=\"0 0 160 172\" role=\"img\" aria-label=\"Kopi\"><g class=\"el-mk-bd\"><path d=\"M34 150 L34 86 Q34 40 80 40 Q126 40 126 86 L126 150 Q113 140 103 150 Q92 160 80 150 Q68 140 57 150 Q46 160 34 150 Z\" fill=\"#1B2540\"/><circle cx=\"46\" cy=\"102\" r=\"7\" fill=\"#FF7A3D\"/><circle cx=\"114\" cy=\"102\" r=\"7\" fill=\"#FF7A3D\"/><circle cx=\"62\" cy=\"84\" r=\"13\" fill=\"#fff\"/><circle cx=\"98\" cy=\"84\" r=\"13\" fill=\"#fff\"/><circle cx=\"63\" cy=\"86\" r=\"5.5\" fill=\"#1B2540\"/><circle cx=\"99\" cy=\"86\" r=\"5.5\" fill=\"#1B2540\"/><rect class=\"el-mk-lid\" x=\"48\" y=\"70\" width=\"28\" height=\"14\" fill=\"#1B2540\"/><rect class=\"el-mk-lid\" x=\"84\" y=\"70\" width=\"28\" height=\"14\" fill=\"#1B2540\"/><ellipse class=\"el-mk-yw\" cx=\"80\" cy=\"112\" rx=\"6\" ry=\"4\" fill=\"#FF7A3D\"/><g class=\"el-mk-mug\"><rect x=\"112\" y=\"108\" width=\"26\" height=\"26\" rx=\"6\" fill=\"#FF7A3D\"/><path d=\"M138 115 q11 0 11 8 q0 8 -11 8\" stroke=\"#FF7A3D\" stroke-width=\"4\" fill=\"none\"/><g class=\"el-mk-stm\" fill=\"none\" stroke=\"#B7C2E6\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M120 100 q-4 -6 0 -12\"/><path d=\"M130 100 q-4 -6 0 -12\"/></g><circle cx=\"110\" cy=\"124\" r=\"8\" fill=\"#3A4A78\"/></g><circle cx=\"32\" cy=\"124\" r=\"8\" fill=\"#3A4A78\"/></g></svg>",
};
const mascotQuotes = {
  oyen: ["Bug lagi? Santai.", "Ctrl+S dulu!", "Kode jalan, dunia aman."],
  biru: ["Ide muncul!", "Ini fitur, bukan bug.", "Beep boop, siap presentasi."],
  kopi: ["Kopi dulu, baru deploy.", "Zzz... sudah giliran saya?", "Semangat, tinggal sedikit!"],
};
const mascotQuoteIndex = {};

function speakMascot(wrapper) {
  const key = wrapper.dataset.elMk;
  const quotes = mascotQuotes[key];
  if (!quotes) return;
  const index = (mascotQuoteIndex[key] || 0) % quotes.length;
  mascotQuoteIndex[key] = index + 1;
  const bubble = wrapper.querySelector(".el-mk-bub");
  bubble.textContent = quotes[index];
  bubble.style.removeProperty("transform");
  wrapper.classList.remove("el-mk-hop");
  void wrapper.offsetWidth;
  wrapper.classList.add("el-mk-hop", "el-mk-on");
  if (wrapper.closest(".slide-closing")) {
    window.requestAnimationFrame(() => {
      if (!wrapper.classList.contains("el-mk-on")) return;
      const bounds = bubble.getBoundingClientRect();
      const shift = bounds.left < 8
        ? 8 - bounds.left
        : bounds.right > window.innerWidth - 8
          ? window.innerWidth - 8 - bounds.right
          : 0;
      if (shift) bubble.style.transform = `translateX(${shift}px) scale(1)`;
    });
  }
  window.clearTimeout(wrapper._bubbleTimer);
  wrapper._bubbleTimer = window.setTimeout(() => {
    wrapper.classList.remove("el-mk-on", "el-mk-hop");
    bubble.style.removeProperty("transform");
  }, 2300);
}

document.querySelectorAll("[data-el-mk]").forEach((wrapper) => {
  const svgMarkup = mascotSvgs[wrapper.dataset.elMk];
  if (!svgMarkup) return;
  wrapper.innerHTML = `<div class="el-mk-bub"></div>${svgMarkup}`;
  wrapper.addEventListener("click", () => speakMascot(wrapper));
});

if (!reducedMotion.matches) {
  document.querySelectorAll("[data-el-mk-auto]").forEach((autoMascotGroup) => {
    const mascots = Array.from(autoMascotGroup.querySelectorAll("[data-el-mk]"));
    let mascotTurn = 0;
    window.setInterval(() => {
      const ownerSlide = autoMascotGroup.closest(".s");
      if (ownerSlide && !ownerSlide.classList.contains("on")) return;
      if (mascots.length === 0) return;
      speakMascot(mascots[mascotTurn % mascots.length]);
      mascotTurn += 1;
    }, 2600);
  });
}

const thanksMaskotSvg = "<svg viewBox=\"0 0 130 140\" role=\"img\" aria-label=\"Maskot menyapa\"><polygon points=\"20,20 50,40 24,54\" fill=\"#E8590C\"/><polygon points=\"110,20 80,40 106,54\" fill=\"#E8590C\"/><circle cx=\"65\" cy=\"82\" r=\"44\" fill=\"#FF7A3D\"/><circle cx=\"17\" cy=\"88\" r=\"10\" fill=\"#FF7A3D\"/><circle class=\"el-arm\" cx=\"113\" cy=\"88\" r=\"10\" fill=\"#FF7A3D\"/><g class=\"el-eyes\"><circle cx=\"49\" cy=\"74\" r=\"12\" fill=\"#fff\"/><circle cx=\"81\" cy=\"74\" r=\"12\" fill=\"#fff\"/><circle cx=\"50\" cy=\"75\" r=\"5.5\" fill=\"#1B2540\"/><circle cx=\"82\" cy=\"75\" r=\"5.5\" fill=\"#1B2540\"/></g><path d=\"M53 98 Q65 107 77 98\" stroke=\"#1B2540\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"/><rect x=\"46\" y=\"122\" width=\"15\" height=\"10\" rx=\"5\" fill=\"#E8590C\"/><rect x=\"69\" y=\"122\" width=\"15\" height=\"10\" rx=\"5\" fill=\"#E8590C\"/></svg>";
document.querySelectorAll("[data-el-maskot]").forEach((element) => {
  element.innerHTML = thanksMaskotSvg;
});

const thanksHeading = document.getElementById("el-tk");
const thanksStage = document.getElementById("el-th");
if (thanksHeading) {
  "TERIMA KASIH".split("").forEach((character, index) => {
    const letter = document.createElement("span");
    letter.textContent = character === " " ? "\u00A0" : character;
    letter.style.animationDelay = `${(index * 0.12).toFixed(2)}s`;
    thanksHeading.appendChild(letter);
  });
}
if (thanksStage) {
  const bubbleColors = ["#3d63dd", "#ff7b3a", "#e7ecfa"];
  for (let index = 0; index < 16; index += 1) {
    const bubble = document.createElement("i");
    bubble.className = "el-bb";
    const size = 8 + ((index * 7) % 16);
    bubble.style.setProperty("--el-l", `${((index * 6.4 + 3) % 96).toFixed(1)}%`);
    bubble.style.setProperty("--el-s", `${size}px`);
    bubble.style.setProperty("--el-c", bubbleColors[index % 3]);
    bubble.style.setProperty("--el-r", index % 2 ? "50%" : "4px");
    bubble.style.setProperty("--el-d", `-${((index * 0.9) % 6).toFixed(1)}s`);
    thanksStage.appendChild(bubble);
  }
}

const initialHash = window.location.hash.match(/^#s(\d+)$/);
const initialSlide = initialHash ? Number(initialHash[1]) - 1 : 0;
goToSlide(initialSlide);
