import { checkBotId } from "botid/server";

export const BOT_DETECTED_CODE = "bot_detected";
export const BOT_DETECTED_ERROR =
  "We could not accept this enquiry from an automated browser. Email hello@anystride.com instead.";

/**
 * Basic BotID verdict for enquiry routes. A thrown or unusable check falls
 * through so a BotID outage cannot drop a real enquiry. Logs no request data.
 */
export async function enquiryClassifiedAsBot(): Promise<boolean> {
  try {
    const verification = await checkBotId({
      advancedOptions: { checkLevel: "basic" },
    });
    return verification?.isBot === true;
  } catch {
    console.warn("Enquiry BotID check unavailable");
    return false;
  }
}
