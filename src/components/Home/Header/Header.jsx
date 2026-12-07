import { useNavigate } from "react-router-dom";
import { useThemeContext } from "../../../Context/ThemeContext";
import "./Header.css";

export default function Header() {
  const navigate = useNavigate();
  const { isDarkMode } = useThemeContext();

  return (
    <header className={`hero ${isDarkMode ? "hero-dark" : "hero-light"}`}>
      <div className="hero-copy">
        <p className="eyebrow">Thoughtful design · Made to last</p>
        <h1>Make room<br />for <span>better living.</span></h1>
        <p className="hero-description">
          Timeless furniture, crafted with care for the moments that make a house a home.
        </p>
        <button className="hero-cta" onClick={() => navigate("/products")}>
          Explore the collection <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-sun" />
        <div className="hero-chair"><i /><b /><em /><strong /></div>
        <div className="hero-table"><i /><b /></div>
        <div className="hero-plant"><i /><b /><em /></div>
        <span className="hero-art-caption">THE FORM / 01</span>
      </div>
    </header>
  );
}
