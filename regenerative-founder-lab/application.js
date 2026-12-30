(() => {
  const form = document.getElementById("reset-application");
  const confirmation = document.getElementById("reset-confirmation");
  const status = form.querySelector(".reset-form-status");
  const error = form.querySelector(".reset-form-error");
  const submit = form.querySelector('button[type="submit"]');

  const submitLabel = submit.querySelector(".reset-submit-label");

  const idleLabel = submitLabel.textContent;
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
    } catch {
      status.textContent = "";
      error.textContent = "We couldn’t confirm receipt. Check your connection and try again.";
    } finally {
      submit.disabled = false;
      submitLabel.textContent = idleLabel;
    }
  });
})();
