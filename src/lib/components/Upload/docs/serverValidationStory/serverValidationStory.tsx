import { useEffect } from "react";
import type { Decorator } from "@storybook/nextjs";
import { RequestSettings } from "@/components/Upload/types.ts";

export const SERVER_VALIDATION_URL = "/mock/uploadServerFail";
export const SERVER_RESPONSE = { status: "fail", message: "Uploaded file is rejected by the server." };
export const serverValidationRequest: RequestSettings = { url: SERVER_VALIDATION_URL, method: "POST" };

export const serverValidationParameters = {
  docs: {
    source: {
      transform: (code: string) => `
/* Server response structure: POST ${SERVER_VALIDATION_URL} (upload and delete) answers with status 500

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
export const RESPONSE_DELAY_MS = 2000;
type MockedXHR = XMLHttpRequest & { _toMockServer?: boolean };

const setReadOnly = (request: XMLHttpRequest, values: Partial<Record<"readyState" | "status" | "responseText", unknown>>) =>
  Object.entries(values).forEach(([key, value]) => Object.defineProperty(request, key, { value, configurable: true }));

/**
 * Patches XMLHttpRequest once for all mounted instances of the decorator, and returns the function that undoes it.
 * Requests still pending when it is undone are aborted, so their files do not stay in the uploading state.
 */
const installMockServer = () => {
  const originalOpen = Reflect.get(XMLHttpRequest.prototype, "open");
  const originalSend = Reflect.get(XMLHttpRequest.prototype, "send");
  const originalAbort = Reflect.get(XMLHttpRequest.prototype, "abort");
  const pendingTimers = new Map<XMLHttpRequest, ReturnType<typeof setTimeout>[]>();

  const abortMocked = (request: XMLHttpRequest) => {
    pendingTimers.get(request)?.forEach(clearTimeout);
    pendingTimers.delete(request);
    setReadOnly(request, { readyState: XMLHttpRequest.DONE, status: 0, responseText: "" });
    ["readystatechange", "abort", "loadend"].forEach(type => request.dispatchEvent(new ProgressEvent(type)));
    setReadOnly(request, { readyState: XMLHttpRequest.UNSENT });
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
          setReadOnly(thisArg, { readyState: XMLHttpRequest.DONE, status: 500, responseText: JSON.stringify(SERVER_RESPONSE) });
          ["readystatechange", "load", "loadend"].forEach(type => thisArg.dispatchEvent(new ProgressEvent(type)));
        }, RESPONSE_DELAY_MS),
      );
      pendingTimers.set(thisArg, timers);
    },
  });

  XMLHttpRequest.prototype.abort = new Proxy(originalAbort, {
    apply: (target, thisArg: MockedXHR, args: []) => {
      if (!pendingTimers.has(thisArg)) return Reflect.apply(target, thisArg, args);

      abortMocked(thisArg);
    },
  });

  return () => {
    XMLHttpRequest.prototype.open = originalOpen;
    XMLHttpRequest.prototype.send = originalSend;
    XMLHttpRequest.prototype.abort = originalAbort;
    [...pendingTimers.keys()].forEach(abortMocked);
  };
};

// The stories that use the mock at the moment, and the uninstall of the mock. They are shared by all the instances,
// so the mock is installed by the first one and removed after the last one.
const users = new Set<symbol>();
const uninstall = { mockServer: () => {} };

/**
 * Stands in for the server of the ServerValidation stories: a request to SERVER_VALIDATION_URL never leaves the
 * browser. It reports the upload progress, then answers with a 500 and the server's fail message. Aborting it stops
 * it like a real request. Several stories on one page share a single patch, removed when the last one unmounts.
 */
export const WithMockUploadServer: Decorator = Story => {
  useEffect(() => {
    const user = Symbol("mockUploadServer");
    if (users.size === 0) uninstall.mockServer = installMockServer();
    users.add(user);
    return () => {
      users.delete(user);
      if (users.size === 0) uninstall.mockServer();
    };
  }, []);

  return <Story />;
};
