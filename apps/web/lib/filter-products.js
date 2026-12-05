export function filterProducts(products, category, min, max, brand = '') {
  return Object.entries(products).filter(([, product]) =>
    product.category === category &&
    (brand === '' || product.brand === brand) &&
    (min === '' || product.value >= Number(min)) &&
    (max === '' || product.value <= Number(max))
  );
}
