// ============================================================================
// MULTILINGUAL TRANSLATIONS — DEUTSCH (DE) · ENGLISH (EN) · PORTUGUÊS (PT)
// 100 % Local, Zero External Requests
// ============================================================================

export const SUPPORTED_LANGS = ['de', 'en', 'pt'];

export const TRANSLATIONS = {
  de: {
    pageTitle: 'MACASI Solutions — Digital Engineering Lab',
    preloaderInit: 'INITIALIZING DIGITAL LAB',
    preloaderReady: 'HOLOGRAM MATRIX READY',
    bootInitBtn: '▶ INITIALIZE SYSTEM',
    bootInitSub: 'MIT SYSTEM-AUDIO & HOLOGRAMM-START',
    bootSilentBtn: 'Ohne Ton starten',
    brandStatus: 'LAB // PADERBORN',
    menuBtn: 'MENU',
    menuClose: 'SCHLIESSEN [ESC]',
    audioOff: 'AUDIO: OFF',
    audioOn: 'AUDIO: ON',
    audioMusic: 'MUSIK',
    audioSfx: 'SFX',
    taglineMain: 'Wo Mechanik, Hardware & Code ineinandergreifen.',
    taglineSub: 'Maschinenbau · Kfz · IT',
    ctaMore: '< MORE >',
    carouselScrollHint: 'WERKBANK // AKTIVE STATION:',
    carouselSpecsBtn: 'MONITOR ÖFFNEN',
    carouselCloseBtn: '✕ ZENTRALE',
    wbReturnBtn: '← ZUR ZENTRALE',
    wbPrevBtn: '← Vorherige Werkbank',
    wbNextBtn: 'Nächste Werkbank →',
    wbTagPrefix: 'WERKBANK-PROJEKTION',
    aboutPortalTitle: 'About Me',
    aboutPortalSub: 'Profil · LinkedIn · XING',
    designV1Switch: '↺ Design V1 (Dark Vault)',
    scrollCue: 'SCROLL TO ENTER',
    hoverInspectHint: 'KLICK ZUR INSPEKTION',
    hoverOpenProfileHint: 'KLICK ZUM ÖFFNEN ↗',
    coreCompetencies: 'Kernkompetenzen',
    islandOverviewLabel: '01 // ÜBERBLICK',
    islandStackLabel: '02 // STACK & ECKDATEN',
    islandPracticeLabel: '03 // PRAXIS & KOMPETENZEN',
    prevBtn: '← Vorherige Werkbank',
    nextBtn: 'Nächste Werkbank →',
    nextUplinkBtn: 'MOD-04 // ABOUT ME →',
    videoPrivacyShort: 'Beim Abspielen wird eine Verbindung zu YouTube aufgebaut.',
    videoPrivacyModal:
      'DATENSCHUTZ-HINWEIS: Beim Abspielen wird eine Verbindung zu YouTube (youtube-nocookie.com) aufgebaut.',
    videoTwoClickBadge: '2-KLICK-MODUS AKTIV',
    deckEyebrow: 'DIGITAL LAB // KOMPETENZ-MATRIX',
    deckTitle: 'Drei Disziplinen. Ein Mensch.',
    deckLead:
      'Wähle eine Werkbank aus, um direkt in die jeweilige Station im Labor zu wechseln — von Maschinenbau & Smart Factory über Kfz-Mechatronik bis hin zu moderner Enterprise-IT.',
    deckBackBtn: '← Zurück zum Hologramm',
    uplinkTitle: 'MÁRIO CARNEIRO E SILVA',
    uplinkSub:
      'B.Eng. Maschinenbau · Kfz-Mechatroniker & IT-Architekt — Direkt vernetzen über die 3D-Portale (LinkedIn & XING).',
    uplinkLinkedinHover: 'LINKEDIN PROFIL ↗',
    uplinkXingHover: 'XING PROFIL ↗',
    uplinkPrevBtn: '← Zurück zu MOD-03',
    uplinkHomeBtn: 'Zur Startseite (ESC)',
    menuHome: 'Startseite / Zentrale',
    menuUplink: 'About Me',
    menuDeck: 'Werkbank-Übersicht',
    menuFooter: 'TASTEN 1–4: DIREKTWAHL · ←/→: WERKBÄNKE · ESC: ZENTRALE',
    legalImpressum: 'Impressum',
    legalDatenschutz: 'Datenschutz',
    legalImpressumTag: 'LEGAL // § 5 DDG · § 18 ABS. 2 MSTV',
    legalDatenschutzTag: 'PRIVACY // DSGVO (EU 2016/679)',
    legalDatenschutzTitle: 'Datenschutzerklärung',

    disciplines: {
      maschinenbau: {
        code: 'MOD-01 // MECH',
        title: 'Maschinenbau & Smart Factory',
        subtitle: '3D-CAD-Konstruktion, Fertigung & digitale Montageprozesse',
        summary:
          'Vom physischen Bauteil bis zur papierlosen Shopfloor-Montage: Als Bachelor of Engineering verbinde ich klassische Konstruktion und Fertigungstechnik mit interaktiven 3D-CAD-Montagesystemen für den Motorsport und die Industrie.',
        specs: [
          { label: 'SCHWERPUNKT', value: '3D-CAD, Fertigung & Smart Factory' },
          { label: 'FLAGGSCHIFF', value: 'Assembly Friend (UNITY / CP Tech)' },
          { label: 'ABSCHLUSS', value: 'B.Eng. Maschinenbau (Note 1,7 Thesis)' },
          { label: 'STATUS', value: 'OPERATIONAL' }
        ],
        capabilities: [
          'Co-Entwicklung der 3D-CAD-Montagesoftware Assembly Friend (Praxisursprung: Porsche GT3 RS Clubsport)',
          'Konstruktion fertigungsgerechter Baugruppen & geschmiedeter Komponenten (u. a. Radnaben-Rohlinge)',
          'Schnittstellen-Integration zwischen Engineering-Stücklisten (BOM) und Werkerführung',
          'Prototyping & additive Fertigung (3D-Druck, Werkstoffauswahl, Toleranzanalyse)'
        ],
        tags: ['3D-CAD', 'Assembly Friend', 'Smart Factory', 'BOM-Integration', '3D-Druck', 'Toleranzanalyse'],
        videoLabel: '▶ Projekt-Video abspielen'
      },
      kfz: {
        code: 'MOD-02 // AUTO',
        title: 'Kfz-Mechatronik',
        subtitle: 'Nutzfahrzeugtechnik, Systemdiagnose & Hardware-Verständnis',
        summary:
          'Geerdetes Fundament aus dem Handwerk: Ausgebildeter Kfz-Mechatroniker für Nutzfahrzeugtechnik mit tiefem Praxisverständnis für komplexe Antriebsstränge, vernetzte Bordnetze und systematische Fehlersuche unter realen Bedingungen.',
        specs: [
          { label: 'SYSTEME', value: 'Nutzfahrzeuge, CAN-Bus & Hydraulik' },
          { label: 'DOMÄNE', value: 'Antrieb, Fahrwerk & Bordnetz' },
          { label: 'ANSATZ', value: 'Praxisnah & Ursachenorientiert' },
          { label: 'STATUS', value: 'CALIBRATED' }
        ],
        capabilities: [
          'Systematische Fehlerdiagnose in vernetzten Fahrzeug- und Steuerungssystemen',
          'Instandsetzung komplexer Motor-, Getriebe-, Brems- und Hydraulikkomponenten',
          'Schnittstellenkompetenz zwischen mechanischer Hardware, Sensorik und Aktorik',
          'Qualitätssicherung und technische Optimierung im Werkstatt- und Flottenbetrieb'
        ],
        tags: ['Nutzfahrzeuge', 'CAN-Bus', 'Hydraulik', 'Sensorik', 'Antriebsstrang', 'Diagnose']
      },
      it: {
        code: 'MOD-03 // SYS',
        title: 'IT-Architektur & Service Ownership',
        subtitle: 'Enterprise-Datenbanken, ITIL-Prozesse & Workflow-Automatisierung',
        summary:
          'Brücke zwischen geschäftskritischer Infrastruktur und Prozessautomatisierung: Verantwortung für stabile Enterprise-Services, hochverfügbare Datenbank-Cluster, M&A-Systemintegrationen und moderne Cloud-/KI-Workflows.',
        specs: [
          { label: 'ENTERPRISE', value: 'Oracle 19c, Linux, M365 & SAP-Interfaces' },
          { label: 'FOKUS', value: 'Service Ownership, ITIL v4 & Automation' },
          { label: 'INFRASTRUKTUR', value: 'Docker, VPS, n8n & Power Platform' },
          { label: 'STATUS', value: 'ONLINE' }
        ],
        capabilities: [
          'Service Ownership & Application Management inkl. SLA-Steuerung und Change-Prozessen',
          'Administration hochverfügbarer Oracle-Datenbanken (Data Guard, ASM, RMAN) & Linux-Server',
          'Shopfloor-IT & Maschinenanbindung (MDE-Schnittstellen) sowie konzernweite M365-Migrationen',
          'Prozessautomatisierung & Self-Hosting mit n8n, Docker, Power Automate, C# und KI-Agenten'
        ],
        tags: ['Oracle 19c', 'Data Guard', 'Linux', 'Docker', 'n8n', 'M365', 'ITIL v4', 'C# / KI']
      }
    },

    buildImpressum: (cfg) => `
      <h3>Angaben gemäß § 5 DDG (Digitale-Dienste-Gesetz)</h3>
      <div class="legal-modal__box">
        <strong>${cfg.FULL_NAME}</strong><br />
        ${cfg.STREET_ADDRESS}<br />
        ${cfg.CITY_ZIP_COUNTRY}
      </div>
      <h3>Kontakt</h3>
      <div class="legal-modal__box">
        Kontaktaufnahme über meine verifizierten Netzwerk-Profile:<br />
        LinkedIn: <a href="${cfg.LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" style="color: #67e8f9;">LinkedIn-Profil öffnen ↗</a><br />
        XING: <a href="${cfg.XING_URL}" target="_blank" rel="noopener noreferrer" style="color: #fcd34d;">XING-Profil öffnen ↗</a>
      </div>
      <h3>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h3>
      <p><strong>${cfg.FULL_NAME}</strong><br />Anschrift wie oben angegeben.</p>
      <h3>Haftung für externe Links</h3>
      <p>
        Diese Website enthält Links zu externen Websites Dritter (insbesondere zu <strong>UNITY</strong>,
        <strong>LinkedIn</strong> und <strong>XING</strong>), auf deren Inhalte ich keinen Einfluss habe.
        Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich.
        Bei Bekanntwerden von Rechtsverletzungen werde ich derartige Links umgehend entfernen.
      </p>
      <h3>Urheberrecht</h3>
      <p>
        Die durch den Seitenbetreiber erstellten Inhalte, Texte, Konzepte, Visualisierungen und Quellcodes unterliegen
        dem deutschen Urheberrecht. Jede Verwertung außerhalb der Grenzen des Urheberrechts bedarf der schriftlichen Zustimmung.
      </p>
    `,

    buildDatenschutz: (cfg) => `
      <h3>1. Verantwortlicher</h3>
      <div class="legal-modal__box">
        <strong>${cfg.FULL_NAME}</strong><br />
        ${cfg.STREET_ADDRESS}, ${cfg.CITY_ZIP_COUNTRY}<br />
        Kontakt über <a href="${cfg.LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" style="color: #67e8f9;">LinkedIn ↗</a> oder <a href="${cfg.XING_URL}" target="_blank" rel="noopener noreferrer" style="color: #fcd34d;">XING ↗</a>
      </div>
      <h3>2. Hosting &amp; Server-Logfiles</h3>
      <p>
        Beim Aufruf dieser Website erhebt der Hosting-Anbieter automatisch technische Server-Logfiles (IP-Adresse,
        Zeitpunkt, aufgerufene Datei, Browsertyp) auf Grundlage von <strong>Art. 6 Abs. 1 lit. f DSGVO</strong>
        zur sicheren und fehlerfreien Bereitstellung der Website.
      </p>
      <h3>3. Keine Cookies, kein Tracking &amp; 100 % lokale Assets</h3>
      <p>
        Es werden keine Analyse- oder Marketing-Tracker eingesetzt. Alle Schriftarten (Rajdhani, Inter, JetBrains Mono),
        3D-Bibliotheken und Audio-Elemente werden 100 % lokal vom eigenen Server geladen – es erfolgt keine Verbindung
        zu Google Fonts oder externen CDNs. Die gewählte Anzeigesprache wird ausschließlich lokal im Browser gespeichert.
      </p>
      <h3>4. Externe Links (LinkedIn, XING, UNITY)</h3>
      <p>
        Externe Angebote sind ausschließlich als klassische HTML-Links eingebunden (keine Social-Media-Plugins,
        keine automatische Datenübertragung beim Seitenaufruf).
      </p>
      <h3>5. Eingebettete YouTube-Videos (2-Klick-Lösung)</h3>
      <p>
        Das Projekt-Video in MOD-01 wird erst nach Ihrem aktiven Klick (Einwilligung gemäß
        <strong>Art. 6 Abs. 1 lit. a DSGVO</strong>) über <code>youtube-nocookie.com</code> geladen.
        Beim normalen Seitenaufruf erfolgen 0 externe Anfragen.
      </p>
      <h3>6. Kontaktaufnahme &amp; Betroffenenrechte</h3>
      <p>
        Die Kontaktaufnahme erfolgt auf Wunsch über die verlinkten Plattformen LinkedIn oder XING (dort gelten ergänzend
        die jeweiligen Datenschutzbestimmungen des Plattformbetreibers).
        Sie haben jederzeit das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17),
        Einschränkung (Art. 18), Widerspruch (Art. 21), Datenübertragbarkeit (Art. 20) sowie Beschwerde bei der
        zuständigen Datenschutz-Aufsichtsbehörde (Art. 77 DSGVO, z. B. LDI NRW).
      </p>
    `
  },

  en: {
    pageTitle: 'MACASI Solutions — Digital Engineering Lab',
    preloaderInit: 'INITIALIZING DIGITAL LAB',
    preloaderReady: 'HOLOGRAM MATRIX READY',
    bootInitBtn: '▶ INITIALIZE SYSTEM',
    bootInitSub: 'WITH SYSTEM AUDIO & HOLOGRAM BOOT',
    bootSilentBtn: 'Enter silently',
    brandStatus: 'LAB // PADERBORN',
    menuBtn: 'MENU',
    menuClose: 'CLOSE [ESC]',
    audioOff: 'AUDIO: OFF',
    audioOn: 'AUDIO: ON',
    audioMusic: 'MUSIC',
    audioSfx: 'SFX',
    taglineMain: 'Where mechanics, hardware & code converge.',
    taglineSub: 'Mechanical Eng. · Automotive · IT',
    ctaMore: '< MORE >',
    carouselScrollHint: 'WORKBENCH // ACTIVE STATION:',
    carouselSpecsBtn: 'OPEN MONITOR',
    carouselCloseBtn: '✕ MAIN LAB',
    wbReturnBtn: '← MAIN LAB',
    wbPrevBtn: '← Previous Bench',
    wbNextBtn: 'Next Bench →',
    wbTagPrefix: 'WORKBENCH PROJECTION',
    aboutPortalTitle: 'About Me',
    aboutPortalSub: 'Profile · LinkedIn · XING',
    designV1Switch: '↺ Design V1 (Dark Vault)',
    scrollCue: 'SCROLL TO ENTER',
    hoverInspectHint: 'CLICK TO INSPECT',
    hoverOpenProfileHint: 'CLICK TO OPEN ↗',
    coreCompetencies: 'Core Competencies',
    islandOverviewLabel: '01 // OVERVIEW',
    islandStackLabel: '02 // STACK & KEY DATA',
    islandPracticeLabel: '03 // PRACTICE & IMPACT',
    prevBtn: '← Previous Bench',
    nextBtn: 'Next Bench →',
    nextUplinkBtn: 'MOD-04 // ABOUT ME →',
    videoPrivacyShort: 'Playing this video establishes a connection to YouTube.',
    videoPrivacyModal:
      'PRIVACY NOTICE: Playing this video establishes a connection to YouTube (youtube-nocookie.com).',
    videoTwoClickBadge: '2-CLICK PRIVACY ACTIVE',
    deckEyebrow: 'DIGITAL LAB // COMPETENCY MATRIX',
    deckTitle: 'Three Disciplines. One Person.',
    deckLead:
      'Choose a workbench to move directly to that station inside the lab — from Mechanical Engineering & Smart Factory and Automotive Mechatronics to modern Enterprise IT.',
    deckBackBtn: '← Back to Hologram',
    uplinkTitle: 'MÁRIO CARNEIRO E SILVA',
    uplinkSub:
      'B.Eng. Mechanical Engineering · Automotive Mechatronics & IT Architect — Connect directly via the 3D portals (LinkedIn & XING).',
    uplinkLinkedinHover: 'LINKEDIN PROFILE ↗',
    uplinkXingHover: 'XING PROFILE ↗',
    uplinkPrevBtn: '← Back to MOD-03',
    uplinkHomeBtn: 'Back to Home (ESC)',
    menuHome: 'Home / Main Lab',
    menuUplink: 'About Me',
    menuDeck: 'Workbench Overview',
    menuFooter: 'KEYS 1–4: DIRECT BENCH · ←/→: SWITCH · ESC: MAIN LAB',
    legalImpressum: 'Legal Notice',
    legalDatenschutz: 'Privacy Policy',
    legalImpressumTag: 'LEGAL // GERMAN § 5 DDG · § 18 MSTV',
    legalDatenschutzTag: 'PRIVACY // GDPR (EU 2016/679)',
    legalDatenschutzTitle: 'Privacy Policy',

    disciplines: {
      maschinenbau: {
        code: 'MOD-01 // MECH',
        title: 'Mechanical Engineering & Smart Factory',
        subtitle: '3D CAD Design, Manufacturing & Digital Assembly Processes',
        summary:
          'From physical components to paperless shopfloor assembly: as a Bachelor of Engineering, I bridge classical mechanical design and manufacturing with interactive 3D CAD assembly systems for motorsport and industry.',
        specs: [
          { label: 'FOCUS', value: '3D CAD, Manufacturing & Smart Factory' },
          { label: 'FLAGSHIP', value: 'Assembly Friend (UNITY / CP Tech)' },
          { label: 'DEGREE', value: 'B.Eng. Mechanical Eng. (1.7 Thesis)' },
          { label: 'STATUS', value: 'OPERATIONAL' }
        ],
        capabilities: [
          'Co-development of the 3D CAD assembly software Assembly Friend (real-world origin: Porsche GT3 RS Clubsport)',
          'Design of manufacturable assemblies & forged components (incl. wheel hub forgings)',
          'Interface integration between engineering bills of materials (BOM) and operator guidance',
          'Prototyping & additive manufacturing (3D printing, material selection, tolerance analysis)'
        ],
        tags: ['3D CAD', 'Assembly Friend', 'Smart Factory', 'BOM Sync', '3D Printing', 'Tolerances'],
        videoLabel: '▶ Play Project Video'
      },
      kfz: {
        code: 'MOD-02 // AUTO',
        title: 'Automotive Mechatronics',
        subtitle: 'Commercial Vehicle Tech, System Diagnostics & Hardware Mastery',
        summary:
          'Grounded hands-on foundation: certified Automotive Mechatronics Technician for commercial vehicles with deep real-world expertise in complex drivetrains, networked electrical architectures, and systematic fault diagnosis.',
        specs: [
          { label: 'SYSTEMS', value: 'Commercial Vehicles, CAN Bus & Hydraulics' },
          { label: 'DOMAIN', value: 'Powertrain, Chassis & Vehicle Electrics' },
          { label: 'APPROACH', value: 'Hands-On & Root-Cause Driven' },
          { label: 'STATUS', value: 'CALIBRATED' }
        ],
        capabilities: [
          'Systematic fault diagnostics across networked vehicle and ECU control systems',
          'Repair and overhaul of complex engine, transmission, braking, and hydraulic components',
          'Cross-domain expertise bridging mechanical hardware, sensors, and actuators',
          'Quality assurance and technical optimization in service and fleet operations'
        ],
        tags: ['Commercial Vehicles', 'CAN Bus', 'Hydraulics', 'Sensors', 'Powertrain', 'Diagnostics']
      },
      it: {
        code: 'MOD-03 // SYS',
        title: 'IT Architecture & Service Ownership',
        subtitle: 'Enterprise Databases, ITIL Processes & Workflow Automation',
        summary:
          'Bridging mission-critical infrastructure and modern automation: accountable for resilient enterprise services, high-availability database clusters, M&A system integrations, and cloud/AI workflows.',
        specs: [
          { label: 'ENTERPRISE', value: 'Oracle 19c, Linux, M365 & SAP Interfaces' },
          { label: 'FOCUS', value: 'Service Ownership, ITIL v4 & Automation' },
          { label: 'INFRASTRUCTURE', value: 'Docker, VPS, n8n & Power Platform' },
          { label: 'STATUS', value: 'ONLINE' }
        ],
        capabilities: [
          'Service Ownership & Application Management including SLA governance and change processes',
          'Administration of high-availability Oracle databases (Data Guard, ASM, RMAN) & Linux servers',
          'Shopfloor IT & machine connectivity (MDE interfaces) as well as enterprise-wide M365 migrations',
          'Process automation & self-hosting with n8n, Docker, Power Automate, C#, and AI agents'
        ],
        tags: ['Oracle 19c', 'Data Guard', 'Linux', 'Docker', 'n8n', 'M365', 'ITIL v4', 'C# / AI']
      }
    },

    buildImpressum: (cfg) => `
      <h3>Legal Notice pursuant to German § 5 DDG</h3>
      <div class="legal-modal__box">
        <strong>${cfg.FULL_NAME}</strong><br />
        ${cfg.STREET_ADDRESS}<br />
        ${cfg.CITY_ZIP_COUNTRY}
      </div>
      <h3>Contact</h3>
      <div class="legal-modal__box">
        Direct contact via my verified professional portals:<br />
        LinkedIn: <a href="${cfg.LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" style="color: #67e8f9;">Open LinkedIn Profile ↗</a><br />
        XING: <a href="${cfg.XING_URL}" target="_blank" rel="noopener noreferrer" style="color: #fcd34d;">Open XING Profile ↗</a>
      </div>
      <h3>Responsible for Content (§ 18 Abs. 2 MStV)</h3>
      <p><strong>${cfg.FULL_NAME}</strong><br />Address as stated above.</p>
      <h3>Liability for External Links</h3>
      <p>
        This website contains links to external third-party websites (including <strong>UNITY</strong>,
        <strong>LinkedIn</strong>, and <strong>XING</strong>). I have no influence over their content and therefore
        cannot assume any liability for external content. The respective provider or operator is always responsible
        for linked pages.
      </p>
      <h3>Copyright</h3>
      <p>
        All content, visuals, concepts, and source code created on this website are subject to German copyright law.
        Any reproduction or commercial use requires prior written consent.
      </p>
    `,

    buildDatenschutz: (cfg) => `
      <h3>1. Data Controller</h3>
      <div class="legal-modal__box">
        <strong>${cfg.FULL_NAME}</strong><br />
        ${cfg.STREET_ADDRESS}, ${cfg.CITY_ZIP_COUNTRY}<br />
        Contact via <a href="${cfg.LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" style="color: #67e8f9;">LinkedIn ↗</a> or <a href="${cfg.XING_URL}" target="_blank" rel="noopener noreferrer" style="color: #fcd34d;">XING ↗</a>
      </div>
      <h3>2. Hosting &amp; Server Log Files</h3>
      <p>
        The hosting provider automatically records technical server log files (IP address, timestamp, requested file,
        browser type) pursuant to <strong>Art. 6(1)(f) GDPR</strong> to ensure secure and reliable operation.
      </p>
      <h3>3. No Cookies, No Tracking &amp; 100% Local Assets</h3>
      <p>
        This website uses zero analytics or marketing trackers and no consent-requiring cookies. All fonts (Rajdhani,
        Inter, JetBrains Mono), 3D libraries, and audio synthesis run 100% locally with zero connections to Google Fonts
        or external CDNs. Your selected display language is stored solely in local browser storage.
      </p>
      <h3>4. External Links (LinkedIn, XING, UNITY)</h3>
      <p>
        External profiles and websites are linked exclusively via plain HTML links (no social media plugins, no
        automatic data transfer when visiting this page).
      </p>
      <h3>5. Embedded YouTube Videos (2-Click Privacy Solution)</h3>
      <p>
        The project video in MOD-01 is only loaded after an active click (consent pursuant to
        <strong>Art. 6(1)(a) GDPR</strong>) via <code>youtube-nocookie.com</code>.
        Initial page load triggers zero external requests.
      </p>
      <h3>6. Contact &amp; Your GDPR Rights</h3>
      <p>
        Contact can be initiated directly via the linked platforms LinkedIn or XING (where the respective platform's
        privacy policy applies). You have the right to access
        (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction (Art. 18), objection (Art. 21), data
        portability (Art. 20), and to lodge a complaint with a supervisory authority (Art. 77 GDPR).
      </p>
    `
  },

  pt: {
    pageTitle: 'MACASI Solutions — Laboratório Digital de Engenharia',
    preloaderInit: 'INICIALIZANDO DIGITAL LAB',
    preloaderReady: 'MATRIZ HOLOGRÁFICA PRONTA',
    bootInitBtn: '▶ INICIALIZAR SISTEMA',
    bootInitSub: 'COM ÁUDIO DO SISTEMA & HOLOGRAMA',
    bootSilentBtn: 'Entrar sem áudio',
    brandStatus: 'LAB // PADERBORN',
    menuBtn: 'MENU',
    menuClose: 'FECHAR [ESC]',
    audioOff: 'ÁUDIO: OFF',
    audioOn: 'ÁUDIO: ON',
    audioMusic: 'MÚSICA',
    audioSfx: 'SFX',
    taglineMain: 'Onde mecânica, hardware e código se conectam.',
    taglineSub: 'Eng. Mecânica · Automotiva · TI',
    ctaMore: '< MORE >',
    carouselScrollHint: 'BANCADA // ESTAÇÃO ATIVA:',
    carouselSpecsBtn: 'ABRIR MONITOR',
    carouselCloseBtn: '✕ CENTRAL',
    wbReturnBtn: '← VOLTAR À CENTRAL',
    wbPrevBtn: '← Bancada Anterior',
    wbNextBtn: 'Próxima Bancada →',
    wbTagPrefix: 'PROJEÇÃO NA BANCADA',
    aboutPortalTitle: 'About Me',
    aboutPortalSub: 'Perfil · LinkedIn · XING',
    designV1Switch: '↺ Design V1 (Dark Vault)',
    scrollCue: 'ROLAR PARA ENTRAR',
    hoverInspectHint: 'CLIQUE PARA INSPECIONAR',
    hoverOpenProfileHint: 'CLIQUE PARA ABRIR ↗',
    coreCompetencies: 'Competências Principais',
    islandOverviewLabel: '01 // VISÃO GERAL',
    islandStackLabel: '02 // STACK & DADOS-CHAVE',
    islandPracticeLabel: '03 // PRÁTICA & COMPETÊNCIAS',
    prevBtn: '← Bancada Anterior',
    nextBtn: 'Próxima Bancada →',
    nextUplinkBtn: 'MOD-04 // ABOUT ME →',
    videoPrivacyShort: 'Ao reproduzir o vídeo, uma conexão com o YouTube será estabelecida.',
    videoPrivacyModal:
      'AVISO DE PRIVACIDADE: Ao reproduzir, uma conexão com o YouTube (youtube-nocookie.com) será estabelecida.',
    videoTwoClickBadge: 'MODO 2-CLIQUES ATIVO',
    deckEyebrow: 'DIGITAL LAB // MATRIZ DE COMPETÊNCIAS',
    deckTitle: 'Três Disciplinas. Uma Pessoa.',
    deckLead:
      'Escolha uma bancada para ir diretamente à estação correspondente no laboratório — de Engenharia Mecânica & Smart Factory e Mecatrônica Automotiva até TI Corporativa moderna.',
    deckBackBtn: '← Voltar ao Holograma',
    uplinkTitle: 'MÁRIO CARNEIRO E SILVA',
    uplinkSub:
      'B.Eng. Eng. Mecânica · Mecatrônica Automotiva & Arquiteto de TI — Conecte-se diretamente pelos portais 3D (LinkedIn & XING).',
    uplinkLinkedinHover: 'PERFIL LINKEDIN ↗',
    uplinkXingHover: 'PERFIL XING ↗',
    uplinkPrevBtn: '← Voltar para MOD-03',
    uplinkHomeBtn: 'Início (ESC)',
    menuHome: 'Início / Central',
    menuUplink: 'About Me',
    menuDeck: 'Visão das Bancadas',
    menuFooter: 'TECLAS 1–4: DIRETO · ←/→: BANCADAS · ESC: CENTRAL',
    legalImpressum: 'Aviso Legal',
    legalDatenschutz: 'Privacidade',
    legalImpressumTag: 'LEGAL // § 5 DDG (ALEMANHA)',
    legalDatenschutzTag: 'PRIVACIDADE // RGPD (UE 2016/679)',
    legalDatenschutzTitle: 'Política de Privacidade',

    disciplines: {
      maschinenbau: {
        code: 'MOD-01 // MECH',
        title: 'Engenharia Mecânica & Smart Factory',
        subtitle: 'Design 3D CAD, Manufatura & Processos Digitais de Montagem',
        summary:
          'Do componente físico à montagem industrial sem papel: como Bacharel em Engenharia, uno projeto mecânico clássico e manufatura a sistemas interativos de montagem 3D CAD para o automobilismo e a indústria.',
        specs: [
          { label: 'FOCO', value: '3D CAD, Manufatura & Smart Factory' },
          { label: 'DESTAQUE', value: 'Assembly Friend (UNITY / CP Tech)' },
          { label: 'FORMAÇÃO', value: 'B.Eng. Eng. Mecânica (Nota 1,7 Tese)' },
          { label: 'STATUS', value: 'OPERATIONAL' }
        ],
        capabilities: [
          'Codesenvolvimento do software de montagem 3D CAD Assembly Friend (origem prática: Porsche GT3 RS Clubsport)',
          'Projeto de conjuntos manufaturáveis e componentes forjados (ex.: cubos de roda)',
          'Integração entre listas técnicas de engenharia (BOM) e instrução guiada de montagem',
          'Prototipagem e manufatura aditiva (impressão 3D, seleção de materiais, análise de tolerâncias)'
        ],
        tags: ['3D CAD', 'Assembly Friend', 'Smart Factory', 'BOM Sync', 'Impressão 3D', 'Tolerâncias'],
        videoLabel: '▶ Assistir Vídeo do Projeto'
      },
      kfz: {
        code: 'MOD-02 // AUTO',
        title: 'Mecatrônica Automotiva',
        subtitle: 'Veículos Comerciais, Diagnóstico de Sistemas & Hardware',
        summary:
          'Base sólida na prática técnica: Técnico formado em Mecatrônica Automotiva para veículos comerciais, com profundo domínio de trens de força complexos, redes embarcadas e diagnóstico sistemático de falhas.',
        specs: [
          { label: 'SISTEMAS', value: 'Veículos Comerciais, CAN-Bus & Hidráulica' },
          { label: 'DOMÍNIO', value: 'Motor, Chassi & Elétrica Veicular' },
          { label: 'ABORDAGEM', value: 'Prática & Orientada à Causa Raiz' },
          { label: 'STATUS', value: 'CALIBRATED' }
        ],
        capabilities: [
          'Diagnóstico sistemático de falhas em redes veiculares e unidades de comando (ECUs)',
          'Manutenção de componentes complexos de motor, transmissão, freios e sistemas hidráulicos',
          'Domínio da interface entre hardware mecânico, sensores e atuadores',
          'Garantia de qualidade e otimização técnica em operações de oficina e frotas'
        ],
        tags: ['Veículos Comerciais', 'CAN-Bus', 'Hidráulica', 'Sensores', 'Powertrain', 'Diagnóstico']
      },
      it: {
        code: 'MOD-03 // SYS',
        title: 'Arquitetura de TI & Service Ownership',
        subtitle: 'Bancos de Dados Corporativos, ITIL & Automação de Fluxos',
        summary:
          'Ponte entre infraestrutura crítica e automação de processos: responsabilidade por serviços corporativos estáveis, clusters de banco de dados de alta disponibilidade, integrações de M&A e fluxos em nuvem/IA.',
        specs: [
          { label: 'ENTERPRISE', value: 'Oracle 19c, Linux, M365 & Interfaces SAP' },
          { label: 'FOCO', value: 'Service Ownership, ITIL v4 & Automação' },
          { label: 'INFRAESTRUTURA', value: 'Docker, VPS, n8n & Power Platform' },
          { label: 'STATUS', value: 'ONLINE' }
        ],
        capabilities: [
          'Service Ownership & Gestão de Aplicações com governança de SLA e gestão de mudanças',
          'Administração de bancos Oracle de alta disponibilidade (Data Guard, ASM, RMAN) & servidores Linux',
          'TI industrial e integração de máquinas (MDE), além de migrações corporativas M365',
          'Automação de processos & self-hosting com n8n, Docker, Power Automate, C# e agentes de IA'
        ],
        tags: ['Oracle 19c', 'Data Guard', 'Linux', 'Docker', 'n8n', 'M365', 'ITIL v4', 'C# / IA']
      }
    },

    buildImpressum: (cfg) => `
      <h3>Aviso Legal conforme § 5 DDG (Legislação Alemã)</h3>
      <div class="legal-modal__box">
        <strong>${cfg.FULL_NAME}</strong><br />
        ${cfg.STREET_ADDRESS}<br />
        ${cfg.CITY_ZIP_COUNTRY}
      </div>
      <h3>Contato</h3>
      <div class="legal-modal__box">
        Contato direto pelos meus perfis profissionais verificados:<br />
        LinkedIn: <a href="${cfg.LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" style="color: #67e8f9;">Abrir Perfil LinkedIn ↗</a><br />
        XING: <a href="${cfg.XING_URL}" target="_blank" rel="noopener noreferrer" style="color: #fcd34d;">Abrir Perfil XING ↗</a>
      </div>
      <h3>Responsável pelo Conteúdo (§ 18 Abs. 2 MStV)</h3>
      <p><strong>${cfg.FULL_NAME}</strong><br />Endereço conforme indicado acima.</p>
      <h3>Responsabilidade por Links Externos</h3>
      <p>
        Este site contém links para sites externos de terceiros (incluindo <strong>UNITY</strong>,
        <strong>LinkedIn</strong> e <strong>XING</strong>), sobre cujo conteúdo não tenho influência.
        A responsabilidade pelos conteúdos das páginas vinculadas é sempre do respectivo provedor ou operador.
      </p>
      <h3>Direitos Autorais</h3>
      <p>
        Todos os conteúdos, textos, visualizações e códigos-fonte criados neste site estão sujeitos às leis de
        direitos autorais. Qualquer reprodução ou uso comercial requer consentimento prévio por escrito.
      </p>
    `,

    buildDatenschutz: (cfg) => `
      <h3>1. Controlador de Dados</h3>
      <div class="legal-modal__box">
        <strong>${cfg.FULL_NAME}</strong><br />
        ${cfg.STREET_ADDRESS}, ${cfg.CITY_ZIP_COUNTRY}<br />
        Contato via <a href="${cfg.LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" style="color: #67e8f9;">LinkedIn ↗</a> ou <a href="${cfg.XING_URL}" target="_blank" rel="noopener noreferrer" style="color: #fcd34d;">XING ↗</a>
      </div>
      <h3>2. Hospedagem &amp; Logs do Servidor</h3>
      <p>
        Ao acessar este site, o provedor de hospedagem registra automaticamente dados técnicos de acesso (endereço IP,
        data/hora, arquivo solicitado, navegador) com base no <strong>Art. 6(1)(f) do RGPD</strong> para garantir
        segurança e estabilidade técnica.
      </p>
      <h3>3. Sem Cookies, Sem Rastreamento &amp; 100% Recursos Locais</h3>
      <p>
        Este site não utiliza ferramentas de rastreamento ou marketing nem cookies sujeitos a consentimento. Todas as
        fontes (Rajdhani, Inter, JetBrains Mono), bibliotecas 3D e síntese de áudio são carregadas 100% localmente,
        sem conexões ao Google Fonts ou CDNs externos. O idioma escolhido é salvo apenas localmente no seu navegador.
      </p>
      <h3>4. Links Externos (LinkedIn, XING, UNITY)</h3>
      <p>
        Links externos são integrados exclusivamente como links HTML simples (sem plugins de redes sociais e sem
        transmissão automática de dados ao visitar a página).
      </p>
      <h3>5. Vídeos do YouTube (Solução de 2 Cliques)</h3>
      <p>
        O vídeo do projeto em MOD-01 só é carregado após seu clique ativo (consentimento conforme
        <strong>Art. 6(1)(a) do RGPD</strong>) via <code>youtube-nocookie.com</code>.
        No carregamento inicial, nenhuma requisição externa é feita.
      </p>
      <h3>6. Contato &amp; Seus Direitos (RGPD)</h3>
      <p>
        O contato pode ser realizado diretamente pelas plataformas vinculadas LinkedIn ou XING (onde se aplicam as
        políticas de privacidade do respectivo provedor). Você tem
        direito a acesso (Art. 15), retificação (Art. 16), exclusão (Art. 17), limitação (Art. 18), oposição
        (Art. 21), portabilidade (Art. 20) e reclamação junto à autoridade supervisora competente (Art. 77 do RGPD).
      </p>
    `
  }
};
