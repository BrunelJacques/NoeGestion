//src/utils/number.tsx

export function round(value?: number | null, decimals = 0): number {
  if (value == null) return 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function trueNumber(anyValue: unknown, nbDecimals?: number): number {
  if (anyValue === null || anyValue === undefined || anyValue === '') {
    return 0;
  }

  // Si c'est déjà un nombre, on évite de le convertir en chaîne
  let num: number;
  if (typeof anyValue === 'number') {
    num = anyValue;
  } else {
    let strValue = String(anyValue).trim();

    // Extrait un éventuel signe en début de chaîne (+ ou -)
    const signMatch = strValue.match(/^[+-]/);
    const sign = signMatch ? signMatch[0] : '';
    let rest = sign ? strValue.slice(1) : strValue;

    // Garde uniquement les chiffres, points et virgules
    rest = rest.replace(/[^0-9.,]/g, '');

    if (!rest) {
      return 0;
    }

    // Gère ',' et '.' comme séparateurs décimaux (ex: "1 234,56" -> "1234.56", "1,234.56" -> "1234.56")
    const lastComma = rest.lastIndexOf(',');
    const lastDot = rest.lastIndexOf('.');
    const decimalIndex = Math.max(lastComma, lastDot);

    if (decimalIndex !== -1) {
      const integerPart = rest.slice(0, decimalIndex).replace(/[.,]/g, '');
      const fractionPart = rest.slice(decimalIndex + 1).replace(/[.,]/g, '');
      rest = fractionPart.length > 0 ? `${integerPart}.${fractionPart}` : integerPart;
    }

    num = Number(`${sign}${rest}`);
  }

  if (!Number.isFinite(num)) {
    return 0;
  }

  // Si nbDecimals est fourni, on arrondit au nombre de décimales demandé
  if (typeof nbDecimals === 'number' && Number.isFinite(nbDecimals)) {
    const decimals = Math.max(0, Math.trunc(nbDecimals));
    const factor = 10 ** decimals;
    return Math.round((num + Number.EPSILON) * factor) / factor;
  }

  return num;
}