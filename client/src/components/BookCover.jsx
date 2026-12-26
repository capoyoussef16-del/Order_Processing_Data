import { useState } from 'react';

// Real cover from Open Library, looked up by ISBN. If there's no cover
// or the browser is offline, fall back to the generated coloured cover.
export default function BookCover({ title, isbn, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (isbn && !failed) {
    return (
      <div className={`md-cover md-cover-img ${className}`}>
        <img
          src={`https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`}
          alt={`Cover of ${title}`}
          loading="lazy"
          onError={() => setFailed(true)}   // ?default=false makes a missing cover return 404
        />
      </div>
    );
  }

  let hue = 0;
  for (const ch of title) hue = (hue * 31 + ch.charCodeAt(0)) % 360;
  return (
    <div className={`md-cover ${className}`} style={{ '--hue': hue }}>
      <span>{title}</span>
    </div>
  );
}