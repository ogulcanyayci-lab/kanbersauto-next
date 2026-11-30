import Loader from "./Loader";
import Hero from "./Hero";
import PlaneOutro from "./PlaneOutro";
import Services from "./Services";
import StartProject from "./StartProject";
import Community from "./Community";
import GlobalFooter from "./GlobalFooter";

// LocalBusiness, WebSite, Organization — pasted verbatim from the supplied zip's
// index.html. The FAQPage and BreadcrumbList blocks are deliberately NOT carried
// over: this home page has no visible FAQ, and structured data must match what
// is visible on the page.
const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": [
        "AutoRepair",
        "LocalBusiness"
      ],
      "@id": "https://kanbersauto.com/#business",
      "name": "Kanber's Auto",
      "alternateName": [
        "Kanbers Auto",
        "Kanber Oto",
        "Kanber's Auto İzmit",
        "Kanber Auto Kocaeli"
      ],
      "description": "İzmit ve Kocaeli'nde PPF kaplama, seramik kaplama, oto yıkama, pasta cila ve cam filmi hizmetleri sunan profesyonel araç bakım merkezi. Gebze, Körfez, Darıca ve Gölcük'e de hizmet veriyoruz.",
      "url": "https://kanbersauto.com",
      "telephone": [
        "+905339380743",
        "+905372260755"
      ],
      "email": "info@kanbersauto.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Sanayi, Serin Sk. No:14",
        "addressLocality": "İzmit",
        "addressRegion": "Kocaeli",
        "postalCode": "41100",
        "addressCountry": "TR"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": "40.7654",
        "longitude": "29.9408"
      },
      "areaServed": [
        {
          "@type": "City",
          "name": "İzmit"
        },
        {
          "@type": "City",
          "name": "Kocaeli"
        },
        {
          "@type": "City",
          "name": "Gebze"
        },
        {
          "@type": "City",
          "name": "Körfez"
        },
        {
          "@type": "City",
          "name": "Darıca"
        },
        {
          "@type": "City",
          "name": "Gölcük"
        },
        {
          "@type": "City",
          "name": "Kartepe"
        }
      ],
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday"
          ],
          "opens": "08:00",
          "closes": "19:00"
        },
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": "Saturday",
          "opens": "09:00",
          "closes": "17:00"
        }
      ],
      "openingHours": [
        "Mo-Fr 08:00-19:00",
        "Sa 09:00-17:00"
      ],
      "currenciesAccepted": "TRY",
      "paymentAccepted": "Nakit, Kredi Kartı",
      "priceRange": "₺₺",
      "image": [
        {
          "@type": "ImageObject",
          "url": "https://kanbersauto.com/logo.webp",
          "width": 1254,
          "height": 1254
        }
      ],
      "logo": {
        "@type": "ImageObject",
        "url": "https://kanbersauto.com/logo.webp",
        "width": 1254,
        "height": 1254
      },
      "sameAs": [
        "https://www.instagram.com/kanbersauto"
      ],
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "5.0",
        "reviewCount": "47",
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": [
        {
          "@type": "Review",
          "author": {
            "@type": "Person",
            "name": "Ahmet K."
          },
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": "5"
          },
          "reviewBody": "Aracıma PPF kaplama ve seramik yaptırdım. Sonuç inanılmaz, araç adeta cam gibi. Ekip son derece profesyonel ve işine saygılı.",
          "itemReviewed": {
            "@type": "LocalBusiness",
            "name": "Kanber's Auto"
          }
        },
        {
          "@type": "Review",
          "author": {
            "@type": "Person",
            "name": "Murat Ç."
          },
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": "5"
          },
          "reviewBody": "Kocaeli'de bu kalitede bir oto bakım yeri bulmak gerçekten zor. Cam filmi ve folyo renk değişimi mükemmeldi.",
          "itemReviewed": {
            "@type": "LocalBusiness",
            "name": "Kanber's Auto"
          }
        },
        {
          "@type": "Review",
          "author": {
            "@type": "Person",
            "name": "Emre K."
          },
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": "5"
          },
          "reviewBody": "İkinci kez geliyorum. PPF uygulamasını bizzat izledim, her adımda ne kadar özenli çalıştıklarını gördüm.",
          "itemReviewed": {
            "@type": "LocalBusiness",
            "name": "Kanber's Auto"
          }
        }
      ],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Araç Bakım Hizmetleri",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "PPF Kaplama İzmit",
              "description": "Araç boyasını çiziklerden, taş darbelerinden ve UV ışınlarından koruyan şeffaf film uygulaması. İzmit ve Kocaeli'nde profesyonel PPF kaplama.",
              "areaServed": "İzmit, Kocaeli",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Kanber's Auto"
              }
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Seramik Kaplama Kocaeli",
              "description": "2-5 yıl dayanımlı seramik kaplama. Hidrofobik etki, UV koruması ve yoğun parlaklık. Kocaeli ve İzmit'te uzman uygulama.",
              "areaServed": "İzmit, Kocaeli",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Kanber's Auto"
              }
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "İzmit Cam Filmi",
              "description": "Isı, UV ve görünürlük kontrolü sağlayan profesyonel cam filmi uygulaması. İzmit'te yasal sınırlar dahilinde tüm araçlara uygulama.",
              "areaServed": "İzmit, Kocaeli",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Kanber's Auto"
              }
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "İzmit Oto Yıkama",
              "description": "VIP detaylı araç temizliği. İç/dış detaylı yıkama, ozon uygulaması ve jant temizliği. İzmit Sanayi bölgesinde.",
              "areaServed": "İzmit, Kocaeli",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Kanber's Auto"
              }
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Pasta Cila İzmit",
              "description": "Araç boyasındaki çizik, girdap izi ve matlaşmayı gideren profesyonel pasta cila hizmeti. Kocaeli'nde tüm araç sınıflarına uygulama.",
              "areaServed": "İzmit, Kocaeli",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Kanber's Auto"
              }
            }
          }
        ]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://kanbersauto.com/#website",
      "url": "https://kanbersauto.com",
      "name": "Kanber's Auto",
      "description": "İzmit ve Kocaeli'nde PPF kaplama, seramik kaplama, oto yıkama ve cam filmi hizmetleri",
      "publisher": {
        "@id": "https://kanbersauto.com/#business"
      },
      "creator": {
        "@type": "Organization",
        "name": "Yay Dijital",
        "url": "https://yaydijital.com"
      },
      "inLanguage": "tr-TR"
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://kanbersauto.com/#organization",
      "name": "Kanber's Auto",
      "url": "https://kanbersauto.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://kanbersauto.com/logo.webp",
        "width": 1254,
        "height": 1254
      },
      "sameAs": [
        "https://www.instagram.com/kanbersauto"
      ]
    }
  ];

export default function Page() {
  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <Loader />
      <Hero />
      <PlaneOutro />
      <Services />
      <StartProject />
      <Community />
      <GlobalFooter />
    </>
  );
}
