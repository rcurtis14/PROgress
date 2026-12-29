import { useRef, useState } from "react";
import { meterPosition } from "./audio/level";
import { useMicrophone, type MicReport } from "./audio/useMicrophone";
import { Fretboard } from "./fretboard/Fretboard";

export function App() {
  const meter = useRef<HTMLDivElement>(null);
  const loudest = useRef(-Infinity);
  const [loudestShown, setLoudestShown] = useState<number | null>(null);

  // The level changes on every frame, so it goes straight to the page. Going
  // through React state would redraw the whole app 60 times a second.
  const { state, start, stop } = useMicrophone((db) => {
    meter.current?.style.setProperty("--level", String(meterPosition(db)));
    if (db > loudest.current + 0.5) {
      loudest.current = db;
      setLoudestShown(Math.round(db));
    }
  });

  const listening = state.status === "listening";

  const begin = () => {
    loudest.current = -Infinity;
    setLoudestShown(null);
    void start();
  };

  return (
    <main>
      <h1>Fretboard</h1>

      <section className="listen" aria-label="Microphone">
        <div className="meter" ref={meter} aria-hidden="true">
          <div className="meter-fill" />
        </div>
        <p className="status" role="status">
          {state.status === "off" && "Tap Start listening, then play a note. The bar should jump."}
          {state.status === "starting" && "Waiting for the microphone…"}
          {listening && "Listening. Play a note and watch the bar."}
          {state.status === "failed" && state.message}
        </p>
        <button onClick={listening ? stop : begin} disabled={state.status === "starting"}>
          {listening ? "Stop listening" : "Start listening"}
        </button>
        {listening && <Report report={state.report} loudest={loudestShown} />}
      </section>

      <Fretboard />
    </main>
  );
}

function Report({ report, loudest }: { report: MicReport; loudest: number | null }) {
  return (
    <details>
      <summary>Microphone details</summary>
      <dl>
        <dt>Loudest so far</dt>
        <dd>{loudest === null ? "Silent" : `${loudest} dB`}</dd>
        <dt>Samples per second</dt>
        <dd>{report.sampleRate.toLocaleString("en")}</dd>
        <dt>Echo cancellation</dt>
        <dd>{onOff(report.echoCancellation)}</dd>
        <dt>Noise suppression</dt>
        <dd>{onOff(report.noiseSuppression)}</dd>
        <dt>Automatic volume</dt>
        <dd>{onOff(report.autoGainControl)}</dd>
      </dl>
    </details>
  );
}

function onOff(value: boolean | string | undefined): string {
  if (value === undefined) return "Not reported";
  return value === false ? "Off" : "On";
}
