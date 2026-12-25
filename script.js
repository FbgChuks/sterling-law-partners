(function () {
  "use strict";

  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4200);
  }

  /* Mobile menu */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("mainnav");
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  /* Animated counters */
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1300, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  } else {
    counters.forEach(animateCount);
  }

  /* Practice accordion (one open at a time) */
  var practiceItems = document.querySelectorAll(".practice-item");
  practiceItems.forEach(function (item) {
    var btn = item.querySelector(".practice-btn");
    btn.addEventListener("click", function () {
      var wasOpen = item.classList.contains("open");
      practiceItems.forEach(function (i) {
        i.classList.remove("open");
        i.querySelector(".practice-btn").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var btn = item.querySelector(".faq-btn");
    btn.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* Insights reader */
  var briefings = {
    shareholder: {
      meta: "Corporate · December 2026 · Adaeze Sterling",
      title: "Before you sign: five clauses that decide who wins a shareholder dispute",
      body: [
        "Most shareholder disputes are won or lost long before anyone calls a lawyer, in clauses that looked like boilerplate on signing day. The first is deadlock: if two founders each hold 50 percent, your agreement must say what happens when they disagree, or the company simply stops.",
        "Next, look at exit. Drag-along and tag-along rights decide whether a majority can sell the company over a minority's objection, and whether the minority can join the sale on the same terms. Valuation on exit matters just as much: a formula agreed in calm times prevents an argument conducted through rival accountants.",
        "Finally, check reserved matters and information rights. A minority shareholder who cannot see the accounts or block a related-party transaction has very little protection in practice. We review these five areas in every shareholder agreement we draft, because they are where trust is tested."
      ]
    },
    land: {
      meta: "Real Estate · November 2026 · Tunde Bakare",
      title: "Buying land in Lagos: a title checklist that goes beyond the C of O",
      body: [
        "A Certificate of Occupancy is important, but it is not the whole story. Start with a search at the Lagos Lands Registry to confirm the registered owner, and check for mortgages, caveats or pending litigation against the title.",
        "Then verify the survey. The survey plan should be lodged with the Surveyor-General's office and the coordinates should match the land you are actually being shown. Committed acquisition, government excision and family land disputes have undone many purchases that looked clean on paper.",
        "Finally, go to the ground. Speak to neighbours, confirm who is in occupation, and make sure the seller can give vacant possession. Our conveyancing team runs this full checklist before any client pays a deposit."
      ]
    },
    guarantee: {
      meta: "Banking & Finance · October 2026 · Funmi Adeyemi",
      title: "Personal guarantees: what directors are really signing",
      body: [
        "When a bank lends to your company, it often asks directors to guarantee the facility personally. That guarantee can reach beyond the company into your home, savings and other assets, and it usually survives even if you resign as a director.",
        "Three protections are worth negotiating. First, a cap: a maximum amount rather than an unlimited obligation. Second, carve-outs for your family home where the bank will accept them. Third, a release trigger, so the guarantee falls away once the facility is repaid or refinanced.",
        "Never sign a guarantee at the bank counter without independent advice. A short review before signing can prevent years of personal exposure afterwards."
      ]
    }
  };
  var reader = document.getElementById("insightReader");
  document.querySelectorAll(".insight-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var b = briefings[btn.getAttribute("data-insight")];
      if (!b) return;
      document.getElementById("readerMeta").textContent = b.meta;
      document.getElementById("readerTitle").textContent = b.title;
      document.getElementById("readerBody").innerHTML = b.body.map(function (p) {
        return "<p>" + p + "</p>";
      }).join("");
      reader.hidden = false;
      reader.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
  document.getElementById("readerClose").addEventListener("click", function () {
    reader.hidden = true;
  });

  /* Partner request links pre-select the partner */
  var lawyerSelect = document.getElementById("lawyerSelect");
  document.querySelectorAll(".person-link").forEach(function (link) {
    link.addEventListener("click", function () {
      lawyerSelect.value = link.getAttribute("data-lawyer");
      showToast(link.getAttribute("data-lawyer") + " selected for your consultation.");
    });
  });

  /* Consultation form */
  var form = document.getElementById("consultForm");
  var errorBox = document.getElementById("formError");
  var successBox = document.getElementById("formSuccess");
  var dateInput = document.getElementById("dateInput");
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  dateInput.min = today.toISOString().split("T")[0];

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var name = String(data.get("name") || "").trim();
    var email = String(data.get("email") || "").trim();
    var phone = String(data.get("phone") || "").trim();
    var dateVal = String(data.get("date") || "");
    var message = String(data.get("message") || "").trim();
    var errors = [];

    if (name.length < 2) errors.push("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Please enter a valid email address.");
    if (phone.replace(/\D/g, "").length < 7) errors.push("Please enter a valid phone number.");
    if (!dateVal) {
      errors.push("Please choose a preferred date.");
    } else {
      var chosen = new Date(dateVal + "T00:00:00");
      if (chosen < today) errors.push("Your preferred date cannot be in the past.");
      if (chosen.getDay() === 0 || chosen.getDay() === 6) {
        errors.push("Our offices are closed at weekends. Please choose a weekday, or select a video call and we will confirm.");
      }
    }
    if (message.length < 10) errors.push("Please tell us briefly what the matter is about (at least a sentence).");
    if (!data.get("consent")) errors.push("Please confirm you understand this form does not create a lawyer–client relationship.");

    if (errors.length) {
      errorBox.innerHTML = errors.join("<br>");
      errorBox.hidden = false;
      successBox.hidden = true;
      errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    errorBox.hidden = true;

    var ref = "SC-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    var niceDate = new Date(dateVal + "T00:00:00").toLocaleDateString("en-GB", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    var lawyer = String(data.get("lawyer"));
    document.getElementById("successText").textContent =
      "Thank you, " + name.split(" ")[0] + ". Your " + String(data.get("area")) +
      " consultation request for " + niceDate + " (" + String(data.get("office")) + ")" +
      (lawyer !== "No preference" ? " with " + lawyer : "") +
      " has been noted. Reference " + ref + ". A partner will reply to " + email +
      " within one business day to confirm, after a conflict check.";
    successBox.hidden = false;
    showToast("Consultation request received. Reference " + ref + ".");
    form.querySelectorAll("input, textarea").forEach(function (f) {
      if (f.type !== "submit") f.value = "";
    });
    form.querySelector("[name=consent]").checked = false;
    successBox.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
