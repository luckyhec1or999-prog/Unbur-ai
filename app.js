const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const emptyState = document.getElementById("emptyState");
const imageStatus = document.getElementById("imageStatus");
const video = document.getElementById("videoPreview");
const videoControls = document.getElementById("videoControls");
const videoSeek = document.getElementById("videoSeek");
const videoTime = document.getElementById("videoTime");

const brightness = document.getElementById("brightness");
const contrast = document.getElementById("contrast");
const sharpness = document.getElementById("sharpness");
const brightnessValue = document.getElementById("brightnessValue");
const contrastValue = document.getElementById("contrastValue");
const sharpnessValue = document.getElementById("sharpnessValue");

const resetButton = document.getElementById("reset");
const downloadButton = document.getElementById("download");
const readTextButton = document.getElementById("readText");
const copyTextButton = document.getElementById("copyText");
const ocrStatus = document.getElementById("ocrStatus");
const ocrOutput = document.getElementById("ocrOutput");

let sourceImage = null;
let objectUrl = null;
let hasImage = false;

function setEnabled(enabled) {
  resetButton.disabled = !enabled;
  downloadButton.disabled = !enabled;
  readTextButton.disabled = !enabled;
  hasImage = enabled;
}

function fitCanvas(width, height) {
  const maxSide = 1800;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
}

function drawSource() {
  if (!sourceImage) return;
  fitCanvas(sourceImage.naturalWidth || sourceImage.videoWidth, sourceImage.naturalHeight || sourceImage.videoHeight);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(sourceImage, 0, 0, canvas.width, canvas.height);
  applyAdjustments();
  emptyState.classList.add("hidden");
  imageStatus.textContent = "Image ready";
  setEnabled(true);
}

function applyAdjustments() {
  if (!sourceImage) return;
  const b = Number(brightness.value);
  const c = Number(contrast.value);
  const amount = Number(sharpness.value);
  brightnessValue.value = `${b}%`;
  contrastValue.value = `${c}%`;
  sharpnessValue.value = amount.toFixed(2).replace(/\.?0+$/, "");

  // Redraw original source before applying each adjustment, preventing cumulative degradation.
  ctx.filter = `brightness(${b}%) contrast(${c}%)`;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(sourceImage, 0, 0, canvas.width, canvas.height);
  ctx.filter = "none";

  if (amount > 0) sharpenCanvas(amount);
}

function sharpenCanvas(amount) {
  const w = canvas.width, h = canvas.height;
  if (w * h > 1800000) return; // Keep processing manageable on phones.
  const imageData = ctx.getImageData(0, 0, w, h);
  const src = imageData.data;
  const output = new Uint8ClampedArray(src);
  const strength = amount;
  // Mild 3x3 unsharp-style kernel.
  const kernel = [0, -strength, 0, -strength, 1 + 4 * strength, -strength, 0, -strength, 0];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        let sum = 0, k = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const p = ((y + ky) * w + (x + kx)) * 4 + channel;
            sum += src[p] * kernel[k++];
          }
        }
        output[i + channel] = Math.max(0, Math.min(255, sum));
      }
    }
  }
  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
}

function loadImage(file) {
  const img = new Image();
  img.onload = () => {
    sourceImage = img;
    video.classList.add("hidden");
    videoControls.classList.add("hidden");
    drawSource();
    URL.revokeObjectURL(objectUrl);
  };
  img.onerror = () => {
    imageStatus.textContent = "Could not open this image";
    setEnabled(false);
  };
  objectUrl = URL.createObjectURL(file);
  img.src = objectUrl;
}

function loadVideo(file) {
  sourceImage = null;
  video.src = objectUrl;
  video.classList.remove("hidden");
  videoControls.classList.remove("hidden");
  video.onloadedmetadata = () => {
    videoSeek.max = video.duration || 100;
    videoSeek.value = 0;
    video.currentTime = 0;
    updateVideoTime();
  };
  video.ontimeupdate = updateVideoTime;
  video.onseeked = () => {
    imageStatus.textContent = "Video loaded — choose a frame";
  };
  setEnabled(false);
  imageStatus.textContent = "Video ready — move the slider to a frame";
}

function updateVideoTime() {
  if (!Number.isFinite(video.duration)) return;
  videoSeek.value = video.currentTime;
  const seconds = Math.floor(video.currentTime);
  videoTime.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  fileName.textContent = file.name;
  ocrOutput.value = "";
  ocrStatus.textContent = "Text reading has not started.";
  if (file.type.startsWith("video/")) loadVideo(file);
  else if (file.type.startsWith("image/")) loadImage(file);
  else imageStatus.textContent = "Please choose an image or video file.";
});

videoSeek.addEventListener("input", () => {
  video.currentTime = Number(videoSeek.value);
  updateVideoTime();
});

document.getElementById("captureFrame").addEventListener("click", () => {
  if (!video.videoWidth) return;
  sourceImage = video;
  drawSource();
  imageStatus.textContent = "Video frame captured";
});

[brightness, contrast, sharpness].forEach(input => {
  input.addEventListener("input", applyAdjustments);
});

resetButton.addEventListener("click", () => {
  brightness.value = 100;
  contrast.value = 100;
  sharpness.value = 0;
  applyAdjustments();
});

downloadButton.addEventListener("click", () => {
  if (!hasImage) return;
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "unblur-ai-enhanced.png";
    a.click();
    URL.revokeObjectURL(url);
  }, "image/png");
});

readTextButton.addEventListener("click", async () => {
  if (!hasImage) return;
  if (!window.Tesseract) {
    ocrStatus.textContent = "OCR library did not load. Check your internet connection and refresh.";
    return;
  }
  readTextButton.disabled = true;
  copyTextButton.disabled = true;
  ocrOutput.value = "";
  ocrStatus.textContent = "Reading text… this may take a little while.";
  try {
    const result = await Tesseract.recognize(canvas, "eng", {
      logger: message => {
        if (message.status === "recognizing text") {
          ocrStatus.textContent = `Reading text… ${Math.round((message.progress || 0) * 100)}%`;
        }
      }
    });
    ocrOutput.value = result.data.text.trim() || "No readable text found.";
    ocrStatus.textContent = "Finished. Check the result carefully — OCR can make mistakes.";
    copyTextButton.disabled = !result.data.text.trim();
  } catch (error) {
    console.error(error);
    ocrStatus.textContent = "Text reading failed. Try a clearer image or refresh the page.";
  } finally {
    readTextButton.disabled = false;
  }
});

copyTextButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(ocrOutput.value);
    copyTextButton.textContent = "Copied!";
    setTimeout(() => copyTextButton.textContent = "Copy recognised text", 1500);
  } catch {
    ocrStatus.textContent = "Copy was blocked by the browser. Select the text and copy it manually.";
  }
});
