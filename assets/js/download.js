(() => {
  const buttons = [...document.querySelectorAll("[data-assemble-download]")];
  const status = document.getElementById("downloadStatus");
  const progress = document.getElementById("downloadProgress");
  const parts = ["001", "002", "003"].map(part => `assets/download/Tournament-Site-Builder.zip.${part}`);
  const finalName = "Tournament-Site-Builder.zip";

  async function assembleDownload() {
    buttons.forEach(button => button.setAttribute("aria-disabled", "true"));
    buttons.forEach(button => button.classList.add("is-loading"));
    if (progress) { progress.hidden = false; progress.value = 0; }
    if (status) status.textContent = "Preparing the download…";
    try {
      const buffers = [];
      for (let index = 0; index < parts.length; index += 1) {
        if (status) status.textContent = `Loading package part ${index + 1} of ${parts.length}…`;
        const response = await fetch(parts[index], { cache: "no-store" });
        if (!response.ok) throw new Error(`Package part ${index + 1} could not be loaded (HTTP ${response.status}).`);
        buffers.push(await response.arrayBuffer());
        if (progress) progress.value = Math.round(((index + 1) / parts.length) * 100);
      }
      const zip = new Blob(buffers, { type: "application/zip" });
      const url = URL.createObjectURL(zip);
      const link = document.createElement("a");
      link.href = url; link.download = finalName;
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      if (status) status.textContent = "Your ZIP download has started.";
    } catch (error) {
      console.error(error);
      if (status) status.textContent = `${error.message} Upload all three ZIP parts to the repository, then try again.`;
    } finally {
      buttons.forEach(button => button.removeAttribute("aria-disabled"));
      buttons.forEach(button => button.classList.remove("is-loading"));
      if (progress) window.setTimeout(() => { progress.hidden = true; }, 1_200);
    }
  }
  buttons.forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    if (button.getAttribute("aria-disabled") === "true") return;
    assembleDownload();
  }));
})();
