async function loadPairLink() {
  const pairImage = document.getElementById("pair-qr");
  const pairLink = document.getElementById("pair-link");

  try {
    const response = await fetch("/api/pair");
    const payload = await response.json();

    pairImage.src = payload.qrCodeDataUrl;
    pairLink.href = payload.link;
    pairLink.textContent = payload.link;
  } catch {
    pairLink.textContent = "Unable to load pairing link.";
  }
}

loadPairLink();
