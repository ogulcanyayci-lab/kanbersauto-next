"use client";

import { useState } from "react";

/**
 * Appointment — a written brief, not a contact form.
 *
 * The fields sit on hairline rules and read as a sentence being filled in, so
 * it belongs to the same editorial language as the rest of the page rather than
 * looking like a form widget dropped on top of it.
 *
 * FRONTEND ONLY. There is no server, no action and no API route. Submitting
 * opens WhatsApp with a prefilled message to the chosen person — exactly what
 * the shop's previous site did. Nothing is "received" by this page, so the note
 * never claims it was.
 */

const SERVICE_OPTIONS = [
  "VIP Oto Yıkama",
  "Pasta & Cila",
  "Seramik Kaplama",
  "PPF Kaplama",
  "Detaylı İç Temizlik",
  "Far Temizleme",
  "Cam Filmi",
  "Renk Değişimi (Folyo)",
  "Birden Fazla Hizmet",
];

const PEOPLE = [
  { name: "Berat Kanber", wa: "905372260755", salutation: "Berat Bey" },
  { name: "Haldun Kanber", wa: "905339380743", salutation: "Haldun Bey" },
];

export default function StartProject() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const person = PEOPLE.find((p) => p.name === get("contact")) ?? PEOPLE[0];

    const message = [
      `Merhaba ${person.salutation}! Kanber's Auto için randevu talep ediyorum.`,
      "",
      `Ad Soyad: ${get("name")}`,
      `Telefon: ${get("phone")}`,
      `Araç: ${get("vehicle") || "Belirtilmedi"}`,
      `Hizmet: ${get("service")}`,
      `Not: ${get("message") || "-"}`,
    ].join("\n");

    window.open(
      `https://wa.me/${person.wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setSubmitted(true);
  };

  return (
    <section className="editorial start" id="rezervasyon">
      <div className="editorial-inner">
        <header className="editorial-head">
          <p className="editorial-label">Randevu</p>
          <h2 className="editorial-title">
            Aracınız için <br />
            en uygun zamanı seçin
          </h2>
          <p className="editorial-lede">
            Birkaç satır yeterli. Aracı ve istediğiniz işlemi ne kadar net
            anlatırsanız, ilk dönüş o kadar işe yarar.
          </p>
        </header>

        <form className="brief" onSubmit={handleSubmit}>
          <div className="brief-grid">
            <label className="brief-field">
              <span className="brief-label">Ad soyad</span>
              <input
                className="brief-input"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Adınız"
                required
              />
            </label>

            <label className="brief-field">
              <span className="brief-label">Telefon</span>
              <input
                className="brief-input"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="05xx xxx xx xx"
                required
              />
            </label>

            <label className="brief-field">
              <span className="brief-label">Araç marka ve model</span>
              <input
                className="brief-input"
                name="vehicle"
                type="text"
                placeholder="İsteğe bağlı"
              />
            </label>

            <label className="brief-field">
              <span className="brief-label">Hizmet türü</span>
              <select
                className="brief-input brief-select"
                name="service"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Hizmet seçin
                </option>
                {SERVICE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="brief-field">
              <span className="brief-label">Kiminle görüşmek istersiniz</span>
              <select
                className="brief-input brief-select"
                name="contact"
                defaultValue={PEOPLE[0].name}
              >
                {PEOPLE.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="brief-field brief-field-wide">
              <span className="brief-label">Notlar</span>
              <textarea
                className="brief-input brief-textarea"
                name="message"
                rows={3}
                placeholder="Tercih ettiğiniz gün ve saat, aracın durumu, merak ettikleriniz."
              />
            </label>
          </div>

          <div className="brief-foot">
            <button className="brief-submit" type="submit">
              WhatsApp ile gönder
            </button>

            <p className="brief-note" role="status">
              {submitted
                ? "WhatsApp açıldı — mesajı orada göndermediğiniz sürece talebiniz iletilmez. Bu form bir sunucuya bağlı değildir."
                : "Gönder’e bastığınızda seçtiğiniz kişiye hazır bir WhatsApp mesajı açılır."}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
