// Tahun otomatis di footer
document.getElementById("year").textContent = new Date().getFullYear();

// Toggle tema gelap/terang dengan persistensi
(function setupTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("themeToggle");
  const icon = btn.querySelector(".theme-icon");
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initial = saved || (prefersDark ? "dark" : "light");

  apply(initial);

  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    localStorage.setItem("theme", next);
  });

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    icon.textContent = theme === "dark" ? "☀️" : "🌙";
  }
})();

// Animasi reveal saat elemen masuk viewport
(function setupReveal() {
  const targets = document.querySelectorAll(
    ".section-title, .card, .skill, .quick-facts, .contact-form, .hero-text, .hero-art"
  );
  targets.forEach((el) => el.classList.add("reveal"));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  targets.forEach((el) => io.observe(el));
})();

// Smooth scroll untuk link internal (selain default)
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  });
});

// Form kontak (validasi + simulasi pengiriman)
(function setupContactForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const message = (data.get("message") || "").toString().trim();

    if (!name || !email || !message) {
      status.textContent = "Mohon lengkapi semua kolom.";
      status.className = "form-status error";
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      status.textContent = "Format email tidak valid.";
      status.className = "form-status error";
      return;
    }

    status.textContent = "Mengirim...";
    status.className = "form-status";
    setTimeout(() => {
      status.textContent = `Terima kasih, ${name}! Pesanmu sudah tercatat.`;
      status.className = "form-status success";
      form.reset();
    }, 700);
  });
})();
