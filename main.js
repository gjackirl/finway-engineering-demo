/**
 * main.js — shared JS for Finway marketing site
 *
 * Features:
 *  - Theme switch (dark / light) with localStorage persistence
 *  - Mobile nav toggle (hamburger menu)
 *  - FAQ accordion (expand/collapse)
 *  - Pricing toggle (annual ↔ monthly billing)
 */

(function () {
  "use strict";

  /* ── Theme switch (dark / light) ─────────────────────────────────────────── */

  var THEME_KEY = "finway-theme";
  var html      = document.documentElement;

  function getPreferredTheme() {
    var saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      html.setAttribute("data-theme", "dark");
    } else {
      html.removeAttribute("data-theme");
    }
    // Update aria-label and title on every toggle button
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      var label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
    // Update the visible label inside the mobile toggle button
    var mobileLabel = document.querySelector(".nav__mobile-theme-label");
    if (mobileLabel) {
      mobileLabel.textContent = theme === "dark" ? "Dark" : "Light";
    }
  }

  function toggleTheme() {
    var current = html.getAttribute("data-theme") === "dark" ? "dark" : "light";
    var next = current === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }

  // Apply theme on load (the inline <head> script already set the attribute to
  // avoid a flash; this call keeps aria-labels and labels in sync).
  applyTheme(getPreferredTheme());

  // Wire every toggle button on the page
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", toggleTheme);
  });

  // Respond to OS-level theme change when the visitor has not stored a preference
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    if (!localStorage.getItem(THEME_KEY)) {
      applyTheme(e.matches ? "dark" : "light");
    }
  });

  /* ── Mobile navigation ──────────────────────────────────────────────────── */

  const burger     = document.querySelector(".nav__burger");
  const mobileMenu = document.querySelector(".nav__mobile-menu");

  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      const isOpen = mobileMenu.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(isOpen));
      // Animate bars to X when open
      const bars = burger.querySelectorAll(".nav__burger-bar");
      if (isOpen) {
        bars[0].style.transform = "translateY(7px) rotate(45deg)";
        bars[1].style.opacity   = "0";
        bars[2].style.transform = "translateY(-7px) rotate(-45deg)";
      } else {
        bars[0].style.transform = "";
        bars[1].style.opacity   = "";
        bars[2].style.transform = "";
      }
    });

    // Close on ESC
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        burger.click();
        burger.focus();
      }
    });
  }

  /* ── FAQ accordion ──────────────────────────────────────────────────────── */

  // All FAQ items start collapsed (no .is-open class).
  // Clicking the question button toggles the item open/closed.

  document.querySelectorAll(".faq__question").forEach(function (btn) {
    btn.setAttribute("aria-expanded", "false");

    btn.addEventListener("click", function () {
      const item     = btn.closest(".faq__item");
      const isOpen   = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));

      // Optional: close others for a true accordion
      // (comment out the block below to allow multiple open at once)
      document.querySelectorAll(".faq__item.is-open").forEach(function (other) {
        if (other !== item) {
          other.classList.remove("is-open");
          other.querySelector(".faq__question").setAttribute("aria-expanded", "false");
        }
      });
    });
  });

  /* ── Pricing toggle (annual / monthly) ──────────────────────────────────── */

  const toggle         = document.getElementById("billing-toggle");
  const annualPrices   = document.querySelectorAll("[data-price-annual]");
  const monthlyPrices  = document.querySelectorAll("[data-price-monthly]");
  const annualLabel    = document.getElementById("label-annual");
  const monthlyLabel   = document.getElementById("label-monthly");

  if (toggle) {
    // Show annual prices by default (toggle unchecked = annual)
    function updatePricing() {
      const isMonthly = toggle.checked;

      annualPrices.forEach(function (el) {
        el.style.display = isMonthly ? "none" : "";
      });
      monthlyPrices.forEach(function (el) {
        el.style.display = isMonthly ? "" : "none";
      });

      if (annualLabel && monthlyLabel) {
        annualLabel.classList.toggle("toggle-label--active",  !isMonthly);
        monthlyLabel.classList.toggle("toggle-label--active",  isMonthly);
      }
    }

    toggle.addEventListener("change", updatePricing);
    updatePricing(); // initialise on page load
  }

  /* ── Plan finder ────────────────────────────────────────────────────────── */

  /*
   * Plan rules (from Product & Pricing Guide, never edited here):
   *
   *  Enterprise : seats >= 50
   *  Growth     : needs Workflows OR integrations > 3
   *  Starter    : everything else
   *
   * Prices:
   *  Starter    $24 / seat / month (annual)  |  $29 / seat / month (monthly)
   *  Growth     $59 / seat / month (annual)  |  $69 / seat / month (monthly)
   *  Enterprise Custom — contact Sales
   */

  var planFinderForm   = document.getElementById("plan-finder-form");
  var planFinderResult = document.getElementById("plan-finder-result");

  if (planFinderForm && planFinderResult) {

    var seatsInput        = document.getElementById("pf-seats");
    var seatsErr          = document.getElementById("pf-seats-err");
    var resultName        = document.getElementById("pf-result-name");
    var resultPrice       = document.getElementById("pf-result-price");
    var resultReason      = document.getElementById("pf-result-reason");
    var resultCta         = document.getElementById("pf-result-cta");
    var integrationsSelect = planFinderForm.querySelector("#pf-integrations");

    planFinderForm.addEventListener("submit", function (e) {
      e.preventDefault();

      /* ── Validate seat count ── */
      var seatsRaw = seatsInput.value.trim();
      var seats    = parseInt(seatsRaw, 10);

      seatsErr.textContent = "";
      seatsInput.removeAttribute("aria-invalid");

      if (!seatsRaw || isNaN(seats) || seats < 1 || seatsRaw !== String(seats)) {
        seatsErr.textContent = "Please enter a whole number of 1 or more.";
        seatsInput.setAttribute("aria-invalid", "true");
        seatsInput.focus();
        return;
      }

      /* ── Validate Workflows radio ── */
      var workflowsChecked = planFinderForm.querySelector('input[name="workflows"]:checked');
      if (!workflowsChecked) {
        // Focus the first radio so the user knows where to look
        var firstRadio = planFinderForm.querySelector('input[name="workflows"]');
        if (firstRadio) { firstRadio.focus(); }
        return;
      }
      var needsWorkflows = workflowsChecked.value === "yes";

      /* ── Validate integration count ── */
      var integrationsValue = integrationsSelect.value;
      if (!integrationsValue) {
        integrationsSelect.focus();
        return;
      }
      var needsMoreThan3 = integrationsValue === "4+";

      /* ── Apply plan rules ── */
      var plan, price, reason, ctaText, ctaHref;

      if (seats >= 50) {
        plan     = "Enterprise";
        price    = "Custom pricing — contact Sales";
        reason   = "Enterprise is designed for organisations with 50 or more seats. It includes everything in Growth plus SSO and SCIM provisioning, an audit log, data residency, custom reporting and a dedicated success manager. Pricing is agreed annually through Sales.";
        ctaText  = "Talk to Sales";
        ctaHref  = "mailto:sales@finway.example";
      } else if (needsWorkflows || needsMoreThan3) {
        plan     = "Growth";
        price    = "$59 per seat / month (billed annually) · $69 billed monthly";
        var reasons = [];
        if (needsWorkflows) { reasons.push("Workflows (no-code automation for routing, escalation and follow-ups) is included from Growth onwards"); }
        if (needsMoreThan3) { reasons.push("Growth includes unlimited integrations and API access — Starter is capped at 3"); }
        reason   = reasons.join(". ") + ". Growth also adds full Insights dashboards and a 14-day free trial is available.";
        ctaText  = "Start free trial";
        ctaHref  = "#contact";
      } else {
        plan     = "Starter";
        price    = "$24 per seat / month (billed annually) · $29 billed monthly";
        reason   = "Starter includes Shared Inbox, Help Centre, standard reports and up to 3 integrations — everything you need to get started. You can upgrade to Growth at any time and changes take effect immediately with pro-rating.";
        ctaText  = "Start free trial";
        ctaHref  = "#contact";
      }

      /* ── Render result ── */
      resultName.textContent   = plan;
      resultPrice.textContent  = price;
      resultReason.textContent = reason;
      resultCta.textContent    = ctaText;
      resultCta.href           = ctaHref;

      planFinderResult.hidden = false;

      // Move focus to result panel so screen-reader users hear the outcome
      planFinderResult.setAttribute("tabindex", "-1");
      planFinderResult.focus();
    });
  }

})();
