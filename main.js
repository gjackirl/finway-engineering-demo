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

})();
