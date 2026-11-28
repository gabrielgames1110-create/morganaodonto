/* Page sections for the Morgana Odonto home. Components come from the design system (window.ClinicaDental). */
const ds = () => window.ClinicaDental;

const ADDRESS = 'R. Osvaldo Aranha, 1268 - Centro, Venâncio Aires - RS, 95800-000';
const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Morgana Odonto, ' + ADDRESS);
const MAPS_EMBED = 'https://www.google.com/maps?q=' + encodeURIComponent(ADDRESS) + '&output=embed';
const PHONE = '(51) 99710-1050';
const PHONE_HREF = 'tel:+5551997101050';
const WHATSAPP_URL = 'https://wa.me/5551997101050';
const INSTAGRAM_URL = 'https://www.instagram.com/morganaodonto/';

const PHOTOS = 'assets/photos/';
const LOGO = 'assets/logo/';

// Antes e depois: fotos 4:5 em assets/photos, só com autorização por escrito do paciente.
// Ex.: { src: 'antes-depois-1.jpg', alt: 'Antes e depois de clareamento' }. Lista vazia = seção e link do menu ocultos.
const RESULTS = [];

const CONTACT = {
  phone: PHONE,
  address: 'R. Osvaldo Aranha, 1268 · Centro · Venâncio Aires – RS',
  addressHref: MAPS_URL,
  socials: [{ network: 'instagram', href: INSTAGRAM_URL }, { network: 'whatsapp', href: WHATSAPP_URL }],
  ctaLabel: 'WhatsApp',
  ctaHref: WHATSAPP_URL,
};

// Index 0 = domingo. Each open day lists its intervals (lunch break between them).
const HOURS = [
  null,
  [['08:30', '12:00'], ['13:00', '19:30']],
  [['08:30', '12:00'], ['13:00', '18:30']],
  [['08:30', '12:00'], ['13:00', '18:30']],
  [['08:30', '12:00'], ['13:00', '18:30']],
  [['08:30', '12:30'], ['13:00', '18:30']],
  [['08:00', '12:00']],
];
const DAY_NAMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

const NAV_ALL = [
  { label: 'Início', href: '#inicio', current: true },
  { label: 'Tratamentos', href: '#tratamentos' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Resultados', href: '#resultados' },
  { label: 'Depoimentos', href: '#depoimentos' },
  { label: 'Contato', href: '#contato' },
];
const NAV = NAV_ALL.filter((l) => l.href !== '#resultados' || RESULTS.length > 0);

const SERVICES = [
  { title: 'Implantes', topic: 'implantes', icon: 'dental', description: 'Reposição de dentes perdidos com aparência e função de dente natural.' },
  { title: 'Próteses', topic: 'próteses', icon: 'mood-smile', description: 'Fixas ou removíveis, feitas sob medida para recuperar a mastigação e o sorriso.' },
  { title: 'Aparelhos', topic: 'aparelhos ortodônticos', icon: 'adjustments-horizontal', description: 'Aparelhos ortodônticos para alinhar os dentes e corrigir a mordida.' },
  { title: 'Clareamento', topic: 'clareamento', icon: 'sparkles', description: 'Dentes mais claros, com a técnica indicada na avaliação e acompanhamento profissional.' },
  { title: 'Limpeza e prevenção', topic: 'limpeza e prevenção', icon: 'brush', description: 'Limpeza profissional, orientação de higiene e consultas de rotina.' },
  { title: 'Restaurações', topic: 'restaurações', icon: 'dental-broken', description: 'Recuperação de dentes com cárie, fratura ou desgaste, na cor natural do dente.' },
  { title: 'Canal', topic: 'tratamento de canal', icon: 'microscope', description: 'Tratamento endodôntico para preservar o dente comprometido.' },
  { title: 'Extrações', topic: 'extrações', icon: 'dental-off', description: 'Remoção de dentes, inclusive sisos, com planejamento e orientação para a recuperação.' },
  { title: 'Lentes e facetas', topic: 'lentes e facetas', icon: 'diamond', description: 'Lâminas finas que corrigem cor, forma e pequenos espaços entre os dentes.' },
  { title: 'Odontopediatria', topic: 'odontopediatria', icon: 'mood-kid', description: 'Cuidado com a saúde bucal das crianças, desde os primeiros dentes.' },
  { title: 'Harmonização orofacial', topic: 'harmonização orofacial', icon: 'mood-heart', description: 'Procedimentos faciais planejados para equilíbrio e naturalidade.' },
];
const STRIP = SERVICES.map((s) => s.title);

// Avaliações do Google: texto original, sem emoji, sobrenome abreviado e sem data (a data envelhece).
const REVIEWS = [
  { name: 'Jackson H.', quote: 'Dia 29/09 fui conhecer o espaço, achei bem organizado e com acessibilidade para cadeirante, recepcionista me explicou tudo com muita clareza, marquei uma avaliação para o dia 02/10, fui muito bem atendido' },
  { name: 'Mika P.', quote: 'Excelente atendimento na Morgana Odonto! Equipe atenciosa, profissionais competentes e ambiente acolhedor. Transmitem confiança, cuidado e profissionalismo em cada detalhe. Recomendo muito!' },
  { name: 'Rafaela R.', quote: 'Recepção muito prestativa e atendimento com excelência. Doutora super querida, gosto muito dela, estou amando minha experiência' },
];

const askHref = (topic) => WHATSAPP_URL + '?text=' + encodeURIComponent('Olá! Gostaria de saber mais sobre ' + topic + '.');

const HERO_FACTS = [
  { icon: 'calendar-check', title: 'Segunda a sábado', text: 'Com hora marcada' },
  { icon: 'mood-kid', title: 'Adultos e crianças', text: 'Da prevenção ao implante' },
  { icon: 'map-pin', title: 'Centro de Venâncio Aires', text: 'R. Osvaldo Aranha, 1268' },
];
const HERO_REVIEW = { quote: 'Transmitem confiança, cuidado e profissionalismo em cada detalhe.', name: 'Mika P.' };
const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// "Aberto agora · até 18:30" or "Fechado agora · abre amanhã às 08:30", in Brasília time.
function clinicStatus() {
  const now = nowInClinic();
  const today = HOURS[now.day] || [];
  const open = today.find((r) => now.time >= r[0] && now.time < r[1]);
  if (open) return { open: true, label: 'Aberto agora', detail: 'até ' + open[1] };
  const later = today.find((r) => now.time < r[0]);
  if (later) return { open: false, label: 'Fechado agora', detail: 'abre às ' + later[0] };
  for (let i = 1; i <= 7; i++) {
    const d = (now.day + i) % 7;
    if (HOURS[d]) return { open: false, label: 'Fechado agora', detail: 'abre ' + (i === 1 ? 'amanhã' : WEEKDAYS[d]) + ' às ' + HOURS[d][0][0] };
  }
  return { open: false, label: 'Fechado agora', detail: '' };
}

function Hero({ onBook }) {
  const { SectionHeading, Button, Icon } = ds();
  const status = clinicStatus();
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <SectionHeading
            as="h1"
            id="hero-title"
            eyebrow="Consultório odontológico · Venâncio Aires"
            title="Odontologia *ética e humanizada*"
            description="Tratamentos baseados em sua real necessidade. Antes de qualquer procedimento, você entende o diagnóstico e as opções."
          />
          <div className="hero__actions">
            <Button size="lg" onClick={onBook}>Agendar avaliação</Button>
            <Button size="lg" variant="secondary" href="#tratamentos">Ver tratamentos</Button>
          </div>
          <ul className="hero__facts">
            {HERO_FACTS.map((f) => (
              <li key={f.title}>
                <span className="hero__fact-icon" aria-hidden="true"><Icon name={f.icon} size={20} /></span>
                <span className="hero__fact-text"><strong>{f.title}</strong>{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hero__visual">
          <div className="hero__frame"><img className="hero__photo" src={PHOTOS + 'atendimento.jpg'} alt="Dentista conversando com um paciente na cadeira do consultório" /></div>
          <p className={'hero__status' + (status.open ? ' is-open' : '')}>
            <span className="hero__dot" aria-hidden="true"></span>
            <strong>{status.label}</strong>
            {status.detail && <span>{'· ' + status.detail}</span>}
          </p>
          <figure className="hero__review">
            <span className="hero__stars" role="img" aria-label="5 de 5 estrelas">
              {[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={14} fill="currentColor" />)}
            </span>
            <blockquote>{'“' + HERO_REVIEW.quote + '”'}</blockquote>
            <figcaption><strong>{HERO_REVIEW.name}</strong> · Avaliação no Google</figcaption>
          </figure>
          <span className="hero__mark" aria-hidden="true"><img src={LOGO + 'morgana-odonto-simbolo.png'} alt="" /></span>
        </div>
      </div>
    </section>
  );
}

function About({ onBook }) {
  const { SectionHeading, CheckList, Button } = ds();
  return (
    <section className="section about" id="sobre" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__media">
          <div className="about__frame"><img className="about__photo" src={PHOTOS + 'dra-morgana-sobre.jpg'} alt="Dra. Morgana sorrindo no consultório" /></div>
        </div>
        <div className="about__copy">
          <SectionHeading
            eyebrow="Sobre a equipe"
            id="about-title"
            title={'*Atendimento próximo*\ndo diagnóstico ao tratamento'}
            description="No consultório da Dra. Morgana, cada tratamento parte de uma avaliação cuidadosa e só é indicado quando você realmente precisa."
          />
          <CheckList items={['Avaliação antes de qualquer tratamento', 'Cada etapa explicada com clareza', 'Atendimento para adultos e crianças']} />
          <Button onClick={onBook}>Agendar avaliação</Button>
        </div>
      </div>
    </section>
  );
}

function Services({ onBook }) {
  const { SectionHeading, ServiceCard, Button } = ds();
  return (
    <section className="section services" id="tratamentos" aria-labelledby="services-title">
      <div className="container">
        <SectionHeading
          eyebrow="Tratamentos"
          id="services-title"
          title={'Só o que você\n*realmente precisa*'}
          description="Na avaliação, a Dra. Morgana examina, explica e indica o tratamento. Estas são as áreas atendidas no consultório."
          actions={<Button onClick={onBook}>Agendar avaliação</Button>}
        />
        <div className="services__grid">
          {SERVICES.map((s) => (
            <ServiceCard
              key={s.title}
              title={s.title}
              description={s.description}
              icon={s.icon}
              href={askHref(s.topic)}
              target="_blank"
              linkLabel="Tirar dúvidas"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Results() {
  const { SectionHeading, Button } = ds();
  if (!RESULTS.length) return null;
  return (
    <section className="section results" id="resultados" aria-labelledby="results-title">
      <div className="container">
        <SectionHeading
          eyebrow="Antes e depois"
          id="results-title"
          title={'*Resultados reais*\ndo consultório'}
          description="Casos tratados pela Dra. Morgana, publicados com autorização dos pacientes."
          actions={<Button variant="secondary" icon="brand-instagram" iconPosition="start" href={INSTAGRAM_URL} target="_blank" rel="noopener">Ver no Instagram</Button>}
        />
        <div className="results__grid">
          {RESULTS.map((r) => (
            <img key={r.src} className="results__slot" src={PHOTOS + r.src} alt={r.alt} loading="lazy" />
          ))}
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const { SectionHeading, Button, TestimonialCard } = ds();
  return (
    <section className="reviews" id="depoimentos" aria-labelledby="reviews-title">
      <div className="container">
        <div className="reviews__panel">
          <SectionHeading
            eyebrow="Depoimentos"
            id="reviews-title"
            title={'O que dizem\n*nossos pacientes*'}
            description="Avaliações publicadas pelos pacientes no Google."
            actions={<Button icon="arrow-up-right" href={MAPS_URL} target="_blank" rel="noopener">Ver todas no Google</Button>}
          />
          <div className="reviews__grid">
            {REVIEWS.map((r) => (
              <TestimonialCard key={r.name} quote={r.quote} name={r.name} detail="Avaliação no Google" rating={5} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function nowInClinic() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (t) => (parts.find((p) => p.type === t) || {}).value;
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), time: get('hour') + ':' + get('minute') };
}

function OpeningHours() {
  const { Badge } = ds();
  const now = nowInClinic();
  const openNow = (HOURS[now.day] || []).some((r) => now.time >= r[0] && now.time < r[1]);
  return (
    <div className="hours">
      <div className="hours__head">
        <h3 className="hours__title">Horário de atendimento</h3>
        <Badge tone={openNow ? 'primary' : 'neutral'} icon="clock">{openNow ? 'Aberto agora' : 'Fechado agora'}</Badge>
      </div>
      <dl className="hours__list">
        {[1, 2, 3, 4, 5, 6, 0].map((d) => (
          <div key={d} className={'hours__row' + (d === now.day ? ' hours__row--today' : '')}>
            <dt>{DAY_NAMES[d]}{d === now.day ? ' · hoje' : ''}</dt>
            <dd>{HOURS[d] ? HOURS[d].map((r) => <span key={r[0]}>{r[0] + ' – ' + r[1]}</span>) : 'Fechado'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Contact({ onBook }) {
  const { SectionHeading, Button, Icon } = ds();
  return (
    <section className="section contact" id="contato" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact__grid">
          <div className="contact__info">
            <SectionHeading
              eyebrow="Contato"
              id="contact-title"
              title={'*Venha nos visitar*\nem Venâncio Aires'}
              description="Atendimento com hora marcada, de segunda a sábado."
            />
            <ul className="contact__list">
              <li><Icon name="map-pin" size={20} /><a href={MAPS_URL} target="_blank" rel="noopener">R. Osvaldo Aranha, 1268 – Centro<br />Venâncio Aires – RS, 95800-000</a></li>
              <li><Icon name="phone" size={20} /><a href={PHONE_HREF}>{PHONE}</a></li>
              <li><Icon name="brand-whatsapp" size={20} /><a href={WHATSAPP_URL} target="_blank" rel="noopener">Conversar no WhatsApp</a></li>
              <li><Icon name="brand-instagram" size={20} /><a href={INSTAGRAM_URL} target="_blank" rel="noopener">@morganaodonto</a></li>
            </ul>
            <div className="contact__actions">
              <Button onClick={onBook}>Agendar avaliação</Button>
              <Button variant="secondary" icon="map-pin" iconPosition="start" href={MAPS_URL} target="_blank" rel="noopener">Como chegar</Button>
            </div>
          </div>
          <OpeningHours />
        </div>
        <div className="map">
          <iframe title="Mapa: R. Osvaldo Aranha, 1268, Venâncio Aires" src={MAPS_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <img className="footer__logo" src={LOGO + 'morgana-odonto-horizontal-negativo.png'} alt="Morgana Odonto" />
            <p className="footer__slogan">Odontologia ética e humanizada</p>
          </div>
          <div>
            <p className="footer__title">Endereço</p>
            <p className="footer__text"><a href={MAPS_URL} target="_blank" rel="noopener"><span className="nowrap">R. Osvaldo Aranha, 1268</span> – Centro<br /><span className="nowrap">Venâncio Aires – RS,</span> <span className="nowrap">95800-000</span></a></p>
          </div>
          <div>
            <p className="footer__title">Contato</p>
            <p className="footer__text"><a href={PHONE_HREF}>{PHONE}</a><br /><a href={INSTAGRAM_URL} target="_blank" rel="noopener">Instagram @morganaodonto</a></p>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© 2026 Morgana Odonto</span>
          <span>Responsável técnica: Dra. Morgana</span>
        </div>
      </div>
    </footer>
  );
}
