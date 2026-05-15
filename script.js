// ================= FUNGSI FORMAT MATA UANG =================
function formatRupiah(angka) {
  return angka.toLocaleString("id-ID");
}

// ================= FUNGSI PEMBUAT NOMOR INVOICE OTOMATIS =================
function generateDocNo(tipe) {
  const d = new Date();
  const tahun = d.getFullYear();
  const tanggal = String(d.getDate()).padStart(2, "0");
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  return `VTC-${tipe}-${tahun}-${tanggal}-${bulan}-001`;
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("inDate").value = new Date()
    .toISOString()
    .split("T")[0];
  toggleMode();
});

let partsList = [];

// ================= FUNGSI PERGANTIAN MODE =================
function toggleMode() {
  const mode = document.getElementById("appMode").value;
  const currentNoDoc = document.getElementById("inNoDoc").value;

  // Pastikan kolom cetak TTD selalu Kanan-Kiri
  document.getElementById("clientSigCol").classList.remove("hidden");
  document.getElementById("techSigCol").style.width = "50%";

  if (mode === "hidran") {
    document.getElementById("formTitle").innerText =
      "Panel Laporan Maintenance Hidrant";
    document.getElementById("lblInputClient").innerText =
      "Perusahaan Klien (PT)";
    document.getElementById("lblInputPIC").innerText =
      "Nama PIC (Pengawas Area)";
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
    document.getElementById("formTitle").innerText =
      "Panel Nota Servis Kendaraan";
    document.getElementById("lblInputClient").innerText = "Nama Pelanggan";
    document.getElementById("lblInputPIC").innerText = "No. HP Pelanggan";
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

  // PERBAIKAN: Selalu berikan garis bawah default (_______) jika kosong, di kedua mode (Umum & PT)
  const picName =
    document.getElementById("inPIC").value || "_______________________";

  document.getElementById("lblSignClientCompany").innerText = clientName;
  document.getElementById("lblSignPIC").innerText = picName;

  // PERBAIKAN: Pastikan elemen nama selalu dimunculkan agar garis bawahnya terlihat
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

// ================= DOWNLOAD PDF (DIRECT SCREEN CAPTURE) =================
async function downloadPDF() {
  const printArea = document.querySelector(".printable-area");
  if (!printArea) return;

  const delButtons = printArea.querySelectorAll(".btn-del-cell, .btn-del");
  delButtons.forEach((el) => (el.style.display = "none"));

  const sigVTC = printArea.querySelector("#outSigVTCImage");
  const isSigVTCVisible = document.getElementById("chkSigVTC").checked;
  if (sigVTC) {
    sigVTC.style.display = isSigVTCVisible ? "inline-block" : "none";
  }

  const stamp = printArea.querySelector(".stamp-overlay");
  const isStampVisible = document.getElementById("chkStamp").checked;
  if (stamp && isStampVisible) {
    Object.assign(stamp.style, {
      display: "block",
      position: "absolute",
      width: "130px",
      height: "auto",
      left: "50%",
      top: "37.5%",
      marginLeft: "-35px",
      transform: "translate(-50%, -50%) rotate(-2deg)",
      zIndex: "2",
    });
  } else if (stamp) {
    stamp.style.display = "none";
  }

  // --- TRIK AGAR UKURAN SAMA DARI HP MAUPUN PC ---
  const originalCSSText = printArea.style.cssText;

  printArea.style.width = "800px";
  printArea.style.maxWidth = "800px";
  printArea.style.margin = "0 auto";
  printArea.style.padding = "20px";

  await new Promise((resolve) => setTimeout(resolve, 300));

  try {
    const canvas = await html2canvas(printArea, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      windowWidth: 1024,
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

    const noDoc = document.getElementById("inNoDoc").value;
    const finalFileName = noDoc
      ? `VTC Autoworks Invoice - ${noDoc}`
      : "VTC Autoworks Invoice";
    pdf.save(`${finalFileName}.pdf`);
  } catch (error) {
    console.error("PDF ERROR:", error);
    alert(
      "Gagal memproses PDF. Pastikan file dibuka di browser yang mendukung."
    );
  } finally {
    printArea.style.cssText = originalCSSText;
    delButtons.forEach((el) => (el.style.display = ""));
  }
}

renderParts();
