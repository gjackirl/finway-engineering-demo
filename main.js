/**
 * main.js — shared JS for Finway marketing site
 *
 * Features:
 *  - Mobile nav toggle (hamburger menu)
 *  - FAQ accordion (expand/collapse)
 *  - Pricing toggle (annual ↔ monthly billing)
 */

(function () {
  "use strict";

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
