import { useState, useEffect } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import heroBg from "../assets/hero-bg.jpg";
import heroBgMobile from "../assets/hero-bg-mobile.jpg";
import "./Hero.css";

function Hero({ onOpenShopCategory }) {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer;

    function tick() {
      const word = TAGLINES[wordIndex];

      if (!deleting) {
        charIndex++;
        setTyped(word.slice(0, charIndex));
        if (charIndex === word.length) {
          deleting = true;
          timer = setTimeout(tick, 1600);
          return;
        }
        timer = setTimeout(tick, 65);
      } else {
        charIndex--;
        setTyped(word.slice(0, charIndex));
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % TAGLINES.length;
          timer = setTimeout(tick, 350);
          return;
        }
        timer = setTimeout(tick, 32);
      }
    }

    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, []);

  function handleCategoryNavigate(e, categoryName) {
    if (!onOpenShopCategory) return;
    e.preventDefault();
    onOpenShopCategory(categoryName);
  }

  return (
    <section
      className="hero"
      id="home"
      style={{
        "--hero-desktop": `url(${heroBg})`,
        "--hero-mobile": `url(${heroBgMobile})`,
      }}>
      <div className="hero-inner">
        <div className="hero-content">

          <h1>
            Sacred <span>Rudraksha &amp; <span className="IamGems"> Gems</span></span>
          </h1>

          <p className="hero-description">
            Explore AstroSanatani&apos;s curated collection of natural Jyotish
            Ratnas and traditional Rudraksha—rooted in timeless Sanatan culture.
          </p>

          <div className="hero-buttons">
            <a
              href="#store"
              className="hero-btn"
              onClick={(e) => {
                e.preventDefault();
                onOpenShopCategory("Gems");
              }}>
              Shop Gems
              <ArrowRight size={18} />
            </a>

            <a
              href="#store"
              className="hero-link"
              onClick={(e) => onOpenShopCategory("Rudraksha")}>
              Explore Rudraksha
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
