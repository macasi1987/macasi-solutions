export const DISCIPLINES = [
  {
    id: 'maschinenbau',
    code: 'MOD-01 // MECH',
    title: 'Maschinenbau & Smart Factory',
    subtitle: '3D-CAD-Konstruktion, Fertigung & digitale Montageprozesse',
    accent: '#38bdf8',
    accentSecondary: '#10b981',
    statusLabel: 'OPERATIONAL',
    statusColor: '#10b981',
    image: './public/assets/frame-maschinenbau.jpg',
    // Dark Console Lab — Far-Left Emitter Pad (exact ray-matched to bg-dark-console-lab.jpg)
    position: { x: -4.42, y: 0.04, z: 0.35 },
    rotation: { x: 0.02, y: 0.26, z: 0.0 },
    size: { w: 2.28, h: 1.70 },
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
    references: {
      links: [
        {
          label: 'UNITY Smart Factory',
          url: 'https://www.unity-consulting.com/de/consulting-services/smart-factory-und-production-it/assembly-friend/',
          variant: 'amber'
        }
      ],
      video: {
        label: '▶ Projekt-Video abspielen',
        tag: 'HOLO.FEED // ASSEMBLY FRIEND · SMART FACTORY',
        embedUrl: 'https://www.youtube-nocookie.com/embed/FSHq16Li2fQ?autoplay=1'
      }
    }
  },
  {
    id: 'kfz',
    code: 'MOD-02 // AUTO',
    title: 'Kfz-Mechatronik',
    subtitle: 'Nutzfahrzeugtechnik, Systemdiagnose & Hardware-Verständnis',
    accent: '#f59e0b',
    accentSecondary: '#38bdf8',
    statusLabel: 'CALIBRATED',
    statusColor: '#f59e0b',
    image: './public/assets/frame-kfz.jpg',
    // Dark Console Lab — Mid-Left Emitter Pad (exact ray-matched to bg-dark-console-lab.jpg)
    position: { x: -2.35, y: 0.12, z: -0.35 },
    rotation: { x: 0.01, y: 0.14, z: 0.0 },
    size: { w: 2.18, h: 1.64 },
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
    ]
  },
  {
    id: 'it',
    code: 'MOD-03 // SYS',
    title: 'IT-Architektur & Service Ownership',
    subtitle: 'Enterprise-Datenbanken, ITIL-Prozesse & Workflow-Automatisierung',
    accent: '#22d3ee',
    accentSecondary: '#10b981',
    statusLabel: 'ONLINE',
    statusColor: '#10b981',
    image: './public/assets/frame-it.jpg',
    // Dark Console Lab — Mid-Right Emitter Pad (exact ray-matched to bg-dark-console-lab.jpg)
    position: { x: 2.38, y: 0.12, z: -0.35 },
    rotation: { x: 0.01, y: -0.14, z: 0.0 },
    size: { w: 2.18, h: 1.64 },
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
    ]
  },
  {
    id: 'finanzen',
    code: 'MOD-04 // FIN',
    title: 'Finanzarchitektur & Analytik',
    subtitle: 'Strukturierte Vermögensplanung, Risikoanalyse & Kennzahlenlogik',
    accent: '#fbbf24',
    accentSecondary: '#38bdf8',
    statusLabel: 'TRACKING',
    statusColor: '#f59e0b',
    image: './public/assets/frame-finanzen.jpg',
    // Dark Console Lab — Far-Right Emitter Pad (exact ray-matched to bg-dark-console-lab.jpg)
    position: { x: 4.48, y: 0.04, z: 0.35 },
    rotation: { x: 0.02, y: -0.26, z: 0.0 },
    size: { w: 2.28, h: 1.70 },
    summary:
      'Ingenieursmäßige Präzision angewandt auf Kapital und Absicherung: Ganzheitliche Analyse von Cashflows, Risikoprofilen und langfristigem Vermögensaufbau – fundiert durch regulatorische Fachkunde und datenbasierte Modellierung.',
    specs: [
      { label: 'METHODIK', value: 'Daten-, Cashflow- & Kennzahlenbasiert' },
      { label: 'FOKUS', value: 'Vorsorge, Risikoabsicherung & ETF-Portfolios' },
      { label: 'QUALIFIKATION', value: 'IHK-Sachkunde (§ 34d GewO) / Ganzheitliche Beratung' },
      { label: 'STATUS', value: 'TRACKING' }
    ],
    capabilities: [
      'Strukturierte Lebenszyklus- und Cashflow-Planung für langfristigen Vermögensaufbau',
      'Objektive Risiko-Rendite-Bewertung und Absicherung biometrischer sowie sachlicher Risiken',
      'Wirtschaftlichkeits- und Szenariorechnungen (z. B. Immobilien- vs. Kapitalmarktallokation)',
      'Komplexe Finanz- und Steuermechaniken verständlich und transparent aufbereitet'
    ]
  }
];
