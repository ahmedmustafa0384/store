import { useNavigate } from "react-router-dom";

export default function About() {
  const navigate = useNavigate();
  return (
    <section className="about-section">
      <div className="about-visual" aria-hidden="true"><div className="about-arch"><div className="about-vase" /><div className="about-branch"><i /><b /><em /></div><div className="about-pedestal" /></div><span>CRAFTED WITH INTENTION</span></div>
      <div className="about-copy">
        <p className="section-kicker">A slower kind of living</p>
        <h2>Objects with a place in your story.</h2>
        <p>We believe the things we live with should feel as good as they look. Our collection brings together honest materials, considered details, and lasting comfort.</p>
        <button className="text-link" onClick={() => navigate("/about")}>Get to know us <span aria-hidden="true">→</span></button>
      </div>
    </section>
  );
}
