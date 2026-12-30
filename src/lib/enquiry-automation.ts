/**
 * First-party automated-browser check. Uses the request User-Agent already
 * received by the host. Does not store the header, call a third party, or
 * depend on a dashboard setting.
 *
 * This catches clients that advertise HeadlessChrome, WebDriver, curl and
 * similar tools. A bot that copies a normal browser User-Agent still passes.
 */
const AUTOMATION_UA =
  /headlesschrome|phantomjs|puppeteer|playwright|selenium|webdriver|slimerjs|nightmare|splash|htmlunit|curl\/|wget\/|python-requests|python-urllib|go-http-client|scrapy|libwww-perl|httpclient|java\/|okhttp|axios\/|node-fetch|undici|postmanruntime|insomnia/i;

export function enquiryLooksAutomated(headers: { get(name: string): string | null }): boolean {
  const ua = headers.get("user-agent")?.trim() ?? "";
  if (ua.length < 12) return true;
  return AUTOMATION_UA.test(ua);
}

export const AUTOMATED_BROWSER_ERROR =
  "We could not accept this enquiry from an automated browser. Email hello@anystride.com instead.";
