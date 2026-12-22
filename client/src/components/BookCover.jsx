// A colored "cover" generated from the title. The same title always gives the same color.
export default function BookCover({ title, className = '' }) {
  let hue = 0;
  for (const ch of title) hue = (hue * 31 + ch.charCodeAt(0)) % 360;
  return (
    <div className={`md-cover ${className}`} style={{ '--hue': hue }}>
      <span>{title}</span>
    </div>
  );
}