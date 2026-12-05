import { productCategories } from '../lib/product-catalog.js';
import { productCenterMetadata } from '../lib/product-center.js';
import { publicArticles } from '../lib/site-paths.js';
import { productSelection } from '../lib/product-selection.js';
import ProductDetail from './ProductDetail.jsx';
import ProductSelectionDiagram from './ProductSelectionDiagram.jsx';

const verifiedPhotos = {
  'robosense-airy-96': {
    src: '/images/products/robosense-airy-96-installation.jpg',
    width: 550,
    height: 394,
    alt: 'The 96-channel RoboSense Airy LiDAR mounted above the MANTIS airframe',
    source: 'https://doi.org/10.3390/s26206568',
    credit: 'Matos, Dias, Moura, Martins, Morais, and Almeida (2026), Figure 3',
  },
};

export default function CatalogProduct({ sku }) {
  const product = __ROBOXHUB_CATALOG__[sku];
  const { label, metric } = productCategories[product.category];
  const details = productCenterMetadata(sku);
  const photo = verifiedPhotos[sku];
  const selection = productSelection(sku, product);
  const specs = {
    Brand: product.brand,
    ...(product.model ? { Model: product.model } : {}),
    Category: label,
    ...(details?.specs ?? { [product.depthRange ? 'Depth range' : metric]: product.depthRange || (product.value + ' ' + product.unit) }),
    ...(details && { 'Development platform': details.platform, 'Use case': details.scenario }),
  };

  return (
    <ProductDetail
      sku={sku}
      name={product.name}
      image={product.image}
      media={photo ? (
        <figure className="rx-product-photo">
          <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
          <figcaption>
            Airy 96 installation photo. <a href={photo.source}>{photo.credit}</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Publisher's web-size version.
          </figcaption>
        </figure>
      ) : selection && <ProductSelectionDiagram selection={selection} />}
      relatedArticles={publicArticles}
      specs={specs}
      resources={product.resources?.map(({ label: resourceLabel, url }) => [resourceLabel, url])}
    >
      {product.summary && <p>{product.summary}</p>}
      {details?.compatibility && <p><strong>Compatibility:</strong> {details.compatibility}</p>}
    </ProductDetail>
  );
}
