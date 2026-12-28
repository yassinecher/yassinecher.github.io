/** An object on its coloured tile, as on the drawings. The words beside it say the same thing. */
export const Emblem = ({ of, className = "", eager = false }) => (
  <span className={`emblem ${className}`} style={{ "--tile": of.tile }} aria-hidden="true">
    <img src={of.src} width={of.width} height={of.height} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
  </span>
);
