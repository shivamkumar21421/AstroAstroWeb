import { ShieldCheck, Truck } from "lucide-react";
import logo from "../assets/AstroSanataniOfficialLogo.png";
import footerBg from "../assets/footer-bg.jpg";
import "./Footer.css";

const OFFICIAL = "https://www.astrosanatanilifestyle.com";

const SHOP_LINKS = [
  { label: "Rudraksha", category: "Rudraksha", type: "" },
  { label: "Gems", category: "Gems", type: "" },
  { label: "Pendant", category: "Rudraksha", type: "Pendant" },
  { label: "Bracelet", category: "Rudraksha", type: "Bracelet" },
  { label: "Single Beads", category: "Rudraksha", type: "Single Beads" },
  { label: "Mala", category: "Rudraksha", type: "Mala" },
  { label: "Gemstone", category: "Gems", type: "Gemstone" },
  { label: "Ring", category: "Gems", type: "Ring" },
];

const GUIDANCE_LINKS = [
  { label: "FAQs", href: `${OFFICIAL}/faq` },
  { label: "Contact us", href: `${OFFICIAL}/contact` },
];

const COMPANY_LINKS = [
  { label: "About us", href: `${OFFICIAL}/about` },
  { label: "Blogs", href: `${OFFICIAL}/blogs/` },
  { label: "Privacy policy", href: `${OFFICIAL}/privacy-policy` },
  { label: "Terms of service", href: `${OFFICIAL}/terms&conditions` },
];

function Footer({ onNavigate, onSelectCategory }) {
  function handleShopClick(e, category, type) {
    e.preventDefault();
    if (onSelectCategory) onSelectCategory(category, type);
  }

  return (
    <footer
      className="footer-section"
      id="contact"
      style={{ backgroundImage: `url(${footerBg})` }}>
      <div className="footer-grid">
        {/* Brand */}
        <div className="footer-brand">
          <div className="footer-logo">
            <a
              href="/"
              className="nav-logo footer-logo"
              onClick={(e) => {
                e.preventDefault();
                window.location.href = "/";
              }}>
              <img src={logo} alt="AstroSanatani Logo" />

              <div className="brand__text notranslate" translate="no">
                <span className="brand__name">ASTROSANATANI</span>

                <div className="brand__sub-wrap">
                  <span className="brand__line"></span>
                  <span className="brand__sub">LIFESTYLE</span>
                  <span className="brand__line"></span>
                </div>
              </div>
            </a>
          </div>

          <p className="footer-tagline">॥ ग्रहों की कृपा, जीवन में खुशहाली ॥</p>

          <p className="footer-about">
            Authentic Sanatani products and trusted astrology — curated for your
            spiritual journey.
          </p>

          <div className="footer-badges">
            <span>
              <ShieldCheck size={15} />
              Secure Checkout
            </span>
            <span>
              <Truck size={15} />
              Pan-India Delivery
            </span>
          </div>
        </div>

        {/* Shop */}
        <div className="footer-col">
          <h4>Shop</h4>
          {SHOP_LINKS.map((item) => (
            <a
              key={item.label}
              href="#store"
              onClick={(e) => handleShopClick(e, item.category, item.type)}>
              {item.label}
            </a>
          ))}
        </div>

        {/* Guidance */}
        <div className="footer-col">
          <h4>Guidance</h4>
          {GUIDANCE_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noreferrer">
              {item.label}
            </a>
          ))}
        </div>

        {/* Company */}
        <div className="footer-col">
          <h4>Company</h4>
          {COMPANY_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noreferrer">
              {item.label}
            </a>
          ))}
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Astrosanatani Lifestyle. Handcrafted with
          Devotion.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
