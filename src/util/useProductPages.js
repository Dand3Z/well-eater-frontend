import {useEffect, useState} from "react";

/** List of products that starts with a page from the route loader and loads the next ones itself. */
export function useProductPages(initData, loadPageFunc) {
    const [request, setRequest] = useState(null);
    const [shown, setShown] = useState({page: 0, data: initData, error: null});

    useEffect(() => {
        if (request === null) {
            return;
        }
        let active = true;
        loadPageFunc(request.page)
            .then((data) => {
                if (!active) return;
                if (data.content.length === 0 && request.page > 0) {
                    // The last product of the page was removed.
                    setRequest({page: request.page - 1});
                } else {
                    setShown({page: request.page, data, error: null});
                }
            })
            .catch((error) => {
                if (active) setShown((previous) => ({...previous, error}));
            });
        return () => { active = false; };
    }, [request, loadPageFunc]);

    function move(change) {
        setRequest((previous) => {
            // After a failure the older page is still shown, so moving starts from it.
            const page = previous === null || shown.error ? shown.page : previous.page;
            return {page: Math.max(0, page + change)};
        });
        setShown((previous) => ({...previous, error: null}));
    }

    return {
        products: shown.data.content,
        isFirstPage: shown.data.first,
        isLastPage: shown.data.last,
        error: shown.error,
        previousPage: () => move(-1),
        nextPage: () => move(1),
        refresh: () => move(0),
    };
}
