const depthRange = /^(?:(?<mode>[^:]+):\s*)?(?<min>\d+(?:\.\d+)?)–(?<max>\d+(?:\.\d+)?) m(?<plus>\+)?(?: \((?<condition>[^)]+)\))?$/;
const femtoModes = [
  'NFOV unbinned: 0.50–3.86 m',
  'WFOV 2×2 binned: 0.25–2.88 m',
  'WFOV unbinned: 0.25–2.21 m',
];

const lidarDetails = {
  'robosense-airy-lite': { fov: '360° horizontal × 45° vertical' },
  'robosense-e1r': { name: 'Scan beams', unit: 'beams', fov: '120° horizontal × 90° vertical' },
  'robosense-emx': { name: 'B0 sample scan lines', unit: 'lines' },
  'robosense-fairy48': { name: '48TX and 48T1 channels' },
  'robosense-helios-16p': { name: 'Laser channels' },
};

export function productSelection(sku, product) {
  const { category, demo, depthRange: ranges, value, unit } = product;
  if (demo) return undefined;

  if (sku === 'robosense-ac1' && unit === 'm' && value > 0) {
    return {
      title: 'Published LiDAR ranging limit',
      scale: value,
      scaleLabel: value + ' m',
      rows: [{ name: 'Maximum distance', label: value + ' m', min: value, max: value }],
      fov: '120° horizontal × 60° vertical (depth)',
      note: 'Maximum distance only. Returns depend on target reflectivity.',
    };
  }

  if (category === 'lidar' && unit === 'channels' && Number.isInteger(value) && value > 0) {
    const details = lidarDetails[sku] ?? {};
    const scale = Math.max(192, value);
    return {
      title: 'Published scan count',
      scale,
      scaleLabel: String(scale),
      rows: [{ name: details.name ?? 'Vertical channels', label: value + ' ' + (details.unit ?? 'channels'), min: 0, max: value }],
      fov: details.fov,
    };
  }

  if (category !== 'camera' || !ranges) return undefined;
  const modes = ranges.split(';').map(range => range.trim());
  if (sku === 'orbbec-femto-bolt' || sku === 'orbbec-femto-mega') modes.push(...femtoModes);
  const matches = modes.map(mode => mode.match(depthRange));
  if (matches.some(match => !match || Number(match.groups.min) >= Number(match.groups.max))) return undefined;

  const rows = matches.map(({ groups }) => ({
    name: groups.mode ?? groups.condition ?? (sku === 'orbbec-gemini-2' ? 'Unbinned' : 'Operating range'),
    label: groups.min + '–' + groups.max + ' m' + (groups.plus ?? ''),
    min: Number(groups.min),
    max: Number(groups.max),
  }));
  const scale = Math.max(20, ...rows.map(row => row.max));
  return {
    title: rows.length > 1 ? 'Published depth range by mode' : 'Published depth range',
    scale,
    scaleLabel: scale + ' m',
    rows,
    note: matches.some(match => match.groups.plus)
      ? '+ indicates the manufacturer lists range beyond that value under the stated conditions.'
      : 'See product specifications for the test conditions.',
  };
}
