import './sensing-diagram.css';

export default function ProductSelectionDiagram({ selection }) {
  const { title, scale, scaleLabel, rows, fov, note } = selection;
  return (
    <figure className="rx-sensing-diagram rx-selection-diagram">
      <figcaption><strong>{title}</strong></figcaption>
      <div className="rx-selection-axis" aria-hidden="true"><span>0</span><span>{scaleLabel}</span></div>
      <dl>
        {rows.map(({ name, label, min, max }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{label}</dd>
            <dd className="rx-selection-rail" aria-hidden="true">
              <span className={min === max ? 'rx-selection-limit' : undefined}
                style={{ left: min / scale * 100 + '%', width: min === max ? undefined : (max - min) / scale * 100 + '%' }} />
            </dd>
          </div>
        ))}
      </dl>
      {fov && <p><strong>Field of view:</strong> {fov}</p>}
      {note && <p>{note}</p>}
    </figure>
  );
}
