import { useState } from "react";

function EventCover({ event }) {
  const [failed, setFailed] = useState(false);
  const showImage = event.imageUrl && !failed;

  return (
    <div className="cover">
      {showImage ? (
        <img src={event.imageUrl} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="cover-empty" data-category={event.category} aria-hidden="true" />
      )}
      <span className="cover-tag">{event.category}</span>
    </div>
  );
}

export default EventCover;