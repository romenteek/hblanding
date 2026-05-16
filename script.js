const drinkGrid = document.querySelector("#drinkGrid");
const drinkInput = document.querySelector("#drinkInput");
const drinkForm = document.querySelector("#drinkForm");
const formStatus = document.querySelector("#formStatus");
const revealItems = document.querySelectorAll(".reveal");
const canvas = document.querySelector("#confettiCanvas");
const ctx = canvas.getContext("2d");

// Replace with your deployed Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzGGuoODClx_T1JW8HrX0vau95aXscgpFcIdPcFqq14XBOgjN36MCEouQtHlCUDVl5P/exec";

let confetti = [];
let confettiFrame = null;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resizeCanvas() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function launchConfetti(count = 90) {
  if (prefersReducedMotion) return;

  const colors = ["#ffd58a", "#ff9f43", "#f05a2a", "#7bd3b1", "#fff8f1"];
  confetti = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * 120,
    size: 5 + Math.random() * 8,
    speed: 1.7 + Math.random() * 3.2,
    drift: -1.2 + Math.random() * 2.4,
    rotation: Math.random() * 360,
    spin: -7 + Math.random() * 14,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0,
    ttl: 170 + Math.random() * 80,
  }));

  if (!confettiFrame) {
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  confetti = confetti.filter((piece) => piece.life < piece.ttl);

  confetti.forEach((piece) => {
    piece.life += 1;
    piece.y += piece.speed;
    piece.x += piece.drift + Math.sin(piece.life / 13) * 0.7;
    piece.rotation += piece.spin;

    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate((piece.rotation * Math.PI) / 180);
    ctx.fillStyle = piece.color;
    ctx.globalAlpha = Math.max(0, 1 - piece.life / piece.ttl);
    ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.55);
    ctx.restore();
  });

  if (confetti.length) {
    confettiFrame = requestAnimationFrame(animateConfetti);
  } else {
    confettiFrame = null;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function setSelectedDrink(button) {
  const drink = button.dataset.drink;
  document.querySelectorAll(".drink-option").forEach((option) => {
    option.classList.toggle("is-selected", option === button);
    option.setAttribute("aria-pressed", String(option === button));
  });
  drinkInput.value = drink;
}

drinkGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".drink-option");
  if (!button) return;
  setSelectedDrink(button);
});

drinkForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = drinkForm.elements.name.value.trim();
  const selectedDrink = drinkInput.value.trim();
  const comment = drinkForm.elements.comment.value.trim();
  const submission = {
    name,
    drink: selectedDrink,
    comment,
    submittedAt: new Date().toISOString(),
  };

  if (!name || !selectedDrink) {
    formStatus.textContent = "Добавь имя и выбери напиток.";
    return;
  }

  formStatus.textContent = "Отправляю ответ...";

  submitResponse(submission)
    .then(() => {
      saveSubmission(submission);
      resetDrinkForm();
      formStatus.textContent = "Спасибо! Ответ успешно отправлен 🎉";
      launchConfetti(120);
    })
    .catch(() => {
      formStatus.textContent = "Не удалось отправить ответ. Попробуйте позже.";
    });
});

function saveSubmission(submission) {
  const stored = JSON.parse(localStorage.getItem("romanBirthdaySubmissions") || "[]");
  stored.push(submission);
  localStorage.setItem("romanBirthdaySubmissions", JSON.stringify(stored));
}

function resetDrinkForm() {
  drinkForm.reset();
  document.querySelectorAll(".drink-option").forEach((option) => {
    option.classList.remove("is-selected");
    option.setAttribute("aria-pressed", "false");
  });
}

async function submitResponse(submission) {
  const response = await fetch(GOOGLE_SCRIPT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify({
      name: submission.name,
      drink: submission.drink,
      comment: submission.comment,
      submittedAt: submission.submittedAt,
    }),
  });

  if (!response.ok) {
    throw new Error("Google Apps Script submission failed");
  }

  return response.text();
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.02 }
);

revealItems.forEach((item) => observer.observe(item));

document.querySelectorAll(".drink-option").forEach((option) => {
  option.setAttribute("aria-pressed", "false");
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.setTimeout(() => launchConfetti(54), 650);
