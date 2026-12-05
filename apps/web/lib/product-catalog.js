export const productCategories = {
  camera: { name: 'Depth cameras', label: 'Depth camera', metric: 'Maximum depth distance', unit: 'm', maximum: 100, step: 'any' },
  lidar: { name: 'LiDAR', label: 'LiDAR', metric: 'Vertical channel count', unit: 'channels', maximum: 512, step: '1' },
};

export function productsByBrand(products) {
  const groups = new Map();
  for (const entry of Object.entries(products)) {
    const brand = entry[1].brand;
    if (!groups.has(brand)) groups.set(brand, []);
    groups.get(brand).push(entry);
  }
  return groups;
}
