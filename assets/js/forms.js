/* CodeEvals enquiry and expert application forms.

   Each <form data-form> can set data-endpoint to a URL that accepts a JSON POST
   (for example an AWS Lambda function URL behind API Gateway, or a form service).
   Until an endpoint is configured, the form opens the visitor's email app with
   the details filled in, addressed to data-mailto.

   If the endpoint is on another domain, add it to connect-src in
   nginx/security-headers.conf, or the browser will block the request. */
(() => {
  const forms = document.querySelectorAll("form[data-form]");
  if (!forms.length) return;

  // Pre-select the enquiry type from ?type=... (e.g. contact.html?type=academy)
  const params = new URLSearchParams(window.location.search);
  const type = params.get("type");
  if (type) {
    const sel = document.querySelector('select[name="enquiry_type"]');
    if (sel && [...sel.options].some((o) => o.value === type)) sel.value = type;
  }

  forms.forEach((form) => {
    const result = form.querySelector(".form-result");
    const show = (kind, msg) => {
      if (!result) return;
      result.className = "form-result " + kind;
      result.textContent = msg;
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // Honeypot: real visitors never fill this hidden field
      const trap = form.querySelector('input[name="website"]');
      if (trap && trap.value) return;

      const data = Object.fromEntries(new FormData(form).entries());
      delete data.website;
      data.form = form.dataset.form;
      data.page = window.location.pathname;

      const endpoint = (form.dataset.endpoint || "").trim();
      const button = form.querySelector('button[type="submit"]');

      if (endpoint) {
        try {
          if (button) button.disabled = true;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          show("ok", form.dataset.success || "Thank you. We'll be in touch within two working days.");
        } catch (err) {
          show("err", "Sorry, something went wrong. Please email us at " + (form.dataset.mailto || "contact@codeevals.ai") + ".");
        } finally {
          if (button) button.disabled = false;
        }
        return;
      }

      // Fallback: open the visitor's email app with the details filled in
      const labels = {};
      form.querySelectorAll("[name]").forEach((el) => {
        const lab = form.querySelector(`label[for="${el.id}"]`);
        if (lab) labels[el.name] = lab.childNodes[0].textContent.trim();
      });
      const lines = Object.entries(data)
        .filter(([k, v]) => v && !["form", "page", "consent"].includes(k))
        .map(([k, v]) => `${labels[k] || k}: ${v}`);
      const subject = form.dataset.subject || "CodeEvals enquiry";
      const href =
        "mailto:" + (form.dataset.mailto || "contact@codeevals.ai") +
        "?subject=" + encodeURIComponent(subject + (data.company ? " – " + data.company : "")) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      window.location.href = href;
      show("ok", "Your email app should open with your details filled in. Just press send.");
    });
  });
})();
