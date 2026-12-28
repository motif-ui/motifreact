import { useEffect } from "react";
import type { Decorator } from "@storybook/nextjs";
import { RequestSettings } from "@/components/Upload/types.ts";

const SERVER_VALIDATION_URL = "/mock/uploadServerFail";
const SERVER_RESPONSE = { status: "fail", message: "Uploaded file is rejected by the server." };
export const serverValidationRequest: RequestSettings = { url: SERVER_VALIDATION_URL, method: "POST" };

export const serverValidationParameters = {
  docs: {
    source: {
      transform: (code: string) => `
/* Server response structure, with status 500

   {
     status: "fail",
     message: "Uploaded file is rejected by the server."
   }
*/

${code}`,
    },
  },
};

const PROGRESS_STEPS = [30, 80, 100];
const PROGRESS_STEP_MS = 400;
const RESPONSE_DELAY_MS = 2000;
type MockedXHR = XMLHttpRequest & { _toMockServer?: boolean };

/**
 * Stands in for the server of the ServerValidation stories: a request to SERVER_VALIDATION_URL never leaves the
 * browser. It reports the upload progress, then answers with a 500 and the server's fail message. Aborting it stops
 * it like a real request.
 */
export const WithMockUploadServer: Decorator = Story => {
  useEffect(() => {
    const originalOpen = Reflect.get(XMLHttpRequest.prototype, "open");
    const originalSend = Reflect.get(XMLHttpRequest.prototype, "send");
    const originalAbort = Reflect.get(XMLHttpRequest.prototype, "abort");
    const pendingTimers = new Map<XMLHttpRequest, ReturnType<typeof setTimeout>[]>();
    const clearTimers = (request: XMLHttpRequest) => {
      pendingTimers.get(request)?.forEach(clearTimeout);
      pendingTimers.delete(request);
    };

    XMLHttpRequest.prototype.open = new Proxy(originalOpen, {
      apply: (target, thisArg: MockedXHR, args: Parameters<typeof XMLHttpRequest.prototype.open>) => {
        thisArg._toMockServer = args[1].toString() === SERVER_VALIDATION_URL;
        return Reflect.apply(target, thisArg, args);
      },
    });

    XMLHttpRequest.prototype.send = new Proxy(originalSend, {
      apply: (target, thisArg: MockedXHR, args: Parameters<typeof XMLHttpRequest.prototype.send>) => {
        if (!thisArg._toMockServer) return Reflect.apply(target, thisArg, args);

        const timers = PROGRESS_STEPS.map((loaded, index) =>
          setTimeout(
            () => thisArg.upload.dispatchEvent(new ProgressEvent("progress", { lengthComputable: true, loaded, total: 100 })),
            (index + 1) * PROGRESS_STEP_MS,
          ),
        );
        timers.push(
          setTimeout(() => thisArg.upload.dispatchEvent(new ProgressEvent("loadend")), PROGRESS_STEPS.length * PROGRESS_STEP_MS),
          setTimeout(() => {
            pendingTimers.delete(thisArg);
            Object.defineProperty(thisArg, "status", { value: 500 });
            Object.defineProperty(thisArg, "responseText", { value: JSON.stringify(SERVER_RESPONSE) });
            thisArg.dispatchEvent(new ProgressEvent("load"));
          }, RESPONSE_DELAY_MS),
        );
        pendingTimers.set(thisArg, timers);
      },
    });

    XMLHttpRequest.prototype.abort = new Proxy(originalAbort, {
      apply: (target, thisArg: MockedXHR, args: []) => {
        if (!pendingTimers.has(thisArg)) return Reflect.apply(target, thisArg, args);

        clearTimers(thisArg);
        thisArg.dispatchEvent(new ProgressEvent("abort"));
      },
    });

    return () => {
      XMLHttpRequest.prototype.open = originalOpen;
      XMLHttpRequest.prototype.send = originalSend;
      XMLHttpRequest.prototype.abort = originalAbort;
      [...pendingTimers.keys()].forEach(clearTimers);
    };
  }, []);

  return <Story />;
};
