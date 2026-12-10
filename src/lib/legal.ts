export const legalDocuments = [
  { key: "privacy", href: "/legal/privacy", groups: [
    { id: "privacy", title: "privacy.title", sections: [
      { heading: "privacy.contactHeading", body: "privacy.contactBody" },
      { heading: "privacy.websiteHeading", body: "privacy.websiteBody" },
      { heading: "privacy.recipientsHeading", body: "privacy.recipientsBody" },
      { heading: "privacy.retentionHeading", body: "privacy.retentionBody" },
      { heading: "privacy.rightsHeading", body: "privacy.rightsBody" },
    ] },
    { id: "cookies", title: "cookies.title", sections: [
      { heading: "cookies.functionalHeading", body: "cookies.functionalBody" },
      { heading: "cookies.analyticsHeading", body: "cookies.analyticsBody" },
      { heading: "cookies.analyticsCookiesHeading", body: "cookies.analyticsCookiesBody" },
      { heading: "cookies.preferencesHeading", body: "cookies.preferencesBody" },
    ] },
  ] },
  { key: "terms", href: "/legal/terms", groups: [
    { id: "terms", title: null, sections: [
      { heading: "terms.informationHeading", body: "terms.informationBody" },
      { heading: "terms.contentHeading", body: "terms.contentBody" },
      { heading: "terms.externalHeading", body: "terms.externalBody" },
    ] },
  ] },
] as const;
