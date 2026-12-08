import { useState } from "react";
import { ImageOff } from "lucide-react";
export function SmartImage({
  src,
  alt,
  className = "",
  overlay = false,
  fit = "cover",
  width,
  height,
}) {
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const fitClass = fit === "contain" ? "object-contain" : "object-cover hover:scale-105";
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-indigo-200 via-violet-100 to-cyan-100 dark:from-indigo-950 dark:via-violet-950 dark:to-cyan-950 ${className}`}
    >
      {failed ? (
        <ImageOff
          className="absolute inset-0 m-auto text-indigo-400"
          aria-label="Image unavailable"
        />
      ) : (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          onLoad={() => setReady(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full ${fitClass} transition duration-500 ${ready ? "opacity-100 blur-0" : "opacity-0 blur-md"}`}
        />
      )}
      {overlay && (
        <span className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent" />
      )}
    </div>
  );
}
