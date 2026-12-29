/**
 * ============================================================================
 *  WEDDING INVITATION CONFIGURATION
 * ============================================================================
 */
window.WEDDING_CONFIG = {
  // Couple & Headline
  couple: {
    partnerOne: "Divya",
    partnerTwo: "Alexius",
    monogram: "D & A",
    scriptTagline: "Two hearts, one journey",
    hostLine: "Together",
    hostLine2: "with their families",
    headline: "Invite you to celebrate the beginning of their forever",
  },

  event: {
    isoStart: "2027-01-02T10:00:00+05:30",
    displayDate: "Saturday, January 02, 2027",
    shortDate: "02 · 12 · 2027",
    displayTime: "10:00 in the Morning",
    cityLabel: "Karukutty, Angamaly",
    calendarTitle: "Wedding of Divya & Alexius",
    calendarDescription: "We are overjoyed to celebrate our engagement day with you.",
  },

  // Velvet Envelope Cover Screen
  cover: {
    eyebrow: "You are warmly invited",
    buttonLabel: "Open Invitation",
    sealInitials: "D&A",
    cardImage: "assets/photos/cover-portrait.jpeg",
    backgroundImage: "assets/portrait-arch.png",
  },

  // Starting Hero Section Background Photo
  hero: {
    backgroundImage: "assets/photos/feature-portrait.jpeg",
  },

  // Featured Arch Portrait (below the hero names)
  featuredPhoto: {
    src: "assets/photos/feature-portrait.jpeg",
    alt: "Deep burgundy rose bouquet with champagne silk ribbon in golden light",
    caption: "First Step To Forever",
  },

  // Warm Welcome / Love Note
  note: {
    eyebrow: "A Note From Us",
    quote: "In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine.",
    body: "With joyful hearts, we invite you to share in our laughter, our vows, and an unforgettable evening draped in candlelight and love.",
    closing: "With all our love,",
  },

  // ==========================================================================
  //  PHOTO GALLERY
  // ==========================================================================
  gallery: {
    eyebrow: "Our Moments",
    title: "Captured in Time",
    photos: [
      {
        src: "assets/photos/feature_1.jpeg",
      },
      {
        src: "assets/photos/feature_2.jpeg",
      },
      {
        src: "assets/photos/feature_3.jpeg",
      },
      {
        src: "assets/photos/feature_4.jpeg",
      },
    ],
  },

  // ==========================================================================
  //  VENUES & GOOGLE MAPS LINKS
  // ==========================================================================
  venues: {
    engagement: {
      title: "The Engagement",
      date: "Saturday, January 02, 2027",
      ceremony: {
        eyebrow: "Engagement Ceremony",
        label: "Engagement Church",
        name: "St. Francis Xavier Forane Church",
        time: "10:00 AM",
        address: "Karukutty Mookkannoor Rd, Karukutty 683576",
        mapsUrl: "https://maps.app.goo.gl/go6L7HenpfFNdtdBA",
        buttonLabel: "Open Church in Maps",
      },
      reception: {
        eyebrow: "Engagement Reception",
        label: "Engagement Hall",
        name: "La Mirage Convention Center",
        time: "11:00 AM",
        address: "Koratty Bazar Rd, Manjalykettu, Koratty 680308",
        mapsUrl: "https://maps.app.goo.gl/oY77Futck5WSP7f36",
        buttonLabel: "Open Hall in Maps",
      },
    },
    wedding: {
      title: "The Wedding",
      date: "Sunday, January 24, 2027",
      ceremony: {
        eyebrow: "Wedding Ceremony",
        label: "Wedding Church",
        name: "St. Francis Xavier's Roman Catholic Church",
        time: "3:30 PM",
        address: "Kathrikadavu, Kaloor 682017",
        mapsUrl: "https://maps.app.goo.gl/dxrt9FGvqqit8iej9",
        buttonLabel: "Open Church in Maps",
      },
      reception: {
        eyebrow: "Wedding Reception",
        label: "Wedding Hall",
        name: "Anugraha Auditorium",
        time: "6:00 PM",
        address: "Kathrikadavu, Kaloor 682017",
        mapsUrl: "https://maps.app.goo.gl/ABDwsFEZP8kEhcDJA",
        buttonLabel: "Open Hall in Maps",
      },
    },
  },

  // Order of the Day
  schedule: [
    {
      time: "10:00 AM",
      title: "Guest Arrival",
      detail: "Welcome & seating at the church",
    },
    {
      time: "3:30 PM",
      title: "The Ceremony",
      detail: "Exchange of vows & blessing",
    },
    {
      time: "11 PM",
      title: "Golden Hour & Cocktails",
      detail: "Champagne toast & portraits",
    }
  ],
};
