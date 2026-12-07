const reviews = [
  { name: "John Smith", role: "Interior designer", quote: "Exceptional quality and the kind of thoughtful detail that makes a room feel complete." },
  { name: "Sarah Johnson", role: "Home owner", quote: "Beautiful craftsmanship. The piece feels even more special in person, and delivery was seamless." },
  { name: "Mike Wilson", role: "Business owner", quote: "A lovely experience from start to finish. Our new furniture brought warmth to the whole office." },
];

export default function Reviews() {
  return (
    <section className="reviews-section">
      <div className="reviews-heading"><p className="section-kicker">Kind words</p><h2>Good things are shared.</h2></div>
      <div className="reviews-grid">
        {reviews.map((review) => <article className="review-card" key={review.name}>
          <div className="review-stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p>“{review.quote}”</p>
          <div className="review-person"><span className="review-avatar" aria-hidden="true">{review.name.charAt(0)}</span><div><strong>{review.name}</strong><small>{review.role}</small></div></div>
        </article>)}
      </div>
    </section>
  );
}
