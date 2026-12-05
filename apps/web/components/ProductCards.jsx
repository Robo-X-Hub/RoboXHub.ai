import { productCategories } from '../lib/product-catalog.js';
import './products.css';

export default function ProductCards({ products, productPath }) {
  return (
    <ul className="rx-products-grid" role="list">
      {products.map(([slug, product]) => (
        <li className="rx-product-card" key={slug}>
          {product.image
            ? <img className="rx-hardware-photo" src={product.image} alt={product.name} loading="lazy" width="500" height="250" />
            : (product.demo || product.review) && <div className="rx-device-art" data-device={product.category} aria-hidden="true" />}
          <p className="rx-product-brand">{product.brand}</p>
          <a className="rx-product-name" href={productPath + slug + '.html'}>{product.name}</a>
          {(product.review || product.demo) && (
            <p className="rx-product-meta">{product.review ? 'Internal review' : 'Fictional demo'}</p>
          )}
          <dl className="rx-product-facts">
            <div><dt>{product.depthRange ? 'Depth range' : productCategories[product.category].metric}</dt><dd>{product.depthRange || (product.value + ' ' + product.unit)}</dd></div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
