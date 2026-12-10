/**
 * DEVAN GIESE CAMPAIGN CONFIGURATION
 * Update the committee, contact details, bio, approved endorsement wording,
 * and real links before publishing. Empty fields stay hidden.
 */
window.CAMPAIGN = {
  candidateName: "Devan Giese",
  // Must exactly match the registered committee's official name.
  registeredCommitteeName: "Friends of Devan Giese",

  // Use an email created for campaign communications, never a private inbox.
  contactEmail: "devan@gieseforcitycouncil.com",
  contactPhone: "920-215-2116",
  // Set to your verified Formspree URL, e.g. https://formspree.io/f/abc123
  feedbackEndpoint: "https://formspree.io/f/mkjboqdn",

  // Optional: add a local image to assets/, then enter its relative path.
  // Example: "assets/devan-photo.jpg"
  candidatePhoto: "",

  // Tell your story in your own words. Separate paragraphs using \n\n.
  biography: "Devan Giese is a 22-year-old, eighth-generation Green Bay resident running for Common Council in District 9. His fifth great-grandparents immigrated from Belgium, beginning a family connection to Green Bay that spans generations. Today, he lives on Ashland Avenue in the heart of District 9.\n\nDevan attended Seymour Community High School, where teachers Matthew Molle and Chelsea Schaumberg helped inspire his lifelong interest in civics and the political system. After receiving a nomination to the United States Military Academy from Senator Tammy Baldwin, he ultimately chose to continue his education locally at the University of Wisconsin–Green Bay, earning a Bachelor of Arts in History with a minor in Education.\n\nHis experience includes management, service in the U.S. Army Reserve, public education, and student government. At UW–Green Bay, he served as chair of the Student Government Association’s Health and Safety Committee, helping advance an increase in the student employee minimum wage and address the risk of voter intimidation on campus. He is a member of the Wisconsin Education Association Council (WEAC) and currently works in freelance computer services.\n\nDevan is running because Green Bay is home, and he wants to help shape its future while he is still young enough to enjoy everything the city has to offer. His priorities include supporting working people and local businesses, expanding affordable housing, strengthening neighborhoods, improving public services, protecting civil liberties, and making city government accessible and accountable.",

  // Use only approved wording and verify permission before publishing.
  endorsementConfirmed: false,
  endorsementQuote: "",

  // Live Events page: create a DIFFERENT public Google Calendar specifically
  // for campaign events (never expose your personal calendar). In Google
  // Calendar: Settings and sharing > Integrate calendar > Calendar ID.
  // Paste the ID below. This is a public identifier, not an API key.
  // Example format: "abc123def456@group.calendar.google.com"
  publicCalendarId: "1b8b66124489b0f9dc7c8454dd148a9a97fdfb5ea8cc2b6d98e4dee69d5a5161@group.calendar.google.com",

  // Buttons and links appear only once valid destinations are supplied.
  volunteerUrl: "",
  donationUrl: "",
  socialUrl: ""
};
