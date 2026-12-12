export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: "lake" | "portrait" | "architecture" | "detail" | "travel";
  aspectRatio: "square" | "tall" | "wide";
  /** CSS object-position, e.g. "center top" or "50% 20%" */
  objectPosition?: string;
}

export const galleryData = {
  label: "ALCUNI MOMENTI",
  heading: "Insieme, un momento alla volta",
  images: [
    {
      id: "gallery-1",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/andreaEfrancesca.webp",
      alt: "Ritratto in studio di Andrea e Francesca abbracciati su sfondo nero",
      caption: "Un abbraccio e i nostri sorrisi più sinceri",
      category: "portrait",
      aspectRatio: "tall",
      objectPosition: "50% 25%"
    },
    {
      id: "gallery-2",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/andreaefrancescainbiancoenero.webp",
      alt: "Ritratto intimo in bianco e nero di Andrea e Francesca fronte contro fronte",
      caption: "Complicità ed emozione in bianco e nero",
      category: "portrait",
      aspectRatio: "wide"
    },
    {
      id: "gallery-3",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/ciliegi.webp",
      alt: "Selfie di Andrea e Francesca davanti a rami di ciliegio in fiore su sfondo rosa",
      caption: "Tra i fiori di ciliegio e sfumature primaverili",
      category: "detail",
      aspectRatio: "wide"
    },
    {
      id: "gallery-4",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/cinqueterre.webp",
      alt: "Selfie di Andrea e Francesca alle Cinque Terre con le tipiche case colorate sul mare",
      caption: "Colori e brezza marina alle Cinque Terre",
      category: "travel",
      aspectRatio: "wide"
    },
    {
      id: "gallery-5",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/corsofoto.webp",
      alt: "Selfie al sole di Andrea e Francesca nel parco tra i grattacieli moderni",
      caption: "Luci del mattino e sorrisi in città",
      category: "portrait",
      aspectRatio: "square"
    },
    {
      id: "gallery-6",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/costarubata.webp",
      alt: "Foto ricordo di Andrea e Francesca a bordo di una nave Costa Crociere",
      caption: "Pronti a salpare verso nuove avventure",
      category: "travel",
      aspectRatio: "wide"
    },
    {
      id: "gallery-7",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/dublino.webp",
      alt: "Selfie in bicicletta di Andrea e Francesca con il casco per le strade di Dublino",
      caption: "Esplorando Dublino su due ruote",
      category: "travel",
      aspectRatio: "tall"
    },
    {
      id: "gallery-8",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/fioriebenzo.webp",
      alt: "Andrea e Francesca in un campo di tulipani insieme al loro carlino Benzo",
      caption: "Una giornata tra i tulipani insieme a Benzo",
      category: "detail",
      aspectRatio: "tall"
    },
    {
      id: "gallery-9",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/gigantienani.webp",
      alt: "Andrea e Francesca nella stanza delle prospettive al Museo delle Illusioni",
      caption: "Giochi di prospettiva al Museo delle Illusioni",
      category: "architecture",
      aspectRatio: "square"
    },
    {
      id: "gallery-10",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/guinneslake.webp",
      alt: "Selfie di Andrea e Francesca con vista panoramica sul Guinness Lake in Irlanda",
      caption: "Sguardi sull'infinito al Guinness Lake, Irlanda",
      category: "lake",
      aspectRatio: "tall"
    },
    {
      id: "gallery-11",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/img_6992.webp",
      alt: "Selfie di Andrea e Francesca sulla spiaggia al tramonto",
      caption: "Tramonto dorato in riva al mare",
      category: "travel",
      aspectRatio: "wide"
    },
    {
      id: "gallery-12",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/img_9253.webp",
      alt: "Selfie di Andrea e Francesca a un concerto con il pubblico illuminato sullo sfondo",
      caption: "Mille luci e musica dal vivo insieme",
      category: "portrait",
      aspectRatio: "tall"
    },
    {
      id: "gallery-13",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/inclinazioni.webp",
      alt: "Andrea e Francesca nella stanza inclinata del Museo delle Illusioni",
      caption: "Sfidando la gravità al Museo delle Illusioni",
      category: "architecture",
      aspectRatio: "tall"
    },
    {
      id: "gallery-14",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/love.webp",
      alt: "Selfie di Andrea e Francesca abbracciati davanti alla scritta luminosa LOVE",
      caption: "Un abbraccio sotto le luci di LOVE",
      category: "portrait",
      aspectRatio: "tall"
    },
    {
      id: "gallery-15",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/mongolfiera.webp",
      alt: "Selfie di Andrea e Francesca su un prato con mongolfiere colorate sullo sfondo",
      caption: "Pronti a spiccare il volo tra le mongolfiere",
      category: "travel",
      aspectRatio: "tall"
    },
    {
      id: "gallery-16",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/morso.webp",
      alt: "Scatto giocoso di Andrea e Francesca in spiaggia davanti al mare",
      caption: "Attimi di spensieratezza e risate al mare",
      category: "portrait",
      aspectRatio: "tall"
    },
    {
      id: "gallery-17",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/phon.webp",
      alt: "Momento divertente in casa mentre Francesca asciuga i capelli ad Andrea con il phon",
      caption: "Piccoli gesti quotidiani e tanta ironia",
      category: "detail",
      aspectRatio: "tall"
    },
    {
      id: "gallery-18",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/polaroid.webp",
      alt: "Foto stile Polaroid di Andrea e Francesca imbacuccati sotto un grattacielo",
      caption: "Istantanea d'inverno in città",
      category: "portrait",
      aspectRatio: "tall"
    },
    {
      id: "gallery-19",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/polaroid2.webp",
      alt: "Foto stile Polaroid di Andrea e Francesca sorridenti in auto",
      caption: "In viaggio insieme, un chilometro dopo l'altro",
      category: "travel",
      aspectRatio: "tall"
    },
    {
      id: "gallery-20",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/portovenere.webp",
      alt: "Andrea e Francesca abbracciati sotto il colonnato della chiesa di San Pietro a Portovenere con vista sul mare",
      caption: "Tra gli archi sul mare di Portovenere",
      category: "architecture",
      aspectRatio: "wide"
    },
    {
      id: "gallery-21",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/sea.webp",
      alt: "Selfie di Andrea e Francesca abbracciati davanti al mare al tramonto",
      caption: "Brezza marina e colori del tramonto sul mare",
      category: "portrait",
      aspectRatio: "wide",
      objectPosition: "50% 75%"   
	    
    },
    {
      id: "gallery-22",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/toscana.webp",
      alt: "Selfie di Andrea e Francesca in piscina al tramonto con un ulivo sullo sfondo in Toscana",
      caption: "Tramonto tra gli ulivi in Toscana",
      category: "travel",
      aspectRatio: "wide"
    },
    {
      id: "gallery-23",
      src: "https://pub-3395ce5dbe9c42d7929139feee59b61a.r2.dev/images/u2.webp",
      alt: "Selfie di Andrea e Francesca a Dublino davanti al murale dedicato agli U2",
      caption: "Sulle note degli U2 per le vie di Dublino",
      category: "travel",
      aspectRatio: "tall"
    }
  ] as GalleryImage[]
};
