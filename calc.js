(function (root) {
  function num(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  function monthlyPayment(principal, annualRate, years) {
    const amount = num(principal);
    const months = Math.max(1, Math.round(num(years) * 12));
    if (amount <= 0) return 0;
    const rate = num(annualRate) / 100 / 12;
    if (rate === 0) return amount / months;
    return (amount * rate) / (1 - Math.pow(1 + rate, -months));
  }

  function project(input) {
    const price = Math.max(0, num(input.price));
    const surface = Math.max(0, num(input.surface));
    const works = Math.max(0, num(input.works));
    const furniture = Math.max(0, num(input.furniture));
    const downPayment = Math.max(0, num(input.downPayment));
    const rent = Math.max(0, num(input.rent));
    const vacancy = Math.min(100, Math.max(0, num(input.vacancy))) / 100;
    const condo = Math.max(0, num(input.condo));
    const propertyTax = Math.max(0, num(input.propertyTax));
    const landlordInsurance = Math.max(0, num(input.landlordInsurance));
    const management = Math.min(100, Math.max(0, num(input.management))) / 100;
    const years = Math.max(1, num(input.years) || 20);
    const rate = Math.max(0, num(input.rate));
    const insurance = Math.max(0, num(input.insurance));
    const notaryRate = input.isNew ? 0.025 : 0.075;
    const notary = price * notaryRate;
    const totalCost = price + notary + works + furniture;
    const loan = Math.max(0, totalCost - downPayment);
    const loanPayment = monthlyPayment(loan, rate, years);
    const insurancePayment = (loan * insurance) / 100 / 12;
    const monthlyDebt = loanPayment + insurancePayment;
    const annualRent = rent * 12;
    const collectedRent = annualRent * (1 - vacancy);
    const managementCost = collectedRent * management;
    const annualCharges = condo * 12 + propertyTax + landlordInsurance + managementCost;
    const netOperating = collectedRent - annualCharges;
    const annualDebt = monthlyDebt * 12;
    const cashflowYear = netOperating - annualDebt;
    const cashflowMonth = cashflowYear / 12;
    const grossYield = totalCost > 0 ? (annualRent / totalCost) * 100 : 0;
    const netYield = totalCost > 0 ? (netOperating / totalCost) * 100 : 0;
    const priceM2 = surface > 0 ? price / surface : 0;
    const rentM2 = surface > 0 ? rent / surface : 0;

    return {
      price,
      surface,
      works,
      furniture,
      downPayment,
      rent,
      notary,
      totalCost,
      loan,
      loanPayment,
      insurancePayment,
      monthlyDebt,
      annualRent,
      collectedRent,
      annualCharges,
      netOperating,
      cashflowMonth,
      cashflowYear,
      grossYield,
      netYield,
      priceM2,
      rentM2,
      years,
      rate
    };
  }

  function neighborhoodYield(neighborhood, surface) {
    const area = Math.max(1, num(surface) || 40);
    const price = neighborhood.priceM2 * area;
    const rent = neighborhood.rentM2 * area;
    return project({
      price,
      surface: area,
      rent,
      works: 0,
      furniture: 0,
      downPayment: price * 0.275,
      vacancy: 5,
      condo: 70,
      propertyTax: 900,
      landlordInsurance: 180,
      management: 0,
      years: 20,
      rate: 4.05,
      insurance: 0.34,
      isNew: false
    });
  }

  function verdict(result, dpe, rentCap) {
    const reasons = [];
    if (dpe === "G") reasons.push("Un logement classé G ne peut plus être mis en location.");
    if (dpe === "F") reasons.push("Un logement classé F ne pourra plus être loué à partir du 1er janvier 2028.");
    const overCap = Number(rentCap) > 0 && result.rent > Number(rentCap) + 1;
    if (overCap) {
      reasons.push("Le loyer saisi dépasse le plafond de " + Math.round(Number(rentCap)) + " € hors charges.");
    }
    if (result.cashflowMonth < 0) {
      reasons.push("Le cash-flow mensuel est négatif : le projet demande un effort d’épargne de " + Math.round(Math.abs(result.cashflowMonth)) + " € par mois.");
    }
    if (result.downPayment + 1 < result.notary) reasons.push("L’apport ne couvre pas encore les frais de notaire.");
    if (result.grossYield > 0 && result.grossYield < 4) reasons.push("Le rendement brut reste sous 4 %.");

    if (dpe === "G" || (result.grossYield > 0 && result.grossYield < 3.5)) {
      return { id: "fragile", label: "Projet fragile", reasons };
    }
    if (reasons.length) {
      return { id: "watch", label: "À équilibrer", reasons };
    }
    return {
      id: "ok",
      label: "Projet tenable",
      reasons: ["Avec ces hypothèses, le rendement et le cash-flow tiennent. Il reste à confirmer le bien, le loyer plafond et le financement."]
    };
  }

  root.LocatifCalc = { monthlyPayment, project, neighborhoodYield, verdict };
})(window);
