/* global React, ReactDOM, useTweaks, TweaksPanel, TweakSection, TweakText, TweakNumber, TweakToggle, TweakButton */
const { useState, useEffect, useRef, useMemo } = React;

// ============================================================
// Default tweaks (persisted via /*EDITMODE-BEGIN*/.../*EDITMODE-END*/ in index.html)
// ============================================================
const DEFAULTS = window.__NARRE_DEFAULTS;

// ============================================================
// Hooks
// ============================================================
function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setY(window.scrollY);
        raf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return y;
}

function useCountdown(targetDateString) {
  const target = useMemo(() => new Date(targetDateString).getTime(), [targetDateString]);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const ms = Math.max(0, target - now);
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor(ms % 86400000 / 3600000);
  const mins = Math.floor(ms % 3600000 / 60000);
  const secs = Math.floor(ms % 60000 / 1000);
  return { days, hours, mins, secs };
}

function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {if (entry.isIntersecting) {setVisible(true);io.disconnect();}},
      { threshold: 0.15 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

// ============================================================
// HERO with parallax
// ============================================================
function Hero({ tweaks, onOpenLead }) {
  const y = useScrollY();
  const cd = useCountdown(tweaks.launchDate);

  return (
    <section className="hero" data-screen-label="01 Hero">
      {/* Parallax background layers */}
      <div className="hero-bg" style={{ transform: `translate3d(0, ${y * 0.3}px, 0)` }}>
        <div className="hero-grain" />
      </div>

      {/* Floating decorative photos with parallax */}
      <img
        src="assets/peca-10.jpg"
        alt=""
        className="hero-float hero-float-1"
        style={{ transform: `translate3d(0, ${y * -0.18}px, 0) rotate(-4deg)` }} />
      
      <img
        src="assets/peca-01.jpg"
        alt=""
        className="hero-float hero-float-2"
        style={{ transform: `translate3d(0, ${y * -0.32}px, 0) rotate(3deg)` }} />
      
      <img
        src="assets/peca-08.jpg"
        alt=""
        className="hero-float hero-float-3"
        style={{ transform: `translate3d(0, ${y * -0.12}px, 0) rotate(-2deg)` }} />
      

      <div className="hero-inner" style={{ transform: `translate3d(0, ${y * 0.15}px, 0)`, opacity: Math.max(0, 1 - y / 600) }}>
        <div className="hero-eyebrow">
          <span className="dot" /> em breve · campinas · sp
        </div>
        <h1 className="hero-title">
          cada peça<br />
          <em>conta</em> uma história.
        </h1>
        <p className="hero-sub">{tweaks.tagline}</p>

        <div className="countdown">
          {[
          { v: cd.days, l: "dias" },
          { v: cd.hours, l: "horas" },
          { v: cd.mins, l: "min" },
          { v: cd.secs, l: "seg" }].
          map((u, i) =>
          <div className="cd-cell" key={i}>
              <div className="cd-num">{String(u.v).padStart(2, "0")}</div>
              <div className="cd-lbl">{u.l}</div>
            </div>
          )}
        </div>

        <div className="hero-cta-row">
          <button className="btn btn-primary" onClick={onOpenLead}>
            entrar na lista de espera
          </button>
          <a href="#manifesto" className="btn btn-ghost">conheça o narre ↓

          </a>
        </div>
      </div>

      <div className="hero-scroll-hint" style={{ opacity: Math.max(0, 1 - y / 200) }}>
        role para garimpar
      </div>
    </section>);

}

// ============================================================
// MANIFESTO
// ============================================================
function Manifesto() {
  const [ref, vis] = useReveal();
  const y = useScrollY();
  const sectionTop = ref.current ? ref.current.offsetTop : 1200;
  const localY = y - sectionTop + 600;
  return (
    <section id="manifesto" className="manifesto" ref={ref} data-screen-label="02 Manifesto">
      <div className="manifesto-bg" style={{ transform: `translate3d(0, ${(y - 600) * 0.08}px, 0)` }} />
      <img
        src="assets/logo-circulo.svg"
        alt=""
        className="manifesto-seal"
        style={{ transform: `translate3d(0, ${localY * -0.12}px, 0) rotate(${localY * 0.04}deg)` }} />
      
      <div className={`manifesto-inner ${vis ? "is-vis" : ""}`}>
        <span className="section-eyebrow">— manifesto</span>
        <h2 className="manifesto-quote">
          a gente acredita que as<br />
          <em>melhores roupas</em> já existem.<br />
          só precisam de uma<br />
          nova história pra contar.
        </h2>
        <div className="manifesto-sig">
          <span>— narre brechó, 2026</span>
        </div>
      </div>
    </section>);

}

// ============================================================
// PARALLAX GALLERY
// ============================================================
function Gallery() {
  const y = useScrollY();
  const [ref, vis] = useReveal();
  const galY = ref.current ? ref.current.offsetTop : 1200;
  const localY = y - galY + 600;

  const items = [
  { src: "assets/peca-01.jpg", label: "denim · anos 90", price: "r$ 89", speed: -0.15, col: 1 },
  { src: "assets/peca-10.jpg", label: "vestido amarelo · viscose", price: "r$ 75", speed: -0.32, col: 2 },
  { src: "assets/peca-08.jpg", label: "camisa branca · linho", price: "r$ 64", speed: -0.08, col: 3 },
  { src: "assets/peca-12.jpg", label: "blazer estruturado", price: "r$ 120", speed: -0.22, col: 1 },
  { src: "assets/peca-13.jpg", label: "saia midi · floral", price: "r$ 58", speed: -0.05, col: 2 },
  { src: "assets/peca-14.jpg", label: "casaco oversized", price: "r$ 145", speed: -0.18, col: 3 }];


  return (
    <section className="gallery" ref={ref} data-screen-label="03 Galeria">
      <div className="gallery-header">
        <span className="section-eyebrow">— acervo · prévia</span>
        <h2 className="gallery-title">peças que <em>já estão</em> esperando.</h2>
        <p className="gallery-sub">um recorte do que vai estrear no site. todas as peças foram garimpadas, lavadas e fotografadas com carinho.</p>
      </div>

      <div className="gallery-grid">
        {items.map((it, i) =>
        <div
          className={`g-card g-col-${it.col} ${vis ? "is-vis" : ""}`}
          key={i}
          style={{
            transform: `translate3d(0, ${localY * it.speed}px, 0)`,
            transitionDelay: `${i * 80}ms`
          }}>
          
            <div className="g-img-wrap">
              <img src={it.src} alt={it.label} loading="lazy" />
              <div className="g-tag">em breve</div>
            </div>
            <div className="g-meta">
              <span className="g-label">{it.label}</span>
              <span className="g-price">{it.price}</span>
            </div>
          </div>
        )}
      </div>
    </section>);

}

// ============================================================
// HOW IT WORKS
// ============================================================
function HowItWorks() {
  const [ref, vis] = useReveal();
  const steps = [
  { n: "01", t: "garimpo", d: "viajamos por feiras, ateliês e guarda-roupas. trazemos só o que tem alma." },
  { n: "02", t: "curadoria", d: "cada peça é checada, higienizada e fotografada. nada de surpresa ruim." },
  { n: "03", t: "sua história", d: "você escolhe, veste, e a peça segue ganhando capítulos novos." }];

  return (
    <section className="how" ref={ref} data-screen-label="04 Como funciona">
      <span className="section-eyebrow">— como funciona</span>
      <h2 className="how-title">três passos. <em>nenhuma pressa.</em></h2>
      <div className="how-grid">
        {steps.map((s, i) =>
        <div className={`how-card ${vis ? "is-vis" : ""}`} key={i} style={{ transitionDelay: `${i * 120}ms` }}>
            <div className="how-num">{s.n}</div>
            <h3 className="how-step">{s.t}</h3>
            <p className="how-desc">{s.d}</p>
          </div>
        )}
      </div>
    </section>);

}

// ============================================================
// INLINE LEAD FORM
// ============================================================
function InlineLeadForm({ onSubmit }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!email) return;
    onSubmit({ email, name, source: "inline" });
    setDone(true);
  };
  return (
    <section className="lead-inline" data-screen-label="05 Lead inline">
      <div className="lead-inline-card">
        <div className="lead-inline-left">
          <span className="section-eyebrow light">— acesso antecipado</span>
          <h2 className="lead-inline-title">seja a primeira a <em>garimpar</em>.</h2>
          <p className="lead-inline-sub">quem entra na lista recebe o link 48h antes do lançamento + um cupom de boas-vindas.</p>
        </div>
        <div className="lead-inline-right">
          {done ?
          <div className="lead-thanks">
              <div className="lead-thanks-mark">✓</div>
              <h3>tá com a gente.</h3>
              <p>vamos te avisar antes de todo mundo.</p>
            </div> :

          <form onSubmit={submit} className="lead-form">
              <label>
                <span>como te chamamos?</span>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="seu nome" />
              </label>
              <label>
                <span>seu e-mail</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" />
              </label>
              <button type="submit" className="btn btn-primary btn-block">quero entrar na lista</button>
              <p className="lead-tiny">a gente respeita sua caixa de entrada. nada de spam, prometido.</p>
            </form>
          }
        </div>
      </div>
    </section>);

}

// ============================================================
// TESTIMONIALS
// ============================================================
function Testimonials() {
  const [ref, vis] = useReveal();
  const items = [
  { q: "achei uma jaqueta que parecia feita pra mim. vim só olhar e saí com três peças.", a: "marina, 32" },
  { q: "preço justo, peças impecáveis. virei freguesa.", a: "isadora, 27" },
  { q: "é o lugar onde eu vou quando quero algo que ninguém mais tem.", a: "carol, 41" }];

  return (
    <section className="testi" ref={ref} data-screen-label="06 Depoimentos">
      <span className="section-eyebrow">— quem já garimpou</span>
      <h2 className="testi-title">dizem por aí.</h2>
      <div className="testi-grid">
        {items.map((t, i) =>
        <figure className={`testi-card ${vis ? "is-vis" : ""}`} key={i} style={{ transitionDelay: `${i * 100}ms` }}>
            <div className="testi-mark">"</div>
            <blockquote>{t.q}</blockquote>
            <figcaption>— {t.a}</figcaption>
          </figure>
        )}
      </div>
    </section>);

}

// ============================================================
// FOOTER
// ============================================================
function VisitUs() {
  const [ref, vis] = useReveal();
  return (
    <section className="visit" ref={ref} data-screen-label="07 Visite">
      <div className={`visit-inner ${vis ? "is-vis" : ""}`}>
        <div className="visit-text">
          <span className="section-eyebrow">— venha garimpar</span>
          <h2 className="visit-title">a gente também<br /><em>existe</em> no offline.</h2>
          <p className="visit-sub">a loja física fica em campinas. é nela que cada peça é higienizada, fotografada e ganha sua etiqueta. apareça pra conhecer.</p>

          <div className="visit-info">
            <div className="visit-row">
              <span className="visit-label">endereço</span>
              <a className="visit-value" href="https://maps.app.goo.gl/7uunH6rxtmzKkoT66" target="_blank" rel="noopener noreferrer">
                av. baden powell, 964<br />jardim nova europa · campinas, sp<br />13040-093
              </a>
            </div>
            <div className="visit-row">
              <span className="visit-label">whatsapp</span>
              <a className="visit-value" href="https://wa.me/5519996114848" target="_blank" rel="noopener noreferrer">
                +55 (19) 99611-4848
              </a>
            </div>
            <div className="visit-row">
              <span className="visit-label">e-mail</span>
              <a className="visit-value" href="mailto:narrebrecho@gmail.com">narrebrecho@gmail.com</a>
            </div>
            <div className="visit-row">
              <span className="visit-label">instagram</span>
              <a className="visit-value" href="https://www.instagram.com/narre.brecho" target="_blank" rel="noopener noreferrer">@narre.brecho</a>
            </div>
          </div>

          <div className="visit-actions">
            <a className="btn btn-primary" href="https://wa.me/5519996114848" target="_blank" rel="noopener noreferrer">chamar no whatsapp</a>
            <a className="btn btn-ghost" href="https://maps.app.goo.gl/7uunH6rxtmzKkoT66" target="_blank" rel="noopener noreferrer">como chegar →</a>
          </div>
        </div>

        <div className="visit-map">
          <iframe
            title="mapa narre brechó"
            src="https://www.google.com/maps?q=Av.+Baden+Powell,+964+-+Jardim+Nova+Europa,+Campinas+-+SP,+13040-093&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade" />
          
          <div className="visit-map-pin">
            <div className="visit-map-pin-inner">narre · campinas</div>
          </div>
        </div>
      </div>
    </section>);

}

function Footer({ onOpenLead, tweaks }) {
  return (
    <footer className="footer" data-screen-label="08 Footer">
      <div className="footer-top">
        <div className="footer-brand">
          <img src="assets/logo-letras-cream.svg" alt="narre brechó" className="footer-logo" />
          <p>cada peça conta uma história.</p>
        </div>
        <div className="footer-cta">
          <h3>o site oficial estreia em breve.</h3>
          <button className="btn btn-primary" onClick={onOpenLead}>entrar na lista</button>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="footer-cols">
          <div>
            <h4>onde estamos</h4>
            <p>av. baden powell, 964<br />jardim nova europa<br />campinas · sp · 13040-093</p>
          </div>
          <div>
            <h4>nas redes</h4>
            <p>
              <a href="https://www.instagram.com/narre.brecho" target="_blank" rel="noopener noreferrer">@narre.brecho</a><br />
              <a href="https://wa.me/5519996114848" target="_blank" rel="noopener noreferrer">whatsapp · (19) 99611-4848</a>
            </p>
          </div>
          <div>
            <h4>contato</h4>
            <p>
              <a href="mailto:narrebrecho@gmail.com">narrebrecho@gmail.com</a><br />
              cnpj 56.237.136/0001-74
            </p>
          </div>
        </div>
        <div className="footer-line">
          <span>© 2026 narre brechó. todas as histórias reservadas.</span>
          <span>lançamento previsto: {new Date(tweaks.launchDate).toLocaleDateString("pt-BR")}</span>
        </div>
      </div>
    </footer>);

}

// ============================================================
// LEAD POPUP
// ============================================================
function LeadPopup({ open, onClose, onSubmit }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {if (e.key === "Escape") onClose();};
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (!email) return;
    onSubmit({ email, name, source: "popup" });
    setDone(true);
    setTimeout(() => {onClose();setDone(false);setEmail("");setName("");}, 2200);
  };

  if (!open) return null;
  return (
    <div className="popup-backdrop" onClick={onClose}>
      <div className="popup" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="popup-close" onClick={onClose} aria-label="fechar">×</button>
        <div className="popup-img">
          <img src="assets/peca-13.jpg" alt="" />
          <div className="popup-stamp"><span>acesso</span><span>antecipado</span></div>
        </div>
        <div className="popup-body">
          {done ?
          <div className="popup-thanks">
              <div className="lead-thanks-mark">✓</div>
              <h3>obrigada!</h3>
              <p>seu acesso antecipado está garantido.</p>
            </div> :

          <>
              <span className="section-eyebrow">— prévia exclusiva</span>
              <h2 className="popup-title">um <em>garimpo</em><br />antes de todo mundo.</h2>
              <p className="popup-sub">entre na lista e ganhe acesso à prévia 48h antes do lançamento, com um cupom de boas-vindas.</p>
              <form onSubmit={submit} className="lead-form">
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="seu nome" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu melhor e-mail" />
                <button type="submit" className="btn btn-primary btn-block">quero ser avisada</button>
                <p className="lead-tiny">sem spam. só novidades boas.</p>
              </form>
            </>
          }
        </div>
      </div>
    </div>);

}

// ============================================================
// NAV
// ============================================================
function Nav({ onOpenLead }) {
  const y = useScrollY();
  const compact = y > 80;
  return (
    <nav className={`nav ${compact ? "nav-compact" : ""}`}>
      <a href="#" className="nav-logo" aria-label="narre brechó">
        <img src="assets/logo-letras.svg" alt="narre brechó" />
      </a>
      <div className="nav-links">
        <a href="#manifesto">manifesto</a>
        <a href="#" onClick={(e) => {e.preventDefault();document.querySelector(".gallery").scrollIntoView({ behavior: "smooth" });}}>acervo</a>
        <a href="#" onClick={(e) => {e.preventDefault();document.querySelector(".how").scrollIntoView({ behavior: "smooth" });}}>como funciona</a>
      </div>
      <button className="btn btn-primary btn-sm" onClick={onOpenLead}>lista de espera</button>
    </nav>);

}

// ============================================================
// APP
// ============================================================
function MobileStickyCTA({ onOpenLead }) {
  const y = useScrollY();
  const visible = y > 600;
  return (
    <div className={`mobile-sticky-cta ${visible ? "is-vis" : ""}`}>
      <button className="btn btn-primary" onClick={onOpenLead}>entrar na lista de espera</button>
    </div>);

}

function App() {
  const [tweaks, setTweak] = useTweaks(DEFAULTS);
  const [popupOpen, setPopupOpen] = useState(false);
  const popupShown = useRef(false);

  // Auto popup after delay or scroll
  useEffect(() => {
    if (!tweaks.autoPopup) return;
    const showIt = () => {
      if (popupShown.current) return;
      popupShown.current = true;
      setPopupOpen(true);
    };
    const t = setTimeout(showIt, tweaks.popupDelay * 1000);
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 1.5) showIt();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {clearTimeout(t);window.removeEventListener("scroll", onScroll);};
  }, [tweaks.autoPopup, tweaks.popupDelay]);

  const handleLead = (data) => {
    console.log("lead captured:", data);
  };

  return (
    <>
      <Nav onOpenLead={() => setPopupOpen(true)} />
      <Hero tweaks={tweaks} onOpenLead={() => setPopupOpen(true)} />
      <Manifesto />
      <Gallery />
      <HowItWorks />
      {tweaks.showInlineLead && <InlineLeadForm onSubmit={handleLead} />}
      {tweaks.showTesti && <Testimonials />}
      {tweaks.showVisit && <VisitUs />}
      <Footer onOpenLead={() => setPopupOpen(true)} tweaks={tweaks} />
      <MobileStickyCTA onOpenLead={() => setPopupOpen(true)} />
      <LeadPopup open={popupOpen} onClose={() => setPopupOpen(false)} onSubmit={handleLead} />

      <TweaksPanel title="Tweaks">
        <TweakSection title="Conteúdo">
          <TweakText label="Tagline" value={tweaks.tagline} onChange={(v) => setTweak("tagline", v)} />
          <TweakText label="Data de lançamento" value={tweaks.launchDate} onChange={(v) => setTweak("launchDate", v)} />
        </TweakSection>
        <TweakSection title="Popup">
          <TweakToggle label="Mostrar popup automaticamente" value={tweaks.autoPopup} onChange={(v) => setTweak("autoPopup", v)} />
          <TweakNumber label="Delay (segundos)" value={tweaks.popupDelay} onChange={(v) => setTweak("popupDelay", v)} min={0} max={60} />
          <TweakButton label="Abrir popup agora" onClick={() => setPopupOpen(true)} />
        </TweakSection>
        <TweakSection title="Seções">
          <TweakToggle label="Form inline" value={tweaks.showInlineLead} onChange={(v) => setTweak("showInlineLead", v)} />
          <TweakToggle label="Depoimentos" value={tweaks.showTesti} onChange={(v) => setTweak("showTesti", v)} />
          <TweakToggle label="Visite a loja" value={tweaks.showVisit} onChange={(v) => setTweak("showVisit", v)} />
        </TweakSection>
      </TweaksPanel>
    </>);

}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);