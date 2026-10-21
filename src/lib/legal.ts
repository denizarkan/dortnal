export const legalDocuments = [
  { key: "privacy", href: "/legal/privacy", sections: [
    { heading: "privacy.contactHeading", body: "privacy.contactBody" },
    { heading: "privacy.websiteHeading", body: "privacy.websiteBody" },
    { heading: "privacy.pendingHeading", body: "privacy.pendingBody" },
  ] },
  { key: "cookies", href: "/legal/cookies", sections: [
    { heading: "cookies.functionalHeading", body: "cookies.functionalBody" },
    { heading: "cookies.externalHeading", body: "cookies.externalBody" },
    { heading: "cookies.pendingHeading", body: "cookies.pendingBody" },
  ] },
  { key: "terms", href: "/legal/terms", sections: [
    { heading: "terms.informationHeading", body: "terms.informationBody" },
    { heading: "terms.contentHeading", body: "terms.contentBody" },
    { heading: "terms.externalHeading", body: "terms.externalBody" },
  ] },
] as const;
