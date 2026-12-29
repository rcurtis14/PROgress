import { useCallback, useEffect, useRef, useState } from "react";
import { loudnessDb } from "./level";

export type MicState =
  | { status: "off" }
  | { status: "starting" }
  | { status: "listening"; report: MicReport }
  | { status: "failed"; message: string };

/** What the device actually gave us, which can differ from what we asked for. */
export interface MicReport {
  sampleRate: number;
  echoCancellation: boolean | string | undefined;
  noiseSuppression: boolean | undefined;
  autoGainControl: boolean | undefined;
}

interface Session {
  context: AudioContext;
  stream?: MediaStream;
  frame?: number;
}

/**
 * Turns the microphone on and off. While it is on, `onLevel` is called with the
 * loudness in decibels on every animation frame.
 */
export function useMicrophone(onLevel: (db: number) => void) {
  const [state, setState] = useState<MicState>({ status: "off" });
  const session = useRef<Session | null>(null);
  const levelCallback = useRef(onLevel);
  useEffect(() => {
    levelCallback.current = onLevel;
  });

  const release = useCallback(() => {
    const current = session.current;
    session.current = null;
    if (!current) return;
    if (current.frame !== undefined) cancelAnimationFrame(current.frame);
    current.stream?.getTracks().forEach((track) => track.stop());
    void current.context.close();
    levelCallback.current(-Infinity);
  }, []);

  const stop = useCallback(() => {
    release();
    setState({ status: "off" });
  }, [release]);

  const start = useCallback(async () => {
    if (session.current) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setState({ status: "failed", message: "The microphone only works when this page is opened over https." });
      return;
    }

    // iOS only lets audio start from a tap, so create the context before waiting
    // for the permission prompt.
    const mine: Session = { context: new AudioContext() };
    session.current = mine;
    setState({ status: "starting" });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        // These clean up speech and can damage the sound of a guitar.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      // The user may have left the page while the prompt was open.
      if (session.current !== mine) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      mine.stream = stream;
      await mine.context.resume();
      if (session.current !== mine) return;

      const analyser = mine.context.createAnalyser();
      analyser.fftSize = 2048;
      mine.context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      const tick = () => {
        analyser.getFloatTimeDomainData(samples);
        levelCallback.current(loudnessDb(samples));
        mine.frame = requestAnimationFrame(tick);
      };
      tick();

      const track = stream.getAudioTracks()[0]!;
      track.addEventListener("ended", () => {
        if (session.current === mine) stop();
      });
      const settings = track.getSettings();
      setState({
        status: "listening",
        report: {
          sampleRate: mine.context.sampleRate,
          echoCancellation: settings.echoCancellation,
          noiseSuppression: settings.noiseSuppression,
          autoGainControl: settings.autoGainControl,
        },
      });
    } catch (error) {
      if (session.current !== mine) return;
      release();
      setState({ status: "failed", message: explain(error) });
    }
  }, [release, stop]);

  // Let go of the microphone when the app is closed or goes to the background.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && session.current?.stream) stop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      release();
    };
  }, [release, stop]);

  return { state, start, stop };
}

function explain(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") {
    return "The app doesn't have permission to use the microphone. Tap Start listening and choose Allow. If no question appears, close the app and open it again.";
  }
  if (name === "NotFoundError") return "No microphone was found on this device.";
  return "The microphone didn't start. Close other apps that may be using it, then try again.";
}
