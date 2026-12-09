import type { SetupWorker } from "msw/browser";

// Requests Storybook makes on its own, which no story mocks
const STORYBOOK_REQUEST = /\.eot$|\.mdx$|sb-common-assets|__webpack_hmr|iframe.html|\/virtual:|\.stories\./;

/**
 * msw-storybook-addon's default setup passes msw 2's `onUnhandledRequest`, which msw 3 ignores, so every Storybook asset
 * and HMR request would log an unhandled request warning. Same setup with msw 3's `onUnhandledFrame`.
 */
export const setupMsw = async (): Promise<SetupWorker> => {
  const [{ isCommonAssetRequest }, { setupWorker }, { HttpNetworkFrame }] = await Promise.all([
    import("msw"),
    import("msw/browser"),
    import("msw/experimental"),
  ]);
  const worker = setupWorker();
  await worker.start({
    quiet: true,
    onUnhandledFrame({ frame, defaults }) {
      if (frame instanceof HttpNetworkFrame) {
        const { request } = frame.data;
        if (isCommonAssetRequest(request) || STORYBOOK_REQUEST.test(request.url)) return;
      }
      defaults.warn();
    },
  });
  return worker;
};
