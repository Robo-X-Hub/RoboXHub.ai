import { productCategories, productsByBrand } from '../lib/product-catalog.js';
import { brandHref, productResultsHref } from '../lib/site-paths.js';
import ProductCards from './ProductCards.jsx';

const brands = productsByBrand(__ROBOXHUB_CATALOG__);
const landingPages = [['orbbec', 'Orbbec'], ['robosense', 'RoboSense']];
const publicBrands = landingPages.filter(([, name]) => brands.get(name)?.some(([, product]) => !product.demo && !product.review));

function BrandProducts({ products }) {
  return (
    <>
      {products.length > 0 && <ProductCards products={products} productPath="/products/" />}
    </>
  );
}

export default function BrandCollection({ brand, linksOnly = false, description = 'Explore hardware from this fictional brand.' }) {
  if (linksOnly) {
    return (
      <ul>
        {publicBrands.map(([slug, name]) => <li key={slug}><a href={brandHref(slug)}>{name}</a></li>)}
      </ul>
    );
  }

  if (brand) {
    const products = brands.get(brand) ?? [];
    const categories = [...new Set(products.map(([, product]) => product.category))];
    return (
      <>
        <header className="rx-hero">
          <div className="rx-hero-copy">
            <h1>{brand}</h1>
            <p>{description}</p>
            <nav className="rx-actions" aria-label="Brand products">
              <a className="rx-primary" href={productResultsHref({ brand })}>Filter this brand’s products</a>
              {categories.map(category => (
                <a key={category} href={productResultsHref({ brand, category })}>{productCategories[category].name}</a>
              ))}
              <a href="/products/brands/index.html">See all brands</a>
            </nav>
          </div>
        </header>
        <section className="rx-section">
          <h2>Products</h2>
          <BrandProducts brand={brand} products={products} />
        </section>
      </>
    );
  }

  return (
    <>
      {[...brands].filter(([name]) => publicBrands.some(([, publicName]) => publicName === name)).map(([name, products]) => {
        const landing = landingPages.find(([, title]) => title === name);
        return (
          <section key={name} className="rx-brand-group">
            <h2>{landing ? <a href={brandHref(landing[0])}>{name}</a> : name}</h2>
            <BrandProducts brand={name} products={products} />
          </section>
        );
      })}
    </>
  );
}
