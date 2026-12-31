import { initBotId } from "botid/client/core";

// Next.js 16 runs this before hydration. Protect the enquiry write and the
// token fetch that the shared EnquiryForm uses. Pin Basic so a dashboard
// Deep Analysis setting cannot change the check level or add a paid call.
try {
  initBotId({
    protect: [
      {
        path: "/api/enquiries",
        method: "POST",
        advancedOptions: { checkLevel: "basic" },
      },
      {
        path: "/api/enquiries/token",
        method: "GET",
        advancedOptions: { checkLevel: "basic" },
      },
    ],
  });
} catch {
  // The enquiry routes still apply the existing origin, token and rate-limit checks.
}
