/** The file of a page could not be downloaded: no connection or a new version was deployed. */
export class PageLoadError extends Error {}

/** For `lazy` of a route: downloads the page, exported as default, only when it is opened. */
export function lazyPage(load) {
    return async () => {
        try {
            return { Component: (await load()).default };
        } catch (error) {
            throw new PageLoadError('The page could not be loaded', { cause: error });
        }
    };
}
