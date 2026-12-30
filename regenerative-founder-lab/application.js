(() => {
  const form = document.getElementById("reset-application");
  const confirmation = document.getElementById("reset-confirmation");
  const status = form.querySelector(".reset-form-status");
  const error = form.querySelector(".reset-form-error");
  const submit = form.querySelector('button[type="submit"]');

  const submitLabel = submit.querySelector(".reset-submit-label");

  const idleLabel = submitLabel.textContent;
  const params = new URLSearchParams(location.search);
  for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
    form.elements[key].value = (params.get(key) || "").slice(0, 120);
  }
  if (document.referrer) {
    form.elements.referrer_host.value = new URL(document.referrer).hostname;
  }

  const track = (name) => {
    const cohort = form.dataset.cohort || "founder_reset";
    const event = "rickbroider_" + cohort + "_" + name;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event });
    if (typeof window.gtag === "function") window.gtag("event", event);
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-reset-track]");
    if (link) track(link.dataset.resetTrack);
    const sessionOption = event.target.closest("[data-session-option]");
    if (sessionOption && form.elements.session_option) {
      form.elements.session_option.value = sessionOption.dataset.sessionOption;
    }
  });
  form.addEventListener("focusin", () => track("application_start"), { once: true });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    submitLabel.textContent = "Sending…";
    status.textContent = "Sending…";
    error.textContent = "";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        status.textContent = "";
        error.textContent = response.status === 429
          ? "The form is busy. Wait a moment and try again."
          : "Your submission could not be sent. Check your details and try again.";
        return;
      }
      form.reset();
      form.hidden = true;
      confirmation.hidden = false;
      confirmation.focus();
      track("application_complete");
    } catch {
      status.textContent = "";
      error.textContent = "We couldn’t confirm receipt. Check your connection and try again.";
    } finally {
      submit.disabled = false;
      submitLabel.textContent = idleLabel;
    }
  });
})();
