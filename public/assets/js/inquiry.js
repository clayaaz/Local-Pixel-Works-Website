const $ = (s) => document.querySelector(s),
  dialog = $("dialog"),
  form = $("form"),
  files = [],
  offline = location.protocol === "file:" || !document.querySelector("meta[name=receiver]"),
  submit = $("#submit");
$("#menu").onclick = (e) =>
  e.target.setAttribute("aria-expanded", $("nav").classList.toggle("show"));
$("nav").onclick = () => {
  $("nav").classList.remove("show");
  $("#menu").setAttribute("aria-expanded", false);
};
function closeDialog() {
  if (dialog.classList.contains("leaving")) return;
  dialog.classList.add("leaving");
  setTimeout(
    () => {
      dialog.close();
      dialog.classList.remove("leaving");
    },
    matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180,
  );
}
$("#close").onclick = closeDialog;
dialog.oncancel = (e) => {
  e.preventDefault();
  closeDialog();
};
document.querySelectorAll("[data-quote]").forEach(
  (el) =>
    (el.onclick = () => {
      form.hidden = false;
      $("#done").hidden = true;
      $("#status").textContent = "";
      form.elements.plan.value = el.dataset.quote || "Help me choose";
      dialog.showModal();
      dialog.scrollTop = 0;
    }),
);

// Keep previously selected files when the visitor reopens the file picker.
function renderFiles() {
  $("#files").replaceChildren();
  files.forEach((file, i) => {
    const row = document.createElement("div"),
      btn = document.createElement("button");
    row.textContent = file.name;
    btn.type = "button";
    btn.textContent = "Remove";
    btn.onclick = () => {
      files.splice(i, 1);
      renderFiles();
    };
    row.append(btn);
    $("#files").append(row);
  });
}
const types = /\.(pdf|docx|png|jpe?g|webp|txt)$/i;
$("#upload").onchange = (e) => {
  let all = files.concat([...e.target.files]);
  e.target.value = "";
  if (
    all.length > 5 ||
    all.reduce((n, f) => n + f.size, 0) > 10485760 ||
    all.some((f) => !types.test(f.name) || !f.size)
  ) {
    $("#status").textContent =
      "Selection not added. Check file types, empty files and size limits.";
    return;
  }
  files.splice(0, files.length, ...all);
  $("#status").textContent = "";
  renderFiles();
};
const encodeAttachment = async (blob) =>
  (
    await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    })
  ).split(",")[1];

// Offline fallback. Build an email draft with the selected attachments.
function downloadEmailDraft(fields, attachments) {
  const wrap = (s) => s.match(/.{1,76}/g).join("\r\n"),
    boundary = "lpw-" + Date.now(),
    lines = [
      "X-Unsent: 1",
      "To: brandonmiller@localpixelworks.com",
      "Subject: Website inquiry - " + fields.plan,
      "MIME-Version: 1.0",
      'Content-Type: multipart/mixed; boundary="' + boundary + '"',
      "",
      "--" + boundary,
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrap(
        btoa(
          unescape(
            encodeURIComponent(
              Object.entries(fields)
                .map(([k, v]) => k + " = " + v)
                .join("\r\n\r\n"),
            ),
          ),
        ),
      ),
    ];
  attachments.forEach((f) =>
    lines.push(
      "--" + boundary,
      "Content-Type: application/octet-stream",
      'Content-Disposition: attachment; filename="' +
        f.name.replace(/[^a-z0-9_.-]/gi, "_") +
        '"',
      "Content-Transfer-Encoding: base64",
      "",
      wrap(f.data),
    ),
  );
  lines.push("--" + boundary + "--", "");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "message/rfc822" }));
  a.download = "LPW-inquiry.eml";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function configureSubmitButton() {
  submit.textContent = offline ? "Download email draft" : "Send request";
  $("#help").textContent = offline
    ? "Download the draft with your files, then open it in a compatible email app and send it to brandonmiller@localpixelworks.com. Nothing is sent automatically."
    : "Your request and attachments will be emailed to brandonmiller@localpixelworks.com.";
}
configureSubmitButton();

// Send only after the visitor submits the complete form.
form.onsubmit = async (e) => {
  e.preventDefault();
  submit.disabled = true;
  $("#status").textContent = "";
  try {
    const fields = Object.fromEntries(new FormData(form));
    if (Object.values(fields).some((v) => !v.trim()))
      throw Error("Please complete all required fields.");
    const attachments = await Promise.all(
      files.map(async (f) => ({ name: f.name, data: await encodeAttachment(f) })),
    );
    if (offline) {
      downloadEmailDraft(fields, attachments);
      $("#status").textContent = "Draft prepared. No request was sent.";
      return;
    }
    const res = await fetch("/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields, docs: attachments }),
    });
    if (!res.ok)
      throw Error(
        res.status === 400
          ? "Check your email, phone number and attachments."
          : "Unable to confirm sending. You can email brandonmiller@localpixelworks.com directly.",
      );
    const result = await res.json();
    if (!result.id) throw Error();
    form.hidden = true;
    $("#done").hidden = false;
    $("#receipt").textContent = "Reference " + result.id;
    form.reset();
    files.length = 0;
    renderFiles();
  } catch (err) {
    $("#status").textContent =
      err.message || "Unable to confirm receipt. Please try again.";
  } finally {
    submit.disabled = false;
  }
};
