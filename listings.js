(function (root) {
  function criteriaFrom(form, area) {
    const price = Math.max(0, Number(form && form.price) || 0);
    const surface = Math.max(9, Number(form && form.surface) || 40);
    const rooms = Math.max(1, Math.round(Number(form && form.rooms) || 2));
    return {
      priceMax: price > 0 ? Math.round(price * 1.05) : 0,
      surfaceMin: Math.max(9, Math.round(surface * 0.85)),
      surfaceMax: Math.round(surface * 1.15),
      rooms,
      place: area ? area.name : "Lille",
      surface
    };
  }

  function papHref(criteria) {
    const base = criteria.rooms === 1
      ? "https://www.pap.fr/annonce/vente-studios-lille-g43627"
      : "https://www.pap.fr/annonce/vente-appartements-lille-g43627";
    const parts = [];
    if (criteria.priceMax) parts.push("jusqu-a-" + criteria.priceMax + "-euros");
    parts.push("entre-" + criteria.surfaceMin + "-et-" + criteria.surfaceMax + "-m2");
    if (criteria.rooms >= 5) parts.push("5-pieces-et-plus");
    else if (criteria.rooms > 1) parts.push(criteria.rooms + "-pieces");
    return base + "-" + parts.join("-");
  }

  function searches(criteria) {
    const price = criteria.priceMax || "";
    const rooms = criteria.rooms;
    const leboncoin = new URL("https://www.leboncoin.fr/recherche");
    leboncoin.searchParams.set("category", "9");
    leboncoin.searchParams.set("locations", "Lille_59000");
    leboncoin.searchParams.set("real_estate_type", "2");
    if (price) leboncoin.searchParams.set("price", "min-" + price);
    leboncoin.searchParams.set("square", criteria.surfaceMin + "-" + criteria.surfaceMax);
    leboncoin.searchParams.set("rooms", rooms + "-" + rooms);

    const bienici = new URL("https://www.bienici.com/recherche/achat/lille-59000/appartement");
    if (price) bienici.searchParams.set("prix-max", String(price));
    bienici.searchParams.set("surface-min", String(criteria.surfaceMin));
    bienici.searchParams.set("surface-max", String(criteria.surfaceMax));
    bienici.searchParams.set("piece", String(rooms));

    return [
      {
        name: "Leboncoin",
        href: leboncoin.toString(),
        detail: "Prix, surface et pièces déjà filtrés."
      },
      {
        name: "Bien’ici",
        href: bienici.toString(),
        detail: "Prix et surface déjà filtrés."
      },
      {
        name: "PAP",
        href: papHref(criteria),
        detail: "Ventes entre particuliers, prix, surface et pièces déjà filtrés."
      },
      {
        name: "SeLoger",
        href: "https://www.seloger.com/immobilier/achat/immo-lille-59/bien-appartement/",
        detail: "Appartements à vendre à Lille. Affine ensuite le prix et la surface sur le site."
      },
      {
        name: "Figaro Immobilier",
        href: "https://immobilier.lefigaro.fr/annonces/immobilier-vente-appartement-lille+59000.html",
        detail: "Appartements à vendre à Lille."
      },
      {
        name: "ParuVendu",
        href: "https://www.paruvendu.fr/immobilier/vente/appartement/lille",
        detail: "Appartements à vendre à Lille."
      },
      {
        name: "À vendre à louer",
        href: "https://www.avendrealouer.fr/vente/appartement/nord/lille-59000/loc-4-59350",
        detail: "Appartements à vendre à Lille."
      },
      {
        name: "Immonot",
        href: "https://www.immonot.com/immobilier-notaire/annonces/Ccom_59350_59000/achat-appartement-a-vendre-59000-lille-nord.html",
        detail: "Appartements des notaires à Lille."
      },
      {
        name: "Green-Acres",
        href: "https://www.green-acres.fr/appartement/lille",
        detail: "Appartements à vendre à Lille."
      },
      {
        name: "Century 21",
        href: "https://www.century21.fr/annonces/achat-appartement/v-lille/",
        detail: "Appartements Century 21 à Lille."
      },
      {
        name: "Orpi",
        href: "https://www.orpi.com/annonces-immobilieres-lille/vente-appartement/",
        detail: "Appartements Orpi à Lille."
      },
      {
        name: "Foncia",
        href: "https://fr.foncia.com/achat/lille-59/appartement",
        detail: "Appartements Foncia à Lille."
      },
      {
        name: "Laforêt",
        href: "https://www.laforet.com/agence-immobiliere/lille/acheter",
        detail: "Biens à vendre de l’agence Laforêt Lille, appartements et maisons."
      },
      {
        name: "Guy Hoquet",
        href: "https://www.guy-hoquet.com/achat-vente/annonces-lille-59000",
        detail: "Biens à vendre à Lille."
      }
    ];
  }

  function rankSales(sales, criteria) {
    return (sales || []).map((sale) => {
      let score = 0;
      const reasons = [];
      if (sale.surface >= criteria.surfaceMin && sale.surface <= criteria.surfaceMax) {
        score += 3;
        reasons.push("surface proche");
      } else {
        score -= Math.abs(sale.surface - criteria.surface) / 20;
      }
      if (criteria.priceMax && sale.price <= criteria.priceMax) {
        score += 3;
        reasons.push("dans le budget");
      } else if (criteria.priceMax) {
        score -= (sale.price - criteria.priceMax) / 50000;
      }
      if (Number(sale.rooms) === criteria.rooms) {
        score += 2;
        reasons.push("même nombre de pièces");
      }
      if (sale.distance <= 250) score += 1;
      return { ...sale, score, reasons };
    }).sort((a, b) => b.score - a.score || String(b.date).localeCompare(String(a.date)));
  }

  root.LocatifListings = { criteriaFrom, searches, rankSales };
})(window);
