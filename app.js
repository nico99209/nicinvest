(function () {
  const MARKET = window.MARKET;
  const NEIGHBORHOODS = window.NEIGHBORHOODS;
  const PROFILES = window.PROFILES;
  const STARTERS = window.STARTERS;
  const CHECKLIST = window.CHECKLIST;
  const CALC = window.LocatifCalc;
  const PUBLIC = window.LocatifPublic;
  const LISTINGS = window.LocatifListings;
  const STORE = "locatif-lille-v1";

  const defaults = {
    step: 1,
    query: "",
    profile: "all",
    picked: {},
    openArea: "",
    targetId: "",
    starterId: "",
    checked: {},
    addressQuery: "",
    address: null,
    lookup: null,
    form: {
      name: "",
      neighborhoodId: "",
      surface: 40,
      rooms: 2,
      price: "",
      rent: "",
      works: 0,
      furniture: 0,
      downPayment: "",
      vacancy: 5,
      condo: 70,
      propertyTax: 900,
      landlordInsurance: 180,
      management: 0,
      years: MARKET.loan.years,
      rate: MARKET.loan.rate,
      insurance: MARKET.loan.insurance,
      dpe: "D",
      furnished: false,
      isNew: false,
      builtBefore1948: false
    }
  };

  const state = loadState();

  const els = {
    area: document.getElementById("step-area"),
    project: document.getElementById("step-project"),
    plan: document.getElementById("step-plan"),
    search: document.getElementById("area-search"),
    addressSearch: document.getElementById("address-search"),
    addressSuggest: document.getElementById("address-suggest"),
    addressStatus: document.getElementById("address-status"),
    addressResult: document.getElementById("address-result"),
    chips: document.getElementById("profile-chips"),
    notice: document.getElementById("area-notice"),
    starters: document.getElementById("starters"),
    areas: document.getElementById("areas"),
    picked: document.getElementById("picked-areas"),
    compare: document.getElementById("compare"),
    listings: document.getElementById("listing-search"),
    listingsProject: document.getElementById("listing-search-project"),
    intro: document.getElementById("area-intro"),
    form: document.getElementById("project-form"),
    live: document.getElementById("live-results"),
    projectIntro: document.getElementById("project-intro"),
    planIntro: document.getElementById("plan-intro"),
    planSummary: document.getElementById("plan-summary"),
    alerts: document.getElementById("alerts"),
    checklist: document.getElementById("checklist"),
    share: document.getElementById("share-text"),
    toast: document.getElementById("toast")
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return structuredClone(defaults);
      const saved = JSON.parse(raw);
      return {
        ...structuredClone(defaults),
        ...saved,
        form: { ...defaults.form, ...(saved.form || {}) },
        picked: saved.picked || {},
        checked: saved.checked || {},
        address: saved.address || null,
        lookup: saved.lookup || null
      };
    } catch (err) {
      return structuredClone(defaults);
    }
  }

  function saveState() {
    localStorage.setItem(STORE, JSON.stringify(state));
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function euro(value) {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0
    }).format(Math.round(value || 0));
  }

  function euroExact(value) {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0
    }).format(value || 0);
  }

  function pct(value) {
    return (Math.round((value || 0) * 10) / 10).toString().replace(".", ",") + " %";
  }

  function neighborhood(id) {
    return NEIGHBORHOODS.find((item) => item.id === id);
  }

  function selectedAreas() {
    return NEIGHBORHOODS.filter((item) => state.picked[item.id]);
  }

  function visibleAreas() {
    const query = normalize(state.query);
    return NEIGHBORHOODS.filter((item) => {
      if (state.profile !== "all" && !item.profiles.includes(state.profile)) return false;
      if (!query) return true;
      return normalize([item.name, item.commune, item.blurb].join(" ")).includes(query);
    });
  }

  function filledForm() {
    const form = { ...state.form };
    const area = neighborhood(form.neighborhoodId || state.targetId);
    const surface = Number(form.surface) || 40;
    if (form.price === "" || form.price == null) {
      form.price = area ? Math.round(area.priceM2 * surface) : Math.round(MARKET.city.priceM2 * surface);
    }
    if (form.rent === "" || form.rent == null) {
      form.rent = area ? Math.round(area.rentM2 * surface) : Math.round(MARKET.city.rentM2 * surface);
    }
    const price = Number(form.price) || 0;
    if (form.downPayment === "" || form.downPayment == null) {
      form.downPayment = Math.round(price * ((form.isNew ? 0.025 : 0.075) + 0.2));
    }
    return form;
  }

  function currentResult() {
    return CALC.project(filledForm());
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    setTimeout(() => els.toast.classList.remove("show"), 1800);
  }

  function setStep(step) {
    state.step = step;
    els.area.classList.toggle("hidden", step !== 1);
    els.project.classList.toggle("hidden", step !== 2);
    els.plan.classList.toggle("hidden", step !== 3);
    document.querySelectorAll(".step").forEach((node) => {
      node.classList.toggle("active", Number(node.dataset.step) === step);
    });
    saveState();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyNeighborhood(id, extra) {
    const area = neighborhood(id);
    if (!area) return;
    const surface = extra && extra.surface ? extra.surface : Number(state.form.surface) || 40;
    state.targetId = id;
    state.picked[id] = true;
    state.form.neighborhoodId = id;
    state.form.surface = surface;
    if (extra && extra.rooms) state.form.rooms = extra.rooms;
    if (extra && typeof extra.furnished === "boolean") state.form.furnished = extra.furnished;
    state.form.price = Math.round(area.priceM2 * surface);
    state.form.rent = Math.round(area.rentM2 * surface);
    state.form.downPayment = Math.round(state.form.price * 0.275);
    if (!state.form.name) state.form.name = (extra && extra.name) || area.name;
    saveState();
  }

  function areaFiche(area) {
    const sample = CALC.neighborhoodYield(area, 40);
    return `<div class="fiche">
      <p>${area.blurb}</p>
      <p>${area.watch}</p>
      <p>Sur un T2 fictif de 40 m², au prix et au loyer médians : achat ${euro(sample.price)}, loyer ${euro(sample.rent)}, rendement brut ${pct(sample.grossYield)} frais de notaire compris.</p>
      <p>Source du prix : ${area.priceKind}, Figaro Immobilier, ${MARKET.asOf}.</p>
    </div>`;
  }

  function renderChips() {
    els.chips.innerHTML = PROFILES.map((profile) => {
      const pressed = state.profile === profile.id;
      return `<button type="button" class="chip" data-profile="${profile.id}" aria-pressed="${pressed}">${profile.label}</button>`;
    }).join("");
  }

  function renderStarters() {
    els.starters.innerHTML = STARTERS.map((starter) => {
      const area = neighborhood(starter.neighborhoodId);
      const picked = state.starterId === starter.id;
      return `<article class="starter ${picked ? "picked" : ""}">
        <h3>${starter.name}</h3>
        <p>${starter.blurb}</p>
        <div class="meta">
          <span class="tag">${area ? area.name : ""}</span>
          <span class="tag">${starter.surface} m²</span>
          <span class="tag">${starter.furnished ? "Meublé" : "Vide"}</span>
        </div>
        <div class="starter-actions">
          <button type="button" class="pick" data-starter="${starter.id}">Utiliser cette piste</button>
        </div>
      </article>`;
    }).join("");
  }

  function renderAreas() {
    const areas = visibleAreas();
    if (!areas.length) {
      els.notice.classList.remove("hidden");
      els.notice.textContent = "Aucun quartier ne correspond. Essaie un autre nom ou un autre profil.";
    } else {
      els.notice.classList.add("hidden");
    }
    els.areas.innerHTML = areas.map((area) => {
      const picked = !!state.picked[area.id];
      const open = state.openArea === area.id;
      const gross = ((area.rentM2 * 12) / area.priceM2) * 100;
      return `<article class="area-card ${picked ? "picked" : ""}" data-area="${area.id}">
        <h3>${area.name}</h3>
        <p>${area.commune} · ${area.blurb}</p>
        <div class="meta">
          <span class="tag">${area.priceM2.toLocaleString("fr-FR")} €/m²</span>
          <span class="tag">${String(area.rentM2).replace(".", ",")} €/m² loyer</span>
          <span class="tag">${pct(gross)} brut hors frais</span>
        </div>
        <div class="area-actions">
          <button type="button" class="${picked ? "unpick" : "pick"}" data-pick="${area.id}">${picked ? "Retirer" : "Comparer"}</button>
          <button type="button" class="pick" data-target="${area.id}">Choisir pour le projet</button>
        </div>
        <button type="button" class="fiche-toggle" data-fiche="${area.id}">${open ? "Masquer la fiche" : "Voir la fiche"}</button>
        ${open ? areaFiche(area) : ""}
      </article>`;
    }).join("");
  }

  function renderPicked() {
    const areas = selectedAreas();
    const count = areas.length;
    els.intro.textContent = count
      ? count + (count > 1 ? " quartiers cochés" : " quartier coché") + ". Compare-les, puis chiffre le projet."
      : "Ouvre une piste, coche un ou plusieurs quartiers, et consulte les fiches.";
    if (!count) {
      els.picked.innerHTML = `<p class="hint">Tu peux aussi partir d’une piste, ou choisir un quartier pour le projet.</p>`;
      els.compare.innerHTML = "";
      return;
    }
    els.picked.innerHTML = `<h2 class="picked-title">Quartiers cochés</h2>` + areas.map((area) => {
      return `<article class="area-card picked">
        <h3>${area.name}</h3>
        <p>${area.blurb}</p>
        <div class="area-actions">
          <button type="button" class="unpick" data-pick="${area.id}">Retirer</button>
          <button type="button" class="pick" data-target="${area.id}">Choisir pour le projet</button>
        </div>
      </article>`;
    }).join("");
    const rows = areas.map((area) => {
      const sample = CALC.neighborhoodYield(area, 40);
      return `<tr>
        <td>${area.name}</td>
        <td>${euro(sample.price)}</td>
        <td>${euro(sample.rent)}</td>
        <td>${pct(sample.grossYield)}</td>
        <td>${euro(sample.cashflowMonth)}</td>
      </tr>`;
    }).join("");
    els.compare.innerHTML = `<h2 class="picked-title">Comparaison sur 40 m²</h2>
      <p class="hint">Même surface, mêmes charges fictives, apport égal aux frais de notaire plus 20 % du prix. Utile pour comparer, pas pour décider seul.</p>
      <table class="compare">
        <thead><tr><th>Quartier</th><th>Prix</th><th>Loyer</th><th>Brut</th><th>Cash-flow</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  function renderListings() {
    const form = filledForm();
    const area = neighborhood(form.neighborhoodId || state.targetId);
    const criteria = LISTINGS.criteriaFrom(form, area);
    const links = LISTINGS.searches(criteria).map((item) => {
      return `<a class="listing-link" href="${escapeAttr(item.href)}" target="_blank" rel="noreferrer">
        <strong>${escapeHtml(item.name)}</strong>
        <span>${escapeHtml(item.detail)}</span>
      </a>`;
    }).join("");
    const dvf = sourceOf("dvf");
    const sales = dvf && dvf.status === "ok" ? (dvf.data.sales || dvf.data.recent || []) : [];
    const ranked = LISTINGS.rankSales(sales, criteria).slice(0, 5);
    const saleCards = ranked.map((sale) => {
      const why = sale.reasons.length ? sale.reasons.join(", ") : "vente proche";
      return `<article class="dpe-card">
        <strong>${escapeHtml(sale.address)} · ${euro(sale.price)}</strong>
        <p>${escapeHtml(sale.date)} · ${escapeHtml(sale.surface)} m² · ${escapeHtml(sale.rooms || "?")} ${Number(sale.rooms) > 1 ? "pièces" : "pièce"} · ${euroM2(sale.priceM2)} · ${escapeHtml(why)}</p>
      </article>`;
    }).join("");
    const html = `<h2 class="picked-title">Chercher un bien</h2>
      <p class="hint">Critères repris du projet : ${escapeHtml(criteria.place)}, ${criteria.rooms} ${criteria.rooms > 1 ? "pièces" : "pièce"}, ${criteria.surfaceMin} à ${criteria.surfaceMax} m²${criteria.priceMax ? ", jusqu’à " + euro(criteria.priceMax) : ""}. Leboncoin, Bien’ici et PAP reçoivent ces filtres dans le lien. Les autres sites s’ouvrent sur les appartements à Lille, et tu ajustes le prix et la surface sur place.</p>
      <p class="hint">Chaque lien ouvre la recherche de la plateforme. Les annonces restent sur leur site.</p>
      <div class="listing-grid">${links}</div>
      ${saleCards ? `<h3 class="picked-title">Ventes déjà signées, les plus proches de ton projet</h3><p class="hint">Ce sont des ventes DVF autour de l’adresse, déjà signées.</p><div class="dpe-list">${saleCards}</div>` : `<p class="hint">Cherche une adresse pour classer les ventes déjà signées autour du bien.</p>`}`;
    els.listings.innerHTML = html;
    if (els.listingsProject) els.listingsProject.innerHTML = html;
  }

  function renderAreaStep() {
    els.search.value = state.query;
    renderAddress();
    renderChips();
    renderStarters();
    renderAreas();
    renderPicked();
    renderListings();
  }

  function field(id, label, hint, control) {
    return `<div class="field">
      <label for="${id}">${label}</label>
      ${control}
      ${hint ? `<span class="hint">${hint}</span>` : ""}
    </div>`;
  }

  function renderForm() {
    const form = filledForm();
    const area = neighborhood(form.neighborhoodId);
    const cap = rentCap();
    const addressBit = state.address ? " Adresse : " + state.address.label + "." : "";
    const capBit = cap && cap.monthly ? " Plafond de loyer retenu : " + euro(cap.monthly) + " hors charges." : "";
    els.projectIntro.textContent = (area
      ? "Quartier retenu : " + area.name + ". Les prix et loyers de départ viennent des médianes, tu peux les remplacer par l’annonce."
      : "Aucun quartier choisi : les montants de départ suivent la médiane lilloise des appartements.") + addressBit + capBit;
    els.form.innerHTML = [
      field("name", "Nom du projet", "", `<input id="name" name="name" type="text" value="${escapeAttr(form.name)}" placeholder="Ex. T2 Wazemmes" />`),
      `<div class="form-row">
        ${field("neighborhoodId", "Quartier", "", `<select id="neighborhoodId" name="neighborhoodId">
          <option value="">Lille, médiane appartement</option>
          ${NEIGHBORHOODS.map((item) => `<option value="${item.id}" ${form.neighborhoodId === item.id ? "selected" : ""}>${item.name}</option>`).join("")}
        </select>`)}
        ${field("dpe", "DPE", "G est déjà interdit à la location. F le sera en 2028.", `<select id="dpe" name="dpe">
          ${["A", "B", "C", "D", "E", "F", "G", "inconnu"].map((item) => `<option value="${item}" ${form.dpe === item ? "selected" : ""}>${item}</option>`).join("")}
        </select>`)}
      </div>`,
      `<div class="form-row">
        ${field("surface", "Surface (m²)", "", `<input id="surface" name="surface" type="number" min="8" step="1" value="${form.surface}" />`)}
        ${field("rooms", "Pièces", "", `<input id="rooms" name="rooms" type="number" min="1" step="1" value="${form.rooms}" />`)}
      </div>`,
      `<div class="form-row">
        ${field("price", "Prix d’achat (€)", "Laisse la médiane, ou mets le prix de l’annonce.", `<input id="price" name="price" type="number" min="0" step="1000" value="${form.price}" />`)}
        ${field("rent", "Loyer hors charges (€)", "À confronter au loyer de référence majoré.", `<input id="rent" name="rent" type="number" min="0" step="10" value="${form.rent}" />`)}
      </div>`,
      `<div class="form-row">
        ${field("works", "Travaux (€)", "", `<input id="works" name="works" type="number" min="0" step="500" value="${form.works}" />`)}
        ${field("furniture", "Meubles (€)", "Utile si tu loues en meublé.", `<input id="furniture" name="furniture" type="number" min="0" step="100" value="${form.furniture}" />`)}
      </div>`,
      `<div class="form-row">
        ${field("downPayment", "Apport (€)", "Par défaut, les frais de notaire plus 20 % du prix.", `<input id="downPayment" name="downPayment" type="number" min="0" step="500" value="${form.downPayment}" />`)}
        ${field("vacancy", "Vacance (%)", "Part de l’année sans loyer.", `<input id="vacancy" name="vacancy" type="number" min="0" max="100" step="1" value="${form.vacancy}" />`)}
      </div>`,
      `<div class="form-row">
        ${field("condo", "Charges de copro / mois (€)", "", `<input id="condo" name="condo" type="number" min="0" step="5" value="${form.condo}" />`)}
        ${field("propertyTax", "Taxe foncière / an (€)", "", `<input id="propertyTax" name="propertyTax" type="number" min="0" step="50" value="${form.propertyTax}" />`)}
      </div>`,
      `<div class="form-row">
        ${field("landlordInsurance", "Assurance PNO / an (€)", "", `<input id="landlordInsurance" name="landlordInsurance" type="number" min="0" step="10" value="${form.landlordInsurance}" />`)}
        ${field("management", "Gestion locative (%)", "0 si tu gères toi-même.", `<input id="management" name="management" type="number" min="0" max="100" step="0.5" value="${form.management}" />`)}
      </div>`,
      `<div class="form-row">
        ${field("rate", "Taux du prêt (%)", MARKET.loan.note, `<input id="rate" name="rate" type="number" min="0" step="0.05" value="${form.rate}" />`)}
        ${field("years", "Durée (années)", "", `<input id="years" name="years" type="number" min="5" max="25" step="1" value="${form.years}" />`)}
      </div>`,
      field("insurance", "Assurance emprunteur (%)", "Taux indicatif sur le capital emprunté.", `<input id="insurance" name="insurance" type="number" min="0" step="0.01" value="${form.insurance}" />`),
      `<div class="form-row">
        ${field("furnished", "Location", "", `<select id="furnished" name="furnished">
          <option value="false" ${form.furnished ? "" : "selected"}>Vide</option>
          <option value="true" ${form.furnished ? "selected" : ""}>Meublée</option>
        </select>`)}
        ${field("isNew", "Type de bien", "Le neuf a des frais de notaire plus bas.", `<select id="isNew" name="isNew">
          <option value="false" ${form.isNew ? "" : "selected"}>Ancien</option>
          <option value="true" ${form.isNew ? "selected" : ""}>Neuf</option>
        </select>`)}
      </div>`,
      field("builtBefore1948", "Année de construction", "À Lille, la déclaration de mise en location vise surtout les logements d’avant 1948, dans certains périmètres.", `<select id="builtBefore1948" name="builtBefore1948">
        <option value="false" ${form.builtBefore1948 ? "" : "selected"}>1948 ou après, ou inconnu</option>
        <option value="true" ${form.builtBefore1948 ? "selected" : ""}>Avant 1948</option>
      </select>`)
    ].join("");
    renderLive();
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function sourceOf(id) {
    return PUBLIC.sourceById(state.lookup, id);
  }

  function rentCap() {
    const source = sourceOf("encadrement");
    if (!source || source.status !== "ok") return null;
    const surface = Number(state.form.surface) || 0;
    const exact = source.data.exact;
    if (!exact || !surface) return { source: source.data, monthly: null };
    return {
      source: source.data,
      monthly: exact.majore * surface,
      reference: exact.reference * surface,
      majoreM2: exact.majore
    };
  }

  function euroM2(value) {
    if (!Number.isFinite(Number(value))) return "—";
    return (Math.round(Number(value) * 10) / 10).toString().replace(".", ",") + " €/m²";
  }

  function sourceText(source) {
    if (source.status === "error") return "Source indisponible pour le moment (" + source.detail + ").";
    if (source.status === "empty") return "Aucun résultat à cette adresse.";
    const data = source.data || {};
    if (source.id === "ban") return data.label + " · identifiant " + data.id;
    if (source.id === "insee") return data.nom + ", " + Number(data.population || 0).toLocaleString("fr-FR") + " habitants.";
    if (source.id === "quartier") return data.name + ", " + data.commune + ".";
    if (source.id === "cadastre") return "Parcelle " + data.idu + ", section " + data.section + ", " + data.contenance + " m².";
    if (source.id === "plu") return (data.zone || "") + (data.label ? " · " + data.label : "");
    if (source.id === "dpe") {
      const note = data.paused ? " La mise à jour nationale est en pause jusqu’en janvier 2027 ; les DPE déjà publiés restent lisibles." : "";
      return (data.total || 0) + " DPE à cette adresse." + note;
    }
    if (source.id === "bdnb") {
      return [
        data.annee_construction ? "Construit en " + data.annee_construction : "",
        data.nb_log ? data.nb_log + " logements" : "",
        data.usage_niveau_1_txt || "",
        data.mat_mur_txt ? "murs " + String(data.mat_mur_txt).toLowerCase() : "",
        data.classe_bilan_dpe ? "DPE bâtiment " + data.classe_bilan_dpe : ""
      ].filter(Boolean).join(" · ");
    }
    if (source.id === "georisques") return "Rapport de risques reçu.";
    if (source.id === "loyers") {
      const small = data.petits ? euroM2(data.petits.m2) : "—";
      const all = data.appartements ? euroM2(data.appartements.m2) : "—";
      return "Loyer prédit à Lille : " + all + " pour un appartement, " + small + " pour un T1-T2.";
    }
    if (source.id === "encadrement") {
      if (data.exact) {
        return data.zoneName + ", " + data.exact.epoch + " : référence " + euroM2(data.exact.reference) + ", plafond " + euroM2(data.exact.majore) + ".";
      }
      const caps = (data.options || []).map((item) => item.majore).filter((value) => Number.isFinite(value));
      if (!caps.length) return data.zoneName + ". Le millésime en cours n’a pas de ligne pour ces critères.";
      return data.zoneName + ". Année de construction à confirmer : plafonds de " + euroM2(Math.min(...caps)) + " à " + euroM2(Math.max(...caps)) + ".";
    }
    if (source.id === "rnic") {
      return (data.exact ? "" : "Copropriété la plus proche, à confirmer : ") + (data.name || "Copropriété") + " · " + (data.address || "") + " · " + (data.housing || data.lots || "?") + " lots d’habitation · " + (data.syndic || "syndic non renseigné") + " · à " + data.distance + " m.";
    }
    if (source.id === "dml") return data.inside ? "L’adresse est dans un périmètre de déclaration de mise en location." : "L’adresse est hors des périmètres publiés.";
    if (source.id === "division") return data.inside ? "Une division du logement demanderait une autorisation préalable." : "Hors périmètre d’autorisation de division publié.";
    if (source.id === "dvf") {
      return data.count + " ventes d’un seul appartement depuis 2023, section " + data.section + ", rayon " + data.radius + " m. Médiane " + euroM2(data.medianM2) + ".";
    }
    return "Donnée reçue.";
  }

  function riskText() {
    const bdnb = sourceOf("bdnb");
    const geo = sourceOf("georisques");
    if (geo && geo.status === "ok") return "Le rapport Géorisques a répondu pour cette adresse.";
    if (!bdnb || bdnb.status !== "ok") return "Les aléas n’ont pas pu être lus.";
    const data = bdnb.data;
    const bits = [
      data.alea_argile ? "argiles " + data.alea_argile : "",
      data.alea_radon ? "radon " + data.alea_radon : "",
      data.alea_sismique ? "séisme " + data.alea_sismique : "",
      data.alea_debordement ? "débordement " + data.alea_debordement : "",
      data.alea_ruissellement ? "ruissellement " + data.alea_ruissellement : ""
    ].filter(Boolean);
    const closed = geo && geo.status === "error"
      ? " Géorisques est fermé du 24 au 28 décembre 2026. Les aléas ci-dessous viennent de la BDNB, qui reprend les zonages Géorisques."
      : "";
    return (bits.length ? bits.join(" · ") : "Aucun aléa renseigné dans la BDNB.") + closed;
  }

  function renderAddress() {
    els.addressSearch.value = state.addressQuery || "";
    if (!state.lookup || !state.address) {
      els.addressResult.innerHTML = "";
      return;
    }
    const quartier = sourceOf("quartier");
    const bdnb = sourceOf("bdnb");
    const dvf = sourceOf("dvf");
    const cap = rentCap();
    const dpe = sourceOf("dpe");
    const year = state.lookup.year;
    const cards = (state.lookup.sources || []).map((source) => {
      const text = source.id === "georisques" || (source.id === "bdnb" && source.status === "ok")
        ? (source.id === "georisques" ? riskText() : sourceText(source))
        : sourceText(source);
      return `<article class="source-card ${source.status}">
        <strong>${escapeHtml(source.label)}</strong>
        <p>${escapeHtml(text)}</p>
      </article>`;
    }).join("");
    const dpeCards = dpe && dpe.data.results ? dpe.data.results.map((item) => {
      return `<article class="dpe-card">
        <strong>DPE ${escapeHtml(item.etiquette_dpe || "?")} · ${escapeHtml(item.surface_habitable_logement || "?")} m²</strong>
        <p>${escapeHtml(item.date_etablissement_dpe || "")} · ${escapeHtml(item.numero_dpe || "")} · GES ${escapeHtml(item.etiquette_ges || "?")}</p>
        <button type="button" class="pick" data-dpe="${escapeAttr(item.numero_dpe)}">Utiliser ce DPE</button>
      </article>`;
    }).join("") : "";
    const sales = dvf && dvf.status === "ok" && dvf.data.recent ? dvf.data.recent.map((sale) => {
      return `<p>${escapeHtml(sale.date)} · ${escapeHtml(sale.address)} · ${escapeHtml(sale.surface)} m² · ${euro(sale.price)} · ${euroM2(sale.priceM2)}</p>`;
    }).join("") : "";
    els.addressResult.innerHTML = `<article class="address-fiche">
      <h2>${escapeHtml(state.address.label)}</h2>
      <p>${quartier && quartier.status === "ok" ? "Quartier officiel : " + escapeHtml(quartier.data.name) + "." : "Quartier officiel non trouvé."}
      ${year ? " Construction : " + escapeHtml(year) + "." : ""}
      ${cap && cap.monthly ? " Plafond de loyer : " + euro(cap.monthly) + " hors charges pour " + escapeHtml(state.form.surface) + " m²." : ""}
      ${dvf && dvf.status === "ok" ? " Ventes proches : médiane " + euroM2(dvf.data.medianM2) + "." : ""}</p>
      <p>${escapeHtml(riskText())}</p>
      <div class="row-actions">
        <button type="button" class="secondary" id="use-address">Utiliser cette adresse pour le projet</button>
        ${dvf && dvf.status === "ok" && dvf.data.medianM2 ? `<button type="button" class="ghost" id="use-dvf-price">Prendre le prix médian des ventes proches</button>` : ""}
      </div>
      ${dpeCards ? `<h3 class="picked-title">DPE publiés</h3><div class="dpe-list">${dpeCards}</div>` : ""}
      ${sales ? `<h3 class="picked-title">Ventes récentes</h3>${sales}` : ""}
      <h3 class="picked-title">Bases consultées</h3>
      <div class="source-list">${cards}</div>
    </article>`;
  }

  async function runLookup(place) {
    state.address = place;
    state.addressQuery = place.label;
    state.lookup = null;
    els.addressSuggest.innerHTML = "";
    els.addressStatus.classList.remove("hidden");
    els.addressStatus.textContent = "Lecture des bases publiques pour " + place.label + "…";
    els.addressResult.innerHTML = "";
    saveState();
    try {
      const yearHint = state.form.builtBefore1948 ? 1900 : "";
      state.lookup = await PUBLIC.lookup(place, {
        rooms: state.form.rooms,
        furnished: state.form.furnished,
        year: yearHint
      });
      const quartier = sourceOf("quartier");
      if (quartier && quartier.data.neighborhoodId) {
        state.picked[quartier.data.neighborhoodId] = true;
        if (!state.form.neighborhoodId) applyNeighborhood(quartier.data.neighborhoodId);
      }
      if (state.lookup.year) state.form.builtBefore1948 = Number(state.lookup.year) < 1948;
      els.addressStatus.textContent = "Bases publiques lues pour " + place.label + ".";
      if (!state.lookup.inLille) els.addressStatus.textContent += " Cette adresse n’est pas dans Lille, Hellemmes ou Lomme.";
    } catch (err) {
      els.addressStatus.textContent = "La lecture des bases publiques a échoué. Réessaie dans un instant.";
    }
    saveState();
    renderAddress();
    renderPicked();
    renderListings();
  }

  function projectVerdict(result, dpe) {
    const cap = rentCap();
    return CALC.verdict(result, dpe, cap && cap.monthly);
  }

  function renderLive() {
    const result = currentResult();
    const verdict = projectVerdict(result, state.form.dpe);
    els.live.innerHTML = `
      <article class="result-card verdict ${verdict.id}">
        <h3>${verdict.label}</h3>
        <p>${verdict.reasons.join(" ")}</p>
      </article>
      <article class="result-card"><h3>Coût total</h3><strong>${euro(result.totalCost)}</strong><p>Dont notaire ${euro(result.notary)}</p></article>
      <article class="result-card"><h3>Mensualité</h3><strong>${euro(result.monthlyDebt)}</strong><p>Prêt ${euro(result.loan)}</p></article>
      <article class="result-card"><h3>Rendement brut</h3><strong>${pct(result.grossYield)}</strong><p>Net avant impôt ${pct(result.netYield)}</p></article>
      <article class="result-card"><h3>Cash-flow</h3><strong>${euro(result.cashflowMonth)}</strong><p>Par mois, après crédit</p></article>
    `;
  }

  function alertsFor(form, result) {
    const area = neighborhood(form.neighborhoodId);
    const items = [];
    if (form.dpe === "G") {
      items.push({ title: "DPE G", text: "Ce logement ne peut plus être mis en location.", href: MARKET.links.dpe });
    } else if (form.dpe === "F") {
      items.push({ title: "DPE F", text: "Location encore possible, mais plus à partir du 1er janvier 2028. Le loyer est déjà gelé.", href: MARKET.links.dpe });
    } else if (form.dpe === "E") {
      items.push({ title: "DPE E", text: "À partir du 1er janvier 2034, un logement classé E ne pourra plus être loué.", href: MARKET.links.dpe });
    }
    const cap = rentCap();
    if (cap && cap.monthly) {
      const over = Number(form.rent) > cap.monthly + 1;
      items.push({
        title: over ? "Loyer au-dessus du plafond" : "Encadrement des loyers",
        text: (over ? "Le loyer saisi dépasse le plafond calculé. " : "")
          + "À cette adresse, le loyer de référence majoré est de " + euro(cap.monthly) + " hors charges pour " + form.surface + " m² (" + String(cap.majoreM2).replace(".", ",") + " €/m², " + (cap.source.exact ? cap.source.exact.epoch : "") + ").",
        href: MARKET.links.rentCap
      });
    } else {
      items.push({
        title: "Encadrement des loyers",
        text: "À Lille, Hellemmes et Lomme, le loyer de base ne peut pas dépasser le loyer de référence majoré, sauf complément justifié. Cherche l’adresse pour lire le plafond du secteur.",
        href: MARKET.links.rentCap
      });
    }
    if (area && result.rentM2 > area.rentM2 * 1.15) {
      items.push({
        title: "Loyer au-dessus du quartier",
        text: "Le loyer saisi dépasse de plus de 15 % le loyer médian de " + area.name + ". Vérifie qu’il reste sous le plafond."
      });
    }
    const dml = sourceOf("dml");
    if (form.builtBefore1948 && (!dml || dml.status !== "ok" || dml.data.inside)) {
      items.push({
        title: "Déclaration de mise en location",
        text: dml && dml.status === "ok" && dml.data.inside
          ? "L’adresse est dans un périmètre publié. Un logement d’avant 1948 doit être déclaré dans les 15 jours après la mise en location."
          : "À Lille, un logement d’avant 1948 situé dans un périmètre défini peut devoir être déclaré dans les 15 jours après la mise en location.",
        href: MARKET.links.permit
      });
    }
    const division = sourceOf("division");
    if (division && division.status === "ok" && division.data.inside) {
      items.push({
        title: "Division du logement",
        text: "L’adresse est dans un périmètre où diviser un logement demande une autorisation préalable.",
        href: MARKET.links.permit
      });
    }
    if (result.cashflowMonth < 0) {
      items.push({
        title: "Cash-flow négatif",
        text: "Chaque mois, le projet demande " + euro(Math.abs(result.cashflowMonth)) + " avec ces hypothèses."
      });
    }
    return items;
  }

  function planText(form, result, verdict) {
    const area = neighborhood(form.neighborhoodId);
    const lines = [
      "Locatif Lille",
      form.name || "Projet locatif",
      area ? area.name + ", " + area.commune : "Lille",
      state.address ? state.address.label : "",
      "",
      "Bien",
      "- Surface : " + form.surface + " m²",
      "- Prix : " + euroExact(result.price),
      "- Loyer : " + euroExact(result.rent),
      "- DPE : " + form.dpe,
      "- Location : " + (form.furnished ? "meublée" : "vide"),
      "",
      "Chiffres",
      "- Coût total : " + euro(result.totalCost),
      "- Apport : " + euro(result.downPayment),
      "- Prêt : " + euro(result.loan),
      "- Mensualité : " + euro(result.monthlyDebt),
      "- Rendement brut : " + pct(result.grossYield),
      "- Rendement net avant impôt : " + pct(result.netYield),
      "- Cash-flow mensuel : " + euro(result.cashflowMonth),
      "- Lecture : " + verdict.label,
      "",
      "Points de vigilance"
    ];
    alertsFor(form, result).forEach((item) => lines.push("- " + item.title + " : " + item.text));
    lines.push("");
    lines.push("Checklist");
    CHECKLIST.forEach((group) => {
      lines.push("");
      lines.push(group.label);
      group.items.forEach((item) => {
        lines.push((state.checked[item.id] ? "[x] " : "[ ] ") + item.text);
      });
    });
    lines.push("");
    if (state.lookup) {
      lines.push("");
      lines.push("Bases publiques");
      state.lookup.sources.forEach((source) => {
        lines.push("- " + source.label + " : " + (source.id === "georisques" ? riskText() : sourceText(source)));
      });
    }
    const criteria = LISTINGS.criteriaFrom(form, area);
    lines.push("");
    lines.push("Recherches d’annonces");
    LISTINGS.searches(criteria).forEach((item) => {
      lines.push("- " + item.name + " : " + item.href);
    });
    lines.push("");
    lines.push("Repères de quartier : Figaro Immobilier, " + MARKET.asOf + ". Les autres critères viennent des bases publiques citées. Calcul indicatif, pas un conseil en investissement ni une offre de prêt.");
    return lines.join("\n");
  }

  function exportHtml(form, result, verdict) {
    const text = planText(form, result, verdict)
      .split("\n")
      .map((line) => "<p>" + line.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</p>")
      .join("");
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8" /><title>Fiche Locatif Lille</title>
      <style>body{font-family:"Trebuchet MS","Segoe UI",sans-serif;max-width:720px;margin:24px auto;padding:0 16px;color:#1d2430}p{margin:0 0 6px}</style>
      </head><body><h1>Fiche Locatif Lille</h1>${text}</body></html>`;
  }

  function renderPlan() {
    const form = filledForm();
    const result = CALC.project(form);
    const verdict = projectVerdict(result, form.dpe);
    const area = neighborhood(form.neighborhoodId);
    els.planIntro.textContent = (form.name || "Projet") + " · " + (area ? area.name : "Lille") + " · lecture indicative.";
    els.planSummary.innerHTML = `
      <article class="result-card verdict ${verdict.id}">
        <h3>${verdict.label}</h3>
        <p>${verdict.reasons.join(" ")}</p>
      </article>
      <div class="results">
        <article class="result-card"><h3>Coût total</h3><strong>${euro(result.totalCost)}</strong></article>
        <article class="result-card"><h3>Cash-flow</h3><strong>${euro(result.cashflowMonth)}</strong></article>
        <article class="result-card"><h3>Brut</h3><strong>${pct(result.grossYield)}</strong></article>
        <article class="result-card"><h3>Mensualité</h3><strong>${euro(result.monthlyDebt)}</strong></article>
      </div>`;
    els.alerts.innerHTML = `<h2 class="picked-title">Points de vigilance</h2>` + alertsFor(form, result).map((item) => {
      const link = item.href ? ` <a href="${item.href}" target="_blank" rel="noreferrer">Vérifier</a>` : "";
      return `<article class="alert"><strong>${item.title}</strong><p>${item.text}${link}</p></article>`;
    }).join("");
    els.checklist.innerHTML = CHECKLIST.map((group) => {
      const items = group.items.map((item) => {
        const done = !!state.checked[item.id];
        return `<label class="check-item ${done ? "done" : ""}">
          <input type="checkbox" data-check="${item.id}" ${done ? "checked" : ""} />
          <span>${item.text}</span>
        </label>`;
      }).join("");
      return `<section class="aisle"><h2>${group.label}</h2>${items}</section>`;
    }).join("");
    els.share.value = planText(form, result, verdict);
  }

  function readForm() {
    const data = new FormData(els.form);
    const next = { ...state.form };
    ["name", "neighborhoodId", "dpe"].forEach((key) => {
      next[key] = String(data.get(key) || "");
    });
    ["surface", "rooms", "price", "rent", "works", "furniture", "downPayment", "vacancy", "condo", "propertyTax", "landlordInsurance", "management", "rate", "years", "insurance"].forEach((key) => {
      const value = data.get(key);
      next[key] = value === "" ? "" : Number(value);
    });
    next.furnished = data.get("furnished") === "true";
    next.isNew = data.get("isNew") === "true";
    next.builtBefore1948 = data.get("builtBefore1948") === "true";
    state.form = next;
    state.targetId = next.neighborhoodId;
    saveState();
  }

  document.body.addEventListener("click", function (event) {
    const step = event.target.closest("[data-step]");
    if (step) {
      const next = Number(step.dataset.step);
      if (next === 1) renderAreaStep();
      if (next === 2) {
        renderForm();
        renderListings();
      }
      if (next === 3) renderPlan();
      setStep(next);
      return;
    }
    const profile = event.target.closest("[data-profile]");
    if (profile) {
      state.profile = profile.dataset.profile;
      saveState();
      renderAreaStep();
      return;
    }
    const starter = event.target.closest("[data-starter]");
    if (starter) {
      const item = STARTERS.find((entry) => entry.id === starter.dataset.starter);
      if (!item) return;
      state.starterId = item.id;
      applyNeighborhood(item.neighborhoodId, item);
      showToast(item.name + " prêt à chiffrer.");
      renderAreaStep();
      return;
    }
    const pick = event.target.closest("[data-pick]");
    if (pick) {
      const id = pick.dataset.pick;
      if (state.picked[id]) delete state.picked[id];
      else state.picked[id] = true;
      saveState();
      renderAreaStep();
      return;
    }
    const target = event.target.closest("[data-target]");
    if (target) {
      applyNeighborhood(target.dataset.target);
      showToast("Quartier retenu pour le projet.");
      renderForm();
      renderListings();
      setStep(2);
      return;
    }
    const fiche = event.target.closest("[data-fiche]");
    if (fiche) {
      state.openArea = state.openArea === fiche.dataset.fiche ? "" : fiche.dataset.fiche;
      saveState();
      renderAreas();
      return;
    }
    const suggestion = event.target.closest("[data-address]");
    if (suggestion) {
      const place = addressChoices[Number(suggestion.dataset.address)];
      if (place) runLookup(place);
      return;
    }
    if (event.target.closest("#use-address")) {
      applyAddressToProject();
      return;
    }
    if (event.target.closest("#use-dvf-price")) {
      const dvf = sourceOf("dvf");
      const surface = Number(state.form.surface) || 40;
      if (dvf && dvf.data.medianM2) {
        state.form.price = Math.round(dvf.data.medianM2 * surface);
        state.form.downPayment = "";
        saveState();
        showToast("Prix calé sur la médiane des ventes proches.");
        renderAddress();
      }
      return;
    }
    const dpeButton = event.target.closest("[data-dpe]");
    if (dpeButton) {
      applyDpe(dpeButton.dataset.dpe);
    }
  });

  els.search.addEventListener("input", function () {
    state.query = els.search.value;
    saveState();
    renderAreas();
  });

  let addressTimer = 0;
  let addressChoices = [];
  els.addressSearch.addEventListener("input", function () {
    state.addressQuery = els.addressSearch.value;
    saveState();
    clearTimeout(addressTimer);
    const query = state.addressQuery;
    if (query.trim().length < 3) {
      els.addressSuggest.innerHTML = "";
      return;
    }
    addressTimer = setTimeout(async function () {
      try {
        addressChoices = await PUBLIC.searchAddress(query);
        els.addressSuggest.innerHTML = addressChoices.map((place, index) => {
          return `<button type="button" data-address="${index}">${escapeHtml(place.label)}</button>`;
        }).join("") || `<p class="hint">Aucune adresse trouvée.</p>`;
      } catch (err) {
        els.addressSuggest.innerHTML = `<p class="hint">La recherche d’adresse ne répond pas.</p>`;
      }
    }, 280);
  });

  function applyAddressToProject() {
    if (!state.address || !state.lookup) return;
    const quartier = sourceOf("quartier");
    if (quartier && quartier.data.neighborhoodId && state.form.neighborhoodId !== quartier.data.neighborhoodId) {
      applyNeighborhood(quartier.data.neighborhoodId);
    }
    if (!state.form.name) state.form.name = state.address.label;
    if (state.lookup.year) state.form.builtBefore1948 = Number(state.lookup.year) < 1948;
    saveState();
    renderForm();
    setStep(2);
    showToast("Adresse reprise dans le projet.");
  }

  function applyDpe(numero) {
    const dpe = sourceOf("dpe");
    const item = dpe && (dpe.data.results || []).find((row) => row.numero_dpe === numero);
    if (!item) return;
    const previousSurface = Number(state.form.surface) || 40;
    const nextSurface = item.surface_habitable_logement ? Math.round(Number(item.surface_habitable_logement)) : previousSurface;
    if (nextSurface > 0 && nextSurface !== previousSurface) {
      if (state.form.price !== "" && state.form.price != null) {
        state.form.price = Math.round(Number(state.form.price) * nextSurface / previousSurface);
      }
      if (state.form.rent !== "" && state.form.rent != null) {
        state.form.rent = Math.round(Number(state.form.rent) * nextSurface / previousSurface);
      }
      state.form.surface = nextSurface;
      state.form.downPayment = "";
    }
    const dvf = sourceOf("dvf");
    const guessedRooms = dvf && dvf.status === "ok" ? PUBLIC.roomsFromSales(dvf.data.sales || dvf.data.recent, state.form.surface) : null;
    if (guessedRooms) state.form.rooms = guessedRooms;
    const area = neighborhood(state.form.neighborhoodId);
    if (state.address && (!state.form.name || (area && state.form.name === area.name))) {
      state.form.name = state.address.label;
    }
    if (item.etiquette_dpe) state.form.dpe = item.etiquette_dpe;
    if (item.annee_construction) {
      state.lookup.year = item.annee_construction;
      state.form.builtBefore1948 = Number(item.annee_construction) < 1948;
    }
    state.form.downPayment = "";
    saveState();
    PUBLIC.refreshRent(state.lookup, {
      rooms: state.form.rooms,
      furnished: state.form.furnished,
      year: state.lookup.year
    }).then(function () {
      saveState();
      renderAddress();
      renderListings();
      showToast("DPE " + item.etiquette_dpe + " repris.");
    });
  }

  els.form.addEventListener("input", function () {
    readForm();
    renderLive();
    renderListings();
  });

  els.form.addEventListener("change", function (event) {
    readForm();
    renderListings();
    if (event.target && event.target.name === "neighborhoodId" && state.form.neighborhoodId) {
      applyNeighborhood(state.form.neighborhoodId);
      renderForm();
      return;
    }
    if (state.lookup && event.target && (event.target.name === "rooms" || event.target.name === "furnished" || event.target.name === "surface")) {
      PUBLIC.refreshRent(state.lookup, {
        rooms: state.form.rooms,
        furnished: state.form.furnished,
        year: state.lookup.year
      }).then(function () {
        saveState();
        renderForm();
      });
      return;
    }
    renderLive();
  });

  document.getElementById("to-project").addEventListener("click", function () {
    if (!state.form.neighborhoodId && selectedAreas()[0]) applyNeighborhood(selectedAreas()[0].id);
    renderForm();
    renderListings();
    setStep(2);
  });

  document.getElementById("to-plan").addEventListener("click", function () {
    renderPlan();
    setStep(3);
  });

  document.getElementById("back-area").addEventListener("click", function () {
    renderAreaStep();
    setStep(1);
  });

  document.getElementById("back-project").addEventListener("click", function () {
    renderForm();
    renderListings();
    setStep(2);
  });

  els.checklist.addEventListener("change", function (event) {
    const box = event.target.closest("[data-check]");
    if (!box) return;
    state.checked[box.dataset.check] = box.checked;
    saveState();
    renderPlan();
  });

  document.getElementById("copy-plan").addEventListener("click", async function () {
    try {
      await navigator.clipboard.writeText(els.share.value);
      showToast("Plan copié.");
    } catch (err) {
      els.share.select();
      document.execCommand("copy");
      showToast("Plan copié.");
    }
  });

  document.getElementById("share-plan").addEventListener("click", async function () {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Locatif Lille", text: els.share.value });
        return;
      } catch (err) {}
    }
    try {
      await navigator.clipboard.writeText(els.share.value);
      showToast("Plan copié, prêt à coller.");
    } catch (err) {
      els.share.select();
      showToast("Sélectionne le texte pour le copier.");
    }
  });

  document.getElementById("export-plan").addEventListener("click", function () {
    const form = filledForm();
    const result = CALC.project(form);
    const verdict = projectVerdict(result, form.dpe);
    const blob = new Blob([exportHtml(form, result, verdict)], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fiche-locatif-lille.html";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Fiche exportée.");
  });

  window.LocatifLille = { state, currentResult, filledForm };

  renderAreaStep();
  setStep(state.step || 1);
  if (state.step === 2) renderForm();
  if (state.step === 3) renderPlan();
  if (state.address && !state.lookup) runLookup(state.address);
})();
