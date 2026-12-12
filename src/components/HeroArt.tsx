import { useEffect, useRef, useState } from "react";
import "./HeroArt.css";

/* The art beside the hero, wide desktops only. <picture> with a media query
   so smaller screens never download it; they get the empty 1px fallback.
   It stays hidden until the file has loaded, then slides up into place, so
   the wait for it never shows. */
const WIDE = "(min-width: 1100px)";

export default function HeroArt() {
  const img = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  // already in the cache: it may finish before onLoad is attached
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth > 1) setLoaded(true);
  }, []);

  return (
    <div className="hero-art" aria-hidden="true">
      <picture>
        <source media={WIDE} srcSet="/images/waving-miyuki.webp" />
        <img
          ref={img}
          className={loaded ? "is-in" : undefined}
          onLoad={(e) => e.currentTarget.naturalWidth > 1 && setLoaded(true)}
          src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEAAAAALAAAAAABAAEAAAIBAAA="
          alt=""
        />
      </picture>
    </div>
  );
}
