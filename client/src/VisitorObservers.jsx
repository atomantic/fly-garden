import { useEffect, useState } from 'react';
import { visitorJson } from './visitor-api.js';
import { rosterPreview } from './visitor-preview.js';
import { VisitorStage, actionLabel } from './VisitorPatchPreview.jsx';

// One serial reader per current admission. Opening this view never requests
// capabilities, acquires a controller or sends a visitor operation.
function VisitorObservation({ individualId, sessionId, worldId, visitGeneration, visitEpoch }) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    const scope = { individualId, sessionId, worldId, visitGeneration, visitEpoch };
    const controller = new AbortController();
    let timer, expiry, lastFrame = -1;
    async function read() {
      const started = performance.now();
      let result = null;
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(2000)]);
        const response = await visitorJson(`/api/individuals/${encodeURIComponent(individualId)}/visitor`, { signal });
        result = rosterPreview(scope, response, performance.now() - started, lastFrame);
      } catch { /* Withhold this fly alone until a fresh read succeeds. */ }
      if (controller.signal.aborted) return;
      clearTimeout(expiry);
      setPreview(result?.preview ?? null);
      if (result) {
        lastFrame = result.preview.frameId;
        expiry = setTimeout(() => setPreview(null), result.remainingMs);
      }
      timer = setTimeout(read, 500);
    }
    read();
    return () => { controller.abort(); clearTimeout(timer); clearTimeout(expiry); };
  }, [individualId, sessionId, worldId, visitGeneration, visitEpoch]);

  return <article aria-label={`Visitor ${individualId}`} className="visitor-observation">
    <header><strong>Fly {individualId.slice(0, 8)}</strong><span>{worldId}</span></header>
    <code>{individualId}</code>
    {preview ? <>
      <VisitorStage preview={preview} />
      <p><strong>Frame {preview.frameId}</strong> · {actionLabel(preview.action)}{preview.interaction && ` · ${preview.interaction.objectId}`}</p>
      <p>{preview.running ? 'Stepping' : 'Paused'} · {preview.outputSimTimeMs} ms simulated</p>
    </> : <p>Waiting for a matching, unexpired frame.</p>}
    <code>Epoch {visitEpoch}</code>
  </article>;
}

export default function VisitorObservers({ rows }) {
  const [open, setOpen] = useState(false);
  const visiting = rows.filter(row => row.resident && row.sessionId && row.pod.owned
    && row.pod.phase === 'visiting' && row.pod.visitEpoch);
  return <details className="card info-panel visitor-observers" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Observe visitors together</summary>
    <p>Read-only local projections of each fly’s last confirmed action. Each panel has its own clock.
      These samples cannot establish shared perception, host rendering or learned behavior.</p>
    {open && (visiting.length ? <div className="visitor-observer-grid">
      {visiting.map(({ individualId, sessionId, pod: { worldId, visitGeneration, visitEpoch } }) =>
        <VisitorObservation key={JSON.stringify([individualId, sessionId, worldId, visitGeneration, visitEpoch])}
          {...{ individualId, sessionId, worldId, visitGeneration, visitEpoch }} />)}
    </div> : <p>No confirmed visits to display.</p>)}
  </details>;
}
