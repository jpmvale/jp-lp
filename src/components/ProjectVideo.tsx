"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectVideo as Video } from "@/lib/record";

interface Props {
  video: Video;
  captions: string[];
  /** É a vez deste card: só então o vídeo existe na página e é baixado. */
  active: boolean;
  /** O leitor aceita vídeo tocando (não pausou nem pediu menos movimento). */
  on: boolean;
  /** O navegador recusou o autoplay (economia de energia do iPhone, por exemplo). */
  onBlocked: () => void;
}

/** O comercial na capa do projeto. Parado, é o primeiro quadro: uma tela real do app. */
export default function ProjectVideo({ video, captions, active, on, onBlocked }: Props) {
  const [started, setStarted] = useState(false);
  const show = active && (on || started);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- quadro já no tamanho certo, sem otimizador */}
      <img className="cover-poster" src={`${video.src}.webp`} alt="" width={1280} height={640} loading="lazy" decoding="async" />
      {show && (
        <Player video={video} captions={captions} on={on} onBlocked={onBlocked} onStarted={setStarted} />
      )}
    </>
  );
}

function Player({
  video,
  captions,
  on,
  onBlocked,
  onStarted,
}: Omit<Props, "active"> & { onStarted: (v: boolean) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [scene, setScene] = useState(0);

  useEffect(() => () => onStarted(false), [onStarted]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      if (!on || document.hidden) return el.pause();
      el.play().catch((e: DOMException) => {
        // AbortError é só o vídeo saindo da página antes de começar.
        if (e.name === "NotAllowedError") onBlocked();
      });
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [on, onBlocked]);

  // No cartão final (a marca do app) não há legenda.
  const caption = scene < video.cues.length ? captions[scene] : null;

  return (
    <>
      <video
        ref={ref}
        className="cover-video"
        data-ready={ready}
        muted
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setReady(true);
          onStarted(true);
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setScene(t >= video.end ? video.cues.length : video.cues.findLastIndex((c) => t >= c));
        }}
      >
        <source src={`${video.src}.webm`} type='video/webm; codecs="av01.0.05M.10"' />
        <source src={`${video.src}.mp4`} type="video/mp4" />
      </video>
      {ready && caption && (
        <p className="cover-caption" key={scene}>
          {caption}
        </p>
      )}
    </>
  );
}
