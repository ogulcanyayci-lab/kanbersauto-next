/**
 * Team & customer voice — frontend presentation only.
 *
 * No auth, no database, no payments, no client JavaScript. The two "tiers" are
 * the two people a customer will actually speak to, as ruled rows rather than
 * cards. The "Müşteri yorumları" rows are sentences taken VERBATIM from the
 * reviews already published on the shop's live site — nothing here is written
 * or embellished.
 */

type Person = {
  name: string;
  phone: string;
  tel: string;
  wa: string;
  note: string;
  includes: string[];
};

/** Editable. */
const TEAM: Person[] = [
  {
    name: "Berat Kanber",
    phone: "+90 537 226 07 55",
    tel: "+905372260755",
    wa: "905372260755",
    note: "Teknik Uzman",
    includes: [
      "Randevu ve hizmet sorularınız için WhatsApp",
      "Aracınızın baştan sona değerlendirilmesi",
      "Telefonla bilgi",
    ],
  },
  {
    name: "Haldun Kanber",
    phone: "+90 533 938 07 43",
    tel: "+905339380743",
    wa: "905339380743",
    note: "Teknik Uzman",
    includes: [
      "Randevu ve hizmet sorularınız için WhatsApp",
      "Aracınızın baştan sona değerlendirilmesi",
      "Telefonla bilgi",
    ],
  },
];

/** Editable. Verbatim sentences from published customer reviews. */
const VOICES = [
  { kind: "Ahmet K.", title: "Sonuç inanılmaz, araç adeta cam gibi. (BMW 5 Serisi)" },
  { kind: "Murat Ç.", title: "Cam filmi ve folyo renk değişimi mükemmeldi. (Audi A4)" },
  { kind: "Emre K.", title: "Uygulamayı bizzat izledim, her adımda ne kadar özenli çalıştıklarını gördüm. (Porsche Cayenne)" },
];

export default function Community() {
  return (
    <section className="editorial community" id="ekip">
      <div className="editorial-inner">
        <header className="editorial-head">
          <p className="editorial-label">Ekip</p>
          <h2 className="editorial-title">
            Aracınız <br />
            en iyi ellerde
          </h2>
          <p className="editorial-lede">
            Her biri alanında uzman, işine tutkuyla bağlı ekibimizle tanışın.
            Hafta içi 08:00–19:00, cumartesi 09:00–17:00 İzmit Sanayi’de
            hizmetinizdeyiz.
          </p>
        </header>

        <div className="community-grid">
          <div className="tiers">
            {TEAM.map((person) => (
              <div className="tier" key={person.name}>
                <div className="tier-head">
                  <h3 className="tier-name">{person.name}</h3>
                  <a className="tier-price" href={`tel:${person.tel}`}>
                    {person.phone}
                  </a>
                </div>
                <p className="tier-note">{person.note}</p>
                <ul className="tier-list">
                  {person.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="preview" id="yorumlar">
            <p className="editorial-label">Müşteri yorumları</p>
            <ul className="preview-list">
              {VOICES.map((item) => (
                <li className="preview-row" key={item.title}>
                  <span className="preview-kind">{item.kind}</span>
                  <span className="preview-title">{item.title}</span>
                  <span className="preview-lock" aria-label="5 yıldız">
                    ★
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="community-actions">
          <a
            className="editorial-button"
            href="https://wa.me/905339380743?text=Merhaba%2C%20Kanber's%20Auto%20i%C3%A7in%20randevu%20almak%20istiyorum."
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp ile randevu al
          </a>
          <a className="editorial-button editorial-button-quiet" href="tel:+905339380743">
            Hemen ara
          </a>
          <p className="community-note">Pazar günleri kapalıyız.</p>
        </div>
      </div>
    </section>
  );
}
