// ============================================================
//  Maxima – Kalkulator farbe
//  Izračunava: površinu, količinu boje i ukupnu cenu
//  Podržava: ColorPlast, RoloAkril, MaxiDecor-Aura, MaxiDis
// ============================================================

(function () {
  "use strict";

  // ── Paint database ─────────────────────────────────────────
  const PAINTS = {
    colorplast: {
      name:         "ColorPlast",
      coverage:     12,
      defaultCoats: 2,
      pricePerLiter: 350,   // cena u dinarima po litru
      desc:         "Plastična disperzivna boja za unutrašnje zidove. Odlična pokrivnost, lako se nanosi. Izdašnost ~12 m²/L po sloju."
    },
    roloakril: {
      name:         "RoloAkril",
      coverage:     10,
      defaultCoats: 2,
      pricePerLiter: 480,
      desc:         "Akrilna boja visoke pokrivnosti za zidove i plafone. Otporna na vlagu. Izdašnost ~10 m²/L po sloju."
    },
    maxidecor: {
      name:         "MaxiDecor-Aura",
      coverage:     6,
      defaultCoats: 2,
      pricePerLiter: 890,
      desc:         "Dekorativna boja sa teksturom za posebne efekte. Zbog gustine, preporučuju se 2 sloja. Izdašnost ~6 m²/L po sloju."
    },
    maxidis: {
      name:         "MaxiDis",
      coverage:     14,
      defaultCoats: 1,
      pricePerLiter: 220,
      desc:         "Disperzivna bela boja ekonomične klase za grube površine. Dovoljan je 1 sloj. Izdašnost ~14 m²/L po sloju."
    }
  };

  // ── Inject HTML ────────────────────────────────────────────
  const html = `
  <section class="calculator-section py-5 bg-light" id="kalkulator">
    <div class="container">
      <h2 class="text-center fw-bold mb-2">KALKULATOR FARBE</h2>
      <p class="text-center text-muted mb-5">Izaberite vrstu farbe, unesite dimenzije i saznajte koliko vam treba</p>

      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="card shadow">
            <div class="card-body p-4">

              <!-- ── Paint type ── -->
              <h5 class="fw-semibold mb-3 border-bottom pb-2">🎨 Vrsta farbe</h5>
              <div class="row g-2 mb-2">
                <div class="col-6 col-md-3">
                  <input type="radio" class="btn-check" name="paintType" id="paint-colorplast" value="colorplast" checked>
                  <label class="btn btn-outline-warning w-100 paint-btn" for="paint-colorplast">ColorPlast</label>
                </div>
                <div class="col-6 col-md-3">
                  <input type="radio" class="btn-check" name="paintType" id="paint-roloakril" value="roloakril">
                  <label class="btn btn-outline-warning w-100 paint-btn" for="paint-roloakril">RoloAkril</label>
                </div>
                <div class="col-6 col-md-3">
                  <input type="radio" class="btn-check" name="paintType" id="paint-maxidecor" value="maxidecor">
                  <label class="btn btn-outline-warning w-100 paint-btn" for="paint-maxidecor">MaxiDecor-Aura</label>
                </div>
                <div class="col-6 col-md-3">
                  <input type="radio" class="btn-check" name="paintType" id="paint-maxidis" value="maxidis">
                  <label class="btn btn-outline-warning w-100 paint-btn" for="paint-maxidis">MaxiDis</label>
                </div>
              </div>
              <div id="paint-desc" class="alert alert-warning border-0 py-2 px-3 mb-4 small mt-3"></div>

              <!-- ── Room dimensions ── -->
              <h5 class="fw-semibold mb-3 border-bottom pb-2">📐 Dimenzije prostorije</h5>
              <div class="row g-3 mb-4">
                <div class="col-md-4">
                  <label class="form-label">Dužina sobe (m)</label>
                  <input type="number" id="calc-length" class="form-control" placeholder="npr. 5" min="0" step="0.01">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Širina sobe (m)</label>
                  <input type="number" id="calc-width" class="form-control" placeholder="npr. 4" min="0" step="0.01">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Visina sobe (m)</label>
                  <input type="number" id="calc-height" class="form-control" placeholder="npr. 2.5" min="0" step="0.01">
                </div>
              </div>

              <!-- ── Deductions ── -->
              <h5 class="fw-semibold mb-3 border-bottom pb-2">🚪 Oduzimanja (vrata, prozori)</h5>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label">Površina vrata (m²)</label>
                  <input type="number" id="calc-doors" class="form-control" placeholder="npr. 3.6" min="0" step="0.01">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Površina prozora (m²)</label>
                  <input type="number" id="calc-windows" class="form-control" placeholder="npr. 2.4" min="0" step="0.01">
                </div>
              </div>
              <div class="form-check mb-4">
                <input class="form-check-input" type="checkbox" id="calc-ceiling">
                <label class="form-check-label" for="calc-ceiling">Uključi plafon u obračun</label>
              </div>

              <!-- ── Paint parameters ── -->
              <h5 class="fw-semibold mb-3 border-bottom pb-2">⚙️ Parametri nanošenja</h5>
              <div class="row g-3 mb-4">
                <div class="col-md-4">
                  <label class="form-label">Izdašnost farbe (m²/L)</label>
                  <input type="number" id="calc-coverage" class="form-control" min="0.1" step="0.1">
                  <div class="form-text">Automatski za odabranu farbu</div>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Broj slojeva</label>
                  <select id="calc-coats" class="form-select">
                    <option value="1">1 sloj</option>
                    <option value="2">2 sloja</option>
                    <option value="3">3 sloja</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Cena farbe (din/L)</label>
                  <input type="number" id="calc-price" class="form-control" placeholder="npr. 450" min="0" step="1">
                  <div class="form-text">Automatski za odabranu farbu</div>
                </div>
              </div>

              <!-- ── Button ── -->
              <div class="d-grid">
                <button id="calc-btn" class="btn btn-warning fw-bold py-2 fs-5">IZRAČUNAJ</button>
              </div>

              <!-- ── Results ── -->
              <div id="calc-results" class="mt-4" style="display:none;">
                <div class="alert alert-warning border-0 shadow-sm">
                  <h5 class="fw-bold mb-1" id="res-title">📊 Rezultati</h5>
                  <p class="text-muted small mb-3" id="res-subtitle"></p>
                  <div class="row g-3">
                    <div class="col-sm-6">
                      <div class="result-card bg-white rounded p-3 text-center shadow-sm">
                        <div class="result-label text-muted small">Ukupna površina zidova</div>
                        <div class="result-value fw-bold fs-4" id="res-wall-area">–</div>
                        <div class="result-unit text-muted small">m²</div>
                      </div>
                    </div>
                    <div class="col-sm-6">
                      <div class="result-card bg-white rounded p-3 text-center shadow-sm">
                        <div class="result-label text-muted small">Neto površina za bojenje</div>
                        <div class="result-value fw-bold fs-4" id="res-net-area">–</div>
                        <div class="result-unit text-muted small">m²</div>
                      </div>
                    </div>
                    <div class="col-sm-6">
                      <div class="result-card bg-white rounded p-3 text-center shadow-sm">
                        <div class="result-label text-muted small">Potrebna količina farbe</div>
                        <div class="result-value fw-bold fs-4 text-warning" id="res-paint">–</div>
                        <div class="result-unit text-muted small">litara</div>
                      </div>
                    </div>
                    <div class="col-sm-6">
                      <div class="result-card bg-white rounded p-3 text-center shadow-sm">
                        <div class="result-label text-muted small">Ukupna cena farbe</div>
                        <div class="result-value fw-bold fs-4 text-success" id="res-cost">–</div>
                        <div class="result-unit text-muted small">dinara</div>
                      </div>
                    </div>
                  </div>
                  <p id="res-note" class="mt-3 mb-0 text-muted small"></p>
                </div>
              </div>

              <!-- ── Error ── -->
              <div id="calc-error" class="alert alert-danger mt-4" style="display:none;"></div>

            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
  `;

  document.body.insertAdjacentHTML("beforeend", html);

  // ── Scoped CSS ─────────────────────────────────────────────
  const style = document.createElement("style");
  style.textContent = `
    .result-card { transition: transform .2s; }
    .result-card:hover { transform: translateY(-2px); }
    .paint-btn { font-size: 0.82rem; padding: 0.5rem 0.25rem; }
    .btn-check:checked + .paint-btn {
      background-color: #ffc107 !important;
      color: #000 !important;
      border-color: #ffc107 !important;
    }
  `;
  document.head.appendChild(style);

  // ── Nav link ───────────────────────────────────────────────
  const navList = document.querySelector(".navbar-nav");
  if (navList) {
    const li = document.createElement("li");
    li.className = "nav-item";
    li.innerHTML = `<a class="nav-link fw-semibold text-warning" href="#kalkulator">KALKULATOR</a>`;
    navList.appendChild(li);
  }

  // ── Helpers ────────────────────────────────────────────────
  function getSelectedPaint() {
    const key = document.querySelector('input[name="paintType"]:checked').value;
    return { key, ...PAINTS[key] };
  }

  function updatePaintDefaults() {
    const paint = getSelectedPaint();
    document.getElementById("calc-coverage").value = paint.coverage;
    document.getElementById("calc-price").value = paint.pricePerLiter;

    const coatsEl = document.getElementById("calc-coats");
    coatsEl.value = paint.defaultCoats;

    document.getElementById("paint-desc").textContent = paint.desc;

    // Hide results when switching paint
    document.getElementById("calc-results").style.display = "none";
    document.getElementById("calc-error").style.display   = "none";
  }

  document.querySelectorAll('input[name="paintType"]').forEach(r =>
    r.addEventListener("change", updatePaintDefaults)
  );

  updatePaintDefaults(); // set on load

  // ── Calculate ──────────────────────────────────────────────
  document.getElementById("calc-btn").addEventListener("click", function () {
    const errorEl  = document.getElementById("calc-error");
    const resultEl = document.getElementById("calc-results");
    errorEl.style.display  = "none";
    resultEl.style.display = "none";

    const paint    = getSelectedPaint();
    const length   = parseFloat(document.getElementById("calc-length").value);
    const width    = parseFloat(document.getElementById("calc-width").value);
    const height   = parseFloat(document.getElementById("calc-height").value);
    const doors    = parseFloat(document.getElementById("calc-doors").value)    || 0;
    const windows  = parseFloat(document.getElementById("calc-windows").value)  || 0;
    const coverage = parseFloat(document.getElementById("calc-coverage").value);
    const coats    = parseInt(document.getElementById("calc-coats").value);
    let pricePerL  = parseFloat(document.getElementById("calc-price").value)    || 0;
    const ceiling  = document.getElementById("calc-ceiling").checked;

    // Ako korisnik nije ručno promenio cenu, osloni se na cenu izabrane farbe
    if (pricePerL === 0) {
      pricePerL = paint.pricePerLiter;
      document.getElementById("calc-price").value = pricePerL;
    }

    const errors = [];
    if (isNaN(length)   || length   <= 0) errors.push("Unesite ispravnu dužinu sobe.");
    if (isNaN(width)    || width    <= 0) errors.push("Unesite ispravnu širinu sobe.");
    if (isNaN(height)   || height   <= 0) errors.push("Unesite ispravnu visinu sobe.");
    if (isNaN(coverage) || coverage <= 0) errors.push("Unesite ispravnu izdašnost farbe.");
    if (pricePerL <= 0) errors.push("Cena farbe mora biti veća od nule.");

    if (errors.length) {
      errorEl.innerHTML = errors.join("<br>");
      errorEl.style.display = "block";
      return;
    }

    const perimeter   = 2 * (length + width);
    const wallArea    = perimeter * height;
    const ceilArea    = ceiling ? length * width : 0;
    const grossArea   = wallArea + ceilArea;
    const netArea     = Math.max(0, grossArea - doors - windows);
    const paintNeeded = (netArea / coverage) * coats * 1.10;
    const totalCost   = paintNeeded * pricePerL;

    const coatLabel = coats === 1 ? "1 sloj" : coats === 2 ? "2 sloja" : "3 sloja";

    document.getElementById("res-title").textContent     = `📊 Rezultati – ${paint.name}`;
    document.getElementById("res-subtitle").textContent  = `${coatLabel} · Izdašnost ${coverage} m²/L · Cena ${pricePerL} din/L`;
    document.getElementById("res-wall-area").textContent = grossArea.toFixed(2);
    document.getElementById("res-net-area").textContent  = netArea.toFixed(2);
    document.getElementById("res-paint").textContent     = paintNeeded.toFixed(2);
    document.getElementById("res-cost").textContent      = pricePerL > 0
      ? totalCost.toLocaleString("sr-RS", { maximumFractionDigits: 0 })
      : "–";

    document.getElementById("res-note").textContent =
      `* Količina uključuje 10% rezervu za gubitke pri nanošenju. ` +
      (ceiling
        ? `Plafon (${ceilArea.toFixed(2)} m²) je uključen u obračun.`
        : `Plafon nije uključen u obračun.`);

    resultEl.style.display = "block";
    resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });

})();