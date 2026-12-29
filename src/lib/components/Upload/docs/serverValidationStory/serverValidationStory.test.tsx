import { ReactElement } from "react";
import { render } from "@testing-library/react";
import { RESPONSE_DELAY_MS, SERVER_RESPONSE, SERVER_VALIDATION_URL, WithMockUploadServer } from "./serverValidationStory";

const MockServer = () => WithMockUploadServer(() => <div />, {} as never) as ReactElement;

const openRequest = (url = SERVER_VALIDATION_URL) => {
  const request = new XMLHttpRequest();
  request.open("POST", url);
  return request;
};

const recordEvents = (request: XMLHttpRequest) => {
  const events: string[] = [];
  ["readystatechange", "load", "abort", "loadend"].forEach(type => request.addEventListener(type, () => events.push(type)));
  ["progress", "loadend"].forEach(type =>
    request.upload.addEventListener(type, e =>
      events.push(type === "progress" ? `upload:progress:${(e as ProgressEvent).loaded}` : `upload:${type}`),
    ),
  );
  return events;
};

const xhrMethods = () => ["open", "send", "abort"].map((method): unknown => Reflect.get(XMLHttpRequest.prototype, method));

describe("WithMockUploadServer", () => {
  const [open, send, abort] = xhrMethods();
  const nativeSend = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    XMLHttpRequest.prototype.send = nativeSend;
  });

  afterEach(() => {
    jest.useRealTimers();
    nativeSend.mockReset();
    XMLHttpRequest.prototype.send = send as XMLHttpRequest["send"];
  });

  it("should report the upload progress, then answer with a 500 and the server's fail message", () => {
    render(<MockServer />);
    const request = openRequest();
    const events = recordEvents(request);
    request.send();

    jest.advanceTimersByTime(RESPONSE_DELAY_MS - 1);
    expect(events).toEqual(["upload:progress:30", "upload:progress:80", "upload:progress:100", "upload:loadend"]);

    jest.advanceTimersByTime(1);
    expect(events.slice(4)).toEqual(["readystatechange", "load", "loadend"]);
    expect(request.readyState).toBe(XMLHttpRequest.DONE);
    expect(request.status).toBe(500);
    expect(JSON.parse(request.responseText)).toEqual(SERVER_RESPONSE);
    expect(nativeSend).not.toHaveBeenCalled();
  });

  it("should send a request to another URL as is", () => {
    render(<MockServer />);
    openRequest("/another").send();
    expect(nativeSend).toHaveBeenCalledTimes(1);
  });

  it("should stop the request like a real one when it is aborted", () => {
    render(<MockServer />);
    const request = openRequest();
    const events = recordEvents(request);
    request.send();
    request.abort();

    expect(events).toEqual(["readystatechange", "abort", "loadend"]);
    expect(request.readyState).toBe(XMLHttpRequest.UNSENT);
    expect(request.status).toBe(0);

    jest.runAllTimers();
    expect(events).toHaveLength(3);
  });

  it("should abort the pending requests and restore XMLHttpRequest when it unmounts", () => {
    const { unmount } = render(<MockServer />);
    const request = openRequest();
    const events = recordEvents(request);
    request.send();
    unmount();

    expect(events).toEqual(["readystatechange", "abort", "loadend"]);
    expect(xhrMethods()).toEqual([open, nativeSend, abort]);

    jest.runAllTimers();
    expect(events).toHaveLength(3);
  });

  it("should keep the mock until the last of several instances unmounts", () => {
    const first = render(<MockServer />);
    const second = render(<MockServer />);
    first.unmount();

    const request = openRequest();
    request.send();
    expect(nativeSend).not.toHaveBeenCalled();

    second.unmount();
    expect(xhrMethods()).toEqual([open, nativeSend, abort]);
  });
});
