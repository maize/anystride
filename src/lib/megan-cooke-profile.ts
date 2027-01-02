/** Megan Cooke profile revision after the 2027-01-02 content edit. */
export const MEGAN_COOKE_SLUG = "coach-megan-cooke";

export const meganCookeProfileUpdated = "2027-01-02";

export const MEGAN_COOKE_TITLE =
  "Megan Cooke running coach: online coach in Hillsborough, NC";

export const MEGAN_COOKE_DESCRIPTION =
  "Online running coach listing for Megan Cooke in Hillsborough, North Carolina. Listed specialties include strength training, track and cross-country, marathon and half marathon.";

export const MEGAN_COOKE_TLDR =
  "This unclaimed listing records Megan Cooke as an online running coach in Hillsborough, North Carolina. Listed specialties are strength training, track and cross-country, marathon and half marathon. Recorded distances include 5K to 10K, half marathon and marathon.";

export const MEGAN_COOKE_ANSWER_FIRST =
  "Running coach Megan Cooke is listed for online coaching from Hillsborough, North Carolina. The profile records strength training, track and cross-country, marathon and half marathon. Contact is on the coach's own site, ngucoaching.com.";

export const MEGAN_COOKE_COVER_QUESTION = "What does running coach Megan Cooke offer?";

export const MEGAN_COOKE_COVER_ANSWER =
  "This listing records online coaching focused on strength training, track and cross-country, marathon and half marathon. NGU Coaching lists Megan Cooke among its coaches.";

export const MEGAN_COOKE_CHOOSE_QUESTION = "How do I choose an online running coach?";

export const MEGAN_COOKE_CHOOSE_ANSWER =
  "The Road Runners Club of America says outlining your goals in advance helps you find a coach that fits. It also lists online-only coaching as one option to consider. Compare related plans or other coaches before you decide.";

export const MEGAN_COOKE_RRCA_SOURCE = {
  label: "Road Runners Club of America: Working with a Coach",
  url: "https://www.rrca.org/education/for-runners/working-with-a-coach/",
};

export const MEGAN_COOKE_SITE_SOURCE = {
  label: "ngucoaching.com",
  url: "https://www.ngucoaching.com/",
};

export function isMeganCookeProfile(slug: string): boolean {
  return slug === MEGAN_COOKE_SLUG;
}

export function meganCookeFaqs(): { q: string; a: string }[] {
  return [
    { q: MEGAN_COOKE_COVER_QUESTION, a: MEGAN_COOKE_COVER_ANSWER },
    { q: MEGAN_COOKE_CHOOSE_QUESTION, a: MEGAN_COOKE_CHOOSE_ANSWER },
    {
      q: "Where is Megan Cooke listed as coaching from?",
      a: "This profile lists Hillsborough, North Carolina, United States, and records the coaching format as online.",
    },
  ];
}
