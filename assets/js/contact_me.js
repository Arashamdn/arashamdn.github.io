// Prepare the email locally. The visitor reviews and sends it in their email app.
(() => {
  const draft = document.getElementById("email-draft");
  if (!draft) return;

  const link = document.getElementById("draft-link");
  const recipient = link.getAttribute("href");
  const subject = document.getElementById("draft-subject");
  const message = document.getElementById("draft-message");

  function updateLink() {
    const body = message.value.replace(/\r?\n/g, "\r\n");
    link.href = recipient + "?subject=" + encodeURIComponent(subject.value) +
      "&body=" + encodeURIComponent(body);
  }

  draft.addEventListener("input", updateLink);
  window.addEventListener("pageshow", updateLink);
  draft.hidden = false;
})();
