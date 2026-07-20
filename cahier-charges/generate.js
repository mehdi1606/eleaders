/* ═══════════════════════════════════════════════════════════════════════════
   CAHIER DES CHARGES — Plateforme de Formation en Ligne (générique / modulaire)
   Document commercial & fonctionnel — présente la plateforme comme une solution
   clé en main, white-label, dont le client choisit les modules.
   ═══════════════════════════════════════════════════════════════════════════ */

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageNumber, PageBreak, LevelFormat, TableOfContents,
} = require('docx');
const fs = require('fs');

// ── Palette professionnelle neutre ───────────────────────────────────────────
const NAVY       = "1E2A4A";   // primaire (titres, bandeaux)
const NAVY_DARK  = "16203A";
const TEAL       = "2A9D8F";   // accent
const TEAL_LIGHT = "D8F0EC";
const GOLD       = "C8973E";   // accent secondaire (highlights)
const GOLD_LIGHT = "F6ECD2";
const DARK_GRAY  = "2D2D2D";
const MID_GRAY   = "5A5A5A";
const LIGHT_GRAY = "F4F5F7";
const ROW_ALT    = "ECEEF2";
const WHITE       = "FFFFFF";
const GREEN_OK   = "1F7A4D";

// ── Helpers ───────────────────────────────────────────────────────────────────
const F = "Calibri";

function spacer(after = 200) { return new Paragraph({ children: [], spacing: { after } }); }
function pageBreak() { return new Paragraph({ children: [new PageBreak()] }); }

function hr(color = TEAL, thickness = 8) {
  return new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: thickness, color, space: 1 } },
    spacing: { after: 200 }, children: [],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 380, after: 140 },
    shading: { fill: NAVY, type: ShadingType.CLEAR },
    indent: { left: 160, right: 160 },
    children: [new TextRun({ text, bold: true, size: 32, color: WHITE, font: F })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 100 },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: TEAL } },
    indent: { left: 180 },
    children: [new TextRun({ text, bold: true, size: 26, color: NAVY, font: F })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 220, after: 70 },
    children: [new TextRun({ text, bold: true, size: 23, color: TEAL, font: F })],
  });
}

function body(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 130 }, alignment: AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, size: 22, color: DARK_GRAY, font: F, ...opts })],
  });
}

function bodyKV(label, value) {
  return new Paragraph({
    spacing: { after: 110 },
    children: [
      new TextRun({ text: label + " ", bold: true, size: 22, color: NAVY, font: F }),
      new TextRun({ text: value, size: 22, color: DARK_GRAY, font: F }),
    ],
  });
}

function bullet(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "bullets", level }, spacing: { after: 90 },
    children: [new TextRun({ text, size: 22, color: DARK_GRAY, font: F })],
  });
}

function bulletRich(boldPart, rest, level = 0) {
  return new Paragraph({
    numbering: { reference: "bullets", level }, spacing: { after: 90 },
    children: [
      new TextRun({ text: boldPart, bold: true, size: 22, color: NAVY, font: F }),
      new TextRun({ text: rest, size: 22, color: DARK_GRAY, font: F }),
    ],
  });
}

function numbered(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "numbers", level }, spacing: { after: 90 },
    children: [new TextRun({ text, size: 22, color: DARK_GRAY, font: F })],
  });
}

function callout(text, bg = TEAL_LIGHT, accent = TEAL, textColor = NAVY) {
  return new Paragraph({
    spacing: { before: 150, after: 170 }, indent: { left: 280, right: 280 },
    shading: { fill: bg, type: ShadingType.CLEAR },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: accent } },
    children: [new TextRun({ text, size: 21, color: textColor, italics: true, font: F })],
  });
}

// ── Tables ─────────────────────────────────────────────────────────────────────
const TB = { style: BorderStyle.SINGLE, size: 4, color: "C9CDD6" };
const CELL_BORDERS = { top: TB, bottom: TB, left: TB, right: TB };

function headerRow(cols, widths, fill = NAVY) {
  return new TableRow({
    tableHeader: true,
    children: cols.map((c, i) => new TableCell({
      borders: CELL_BORDERS, width: { size: widths[i], type: WidthType.DXA },
      shading: { fill, type: ShadingType.CLEAR },
      margins: { top: 70, bottom: 70, left: 130, right: 130 },
      children: [new Paragraph({ children: [new TextRun({ text: c, bold: true, size: 19, color: WHITE, font: F })] })],
    })),
  });
}

function row(cols, widths, shade = false, opts = {}) {
  const bg = shade ? ROW_ALT : WHITE;
  return new TableRow({
    children: cols.map((c, i) => {
      // first column emphasized when opts.boldFirst
      const isFirst = i === 0 && opts.boldFirst;
      return new TableCell({
        borders: CELL_BORDERS, width: { size: widths[i], type: WidthType.DXA },
        shading: { fill: bg, type: ShadingType.CLEAR },
        margins: { top: 60, bottom: 60, left: 130, right: 130 },
        children: [new Paragraph({ children: [new TextRun({
          text: c, size: 19, font: F,
          bold: isFirst, color: isFirst ? NAVY : DARK_GRAY,
        })] })],
      });
    }),
  });
}

function table(cols, widths, rows, headerFill = NAVY) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    rows: [headerRow(cols, widths, headerFill), ...rows.map((r, i) => row(r, widths, i % 2 === 1, { boldFirst: true }))],
  });
}

// check / dash cell helper for module-matrix style tables
function checkTable(cols, widths, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      headerRow(cols, widths, NAVY),
      ...rows.map((r, idx) => new TableRow({
        children: r.map((c, i) => {
          const isFirst = i === 0;
          let color = DARK_GRAY, txt = c, bold = isFirst;
          if (c === "✓") { color = GREEN_OK; bold = true; }
          if (c === "—") { color = "AAAAAA"; }
          return new TableCell({
            borders: CELL_BORDERS, width: { size: widths[i], type: WidthType.DXA },
            shading: { fill: idx % 2 === 1 ? ROW_ALT : WHITE, type: ShadingType.CLEAR },
            margins: { top: 55, bottom: 55, left: 120, right: 120 },
            children: [new Paragraph({
              alignment: isFirst ? AlignmentType.LEFT : AlignmentType.CENTER,
              children: [new TextRun({ text: txt, size: 19, font: F, bold, color: isFirst ? NAVY : color })],
            })],
          });
        }),
      })),
    ],
  });
}

// ── Cover cell (label/value) ─────────────────────────────────────────────────
function coverInfoRow(label, value) {
  const noB = { style: BorderStyle.NONE };
  const borders = { top: noB, bottom: noB, left: noB, right: noB };
  return new TableRow({ children: [
    new TableCell({ borders, width: { size: 2600, type: WidthType.DXA }, shading: { fill: NAVY, type: ShadingType.CLEAR }, margins: { top: 90, bottom: 90, left: 180, right: 180 },
      children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: label, bold: true, size: 19, color: WHITE, font: F })] })] }),
    new TableCell({ borders, width: { size: 3360, type: WidthType.DXA }, shading: { fill: TEAL_LIGHT, type: ShadingType.CLEAR }, margins: { top: 90, bottom: 90, left: 180, right: 180 },
      children: [new Paragraph({ children: [new TextRun({ text: value, size: 19, color: DARK_GRAY, font: F })] })] }),
  ]});
}

function bandeau(text, fill, size, color, spacingAfter = 0) {
  return new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: spacingAfter },
    shading: { fill, type: ShadingType.CLEAR },
    children: [new TextRun({ text, bold: true, size, color, font: F, characterSpacing: 60 })],
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  DOCUMENT
// ═══════════════════════════════════════════════════════════════════════════
const doc = new Document({
  numbering: { config: [
    { reference: "bullets", levels: [
      { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 620, hanging: 320 } } } },
      { level: 1, format: LevelFormat.BULLET, text: "◦", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 320 } } } },
    ]},
    { reference: "numbers", levels: [
      { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 620, hanging: 320 } } } },
    ]},
  ]},
  styles: {
    default: { document: { run: { font: F, size: 22, color: DARK_GRAY } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 32, bold: true, font: F, color: WHITE }, paragraph: { spacing: { before: 380, after: 140 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 26, bold: true, font: F, color: NAVY }, paragraph: { spacing: { before: 300, after: 100 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 23, bold: true, font: F, color: TEAL }, paragraph: { spacing: { before: 220, after: 70 }, outlineLevel: 2 } },
    ],
  },
  sections: [
    // ═══════════════════════ COVER + TOC ═══════════════════════
    {
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
      children: [
        spacer(1000),
        bandeau("   ", NAVY, 8, WHITE),
        bandeau("PLATEFORME DE FORMATION EN LIGNE", NAVY, 46, WHITE),
        bandeau("Solution e-learning clé en main, modulaire et personnalisable", NAVY, 22, TEAL_LIGHT, 40),
        bandeau("   ", NAVY, 8, WHITE),
        spacer(360),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 70 },
          children: [new TextRun({ text: "CAHIER DES CHARGES", bold: true, size: 52, color: NAVY, font: F, characterSpacing: 40 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: TEAL, space: 1 } },
          children: [new TextRun({ text: "Spécifications fonctionnelles & catalogue des modules", size: 24, color: MID_GRAY, font: F, italics: true })] }),
        spacer(380),
        new Table({ width: { size: 5960, type: WidthType.DXA }, columnWidths: [2600, 3360], alignment: AlignmentType.CENTER, rows: [
          coverInfoRow("Référence :", "CDC-PLATEFORME-001"),
          coverInfoRow("Version :", "1.0"),
          coverInfoRow("Type :", "Document commercial & fonctionnel"),
          coverInfoRow("Préparé pour :", "« Le Client »"),
          coverInfoRow("Statut :", "Proposition"),
        ]}),
        spacer(420),
        callout("Cette plateforme n'est liée à aucun secteur d'activité particulier. Elle peut être déployée pour la formation professionnelle, l'enseignement académique, la formation interne en entreprise, les organismes certifiants ou une place de marché de cours en ligne. Le présent document décrit l'ensemble des capacités disponibles ; le client choisit les modules qu'il souhaite activer.", GOLD_LIGHT, GOLD, NAVY),
        bandeau("   ", TEAL, 6, WHITE),
        pageBreak(),

        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 260 },
          children: [new TextRun({ text: "TABLE DES MATIÈRES", bold: true, size: 30, color: NAVY, font: F, characterSpacing: 60 })] }),
        hr(TEAL, 6),
        new TableOfContents("Table des matières", { hyperlink: true, headingStyleRange: "1-3" }),
      ],
    },

    // ═══════════════════════ CORPS ═══════════════════════
    {
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1300, bottom: 1300, left: 1300 } } },
      headers: { default: new Header({ children: [ new Paragraph({
        alignment: AlignmentType.RIGHT, spacing: { after: 60 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: TEAL } },
        children: [ new TextRun({ text: "Plateforme de Formation en Ligne — Cahier des charges", size: 16, color: MID_GRAY, font: F, italics: true }) ],
      }) ] }) },
      footers: { default: new Footer({ children: [ new Paragraph({
        alignment: AlignmentType.CENTER, spacing: { before: 60 },
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: TEAL } },
        children: [
          new TextRun({ text: "Document confidentiel   |   Page ", size: 16, color: MID_GRAY, font: F }),
          new TextRun({ children: [PageNumber.CURRENT], size: 16, color: NAVY, font: F, bold: true }),
          new TextRun({ text: " / ", size: 16, color: MID_GRAY, font: F }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: NAVY, font: F, bold: true }),
        ],
      }) ] }) },
      children: [
        // ── 1 ──────────────────────────────────────────────────
        h1("1. PRÉSENTATION & CONCEPT"),

        h2("1.1 Vue d'ensemble"),
        body("La plateforme est une solution complète de formation en ligne (LMS — Learning Management System) conçue pour être déployée rapidement et adaptée à l'identité et aux besoins de chaque client. Elle réunit, dans un même produit, la diffusion de cours multimédias, l'évaluation des apprenants, le suivi pédagogique, la communication, le support et, en option, la monétisation."),
        body("Toutes les fonctionnalités décrites dans ce document sont déjà développées et opérationnelles. Le travail de mise en place consiste à sélectionner les modules pertinents, appliquer la charte graphique du client (logo, couleurs, nom), configurer les rôles utiles et déployer la solution sur le serveur et le nom de domaine du client."),

        h2("1.2 Le principe modulaire — « vous choisissez »"),
        body("Plutôt que d'imposer une offre figée, la plateforme fonctionne comme un catalogue de modules activables. Le client compose sa solution selon son contexte :"),
        bulletRich("Formation gratuite : ", "désactivation du module de paiement ; accès libre après inscription et validation."),
        bulletRich("Formation payante : ", "activation des abonnements et/ou de l'achat de cours à l'unité, avec passerelle de paiement."),
        bulletRich("Circuit de validation pédagogique : ", "ajout des rôles Chef de matière et Chef de projet pour les organisations structurées."),
        bulletRich("Déploiement géographique : ", "activation du rôle Coordinateur pour gérer des groupes par région / établissement / promotion."),
        callout("Concept clé : une seule plateforme, plusieurs configurations. Le même socle technique sert aussi bien un institut de formation, une école, une entreprise qu'une place de marché de cours.", TEAL_LIGHT, TEAL, NAVY),

        h2("1.3 Cas d'usage couverts"),
        table(
          ["Cas d'usage", "Configuration recommandée"],
          [3400, 5700],
          [
            ["Organisme de formation professionnelle", "Cours + Quiz + Devoirs + Certificats + Paiement (abonnement)"],
            ["Établissement académique", "Cours + Quiz + Devoirs + Coordinateurs + Suivi pédagogique (gratuit)"],
            ["Formation interne en entreprise", "Cours + Quiz + Certificats + Rôles internes (gratuit, privé)"],
            ["Organisme certifiant", "Cours + Quiz anti-triche + Certificats PDF + Validation chef de matière"],
            ["Place de marché de cours", "Cours + Paiement à l'unité + Revenus instructeurs + Avis & notation"],
            ["Programme social / subventionné", "Cours + Coordinateurs + Gestion documentaire + Suivi (gratuit)"],
          ],
        ),

        h2("1.4 Personnalisation (white-label)"),
        body("La plateforme se livre en marque blanche. Les éléments suivants sont adaptés à l'identité du client sans modification du socle :"),
        bullet("Nom de la plateforme, logo et favicon ;"),
        bullet("Palette de couleurs et typographies ;"),
        bullet("Nom de domaine propre et certificat SSL ;"),
        bullet("Langues de l'interface et sens de lecture (gauche-droite / droite-gauche) ;"),
        bullet("Textes des pages institutionnelles (accueil, à propos, contact, mentions)."),
        pageBreak(),

        // ── 2 ──────────────────────────────────────────────────
        h1("2. ARCHITECTURE & TECHNOLOGIE"),

        h2("2.1 Vue d'ensemble"),
        body("L'application repose sur une architecture moderne en trois couches : une interface web (frontend) consommée par le navigateur, une API métier (backend) sécurisée, et une base de données relationnelle. Des services tiers spécialisés sont mobilisés pour la vidéo, le paiement et l'e-mail. L'ensemble est conteneurisé pour un déploiement reproductible sur n'importe quel serveur."),
        callout("Navigateur (React)  ⇄  Reverse-proxy Nginx  ⇄  API (Spring Boot)  ⇄  Base PostgreSQL — avec services externes pour la vidéo, le paiement et l'e-mail.", LIGHT_GRAY, NAVY, NAVY),

        h2("2.2 Stack technique"),
        table(
          ["Couche", "Technologie", "Rôle"],
          [2300, 3000, 3800],
          [
            ["Frontend", "React + TypeScript", "Interface utilisateur réactive et typée"],
            ["État applicatif", "Redux Toolkit", "Gestion centralisée des sessions & données"],
            ["Backend", "Spring Boot (Java 17)", "API REST, logique métier, sécurité"],
            ["Base de données", "PostgreSQL", "Stockage relationnel des données"],
            ["Authentification", "JWT + Refresh tokens", "Sessions sécurisées sans état"],
            ["Serveur web", "Nginx", "Reverse-proxy, fichiers statiques, SSL"],
            ["Conteneurisation", "Docker + Docker Compose", "Déploiement portable et reproductible"],
          ],
        ),

        h2("2.3 Services tiers (activables)"),
        table(
          ["Service", "Usage", "Statut"],
          [2600, 4300, 2200],
          [
            ["Mux", "Hébergement & streaming vidéo sécurisé (HLS)", "Option (module Vidéo)"],
            ["CMI (Maroc)", "Passerelle de paiement bancaire", "Option (module Paiement)"],
            ["PayZone", "Passerelle de paiement alternative", "Option (module Paiement)"],
            ["SMTP / E-mail", "E-mails transactionnels (vérification, alertes)", "Recommandé"],
          ],
        ),
        callout("Les passerelles de paiement sont interchangeables. CMI et PayZone sont fournies ; toute autre passerelle (Stripe, PayPal, etc.) peut être intégrée selon le marché visé.", GOLD_LIGHT, GOLD, NAVY),

        h2("2.4 Déploiement"),
        body("La solution se déploie en une commande sur n'importe quel serveur (cloud ou dédié) grâce à Docker. La configuration est centralisée dans un fichier d'environnement : nom de domaine, mots de passe, clés des services et options sont définis sans toucher au code."),
        bulletRich("Portabilité : ", "fonctionne sur n'importe quel domaine ou adresse IP ; les appels d'API sont relatifs et ne nécessitent aucune recompilation lors d'un changement de domaine."),
        bulletRich("HTTP ou HTTPS : ", "mode HTTP simple pour les démonstrations, mode HTTPS avec certificat SSL (Let's Encrypt) pour la production."),
        bulletRich("Sauvegardes : ", "données et fichiers téléversés persistés sur des volumes dédiés."),

        h2("2.5 Sécurité"),
        bulletRich("Authentification JWT : ", "jetons d'accès courts + jetons de rafraîchissement ; déconnexion et révocation gérées côté serveur."),
        bulletRich("Contrôle d'accès par rôle (RBAC) : ", "chaque route et action est protégée selon le rôle de l'utilisateur."),
        bulletRich("Mots de passe : ", "stockés sous forme de hachage robuste, jamais en clair."),
        bulletRich("Vérification d'e-mail : ", "code de confirmation à durée limitée, avec limite de tentatives."),
        bulletRich("Réinitialisation de mot de passe : ", "jeton sécurisé à expiration."),
        bulletRich("Anti-triche quiz : ", "limitation des tentatives, mélange des questions, fenêtre de temps."),
        bulletRich("Gestion des bannissements : ", "blocage d'un compte avec motif et horodatage."),
        bulletRich("Vidéo protégée : ", "lecture par flux signé empêchant le téléchargement direct."),
        pageBreak(),

        // ── 3 ──────────────────────────────────────────────────
        h1("3. RÔLES & PERMISSIONS"),
        body("La plateforme gère jusqu'à six rôles. Le client active uniquement ceux dont il a besoin : une configuration simple peut n'en utiliser que trois (Apprenant, Formateur, Administrateur), une organisation structurée les six."),

        h2("3.1 Apprenant (Étudiant)"),
        body("Bénéficiaire de la formation. S'inscrit librement, complète son profil et ses documents, suit les cours, passe les quiz, rend les devoirs et obtient ses certificats."),

        h2("3.2 Formateur (Instructeur)"),
        body("Crée et structure les cours : modules, leçons (vidéo, PDF, texte), quiz et devoirs. Suit la progression de ses apprenants. Selon la configuration, ses cours peuvent être soumis à validation avant publication."),

        h2("3.3 Chef de matière"),
        body("Responsable pédagogique d'un domaine. Valide et publie les cours des formateurs, et peut créer des cours sans validation. Garantit la qualité et la cohérence du catalogue."),

        h2("3.4 Coordinateur"),
        body("Gère un groupe d'apprenants (par région, établissement ou promotion). Suit l'avancement, valide les documents d'inscription, accorde les accès et peut réinitialiser les tentatives de quiz. Idéal pour les déploiements multi-sites."),

        h2("3.5 Chef de projet"),
        body("Supervise l'ensemble des coordinateurs et des groupes. Dispose d'une vue transversale sur l'avancement global du programme."),

        h2("3.6 Administrateur"),
        body("Contrôle total : tableau de bord global, gestion de tous les comptes et de tous les cours, catégories, paramètres de la plateforme, contenus et statistiques."),

        h2("3.7 Matrice des permissions (synthèse)"),
        checkTable(
          ["Capacité", "Appr.", "Form.", "Chef mat.", "Coord.", "Chef proj.", "Admin"],
          [3050, 980, 980, 1050, 1000, 1050, 980],
          [
            ["Suivre les cours & passer les quiz", "✓", "✓", "✓", "—", "—", "✓"],
            ["Créer / éditer des cours", "—", "✓", "✓", "—", "—", "✓"],
            ["Valider / publier des cours", "—", "—", "✓", "—", "—", "✓"],
            ["Gérer un groupe d'apprenants", "—", "—", "—", "✓", "✓", "✓"],
            ["Valider les documents d'inscription", "—", "—", "—", "✓", "✓", "✓"],
            ["Superviser les coordinateurs", "—", "—", "—", "—", "✓", "✓"],
            ["Gérer tous les comptes", "—", "—", "—", "—", "—", "✓"],
            ["Paramétrer la plateforme", "—", "—", "—", "—", "—", "✓"],
          ],
        ),
        callout("Les rôles Chef de matière, Coordinateur et Chef de projet sont optionnels. Une configuration « place de marché » ou « formation simple » peut se limiter à Apprenant, Formateur et Administrateur.", TEAL_LIGHT, TEAL, NAVY),
        pageBreak(),

        // ── 4 ──────────────────────────────────────────────────
        h1("4. CATALOGUE DES MODULES"),
        body("Chaque module ci-dessous est une brique fonctionnelle activable indépendamment. Les modules marqués « socle » constituent le cœur indispensable ; les autres sont optionnels."),

        h2("4.1 Authentification & comptes — socle"),
        bullet("Inscription, connexion, déconnexion sécurisées ;"),
        bullet("Vérification d'e-mail par code, réinitialisation de mot de passe ;"),
        bullet("Profil utilisateur (photo, bio, téléphone, liens, préférences) ;"),
        bullet("Statuts de compte (actif, en attente de validation, banni) ;"),
        bullet("Connexion multi-rôles avec redirection vers le bon espace."),

        h2("4.2 Cours & contenus — socle"),
        bullet("Organisation en cours → modules → leçons ;"),
        bullet("Types de contenu : vidéo, document PDF, texte enrichi ;"),
        bullet("Page de cours : description, objectifs, prérequis, public cible, niveau, durée ;"),
        bullet("Catégories et étiquettes pour le classement ;"),
        bullet("Statuts : brouillon, en attente, publié ;"),
        bullet("Suivi de progression leçon par leçon, reprise là où l'apprenant s'est arrêté."),

        h2("4.3 Vidéo streaming sécurisé — option"),
        bullet("Hébergement et diffusion via Mux (qualité adaptative HLS) ;"),
        bullet("Lecture par flux signé empêchant le téléchargement ;"),
        bullet("Vidéo de prévisualisation publique par cours."),

        h2("4.4 Quiz & évaluations — recommandé"),
        bullet("Questions à choix multiples / unique ;"),
        bullet("Banque de questions et d'options par quiz ;"),
        bullet("Note de passage, nombre de tentatives, durée limitée ;"),
        bullet("Correction automatique et historique des tentatives ;"),
        bullet("Mesures anti-triche (mélange, limite de temps, plafond de tentatives)."),

        h2("4.5 Devoirs & soumissions — option"),
        bullet("Création de devoirs avec consigne et échéance ;"),
        bullet("Soumission de fichiers par l'apprenant ;"),
        bullet("Correction, notation et retour du formateur ;"),
        bullet("Suivi des statuts (à rendre, soumis, corrigé)."),

        h2("4.6 Certificats — option"),
        bullet("Génération automatique d'un certificat PDF en fin de cours ;"),
        bullet("Modèle de certificat personnalisable aux couleurs du client ;"),
        bullet("Vérification d'authenticité du certificat."),

        h2("4.7 Communauté — option"),
        bullet("Fil de publications, commentaires et mentions « j'aime » ;"),
        bullet("Espace d'échange entre apprenants et formateurs ;"),
        bullet("Modération par l'administration."),

        h2("4.8 Messagerie temps réel — option"),
        bullet("Messages directs entre utilisateurs ;"),
        bullet("Notifications instantanées via WebSocket ;"),
        bullet("Historique des conversations."),

        h2("4.9 Notifications — socle"),
        bullet("Notifications in-app (nouveau cours, correction, message, validation…) ;"),
        bullet("Centre de notifications avec statut lu / non lu ;"),
        bullet("Préférences de notification par utilisateur."),

        h2("4.10 Support & tickets — option"),
        bullet("Ouverture de tickets par catégorie et priorité ;"),
        bullet("Fil de discussion par ticket ;"),
        bullet("Suivi des statuts et traitement par l'administration."),

        h2("4.11 Avis & notation — option"),
        bullet("Notation des cours (étoiles) et avis écrits ;"),
        bullet("Moyenne et nombre d'avis affichés sur chaque cours ;"),
        bullet("Modération des avis."),

        h2("4.12 Liste de souhaits — option"),
        bullet("Enregistrement de cours en favoris pour y revenir plus tard."),

        h2("4.13 Multilingue & RTL — option"),
        bullet("Interface en plusieurs langues (français, anglais, arabe…) ;"),
        bullet("Support de l'écriture de droite à gauche (arabe) ;"),
        bullet("Traduction des contenus de cours (titre, description) par langue."),

        h2("4.14 Gestion documentaire d'inscription — option"),
        bullet("Définition des documents requis à l'inscription ;"),
        bullet("Téléversement par l'apprenant, validation / rejet avec motif ;"),
        bullet("Parcours d'onboarding avant accès aux cours."),
        pageBreak(),

        // ── 5 ──────────────────────────────────────────────────
        h1("5. MODULE PAIEMENT & MONÉTISATION  (option)"),
        body("Ce module est entièrement optionnel. Désactivé, la plateforme fonctionne en accès gratuit. Activé, il ouvre plusieurs modèles économiques, combinables entre eux."),

        h2("5.1 Modèles de monétisation"),
        table(
          ["Modèle", "Principe"],
          [3000, 6100],
          [
            ["Gratuit", "Accès libre après inscription / validation"],
            ["Abonnement", "Accès à tout le catalogue « Plan » pendant la période payée"],
            ["Achat à l'unité", "Paiement unique d'un cours « Masterclass » spécifique"],
            ["Mixte", "Catalogue par abonnement + masterclasses payantes à part"],
            ["Offert (gift)", "Octroi d'un accès gratuit par l'administration"],
          ],
        ),

        h2("5.2 Abonnements"),
        bullet("Formules par période (ex. annuelle), montant et devise paramétrables ;"),
        bullet("Suivi des périodes (début, fin, renouvellement) ;"),
        bullet("Statuts d'abonnement et renouvellement / annulation."),

        h2("5.3 Achat de cours (Masterclass)"),
        bullet("Cours en achat unique, accessibles même hors abonnement ;"),
        bullet("Prix et prix barré (promotion) par cours ;"),
        bullet("Déblocage immédiat après paiement validé."),

        h2("5.4 Coupons & promotions"),
        bullet("Codes de réduction (montant ou pourcentage) ;"),
        bullet("Limites d'utilisation et période de validité ;"),
        bullet("Suivi des utilisations par code."),

        h2("5.5 Revenus formateurs & versements"),
        bullet("Calcul des revenus générés par chaque formateur ;"),
        bullet("Suivi des gains par source (abonnement, achat) ;"),
        bullet("Gestion des versements (payouts) avec statut."),

        h2("5.6 Passerelles de paiement"),
        bullet("Intégration CMI (banque marocaine) prête à l'emploi ;"),
        bullet("Intégration PayZone disponible ;"),
        bullet("Architecture extensible vers d'autres passerelles selon le marché ;"),
        bullet("Retour de paiement sécurisé et confirmation côté serveur."),

        h2("5.7 Transactions & traçabilité"),
        bullet("Journal des transactions (montant, statut, date, référence) ;"),
        bullet("Rapprochement des paiements et des accès accordés."),
        callout("Le client décide du modèle : 100 % gratuit, 100 % payant, ou hybride. Le module peut être activé plus tard sans refonte.", TEAL_LIGHT, TEAL, NAVY),
        pageBreak(),

        // ── 6 ──────────────────────────────────────────────────
        h1("6. TABLEAUX DE BORD & STATISTIQUES"),
        body("Chaque rôle dispose d'un tableau de bord adapté à ses responsabilités."),
        table(
          ["Rôle", "Indicateurs & outils du tableau de bord"],
          [2600, 6500],
          [
            ["Apprenant", "Cours suivis, progression, quiz réussis, certificats, favoris"],
            ["Formateur", "Cours créés, apprenants inscrits, progression, revenus (si payant)"],
            ["Chef de matière", "Cours en attente de validation, catalogue du domaine"],
            ["Coordinateur", "Apprenants du groupe, avancement, documents à valider"],
            ["Chef de projet", "Vue consolidée des groupes et coordinateurs"],
            ["Administrateur", "Statistiques globales : utilisateurs, cours, inscriptions, revenus"],
          ],
        ),

        // ── 7 ──────────────────────────────────────────────────
        h1("7. EXPÉRIENCE UTILISATEUR (UI / UX)"),
        h2("7.1 Design responsive"),
        body("L'interface s'adapte à tous les écrans : ordinateur, tablette et mobile. Une attention particulière est portée à l'affichage mobile (iOS et Android) : zones tactiles confortables, menus adaptés, gestion des encoches (safe-area) et prévention du zoom intempestif sur les champs de saisie."),
        h2("7.2 Mode clair / sombre"),
        body("Bascule entre thème clair et thème sombre, mémorisée par utilisateur, accessible depuis la barre de navigation et le menu mobile."),
        h2("7.3 Multilingue & sens de lecture"),
        body("Sélecteur de langue dans l'interface ; bascule automatique en mise en page droite-à-gauche pour l'arabe."),
        h2("7.4 Accessibilité & performance"),
        bullet("Navigation clavier et contrastes soignés ;"),
        bullet("Chargement optimisé (compression, mise en cache des ressources statiques) ;"),
        bullet("Animations légères pour une perception de fluidité."),
        pageBreak(),

        // ── 8 ──────────────────────────────────────────────────
        h1("8. OPTIONS DE PERSONNALISATION & FORMULES"),

        h2("8.1 Marque blanche"),
        body("La plateforme adopte intégralement l'identité du client : nom, logo, favicon, couleurs, typographies, nom de domaine et textes institutionnels."),

        h2("8.2 Formules suggérées"),
        body("À titre indicatif, trois formules type peuvent structurer l'offre. Elles restent entièrement ajustables."),
        checkTable(
          ["Module / Capacité", "Starter", "Pro", "Entreprise"],
          [4100, 1670, 1670, 1670],
          [
            ["Comptes & authentification", "✓", "✓", "✓"],
            ["Cours, modules & leçons", "✓", "✓", "✓"],
            ["Quiz & évaluations", "✓", "✓", "✓"],
            ["Notifications", "✓", "✓", "✓"],
            ["Vidéo streaming sécurisé", "—", "✓", "✓"],
            ["Devoirs & soumissions", "—", "✓", "✓"],
            ["Certificats PDF", "—", "✓", "✓"],
            ["Avis & communauté", "—", "✓", "✓"],
            ["Messagerie temps réel", "—", "—", "✓"],
            ["Multilingue & RTL", "—", "✓", "✓"],
            ["Rôles avancés (chef mat./coord./projet)", "—", "—", "✓"],
            ["Gestion documentaire d'inscription", "—", "—", "✓"],
            ["Paiement & monétisation", "Option", "Option", "Option"],
            ["Support & tickets", "—", "✓", "✓"],
          ],
        ),
        callout("Les formules ne sont qu'un point de départ : tout module peut être ajouté ou retiré d'une formule. Le module Paiement est proposé en option dans toutes les formules.", GOLD_LIGHT, GOLD, NAVY),

        h2("8.3 Évolutivité"),
        bullet("Ajout ultérieur de modules sans refonte ;"),
        bullet("Intégration de nouvelles passerelles de paiement ;"),
        bullet("Ajout de langues supplémentaires ;"),
        bullet("Connexion à des outils externes (e-mailing, analytics, etc.)."),
        pageBreak(),

        // ── 9 ──────────────────────────────────────────────────
        h1("9. DÉPLOIEMENT & LIVRAISON"),
        h2("9.1 Hébergement"),
        body("La solution se déploie sur le serveur du choix du client (cloud public, serveur dédié ou VPS). Grâce à la conteneurisation, l'installation est identique quel que soit l'hébergeur."),
        h2("9.2 Nom de domaine & SSL"),
        body("Configuration du nom de domaine du client et activation du certificat SSL (HTTPS) pour une connexion chiffrée. Un mode HTTP est disponible pour les démonstrations rapides."),
        h2("9.3 Maintenance & support"),
        bullet("Mises à jour de sécurité et correctifs ;"),
        bullet("Sauvegardes régulières des données et fichiers ;"),
        bullet("Assistance technique selon les modalités convenues."),

        h2("9.4 Déroulé type d'un projet"),
        numbered("Cadrage : choix des modules, des rôles et du modèle économique ;"),
        numbered("Personnalisation : charte graphique, langues, textes ;"),
        numbered("Configuration : services tiers (vidéo, paiement, e-mail) ;"),
        numbered("Déploiement : serveur, domaine, SSL ;"),
        numbered("Recette : tests fonctionnels et validation client ;"),
        numbered("Mise en production & formation des administrateurs."),
        pageBreak(),

        // ── 10 ─────────────────────────────────────────────────
        h1("10. ANNEXE — RÉCAPITULATIF DES MODULES"),
        checkTable(
          ["Module", "Catégorie", "Inclus"],
          [4600, 2800, 1700],
          [
            ["Authentification & comptes", "Socle", "✓"],
            ["Cours, modules & leçons", "Socle", "✓"],
            ["Notifications", "Socle", "✓"],
            ["Quiz & évaluations", "Recommandé", "✓"],
            ["Vidéo streaming sécurisé", "Option", "—"],
            ["Devoirs & soumissions", "Option", "—"],
            ["Certificats PDF", "Option", "—"],
            ["Communauté", "Option", "—"],
            ["Messagerie temps réel", "Option", "—"],
            ["Support & tickets", "Option", "—"],
            ["Avis & notation", "Option", "—"],
            ["Liste de souhaits", "Option", "—"],
            ["Multilingue & RTL", "Option", "—"],
            ["Gestion documentaire d'inscription", "Option", "—"],
            ["Paiement & monétisation", "Option", "—"],
            ["Rôles avancés (chef mat./coord./projet)", "Option", "—"],
          ],
        ),
        callout("Colonne « Inclus » à cocher avec le client lors du cadrage pour figer le périmètre retenu.", LIGHT_GRAY, NAVY, NAVY),
        spacer(200),
        hr(TEAL, 6),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200 },
          children: [new TextRun({ text: "— Fin du cahier des charges —", italics: true, size: 20, color: MID_GRAY, font: F })] }),
      ],
    },
  ],
});

// ── Write ────────────────────────────────────────────────────────────────────
const OUT = "Cahier_des_Charges_Plateforme.docx";
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log("OK -> " + OUT + "  (" + (buf.length / 1024).toFixed(1) + " KB)");
}).catch((e) => { console.error("ERREUR:", e); process.exit(1); });
