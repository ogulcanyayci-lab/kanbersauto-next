/**
 * Services — an editorial index, not a card grid.
 *
 * Reads as a numbered table of contents in the site's own display serif, on the
 * dark surface PlaneOutro already fades into. No new colours, no panels, no
 * shadows: the only structure is the hairline rule the footer already uses.
 *
 * Each title links to the shop's existing static service page. These are plain
 * <a> elements on purpose: the targets are static files in public/, not App
 * Router routes, so <Link> must not be used.
 */

type Service = {
  title: string;
  href: string;
  summary: string;
  categories: string[];
};

/** Editable. Order here is the order on the page. */
const SERVICES: Service[] = [
  {
    title: "PPF Kaplama",
    href: "/hizmetler/ppf-kaplama-izmit.html",
    summary:
      "Self-healing özellikli şeffaf film ile taş, kum ve çiziklere karşı görünmez zırh. Full body ve parsiyel seçenekler, 10 yıla kadar koruma.",
    categories: ["Full body", "Parsiyel", "Self-healing"],
  },
  {
    title: "Seramik Kaplama",
    href: "/hizmetler/seramik-kaplama-izmit.html",
    summary:
      "2 ila 5 yıl dayanımlı koruma katmanı. Hidrofobik etki, UV koruması ve yoğun parlaklık.",
    categories: ["Hidrofobik", "UV koruma", "2–5 yıl"],
  },
  {
    title: "Cam Filmi",
    href: "/hizmetler/cam-filmi-izmit.html",
    summary:
      "Isı, UV ve görünürlük kontrolü sağlayan profesyonel cam filmi uygulaması, yasal sınırlar dahilinde.",
    categories: ["UV koruma", "Isı kontrolü", "Yasal sınırlar"],
  },
  {
    title: "Pasta & Cila",
    href: "/hizmetler/pasta-cila-izmit.html",
    summary:
      "Girdap, çizik ve oksidasyonları gideren paint correction uygulaması; aracınıza fabrika çıkışı parlaklık kazandırır.",
    categories: ["Paint correction", "DA & Rotary", "Tek & iki aşamalı"],
  },
  {
    title: "VIP Oto Yıkama",
    href: "/hizmetler/oto-yikama-izmit.html",
    summary:
      "pH dengeli özel ürünlerle tam el yıkama (fırçasız), jant ve lastik detayı, motor bölgesi temizliği.",
    categories: ["Fırçasız", "Jant & lastik", "Motor bölgesi"],
  },
  {
    title: "Detaylı İç Temizlik",
    href: "/hizmetler/ic-temizlik-izmit.html",
    summary:
      "Derin koltuk yıkama, tavan, göğüs paneli ve ozon ile koku giderme dahil kapsamlı iç mekan temizliği.",
    categories: ["Koltuk", "Ozon", "Tavan & panel"],
  },
  {
    title: "Far Temizleme",
    href: "/hizmetler/far-temizleme-izmit.html",
    summary:
      "Sararmış ve matlaşmış farları kristal berraklığına kavuşturan profesyonel restorasyon uygulaması.",
    categories: ["Far restorasyonu", "Berraklık"],
  },
];

export default function Services() {
  return (
    <section className="editorial services" id="hizmetler">
      <div className="editorial-inner">
        <header className="editorial-head">
          <p className="editorial-label">Hizmetler</p>
          <h2 className="editorial-title">
            Ne yapıyoruz, <br />
            nasıl yapıyoruz
          </h2>
          <p className="editorial-lede">
            İzmit ve Kocaeli’nde yedi hizmet. Çoğu araç birkaçının birleşimine
            ihtiyaç duyar — ayrım, konuşmayı kolaylaştırmak için burada; paket
            satmak için değil.
          </p>
        </header>

        <ol className="service-list">
          {SERVICES.map((service, i) => (
            <li className="service-row" key={service.title}>
              <span className="service-index" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="service-body">
                <h3 className="service-title">
                  <a href={service.href}>{service.title}</a>
                </h3>
                <p className="service-summary">{service.summary}</p>
              </div>

              <ul className="service-tags">
                {service.categories.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="editorial-foot">
          <a className="editorial-link" href="#rezervasyon">
            Randevu al
          </a>
        </p>
      </div>
    </section>
  );
}
