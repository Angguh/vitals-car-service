// ======================================================
// VITAL'S CAR SERVICE / VTC AUTOWORKS
// FINAL STABLE SCRIPT.JS
// VERSION : FINAL PRODUCTION FIXED
// ======================================================

// ================= FORMAT RUPIAH =================

function formatRupiah(angka) {
  return Number(angka || 0).toLocaleString("id-ID");
}

// ================= GENERATE NOMOR DOKUMEN =================

function generateDocNo(tipe) {
  const d = new Date();

  const tahun = d.getFullYear();
  const tanggal = String(d.getDate()).padStart(2, "0");
  const bulan = String(d.getMonth() + 1).padStart(2, "0");

  const counterKey = `invoiceCounter_${tipe}`;

  let counter = localStorage.getItem(counterKey);

  if (!counter) {
    counter = 1;
  } else {
    counter = parseInt(counter) + 1;
  }

  localStorage.setItem(counterKey, counter);

  const nomor = String(counter).padStart(3, "0");

  return `VTC-${tipe}-${tahun}-${tanggal}-${bulan}-${nomor}`;
}

// ================= GLOBAL VARIABLE =================

let partsList = [];

let clientCanvas;
let clientCtx;
let isDrawing = false;

let isGeneratingPDF = false;

// ======================================================
// START APP
// ======================================================

document.addEventListener("DOMContentLoaded", function () {
  // ================= LOGIN SECURITY =================

  const password = prompt("Masukkan Password Admin");

  if (password === null) {
    location.reload();
  }

  if (password.trim() !== "admin") {
    document.body.innerHTML = `
      <div style="
        height:100vh;
        display:flex;
        justify-content:center;
        align-items:center;
        background:#111;
        color:white;
        flex-direction:column;
        font-family:sans-serif;
      ">
        <h1>ACCESS DENIED</h1>
        <p>Password Salah</p>
      </div>
    `;

    return;
  }

  // ================= AUTO DATE =================

  document.getElementById("inDate").value = new Date()
    .toISOString()
    .split("T")[0];

  // ================= INIT =================

  toggleMode();

  initClientSignaturePad();

  renderParts();
});

// ======================================================
// TOGGLE MODE
// ======================================================

function toggleMode() {
  const mode = document.getElementById("appMode").value;

  const currentNoDoc = document.getElementById("inNoDoc").value;

  // ELEMENT YANG AKAN DIUBAH LAYOUTNYA
  const infoGrid = document.getElementById("topInfoGrid");
  const clientField = document.getElementById("clientFieldWrapper");

  if (mode === "hidran") {
    // =========================
    // MODE HIDRANT
    // =========================

    // tampilkan field pelanggan
    clientField.classList.remove("hidden");

    // kembali jadi 3 kolom
    infoGrid.style.gridTemplateColumns = "1fr 1fr 1fr 1fr 1fr";

    document.getElementById("formTitle").innerText =
      "Panel Laporan Maintenance Hidrant";

    document.getElementById("lblInputClient").innerText = "Perusahaan (PT)";

    document.getElementById("lblInputPIC").innerText = "Nama PIC";

    document.getElementById("formGroupHidran").classList.remove("hidden");

    document.getElementById("formGroupUmum").classList.add("hidden");

    document.getElementById("outTitle").innerText =
      "Berita Acara & Nota Pemeliharaan Hidrant";

    document.getElementById("outSubtitle").innerText =
      "Laporan Inspeksi Berkala & Pengujian Mesin Penggerak";

    document.getElementById("lblOutClient").innerText = "Perusahaan";

    document.getElementById("lblOutField1").innerText = "Lokasi Area";

    document.getElementById("lblOutField2").innerText = "Tipe Mesin";

    document.getElementById("lblOutField3").innerText = "Hour Meter (HM)";

    document.getElementById("printGroupHidran").classList.remove("hidden");

    document.getElementById("titleNotes").innerText =
      "C. CATATAN ANALISIS & REKOMENDASI";

    document.getElementById("titleParts").innerText =
      "D. RINCIAN PENGGUNAAN SUKU CADANG & JASA";

    document.getElementById("lblTextSignRight").innerText =
      "Diperiksa & Disetujui Oleh,";

    document.getElementById("lblRoleRight").innerText =
      "Supervisor / Penanggung Jawab Area";

    if (!currentNoDoc || currentNoDoc.includes("SRV")) {
      document.getElementById("inNoDoc").value = generateDocNo("HM");
    }
  } else {
    // =========================
    // MODE SERVIS KENDARAAN
    // =========================

    // sembunyikan field pelanggan
    clientField.classList.add("hidden");

    infoGrid.style.gridTemplateColumns = "1.5fr 1fr 1fr 1fr";

    document.getElementById("formTitle").innerText =
      "Panel Nota Servis Kendaraan";

    document.getElementById("lblInputClient").innerText = "Pelanggan";

    document.getElementById("lblInputPIC").innerText = "Nama Pelanggan";

    document.getElementById("formGroupHidran").classList.add("hidden");

    document.getElementById("formGroupUmum").classList.remove("hidden");

    document.getElementById("outTitle").innerText =
      "Nota & Rincian Servis Kendaraan";

    document.getElementById("outSubtitle").innerText =
      "Faktur Penjualan Suku Cadang & Jasa Bengkel";

    document.getElementById("lblOutClient").innerText = "Pelanggan";

    document.getElementById("lblOutField1").innerText = "Plat Nomor";

    document.getElementById("lblOutField2").innerText = "Merek / Tipe";

    document.getElementById("lblOutField3").innerText = "Kilometer (KM)";

    document.getElementById("printGroupHidran").classList.add("hidden");

    document.getElementById("titleNotes").innerText =
      "A. CATATAN & KELUHAN SERVIS";

    document.getElementById("titleParts").innerText =
      "B. RINCIAN BIAYA SUKU CADANG & JASA";

    document.getElementById("lblTextSignRight").innerText = "Diterima Oleh,";

    document.getElementById("lblRoleRight").innerText = "Pemilik Kendaraan";

    if (!currentNoDoc || currentNoDoc.includes("HM")) {
      document.getElementById("inNoDoc").value = generateDocNo("SRV");
    }
  }

  updateDoc();
}
// ======================================================
// UPDATE DOCUMENT
// ======================================================

function updateDoc() {
  const mode = document.getElementById("appMode").value;

  document.getElementById("lblNoDoc").innerText =
    document.getElementById("inNoDoc").value || "-";

  document.getElementById("lblClient").innerText =
    document.getElementById("inClient").value || "-";

  document.getElementById("lblSignTech").innerText =
    document.getElementById("inTech").value || "_______________________";

  const inDate = document.getElementById("inDate").value;

  document.getElementById("lblDate").innerText = inDate
    ? new Date(inDate).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "-";

  const clientName =
    document.getElementById("inClient").value ||
    (mode === "hidran" ? "PT Klien" : "PELANGGAN");

  const picName =
    document.getElementById("inPIC").value || "_______________________";

  document.getElementById("lblSignClientCompany").innerText = clientName;

  document.getElementById("lblSignPIC").innerText = picName;

  document.getElementById("lblSignPIC").style.display = "block";

  if (mode === "hidran") {
    document.getElementById("outValField1").innerText =
      document.getElementById("inLoc").value || "-";

    document.getElementById("outValField2").innerText =
      document.getElementById("inEngineType").value;

    document.getElementById("outValField3").innerText =
      document.getElementById("inHM").value || "-";

    document.getElementById("lblCooling").innerText =
      document.getElementById("chkCooling").value;

    document.getElementById("lblFuel").innerText =
      document.getElementById("chkFuel").value;

    document.getElementById("lblOil").innerText =
      document.getElementById("chkOil").value;

    document.getElementById("lblElectric").innerText =
      document.getElementById("chkElectric").value;

    document.getElementById("lblOilPress").innerText =
      document.getElementById("inOilPress").value || "-";

    document.getElementById("lblTemp").innerText =
      document.getElementById("inTemp").value || "-";

    document.getElementById("lblWaterPress").innerText =
      document.getElementById("inWaterPress").value || "-";

    const notes = document.getElementById("inNotes").value.trim();

    document.getElementById("lblNotes").innerText =
      notes !== "" ? notes : "Mesin dalam kondisi siap operasional.";
  } else {
    document.getElementById("outValField1").innerText =
      document.getElementById("inPlat").value || "-";

    document.getElementById("outValField2").innerText =
      document.getElementById("inUnit").value || "-";

    document.getElementById("outValField3").innerText =
      document.getElementById("inKM").value || "-";

    const notes = document.getElementById("inNotes").value.trim();

    document.getElementById("lblNotes").innerText =
      notes !== "" ? notes : "Servis rutin berjalan lancar.";
  }
}

// ======================================================
// TOGGLE STEMPEL
// ======================================================

function toggleStamp() {
  const isChecked = document.getElementById("chkStamp").checked;

  const stampImg = document.getElementById("outStampImage");

  if (stampImg) {
    stampImg.style.display = isChecked ? "block" : "none";
  }
}

// ======================================================
// SIGNATURE PAD
// ======================================================

function initClientSignaturePad() {
  clientCanvas = document.getElementById("clientSigPad");

  if (!clientCanvas) return;

  clientCtx = clientCanvas.getContext("2d");

  clientCtx.strokeStyle = "#002B45";

  clientCtx.lineWidth = 2.5;

  clientCtx.lineCap = "round";

  clientCtx.lineJoin = "round";

  clientCanvas.addEventListener("mousedown", startDrawing);

  clientCanvas.addEventListener("mousemove", draw);

  clientCanvas.addEventListener("mouseup", stopDrawing);

  clientCanvas.addEventListener("mouseout", stopDrawing);

  clientCanvas.addEventListener("touchstart", startDrawingTouch, {
    passive: false,
  });

  clientCanvas.addEventListener("touchmove", drawTouch, {
    passive: false,
  });

  clientCanvas.addEventListener("touchend", stopDrawing);
}

function getMousePos(canvas, evt) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: evt.clientX - rect.left,
    y: evt.clientY - rect.top,
  };
}

function getTouchPos(canvas, evt) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: evt.touches[0].clientX - rect.left,
    y: evt.touches[0].clientY - rect.top,
  };
}

function startDrawing(e) {
  isDrawing = true;

  const pos = getMousePos(clientCanvas, e);

  clientCtx.beginPath();

  clientCtx.moveTo(pos.x, pos.y);
}

function startDrawingTouch(e) {
  e.preventDefault();

  isDrawing = true;

  const pos = getTouchPos(clientCanvas, e);

  clientCtx.beginPath();

  clientCtx.moveTo(pos.x, pos.y);
}

function draw(e) {
  if (!isDrawing) return;

  const pos = getMousePos(clientCanvas, e);

  clientCtx.lineTo(pos.x, pos.y);

  clientCtx.stroke();
}

function drawTouch(e) {
  if (!isDrawing) return;

  e.preventDefault();

  const pos = getTouchPos(clientCanvas, e);

  clientCtx.lineTo(pos.x, pos.y);

  clientCtx.stroke();
}

function stopDrawing() {
  isDrawing = false;

  syncClientSig();
}

function clearClientSig() {
  clientCtx.clearRect(0, 0, clientCanvas.width, clientCanvas.height);

  const img = document.getElementById("renderedClientSig");

  img.removeAttribute("src");
}

function syncClientSig() {
  const dataUrl = clientCanvas.toDataURL("image/png");

  document.getElementById("renderedClientSig").src = dataUrl;
}

// ======================================================
// PARTS TABLE
// ======================================================

function addPart() {
  const desc = document.getElementById("partDesc").value.trim();

  const qty = parseInt(document.getElementById("partQty").value) || 0;

  const price = parseFloat(document.getElementById("partPrice").value) || 0;

  if (desc !== "" && qty > 0) {
    partsList.push({
      desc,
      qty,
      price,
      subtotal: qty * price,
    });

    document.getElementById("partDesc").value = "";

    document.getElementById("partQty").value = "1";

    document.getElementById("partPrice").value = "";

    renderParts();
  } else {
    alert("Isi deskripsi dan jumlah item!");
  }
}

function removePart(index) {
  partsList.splice(index, 1);

  renderParts();
}

function renderParts() {
  const tbody = document.getElementById("partsTbody");

  tbody.innerHTML = "";

  let grandTotal = 0;

  if (partsList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6"
          class="center"
          style="color:#888; font-style:italic;">
          Belum ada penambahan item.
        </td>
      </tr>
    `;
  } else {
    partsList.forEach((item, index) => {
      grandTotal += item.subtotal;

      const row = document.createElement("tr");

      row.innerHTML = `
        <td class="center">${index + 1}</td>
        <td>${item.desc}</td>
        <td class="center">${item.qty}</td>
        <td style="text-align:right;">
          Rp ${formatRupiah(item.price)}
        </td>
        <td style="text-align:right;">
          Rp ${formatRupiah(item.subtotal)}
        </td>
        <td class="btn-del-cell"
          style="text-align:center;">
          <button
            type="button"
            class="btn-del"
            onclick="removePart(${index})">
            X
          </button>
        </td>
      `;

      tbody.appendChild(row);
    });
  }

  document.getElementById("lblGrandTotal").innerText = formatRupiah(grandTotal);
}

// ======================================================
// DOWNLOAD PDF
// ======================================================

async function downloadPDF() {
  const printArea = document.querySelector(".printable-area");

  if (!printArea) {
    alert("Area print tidak ditemukan");
    return;
  }

  // ================= LOADING LOCK =================

  const btnPrint = document.querySelector(".btn-print");

  if (btnPrint) {
    btnPrint.disabled = true;
    btnPrint.innerText = "Memproses PDF...";
  }

  // ================= HIDE DELETE BUTTON =================

  const delButtons = printArea.querySelectorAll(".btn-del-cell, .btn-del");

  delButtons.forEach((el) => {
    el.style.display = "none";
  });

  // ================= FORCE STAMP =================

  const stamp = printArea.querySelector(".stamp-overlay");

  const isStampVisible = document.getElementById("chkStamp")?.checked;

  if (stamp && isStampVisible) {
    Object.assign(stamp.style, {
      display: "block",
      position: "absolute",
      width: "130px",
      height: "auto",
      left: "50%",
      top: "37.5%",
      marginleft: "-65px",
      transform: "translate(-50%, -50%) rotate(-2deg)",
      zIndex: "3",
      opacity: "1",
    });
  }

  // ================= FIX SIZE =================

  const originalStyle = printArea.style.cssText;

  printArea.style.width = "800px";
  printArea.style.maxWidth = "800px";
  printArea.style.margin = "0 auto";
  printArea.style.padding = "20px";
  printArea.style.background = "#ffffff";

  await new Promise((resolve) => setTimeout(resolve, 300));

  try {
    // ================= RENDER CANVAS =================

    const canvas = await html2canvas(printArea, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#ffffff",
      logging: false,
      windowWidth: 1200,
      scrollX: 0,
      scrollY: 0,
    });

    // ================= CREATE PDF =================

    const imgData = canvas.toDataURL("image/png");

    const pdf = new window.jspdf.jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pdfWidth = 190;

    const pageHeight = 277;

    const imgWidth = pdfWidth;

    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;

    let position = 10;

    pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);

    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight + 10;

      pdf.addPage();

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);

      heightLeft -= pageHeight;
    }

    // ================= FILE NAME =================

    const noDoc = document.getElementById("inNoDoc")?.value;

    const finalFileName = noDoc ? `VTC Invoice - ${noDoc}` : "VTC Invoice";

    pdf.save(`${finalFileName}.pdf`);
  } catch (error) {
    console.error("PDF ERROR:", error);

    alert("Gagal membuat PDF. Pastikan dijalankan melalui localhost/XAMPP.");
  } finally {
    // ================= RESTORE STYLE =================

    printArea.style.cssText = originalStyle;

    delButtons.forEach((el) => {
      el.style.display = "";
    });

    if (btnPrint) {
      btnPrint.disabled = false;
      btnPrint.innerText = "🖨️ CETAK DOKUMEN";
    }
  }
}

// ======================================================
// ANTI INSPECT
// ======================================================

document.addEventListener("contextmenu", (e) => e.preventDefault());

document.addEventListener("keydown", function (e) {
  if (
    e.key === "F12" ||
    (e.ctrlKey && e.shiftKey && e.key === "I") ||
    (e.ctrlKey && e.shiftKey && e.key === "J") ||
    (e.ctrlKey && e.key === "U")
  ) {
    e.preventDefault();
  }
});
