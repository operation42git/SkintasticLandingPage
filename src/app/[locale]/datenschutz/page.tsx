import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { V2Shell } from "@/components/v2/Shell";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-lg font-bold text-[#1a1516]">{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-[#5a5050]">
        {children}
      </div>
    </section>
  );
}

type CookieRow = { name: string; provider: string; purpose: string; duration: string };

/** The cookie list (brief landing-gtm-events point 3): one table per category. */
function CookieTable({ title, rows, head }: { title: string; rows: CookieRow[]; head: string[] }) {
  return (
    <>
      <h3 className="font-semibold text-[#1a1516]">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-[#e8e4de] text-[#1a1516]">
              {head.map((cell) => (
                <th key={cell} className="py-2 pr-4 font-semibold">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-b border-[#e8e4de] align-top">
                <td className="py-2 pr-4 font-mono text-[13px] text-[#1a1516]">{row.name}</td>
                <td className="py-2 pr-4">{row.provider}</td>
                <td className="py-2 pr-4">{row.purpose}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{row.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const GOOGLE = "Google Ireland Ltd.";

function DatenschutzHR() {
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold text-[#1a1516]">Zaštita podataka</h1>
      <p className="mb-8 text-sm text-[#8a7e7e]">
        Informacije sukladno čl. 13. i 14. GDPR-a
      </p>

      <Section title="Voditelj obrade podataka">
        <p>
          <strong className="font-semibold text-[#1a1516]">DMT active solutions d.o.o.</strong>
          <br />
          Slunjska 9, 10020 Zagreb, Hrvatska
          <br />
          E-mail:{" "}
          <a href="mailto:hello@skintastic.hr" className="text-[#88c9cd] hover:underline">
            hello@skintastic.hr
          </a>
          <br />
          Tel:{" "}
          <a href="tel:+385957575344" className="text-[#88c9cd] hover:underline">
            +385 95 757 5344
          </a>
        </p>
      </Section>

      <Section title="Svrhe obrade podataka">
        <h3 className="font-semibold text-[#1a1516]">Kontaktni obrazac</h3>
        <p>
          Ako nas kontaktirate putem obrasca na web stranici ili e-mailom, vaši podaci pohranjuju
          se kod nas šest mjeseci radi obrade upita i eventualnih naknadnih pitanja. Te podatke ne
          prosljeđujemo bez vašeg pristanka.
        </p>

        <h3 className="font-semibold text-[#1a1516]">Analitika i oglasi</h3>
        <p>
          Koristimo Google Tag Manager, Google Analytics i Google Ads kako bismo razumjeli kako se
          stranica koristi i mjerili uspješnost oglasa.
        </p>
        <p>
          <strong>Google način privole (napredni).</strong> Na našoj web stranici i stranicama za
          rezervaciju koristimo Googleov način privole. Googleove oznake (Google Analytics, Google
          Ads) učitavaju se pri otvaranju stranice. Dok ne date pristanak, one ne spremaju i ne čitaju
          kolačiće na vašem uređaju, nego Googleu šalju anonimne signale bez kolačića: da je stranica
          posjećena, vrijeme, vrstu preglednika i uređaja te stanje vašeg pristanka. Google iz IP
          adrese određuje približnu lokaciju (državu) i, prema vlastitim navodima, IP adresu ne
          pohranjuje. Iz tih signala Google procjenjuje uspješnost oglasa bez prepoznavanja
          pojedinog posjetitelja. Meta (Facebook, Instagram) ne dobiva nikakve podatke dok ne
          dopustite kolačiće za oglase. Izbor možete promijeniti bilo kada putem „Postavke kolačića”
          na dnu stranice.
        </p>

        <h3 className="font-semibold text-[#1a1516]">IT sigurnost</h3>
        <p>
          Prilikom posjeta ovoj web stranici pohranjuju se log datoteke koje sadrže IP adresu i
          ostale podatke o pristupu (npr. datum, vrijeme, user agent, referer). Obrada podataka je
          vremenski ograničena (najviše 30 dana) i isključivo u svrhu zaštite od DDoS napada i
          sličnih prijetnji.
        </p>
      </Section>

      <Section title="Kolačići">
        <p>
          Ova web stranica koristi tzv. kolačiće. Radi se o malim tekstualnim datotekama koje se
          uz pomoć preglednika pohranjuju na vašem uređaju. Ne nanose štetu.
        </p>
        <p>
          Kolačići imaju svrhu učiniti ponudu web stranice korisnički prihvatljivijom. Neki
          kolačići ostaju pohranjeni na vašem uređaju dok ih ne izbrišete. Ako to ne želite, možete
          postaviti preglednik da vas obavještava o postavljanju kolačića i da to dopuštate samo u
          pojedinim slučajevima.
        </p>
        <p>
          Nužni kolačići pohranjuju samo vaš izbor kolačića. Analitički i oglasni kolačići
          postavljaju se samo uz vašu privolu i mogu sadržavati internetski identifikator vašeg
          uređaja. Svoj izbor možete u svakom trenutku promijeniti ili povući putem poveznice
          „Postavke kolačića” u podnožju stranice.
        </p>
        <CookieTable
          title="Nužni (uvijek aktivni)"
          head={["Kolačić", "Pružatelj", "Svrha", "Trajanje"]}
          rows={[
            { name: "skt_consent", provider: "skintastic", purpose: "Pohranjuje vaš izbor kolačića.", duration: "180 dana" },
            { name: "skt_consent_id", provider: "skintastic", purpose: "Oznaka vašeg izbora u evidenciji privola.", duration: "180 dana" },
          ]}
        />
        <CookieTable
          title="Analitika (samo uz vašu privolu)"
          head={["Kolačić", "Pružatelj", "Svrha", "Trajanje"]}
          rows={[
            { name: "_ga", provider: GOOGLE, purpose: "Google Analytics: razlikuje posjetitelje.", duration: "2 godine" },
            { name: "_ga_*", provider: GOOGLE, purpose: "Google Analytics: pamti stanje posjeta.", duration: "2 godine" },
          ]}
        />
        <CookieTable
          title="Oglasi (samo uz vašu privolu)"
          head={["Kolačić", "Pružatelj", "Svrha", "Trajanje"]}
          rows={[
            { name: "_gcl_au", provider: GOOGLE, purpose: "Google Ads: mjeri uspješnost oglasa.", duration: "90 dana" },
          ]}
        />
      </Section>

      <Section title="Društveni mediji">
        <p>
          Poveznice na Facebook, Instagram i WhatsApp na ovoj web stranici su isključivo navigacijske
          veze — klikom napuštate ovu stranicu i prelazite na platformu trećih. Nikakvi podaci se
          ne prenose na te platforme samim učitavanjem ove stranice.
        </p>
      </Section>

      <Section title="Primatelji">
        <p>
          Podaci o korištenju stranice prenose se društvu Google Ireland Ltd. (Gordon House, Barrow
          Street, Dublin 4, Irska): bez vaše privole samo anonimni signali bez kolačića (vidi
          „Analitika i oglasi”), uz vašu privolu i podaci iz kolačića. Pritom je moguć prijenos u
          SAD; Google je certificiran prema okviru EU-SAD za privatnost podataka (Data Privacy
          Framework).
        </p>
        <p>
          Samo uz vašu privolu za Oglase podaci se prenose i društvu Meta Platforms Ireland Ltd.
          (Merrion Road, Dublin 4, Irska) za oglase na Facebooku i Instagramu. Pritom je moguć
          prijenos u SAD; Meta je certificirana prema istom okviru.
        </p>
      </Section>

      <Section title="Pravna osnova">
        <p>
          Na web stranici se podaci obrađuju isključivo na temelju zakonskih propisa (GDPR, ZEK).
          Obrada podataka (rezervacijsko sredstvo) provodi se na temelju čl. 6. st. 1. lit. b)
          GDPR-a (ispunjenje ugovora). Analitički i oglasni alati koriste se isključivo na temelju
          vaše privole (čl. 6. st. 1. lit. a) GDPR-a), koju možete povući u bilo kojem trenutku bez
          utjecaja na zakonitost obrade prije povlačenja. Anonimni signali bez kolačića koje
          Googleove oznake šalju prije privole temelje se na našem legitimnom interesu za mjerenje
          uspješnosti oglasa (čl. 6. st. 1. lit. f) GDPR-a). IT sigurnosne mjere temelje se
          također na čl. 6. st. 1. lit. f) GDPR-a.
        </p>
      </Section>

      <Section title="Vaša prava">
        <p>
          U načelu imate pravo na pristup, ispravak, brisanje, ograničenje obrade, prenosivost
          podataka, opoziv i prigovor. Ako smatrate da obrada vaših podataka krši propise o zaštiti
          podataka, možete podnijeti pritužbu nadzornom tijelu. U Republici Hrvatskoj to je{" "}
          <strong className="font-semibold text-[#1a1516]">
            Agencija za zaštitu osobnih podataka (AZOP)
          </strong>
          ,{" "}
          <a
            href="https://azop.hr"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#88c9cd] hover:underline"
          >
            azop.hr
          </a>
          .
        </p>
      </Section>
    </>
  );
}

function DatenschutzDE() {
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold text-[#1a1516]">Datenschutzerklärung</h1>
      <p className="mb-8 text-sm text-[#8a7e7e]">
        Informationen gemäß Art. 13 und 14 DSGVO
      </p>

      <Section title="Kontaktdaten / Verantwortlicher">
        <p>
          <strong className="font-semibold text-[#1a1516]">skintastic GmbH</strong>
          <br />
          Triester Straße 369
          <br />
          8055 Graz, Österreich
          <br />
          UID-Nummer: ATU80371027
          <br />
          E-Mail:{" "}
          <a href="mailto:hello@skintastic.hr" className="text-[#88c9cd] hover:underline">
            hello@skintastic.hr
          </a>
          <br />
          Tel:{" "}
          <a href="tel:+436764200447" className="text-[#88c9cd] hover:underline">
            +43 676 4200 447
          </a>
        </p>
      </Section>

      <Section title="Datenverarbeitungszwecke">
        <h3 className="font-semibold text-[#1a1516]">Kontaktformular</h3>
        <p>
          Wenn Sie per Formular auf der Website oder per E-Mail Kontakt mit uns aufnehmen, werden
          Ihre angegebenen Daten zwecks Bearbeitung der Anfrage und für den Fall von
          Anschlussfragen sechs Monate bei uns gespeichert. Diese Daten geben wir nicht ohne Ihre
          Einwilligung weiter.
        </p>

        <h3 className="font-semibold text-[#1a1516]">Analyse und Werbung</h3>
        <p>
          Wir verwenden Google Tag Manager, Google Analytics und Google Ads, um zu verstehen, wie
          die Website genutzt wird, und um den Erfolg von Anzeigen zu messen.
        </p>
        <p>
          <strong>Google-Einwilligungsmodus (erweitert).</strong> Auf unserer Website und unseren
          Buchungsseiten verwenden wir den Einwilligungsmodus von Google. Die Google-Tags (Google
          Analytics, Google Ads) werden beim Öffnen der Seite geladen. Solange Sie nicht einwilligen,
          speichern und lesen sie keine Cookies auf Ihrem Gerät, sondern senden Google nur anonyme
          Signale ohne Cookies: dass die Seite besucht wurde, die Uhrzeit, den Browser- und
          Gerätetyp sowie den Stand Ihrer Einwilligung. Google ermittelt aus der IP-Adresse den
          ungefähren Standort (Land) und speichert die IP-Adresse nach eigenen Angaben nicht. Aus
          diesen Signalen schätzt Google den Erfolg von Anzeigen, ohne einzelne Besucher zu
          erkennen. Meta (Facebook, Instagram) erhält keine Daten, bis Sie Werbe-Cookies erlauben.
          Ihre Wahl können Sie jederzeit über „Cookie-Einstellungen“ unten auf der Seite ändern.
        </p>

        <h3 className="font-semibold text-[#1a1516]">IT-Sicherheit</h3>
        <p>
          Beim Besuch dieser Website werden Logfiles gespeichert, welche die IP-Adresse und
          sonstige Daten zum Zugriff auf die Website enthalten (z. B. Datum, Uhrzeit, User Agent,
          Referer). Die Datenverarbeitung erfolgt befristet (maximal 30 Tage) und nur zur
          Absicherung vor DDoS-Attacken oder sonstigen Eingriffen in die Funktionalität der
          Website.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          Diese Website verwendet sogenannte Cookies. Dabei handelt es sich um kleine
          Textdateien, die mit Hilfe des Browsers auf Ihrem Endgerät abgelegt werden. Sie richten
          keinen Schaden an.
        </p>
        <p>
          Wenn Sie dies nicht wünschen, können Sie Ihren Browser so einrichten, dass er Sie über
          das Setzen von Cookies informiert und Sie dies nur im Einzelfall erlauben. Bei der
          Deaktivierung von Cookies kann die Funktionalität der Website jedoch eingeschränkt sein.
        </p>
        <p>
          Notwendige Cookies speichern nur Ihre Cookie-Auswahl. Analyse- und Werbe-Cookies werden
          nur mit Ihrer Einwilligung gesetzt und können eine Online-Kennung Ihres Geräts enthalten.
          Ihre Wahl können Sie jederzeit über den Link „Cookie-Einstellungen“ in der Fußzeile
          ändern oder widerrufen.
        </p>
        <CookieTable
          title="Notwendig (immer aktiv)"
          head={["Cookie", "Anbieter", "Zweck", "Dauer"]}
          rows={[
            { name: "skt_consent", provider: "skintastic", purpose: "Speichert Ihre Cookie-Auswahl.", duration: "180 Tage" },
            { name: "skt_consent_id", provider: "skintastic", purpose: "Kennung Ihrer Auswahl im Einwilligungsprotokoll.", duration: "180 Tage" },
          ]}
        />
        <CookieTable
          title="Analyse (nur mit Ihrer Einwilligung)"
          head={["Cookie", "Anbieter", "Zweck", "Dauer"]}
          rows={[
            { name: "_ga", provider: GOOGLE, purpose: "Google Analytics: unterscheidet Besucher.", duration: "2 Jahre" },
            { name: "_ga_*", provider: GOOGLE, purpose: "Google Analytics: speichert den Sitzungsstatus.", duration: "2 Jahre" },
          ]}
        />
        <CookieTable
          title="Werbung (nur mit Ihrer Einwilligung)"
          head={["Cookie", "Anbieter", "Zweck", "Dauer"]}
          rows={[
            { name: "_gcl_au", provider: GOOGLE, purpose: "Google Ads: misst den Erfolg von Anzeigen.", duration: "90 Tage" },
          ]}
        />
      </Section>

      <Section title="Social Media">
        <p>
          Die Links zu Facebook, Instagram und WhatsApp auf dieser Website sind reine
          Navigationsverweise — durch einen Klick verlassen Sie diese Seite und werden zur
          jeweiligen Plattform weitergeleitet. Allein durch das Laden dieser Website werden keine
          Daten an diese Plattformen übertragen.
        </p>
      </Section>

      <Section title="Empfänger">
        <p>
          Daten zur Nutzung der Website werden an Google Ireland Ltd. (Gordon House, Barrow Street,
          Dublin 4, Irland) übermittelt: ohne Ihre Einwilligung nur anonyme Signale ohne Cookies
          (siehe „Analyse und Werbung“), mit Ihrer Einwilligung auch Daten aus Cookies. Dabei ist
          eine Übermittlung in die USA möglich; Google ist nach dem EU-US Data Privacy Framework
          zertifiziert.
        </p>
        <p>
          Nur mit Ihrer Einwilligung für Werbung werden Daten auch an Meta Platforms Ireland Ltd.
          (Merrion Road, Dublin 4, Irland) für Anzeigen auf Facebook und Instagram übermittelt.
          Dabei ist eine Übermittlung in die USA möglich; Meta ist nach demselben Rahmen
          zertifiziert.
        </p>
      </Section>

      <Section title="Rechtliche Grundlage">
        <p>
          Auf der Website werden Daten ausschließlich auf Grundlage der gesetzlichen Bestimmungen
          (DSGVO, TKG 2003) verarbeitet. Die Datenverarbeitung (Buchungstool) erfolgt auf
          Grundlage des Art. 6 Abs. 1 lit. b) DSGVO (Vertragserfüllungszwecke). Analyse- und
          Werbedienste werden ausschließlich auf Grundlage Ihrer Einwilligung eingesetzt (Art. 6
          Abs. 1 lit. a) DSGVO), die Sie jederzeit widerrufen können, ohne dass die Rechtmäßigkeit
          der bis dahin erfolgten Verarbeitung berührt wird. Die anonymen Signale ohne Cookies, die
          die Google-Tags vor der Einwilligung senden, beruhen auf unserem berechtigten Interesse an
          der Messung des Anzeigenerfolgs (Art. 6 Abs. 1 lit. f) DSGVO). Der Einsatz von IT-Datensicherheitsmaßnahmen
          erfolgt ebenfalls auf Grundlage des Art. 6 Abs. 1 lit. f) DSGVO.
        </p>
      </Section>

      <Section title="Ihre Rechte">
        <p>
          Ihnen stehen grundsätzlich die Rechte auf Auskunft, Berichtigung, Löschung,
          Einschränkung der Verarbeitung, Datenübertragbarkeit, Widerruf und Widerspruch zu.
          Wenn Sie glauben, dass die Verarbeitung Ihrer Daten gegen das Datenschutzrecht verstößt,
          können Sie sich bei der Aufsichtsbehörde beschweren. In Österreich ist dies die{" "}
          <strong className="font-semibold text-[#1a1516]">Datenschutzbehörde</strong>,{" "}
          <a
            href="https://www.dsb.gv.at"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#88c9cd] hover:underline"
          >
            dsb.gv.at
          </a>
          .
        </p>
      </Section>
    </>
  );
}

export default async function DatenschutzPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <V2Shell>
      <main className="bg-white pb-24">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          {locale === "de" ? <DatenschutzDE /> : <DatenschutzHR />}

          <div className="mt-12 border-t border-[#e8e4de] pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={`/${locale}`}
              className="text-sm font-medium text-[#88c9cd] hover:underline"
            >
              ← {locale === "de" ? "Zurück zur Startseite" : "Povratak na početnu stranicu"}
            </Link>
            <Link
              href={`/${locale}/impressum`}
              className="text-sm font-medium text-[#88c9cd] hover:underline"
            >
              {locale === "de" ? "Impressum" : "Impressum"} →
            </Link>
          </div>
        </div>
      </main>
    </V2Shell>
  );
}
