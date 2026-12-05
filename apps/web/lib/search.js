const words = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

function hasPhrase(tokens, compactQuery) {
  return tokens.some((_, start) => {
    let phrase = '';
    for (let end = start; end < tokens.length && phrase.length < compactQuery.length; end++) {
      phrase += tokens[end];
    }
    return phrase === compactQuery;
  });
}

function matchesWords(queryWords, fields) {
  return queryWords.every(term => fields.some(tokens => tokens.some(word =>
    word === term || (term.length >= 3 && /^[a-z]+$/.test(term) && word.startsWith(term)))));
}

export function searchRank(query, primary, context = []) {
  const queryWords = words(query);
  if (!queryWords.length) return query.trim() ? 0 : 1;

  const compactQuery = queryWords.join('');
  const labels = primary.filter(Boolean).map(words);
  const details = context.filter(Boolean).map(words);
  if (labels.some(tokens => tokens.join('') === compactQuery)) return 5;
  if (labels.some(tokens => hasPhrase(tokens, compactQuery))) return 4;
  if (matchesWords(queryWords, labels)) return 3;
  if (details.some(tokens => hasPhrase(tokens, compactQuery))) return 2;
  return Number(matchesWords(queryWords, [...labels, ...details]));
}

export function matchesSearch(query, ...fields) {
  return searchRank(query, fields) > 0;
}

export function productSearchLabels({ sku = '', name = '', brand = '', model }) {
  const prefix = brand + ' ';
  const shortName = name.startsWith(prefix) ? name.slice(prefix.length) : name;
  const brandPrefix = brand.toLowerCase() + '-';
  const shortSku = sku.startsWith(brandPrefix) ? sku.slice(brandPrefix.length) : sku;
  return [name, shortName.split(' (')[0], sku, shortSku, brand, model];
}
