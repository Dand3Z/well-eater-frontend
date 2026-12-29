import {useEffect, useState} from "react";
import {searchProducts} from "../api/products.js";

const MIN_LENGTH = 3;
const DELAY = 300;
const EMPTY_QUERY = {text: "", page: 0, delay: 0};
const NO_RESULT = {query: null, products: [], first: true, last: true, error: null};

/** Searches after the user stops writing; every new query cancels the previous one. */
export function useProductSearch(pageSize) {
    const [query, setQuery] = useState(EMPTY_QUERY);
    const [result, setResult] = useState(NO_RESULT);
    const searchedText = query.text.trim();
    const isLongEnough = searchedText.length >= MIN_LENGTH;
    const isLoaded = result.query === query;

    useEffect(() => {
        if (!isLongEnough) {
            setResult(NO_RESULT);
            return;
        }
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const {content, first, last} = await searchProducts(searchedText, query.page, pageSize, controller.signal);
                if (!controller.signal.aborted) {
                    setResult({query, products: content, first, last, error: null});
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setResult({...NO_RESULT, query, error: error.message});
                }
            }
        }, query.delay);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, searchedText, isLongEnough, pageSize]);

    return {
        text: query.text,
        changeText: (text) => setQuery({text, page: 0, delay: DELAY}),
        clear: () => setQuery(EMPTY_QUERY),
        // Older results stay visible until the new ones arrive, so the list does not blink.
        products: isLongEnough ? result.products : [],
        isFirstPage: result.first,
        isLastPage: result.last,
        changePage: (move) => {
            if (isLoaded) {
                setQuery({...query, page: query.page + move, delay: 0});
            }
        },
        notFound: isLoaded && !result.error && result.products.length === 0,
        error: isLoaded ? result.error : null,
    };
}
