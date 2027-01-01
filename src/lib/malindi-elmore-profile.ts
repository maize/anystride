/** Malindi Elmore profile revision after the 2027-01-01 content edit. */
export const MALINDI_ELMORE_SLUG = "coach-malindi-elmore";

export const malindiElmoreProfileUpdated = "2027-01-01";

export const MALINDI_ELMORE_TITLE =
  "Malindi Elmore coaching: online running coach in Kelowna, BC";

export const MALINDI_ELMORE_DESCRIPTION =
  "Unclaimed listing for Malindi Elmore, an online running coach in Kelowna, BC, Canada. Listed specialties include strength training, track and cross-country, triathlon, marathon and half marathon.";

export const MALINDI_ELMORE_TLDR =
  "This unclaimed listing records Malindi Elmore as an online running coach in Kelowna, BC, Canada. Listed specialties are strength training, track and cross-country, triathlon, marathon and half marathon. The profile is not claimed or verified.";

export const MALINDI_ELMORE_ANSWER_FIRST =
  "Malindi Elmore coaching on Anystride is an unclaimed online listing based in Kelowna, BC, Canada. The recorded specialties are strength training, track and cross-country, triathlon, marathon and half marathon. Contact happens on the coach's own site. Anystride has not verified this profile.";

export const MALINDI_ELMORE_COVER_QUESTION = "What does Malindi Elmore coaching cover?";

export const MALINDI_ELMORE_COVER_ANSWER =
  "This listing records online coaching focused on strength training, track and cross-country, triathlon, marathon and half marathon. The Road Runners Club of America says outlining your goals in advance helps you find a coach that fits.";

export const MALINDI_ELMORE_CONTACT_QUESTION =
  "How do I contact Malindi Elmore through Anystride?";

export const MALINDI_ELMORE_CONTACT_ANSWER =
  "Visit Malindi Elmore's own site from this profile. This listing is unclaimed and not verified by the coach. The Road Runners Club of America says to reach out to coaches to learn about their services.";

export const MALINDI_ELMORE_RRCA_SOURCE = {
  label: "Road Runners Club of America: Working with a Coach",
  url: "https://www.rrca.org/education/for-runners/working-with-a-coach/",
};

export const MALINDI_ELMORE_SITE_SOURCE = {
  label: "malindielmore.com",
  url: "https://malindielmore.com/",
};

export function isMalindiElmoreProfile(slug: string): boolean {
  return slug === MALINDI_ELMORE_SLUG;
}

export function malindiElmoreFaqs(): { q: string; a: string }[] {
  return [
    { q: MALINDI_ELMORE_COVER_QUESTION, a: MALINDI_ELMORE_COVER_ANSWER },
    { q: MALINDI_ELMORE_CONTACT_QUESTION, a: MALINDI_ELMORE_CONTACT_ANSWER },
    {
      q: "Is this Malindi Elmore profile claimed or verified?",
      a: "No. This is an unclaimed public profile compiled from malindielmore.com. It has not been claimed or verified by the coach, and the listing is not an endorsement.",
    },
  ];
}
