(function (root) {
  const RENT_CSV = "https://loyerconforme.com/open-data/encadrement-des-loyers/loyers-reference.csv";
  const RENT_ZONES = "https://loyerconforme.com/open-data/encadrement-des-loyers/zonages.geojson";
  const cache = { rents: null, zones: null };

  const QUARTIER_TO_NEIGHBORHOOD = {
    wazemmes: "wazemmes",
    "vieux lille": "vieux-lille",
    "lille centre": "centre",
    "vauban esquermes": "vauban",
    fives: "fives",
    "lille moulins": "moulins",
    "bois blancs": "bois-blancs",
    "lille sud": "lille-sud",
    "faubourg de bethune": "faubourg-bethune",
    "saint maurice pellevoisin": "saint-maurice"
  };

  function streetToken(label) {
    const words = normalize(label).split(" ").filter((word) => {
      return word.length > 3 && !["lille", "lomme", "hellemmes", "impasse", "avenue", "boulevard", "place"].includes(word) && !/^\d+$/.test(word);
    });
    return words.sort((a, b) => b.length - a.length)[0] || "";
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;
    const source = String(text || "");
    for (let i = 0; i < source.length; i++) {
      const ch = source[i];
      if (quoted) {
        if (ch === '"' && source[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (ch !== "\r") cell += ch;
    }
    if (cell || row.length) {
      row.push(cell);
      rows.push(row);
    }
    const header = rows.shift() || [];
    return rows
      .filter((item) => item.length === header.length && item.some(Boolean))
      .map((item) => Object.fromEntries(header.map((key, index) => [key, item[index]])));
  }

  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];
      const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInGeometry(lon, lat, geometry) {
    if (!geometry) return false;
    const polygons = geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [];
    return polygons.some((polygon) => {
      if (!polygon[0] || !pointInRing(lon, lat, polygon[0])) return false;
      return !polygon.slice(1).some((hole) => pointInRing(lon, lat, hole));
    });
  }

  function distanceM(lat1, lon1, lat2, lon2) {
    const toRad = Math.PI / 180;
    const dLat = (lat2 - lat1) * toRad;
    const dLon = (lon2 - lon1) * toRad;
    const a = Math.sin(dLat / 2) ** 2
      + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  function epochFromYear(year) {
    const value = Number(year);
    if (!Number.isFinite(value) || value <= 0) return "";
    if (value < 1946) return "avant 1946";
    if (value <= 1970) return "1946-1970";
    if (value <= 1990) return "1971-1990";
    return "après 1990";
  }

  function piecesForRooms(rooms) {
    const value = Math.max(1, Math.round(Number(rooms) || 1));
    return String(Math.min(4, value));
  }

  function median(values) {
    const list = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
    if (!list.length) return null;
    const mid = Math.floor(list.length / 2);
    return list.length % 2 ? list[mid] : (list[mid - 1] + list[mid]) / 2;
  }

  function inDateRange(day, start, end) {
    if (start && day < start) return false;
    if (end && day > end) return false;
    return true;
  }

  function matchRent(rows, query) {
    const day = query.day || new Date().toISOString().slice(0, 10);
    const zone = String(query.zone || "");
    const pieces = piecesForRooms(query.rooms);
    const meuble = query.furnished ? "true" : "false";
    const epoch = epochFromYear(query.year);
    const current = (rows || []).filter((row) => {
      return row.territoire === "lille"
        && String(row.zone) === zone
        && String(row.nombre_pieces) === pieces
        && String(row.meuble) === meuble
        && inDateRange(day, row.date_debut, row.date_fin);
    });
    const exact = epoch ? current.find((row) => row.epoque_construction === epoch) : null;
    return {
      zone,
      pieces,
      epoch,
      exact: exact ? rentRow(exact) : null,
      options: current.map(rentRow)
    };
  }

  function rentRow(row) {
    return {
      epoch: row.epoque_construction,
      reference: Number(row.loyer_reference),
      majore: Number(row.loyer_reference_majore),
      minore: Number(row.loyer_reference_minore),
      from: row.date_debut,
      to: row.date_fin,
      arrete: row.arrete_date,
      zoneName: row.zone_nom
    };
  }

  function summarizeSales(rows, lon, lat, options) {
    const radius = (options && options.radius) || 250;
    const since = (options && options.since) || "2023-01-01";
    const groups = new Map();
    (rows || []).forEach((row) => {
      if (row.nature_mutation !== "Vente") return;
      if (!groups.has(row.id_mutation)) groups.set(row.id_mutation, []);
      groups.get(row.id_mutation).push(row);
    });
    const sales = [];
    groups.forEach((items) => {
      const apartments = [];
      const seen = new Set();
      items.forEach((row) => {
        if (row.type_local !== "Appartement") return;
        const key = [row.lot1_numero || "", row.surface_reelle_bati || "", row.adresse_numero || "", row.adresse_nom_voie || ""].join("|");
        if (seen.has(key)) return;
        seen.add(key);
        apartments.push(row);
      });
      const houses = items.filter((row) => row.type_local === "Maison");
      if (apartments.length !== 1 || houses.length) return;
      const row = apartments[0];
      const surface = Number(row.surface_reelle_bati);
      const price = Number(row.valeur_fonciere);
      const saleLat = Number(row.latitude);
      const saleLon = Number(row.longitude);
      if (!(surface > 9) || !(price > 10000) || !Number.isFinite(saleLat) || !Number.isFinite(saleLon)) return;
      if (String(row.date_mutation || "") < since) return;
      const distance = distanceM(lat, lon, saleLat, saleLon);
      if (distance > radius) return;
      const priceM2 = price / surface;
      if (priceM2 < 800 || priceM2 > 12000) return;
      sales.push({
        date: row.date_mutation,
        price,
        surface,
        priceM2,
        rooms: row.nombre_pieces_principales,
        address: [row.adresse_numero, row.adresse_nom_voie].filter(Boolean).join(" "),
        distance: Math.round(distance)
      });
    });
    sales.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return {
      radius,
      since,
      count: sales.length,
      medianM2: median(sales.map((sale) => sale.priceM2)),
      recent: sales.slice(0, 5),
      sales
    };
  }

  function roomsFromSales(sales, surface) {
    const area = Number(surface);
    if (!(area > 0)) return null;
    const span = Math.max(4, area * 0.15);
    const close = (sales || []).filter((sale) => {
      return Number(sale.rooms) > 0 && Math.abs(Number(sale.surface) - area) <= span;
    });
    if (close.length < 3) return null;
    const counts = {};
    close.forEach((sale) => {
      const rooms = Math.round(Number(sale.rooms));
      counts[rooms] = (counts[rooms] || 0) + 1;
    });
    let best = null;
    let bestCount = 0;
    Object.keys(counts).forEach((rooms) => {
      if (counts[rooms] > bestCount) {
        best = Number(rooms);
        bestCount = counts[rooms];
      }
    });
    if (bestCount / close.length < 0.6) return null;
    return best;
  }

  function neighborhoodIdForQuartier(name) {
    return QUARTIER_TO_NEIGHBORHOOD[normalize(name)] || "";
  }

  async function fetchText(url, timeout) {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeout || 15000) });
    const text = await response.text();
    if (!response.ok) throw new Error("HTTP " + response.status);
    return { response, text };
  }

  async function fetchJson(url, timeout) {
    const { response, text } = await fetchText(url, timeout);
    const type = response.headers.get("content-type") || "";
    if (!type.includes("json") && !text.trim().startsWith("{") && !text.trim().startsWith("[")) {
      throw new Error("réponse non JSON");
    }
    return JSON.parse(text);
  }

  async function readSource(id, label, loader) {
    try {
      const data = await loader();
      return { id, label, status: data && data.empty ? "empty" : "ok", data: data || {} };
    } catch (err) {
      return { id, label, status: "error", detail: err && err.message ? err.message : "indisponible", data: {} };
    }
  }

  function bboxAround(lon, lat, delta) {
    return [lon - delta, lat - delta, lon + delta, lat + delta].join(",");
  }

  async function searchAddress(query) {
    const text = String(query || "").trim();
    if (text.length < 3) return [];
    const url = "https://data.geopf.fr/geocodage/search/?q=" + encodeURIComponent(text) + "&limit=6";
    const data = await fetchJson(url);
    let features = data.features || [];
    const local = features.filter((feature) => feature.properties && feature.properties.citycode === "59350");
    if (!local.length && !normalize(text).includes("lille")) {
      const retry = await fetchJson("https://data.geopf.fr/geocodage/search/?q=" + encodeURIComponent(text + " Lille") + "&limit=6");
      features = retry.features || [];
    }
    return features.map((feature) => ({
      label: feature.properties.label,
      id: feature.properties.id,
      lon: feature.geometry.coordinates[0],
      lat: feature.geometry.coordinates[1],
      citycode: feature.properties.citycode,
      postcode: feature.properties.postcode,
      city: feature.properties.city,
      housenumber: feature.properties.housenumber || "",
      score: feature.properties.score
    }));
  }

  async function loadRents() {
    if (!cache.rents) cache.rents = parseCsv((await fetchText(RENT_CSV, 20000)).text);
    return cache.rents;
  }

  async function loadZones() {
    if (!cache.zones) cache.zones = await fetchJson(RENT_ZONES, 20000);
    return cache.zones;
  }

  function sectionCode(parcel) {
    const prefix = String(parcel.com_abs || "000").padStart(3, "0");
    const section = String(parcel.section || "").padStart(2, "0");
    return prefix + section;
  }

  async function lookup(place, criteria) {
    const lon = Number(place.lon);
    const lat = Number(place.lat);
    const day = (criteria && criteria.day) || new Date().toISOString().slice(0, 10);
    const geom = encodeURIComponent(JSON.stringify({ type: "Point", coordinates: [lon, lat] }));
    const rooms = criteria && criteria.rooms;
    const furnished = !!(criteria && criteria.furnished);

    const sources = await Promise.all([
      readSource("ban", "Base Adresse Nationale", async () => ({
        label: place.label,
        id: place.id,
        city: place.city,
        postcode: place.postcode
      })),
      readSource("insee", "Commune INSEE", async () => {
        const code = place.citycode || "59350";
        return fetchJson("https://geo.api.gouv.fr/communes/" + encodeURIComponent(code) + "?fields=nom,code,population,codesPostaux,epci");
      }),
      readSource("quartier", "Quartiers officiels de Lille", async () => {
        const data = await fetchJson("https://data.lillemetropole.fr/geoserver/ogc/features/v1/collections/ville_lille:limite_des_quartiers_de_lille_et_de_ses_communes_associees/items?bbox=" + bboxAround(lon, lat, 0.01) + "&limit=20&f=json");
        const hit = (data.features || []).find((feature) => pointInGeometry(lon, lat, feature.geometry));
        if (!hit) return { empty: true };
        return {
          name: hit.properties.quartier,
          commune: hit.properties.commune,
          neighborhoodId: neighborhoodIdForQuartier(hit.properties.quartier)
        };
      }),
      readSource("cadastre", "Cadastre IGN", async () => {
        const data = await fetchJson("https://apicarto.ign.fr/api/cadastre/parcelle?geom=" + geom);
        const feature = (data.features || [])[0];
        if (!feature) return { empty: true };
        const props = feature.properties || {};
        return {
          idu: props.idu,
          section: props.section,
          numero: props.numero,
          contenance: props.contenance,
          commune: props.nom_com,
          sectionCode: sectionCode(props)
        };
      }),
      readSource("plu", "Plan local d’urbanisme", async () => {
        const data = await fetchJson("https://apicarto.ign.fr/api/gpu/zone-urba?geom=" + geom);
        const feature = (data.features || [])[0];
        if (!feature) return { empty: true };
        const props = feature.properties || {};
        return { zone: props.libelle, label: props.libelong, type: props.typezone, document: props.idurba };
      }),
      readSource("dpe", "DPE ADEME", async () => {
        const select = "numero_dpe,etiquette_dpe,etiquette_ges,adresse_ban,surface_habitable_logement,date_etablissement_dpe,annee_construction,type_batiment,conso_5_usages_par_m2_ep";
        const data = await fetchJson("https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines?identifiant_ban_eq=" + encodeURIComponent(place.id) + "&size=8&select=" + select);
        const results = (data.results || []).slice().sort((a, b) => String(b.date_etablissement_dpe).localeCompare(String(a.date_etablissement_dpe)));
        return { total: data.total || results.length, results, paused: true };
      }),
      readSource("bdnb", "Base nationale des bâtiments", async () => {
        const select = "batiment_groupe_id,annee_construction,nb_log,nb_niveau,usage_niveau_1_txt,mat_mur_txt,classe_bilan_dpe,hauteur_mean,alea_argile,alea_radon,alea_sismique,alea_debordement,alea_ruissellement,numero_immat_principal,nb_log_rnc,contrainte_urbanisme_ac1,zone_plu_bati_patrimonial,quartier_prioritaire,nom_quartier_qpv,type_energie_chauffage,code_iris,l_libelle_adr";
        const rows = await fetchJson("https://api.bdnb.io/v1/bdnb/donnees/batiment_groupe_complet/adresse?cle_interop_adr=eq." + encodeURIComponent(place.id) + "&select=" + select + "&limit=1");
        if (!rows[0]) return { empty: true };
        return rows[0];
      }),
      readSource("georisques", "Géorisques", async () => {
        const data = await fetchJson("https://www.georisques.gouv.fr/api/v1/resultats_rapport_risque?latlon=" + lon + "," + lat, 8000);
        return data;
      }),
      readSource("loyers", "Carte des loyers", async () => {
        const resources = {
          appartements: "55b34088-0964-415f-9df7-d87dd98a09be",
          petits: "14a1fe11-b2d1-49b3-9f6b-83d12df9482c",
          grands: "5e3b28a4-cf56-43a3-ae79-43cceeb27f8c",
          maisons: "129f764d-b613-44e4-952c-5ff50a8c9b73"
        };
        const out = {};
        for (const [key, id] of Object.entries(resources)) {
          const data = await fetchJson("https://tabular-api.data.gouv.fr/api/resources/" + id + "/data/?INSEE_C__exact=59350&page_size=1");
          const row = (data.data || [])[0];
          if (row) out[key] = { m2: row.loypredm2, low: row["lwr.IPm2"], high: row["upr.IPm2"], observations: row.nbobs_com };
        }
        return out;
      }),
      readSource("encadrement", "Encadrement des loyers", async () => {
        const zones = await loadZones();
        const hit = (zones.features || []).find((feature) => {
          const props = feature.properties || {};
          return props.territoire === "lille" && inDateRange(day, props.zonage_debut, props.zonage_fin) && pointInGeometry(lon, lat, feature.geometry);
        });
        if (!hit) return { empty: true };
        const rows = await loadRents();
        const matched = matchRent(rows, {
          day,
          zone: hit.properties.zone,
          rooms,
          furnished,
          year: criteria && criteria.year
        });
        return {
          zone: hit.properties.zone,
          zoneName: hit.properties.zone_nom,
          iris: hit.properties.unite_nom,
          irisCode: hit.properties.unite_code,
          ...matched
        };
      }),
      readSource("rnic", "Registre des copropriétés", async () => {
        const url = "https://tabular-api.data.gouv.fr/api/resources/3ea8e2c3-0038-464a-b17e-cd5c91f65ce2/data/?commune__exact=59350&latitude__greater=" + (lat - 0.0012) + "&latitude__less=" + (lat + 0.0012) + "&longitude__greater=" + (lon - 0.0018) + "&longitude__less=" + (lon + 0.0018) + "&page_size=40";
        const data = await fetchJson(url);
        const street = streetToken(place.label);
        let rows = data.data || [];
        if (place.housenumber && street) {
          const named = await fetchJson("https://tabular-api.data.gouv.fr/api/resources/3ea8e2c3-0038-464a-b17e-cd5c91f65ce2/data/?commune__exact=59350&adresse_reference__contains=" + encodeURIComponent(street) + "&page_size=40");
          rows = rows.concat(named.data || []);
        }
        const ranked = rows.map((row) => ({
          row,
          distance: distanceM(lat, lon, Number(row.latitude), Number(row.longitude))
        })).filter((item) => Number.isFinite(item.distance)).sort((a, b) => a.distance - b.distance);
        const number = String(place.housenumber || "");
        const sameNumber = number
          ? ranked.find((item) => item.distance <= 150 && new RegExp("(^|\\D)" + number + "(\\D|$)").test(String(item.row.adresse_reference || item.row.numero_voie_adresse || "")) && (!street || normalize(item.row.adresse_reference).includes(street)))
          : null;
        const best = sameNumber || ranked[0];
        if (!best || best.distance > 120) return { empty: true, nearby: ranked.length };
        const row = best.row;
        return {
          name: row.nom_usage_copropriete,
          address: row.adresse_reference,
          id: row.numero_immatriculation,
          lots: row.nombre_total_lots,
          housing: row.nombre_lots_habitation,
          syndic: row.raison_sociale_representant_legal || row.type_syndic,
          updated: row.date_derniere_maj,
          distance: Math.round(best.distance),
          exact: !!sameNumber
        };
      }),
      readSource("dml", "Déclaration de mise en location", async () => {
        const data = await fetchJson("https://data.lillemetropole.fr/geoserver/ogc/features/v1/collections/mel_habitat:hab_pdl_dml/items?bbox=" + bboxAround(lon, lat, 0.003) + "&limit=30&f=json");
        const hit = (data.features || []).find((feature) => pointInGeometry(lon, lat, feature.geometry));
        return { inside: !!hit, commune: hit ? hit.properties.commune : "" };
      }),
      readSource("division", "Autorisation de division", async () => {
        const data = await fetchJson("https://data.lillemetropole.fr/geoserver/ogc/features/v1/collections/mel_habitat:hab_pdl_apd/items?bbox=" + bboxAround(lon, lat, 0.003) + "&limit=30&f=json");
        const hit = (data.features || []).find((feature) => pointInGeometry(lon, lat, feature.geometry));
        return { inside: !!hit };
      })
    ]);

    const cadastre = sources.find((source) => source.id === "cadastre");
    const dvf = await readSource("dvf", "Ventes DVF", async () => {
      if (!cadastre || cadastre.status !== "ok" || !cadastre.data.sectionCode) throw new Error("section cadastrale absente");
      const data = await fetchJson("https://dvf-api.data.gouv.fr/mutations/59350/" + cadastre.data.sectionCode, 20000);
      let summary = summarizeSales(data.data || [], lon, lat, { radius: 250, since: "2023-01-01" });
      if (summary.count < 5) summary = summarizeSales(data.data || [], lon, lat, { radius: 400, since: "2023-01-01" });
      if (!summary.count) return { empty: true, section: cadastre.data.sectionCode };
      return { ...summary, section: cadastre.data.sectionCode };
    });
    sources.push(dvf);

    const bdnb = sources.find((source) => source.id === "bdnb");
    const rnic = sources.find((source) => source.id === "rnic");
    if (rnic && bdnb && bdnb.status === "ok" && (!rnic.data || !rnic.data.exact)) {
      const labels = bdnb.data.l_libelle_adr || [];
      for (const label of labels) {
        const number = String(label).match(/^\d+/);
        const street = streetToken(label);
        if (!number || !street) continue;
        try {
          const named = await fetchJson("https://tabular-api.data.gouv.fr/api/resources/3ea8e2c3-0038-464a-b17e-cd5c91f65ce2/data/?commune__exact=59350&adresse_reference__contains=" + encodeURIComponent(street) + "&page_size=40");
          const hit = (named.data || []).find((row) => {
            const address = String(row.adresse_reference || "");
            return new RegExp("(^|\\D)" + number[0] + "(\\D|$)").test(address) && normalize(address).includes(street);
          });
          if (hit) {
            rnic.status = "ok";
            rnic.data = {
              name: hit.nom_usage_copropriete,
              address: hit.adresse_reference,
              id: hit.numero_immatriculation,
              lots: hit.nombre_total_lots,
              housing: hit.nombre_lots_habitation,
              syndic: hit.raison_sociale_representant_legal || hit.type_syndic,
              updated: hit.date_derniere_maj,
              distance: Math.round(distanceM(lat, lon, Number(hit.latitude), Number(hit.longitude))),
              exact: true
            };
            break;
          }
        } catch (err) {
          break;
        }
      }
    }
    const year = bdnb && bdnb.status === "ok" ? bdnb.data.annee_construction : (criteria && criteria.year) || "";
    const encadrement = sources.find((source) => source.id === "encadrement");
    if (encadrement && encadrement.status === "ok" && year && !encadrement.data.exact) {
      const rows = await loadRents();
      const matched = matchRent(rows, { day, zone: encadrement.data.zone, rooms, furnished, year });
      encadrement.data = { ...encadrement.data, ...matched, year };
    }

    return {
      place,
      day,
      year: year || "",
      sources,
      inLille: place.citycode === "59350"
    };
  }

  function sourceById(lookupResult, id) {
    return ((lookupResult && lookupResult.sources) || []).find((source) => source.id === id) || null;
  }

  async function refreshRent(result, criteria) {
    const source = sourceById(result, "encadrement");
    if (!source || source.status !== "ok" || !source.data.zone) return result;
    const rows = await loadRents();
    const matched = matchRent(rows, {
      day: result.day,
      zone: source.data.zone,
      rooms: criteria && criteria.rooms,
      furnished: criteria && criteria.furnished,
      year: (criteria && criteria.year) || result.year
    });
    source.data = { ...source.data, ...matched };
    return result;
  }

  root.LocatifPublic = {
    parseCsv,
    pointInGeometry,
    distanceM,
    epochFromYear,
    matchRent,
    summarizeSales,
    roomsFromSales,
    neighborhoodIdForQuartier,
    searchAddress,
    lookup,
    refreshRent,
    sourceById
  };
})(window);
