// ================= FUNGSI FORMAT MATA UANG =================
function formatRupiah(angka) {
  return angka.toLocaleString("id-ID");
}

// ================= FUNGSI PEMBUAT NOMOR INVOICE OTOMATIS =================
function generateDocNo(tipe) {
  const d = new Date();
  const tahun = d.getFullYear();
  const tanggal = String(d.getDate()).padStart(2, "0");
  const bulan = String(d.getMonth() + 1).padStart(2, "0"); // Bulan dimulai dari 0

  // Format akhir: VTC - Tipe - Tahun - Tanggal - Bulan - 001
  return `VTC-${tipe}-${tahun}-${tanggal}-${bulan}-001`;
}

document.addEventListener("DOMContentLoaded", function () {
  // Setel tanggal hari ini secara otomatis saat dimuat
  document.getElementById("inDate").value = new Date()
    .toISOString()
    .split("T")[0];

  toggleMode(); // Jalankan sinkronisasi mode
  initClientSignaturePad(); // Inisialisasi Kanvas Tanda Tangan
});

let partsList = [];

// ================= FUNGSI PERGANTIAN MODE =================
function toggleMode() {
  const mode = document.getElementById("appMode").value;

  const formHidran = document.getElementById("formGroupHidran");
  const formUmum = document.getElementById("formGroupUmum");
  const formTitle = document.getElementById("formTitle");
  const lblInputClient = document.getElementById("lblInputClient");
  const lblInputPIC = document.getElementById("lblInputPIC");

  const outTitle = document.getElementById("outTitle");
  const outSubtitle = document.getElementById("outSubtitle");
  const printHidran = document.getElementById("printGroupHidran");
  const lblOutClient = document.getElementById("lblOutClient");

  const lblOutField1 = document.getElementById("lblOutField1");
  const lblOutField2 = document.getElementById("lblOutField2");
  const lblOutField3 = document.getElementById("lblOutField3");

  const titleNotes = document.getElementById("titleNotes");
  const titleParts = document.getElementById("titleParts");
  const lblTextSignRight = document.getElementById("lblTextSignRight");
  const lblRoleRight = document.getElementById("lblRoleRight");

  const currentNoDoc = document.getElementById("inNoDoc").value;

  if (mode === "hidran") {
    formTitle.innerText = "Panel Laporan Maintenance Hidrant";
    lblInputClient.innerText = "Perusahaan Klien (PT)";
    lblInputPIC.innerText = "Nama PIC (Pengawas Area)";
    formHidran.classList.remove("hidden");
    formUmum.classList.add("hidden");

    outTitle.innerText = "Berita Acara & Nota Pemeliharaan Hidrant";
    outSubtitle.innerText =
      "Laporan Inspeksi Berkala & Pengujian Mesin Penggerak";
    lblOutClient.innerText = "Perusahaan";

    lblOutField1.innerText = "Lokasi Area";
    lblOutField2.innerText = "Tipe Mesin";
    lblOutField3.innerText = "Hour Meter (HM)";

    printHidran.classList.remove("hidden");
    titleNotes.innerText = "C. CATATAN ANALISIS & REKOMENDASI";
    titleParts.innerText = "D. RINCIAN PENGGUNAAN SUKU CADANG & JASA";

    lblTextSignRight.innerText = "Diperiksa & Disetujui Oleh,";
    lblRoleRight.innerText = "Supervisor / Penanggung Jawab Area";

    // Pengecekan penomoran otomatis VTC untuk Hidrant
    if (
      !currentNoDoc ||
      currentNoDoc.includes("SRV") ||
      currentNoDoc.includes("VCS")
    ) {
      document.getElementById("inNoDoc").value = generateDocNo("HM");
    }
  } else {
    formTitle.innerText = "Panel Nota Servis Kendaraan";
    lblInputClient.innerText = "Nama Pelanggan";
    lblInputPIC.innerText = "No. HP Pelanggan";
    formHidran.classList.add("hidden");
    formUmum.classList.remove("hidden");

    outTitle.innerText = "Nota & Rincian Servis Kendaraan";
    outSubtitle.innerText = "Faktur Penjualan Suku Cadang & Jasa Bengkel";
    lblOutClient.innerText = "Pelanggan";

    lblOutField1.innerText = "Plat Nomor";
    lblOutField2.innerText = "Merek / Tipe";
    lblOutField3.innerText = "Kilometer (KM)";

    printHidran.classList.add("hidden");
    titleNotes.innerText = "A. CATATAN & KELUHAN SERVIS";
    titleParts.innerText = "B. RINCIAN BIAYA SUKU CADANG & JASA";

    lblTextSignRight.innerText = "Diterima Oleh,";
    lblRoleRight.innerText = "Pemilik Kendaraan";

    // Pengecekan penomoran otomatis VTC untuk Servis
    if (
      !currentNoDoc ||
      currentNoDoc.includes("HM") ||
      currentNoDoc.includes("VCS")
    ) {
      document.getElementById("inNoDoc").value = generateDocNo("SRV");
    }
  }
  updateDoc();
}

// ================= FUNGSI UPDATE SINKRONISASI TEKS =================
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
    (mode === "hidran" ? "PT Klien" : "Pelanggan");
  const picName =
    document.getElementById("inPIC").value ||
    (mode === "hidran" ? "_______________________" : "");

  if (mode === "hidran") {
    document.getElementById("lblSignClientCompany").innerText = clientName;
    document.getElementById("lblSignPIC").innerText = picName;
    document.getElementById("lblSignPIC").style.display = "inline";
  } else {
    document.getElementById("lblSignClientCompany").innerText = clientName;
    document.getElementById("lblSignPIC").style.display = "none";
  }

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

// ================= FITUR VISIBILITAS TTD & STEMPEL VTC =================
function toggleStamp() {
  const isChecked = document.getElementById("chkStamp").checked;
  const stampImg = document.getElementById("outStampImage");
  if (stampImg) stampImg.style.display = isChecked ? "block" : "none";
}

function toggleSigVTC() {
  const isChecked = document.getElementById("chkSigVTC").checked;
  const sigImg = document.getElementById("outSigVTCImage");
  if (sigImg) sigImg.style.display = isChecked ? "inline-block" : "none";
}

// ================= FITUR DIGITAL SIGNATURE (CANVAS) =================
let clientCanvas, clientCtx;
let isDrawing = false;

function initClientSignaturePad() {
  clientCanvas = document.getElementById("clientSigPad");
  clientCtx = clientCanvas.getContext("2d");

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
  return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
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
  clientCtx.lineWidth = 2.5;
  clientCtx.lineCap = "round";
  clientCtx.lineJoin = "round";
  clientCtx.strokeStyle = "#002B45";
  clientCtx.lineTo(pos.x, pos.y);
  clientCtx.stroke();
  syncClientSig();
}

function drawTouch(e) {
  if (!isDrawing) return;
  e.preventDefault();
  const pos = getTouchPos(clientCanvas, e);
  clientCtx.lineWidth = 2.5;
  clientCtx.lineCap = "round";
  clientCtx.lineJoin = "round";
  clientCtx.strokeStyle = "#002B45";
  clientCtx.lineTo(pos.x, pos.y);
  clientCtx.stroke();
  syncClientSig();
}

function stopDrawing() {
  isDrawing = false;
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

// ================= DATA LOGIKA TABEL =================
function addPart() {
  const desc = document.getElementById("partDesc").value.trim();
  const qty = parseInt(document.getElementById("partQty").value) || 0;
  const price = parseFloat(document.getElementById("partPrice").value) || 0;

  if (desc !== "" && qty > 0) {
    partsList.push({ desc, qty, price, subtotal: qty * price });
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
    tbody.innerHTML = `<tr><td colspan="6" class="center" style="color:#888; font-style:italic;">Belum ada penambahan item.</td></tr>`;
  } else {
    partsList.forEach((item, index) => {
      grandTotal += item.subtotal;
      const row = document.createElement("tr");
      row.innerHTML = `
              <td class="center">${index + 1}</td>
              <td>${item.desc}</td>
              <td class="center">${item.qty}</td>
              <td style="text-align: right;">Rp ${formatRupiah(item.price)}</td>
              <td style="text-align: right;">Rp ${formatRupiah(
                item.subtotal
              )}</td>
              <td class="btn-del-cell" style="text-align: center;"><button type="button" class="btn-del" onclick="removePart(${index})">X</button></td>
          `;
      tbody.appendChild(row);
    });
  }
  document.getElementById("lblGrandTotal").innerText = formatRupiah(grandTotal);
}

// ================= DOWNLOAD PDF (OFF-SCREEN CLONE & AUTO-FIT) =================
async function downloadPDF() {
  const originalElement = document.querySelector(".printable-area");
  if (!originalElement) return;

  try {
    const clonedElement = originalElement.cloneNode(true);

    Object.assign(clonedElement.style, {
      position: "absolute",
      top: "-9999px",
      left: "0",
      width: "800px",
      maxWidth: "800px",
      backgroundColor: "#ffffff",
      padding: "20px",
      boxSizing: "border-box",
      margin: "0",
    });

    const delButtons = clonedElement.querySelectorAll(
      ".btn-del-cell, .btn-del"
    );
    delButtons.forEach((el) => (el.style.display = "none"));

    const sigTable = clonedElement.querySelector(".signature-table");
    if (sigTable) {
      sigTable.style.width = "560px";
      sigTable.style.maxWidth = "560px";
      sigTable.style.margin = "30px auto 0 auto";
    }

    // TERAPKAN STATUS VISIBILITAS TANDA TANGAN VTC PADA KLONINGAN
    const sigVTC = clonedElement.querySelector("#outSigVTCImage");
    const isSigVTCVisible = document.getElementById("chkSigVTC").checked;
    if (sigVTC) {
      sigVTC.style.display = isSigVTCVisible ? "inline-block" : "none";
    }

    // TERAPKAN STATUS VISIBILITAS & POSISI STEMPEL PADA KLONINGAN
    const stamp = clonedElement.querySelector(".stamp-overlay");
    const isStampVisible = document.getElementById("chkStamp").checked;

    if (stamp && isStampVisible) {
      Object.assign(stamp.style, {
        display: "block",
        position: "absolute",
        width: "130px",
        height: "auto",
        left: "37.5%",
        top: "50%",
        marginLeft: "-35px",
        marginTop: "0px",
        transform: "translate(-50%, -50%) rotate(-2deg)",
        mixBlendMode: "normal",
        opacity: "1",
        zIndex: "2",
      });
    } else if (stamp) {
      stamp.style.display = "none";
    }

    document.body.appendChild(clonedElement);
    await new Promise((resolve) => setTimeout(resolve, 300));

    const canvas = await html2canvas(clonedElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new window.jspdf.jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pdfWidth = 190;
    const maxPdfHeight = 277;
    let imgWidth = pdfWidth;
    let imgHeight = (canvas.height * imgWidth) / canvas.width;

    if (imgHeight > maxPdfHeight && partsList.length <= 8) {
      imgHeight = maxPdfHeight;
      imgWidth = (canvas.width * imgHeight) / canvas.height;
      const offsetX = (210 - imgWidth) / 2;
      pdf.addImage(imgData, "PNG", offsetX, 10, imgWidth, imgHeight);
    } else {
      let heightLeft = imgHeight;
      let position = 10;
      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= maxPdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= maxPdfHeight;
      }
    }

    // NAMA FILE INVOICE UTAMA MENGGUNAKAN VTC
    const noDoc = document.getElementById("inNoDoc").value;
    const finalFileName = noDoc
      ? `VTC Autoworks Invoice - ${noDoc}`
      : "VTC Autoworks Invoice";

    pdf.save(`${finalFileName}.pdf`);

    document.body.removeChild(clonedElement);
  } catch (error) {
    console.error("PDF ERROR:", error);
    alert(
      "Proses pembuatan PDF gagal. Pastikan koneksi dan pustaka terhubung."
    );
  }
}

renderParts();
