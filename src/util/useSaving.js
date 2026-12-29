import {useRef, useState} from "react";
import {ApiError} from "./http.js";

/**
 * Runs `save` once, no matter how many times it is started. After a failure it returns the ApiError
 * and can be started again; after a success it stays locked, because the form closes.
 */
export function useSaving(save) {
    const inProgress = useRef(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);

    async function start(...args) {
        if (inProgress.current) {
            return;
        }
        inProgress.current = true;
        setIsSaving(true);
        setError(null);
        try {
            await save(...args);
        } catch (failure) {
            inProgress.current = false;
            setIsSaving(false);
            if (!(failure instanceof ApiError)) {
                // A mistake in the code; the browser reports it.
                throw failure;
            }
            setError(failure);
        }
    }

    return [start, isSaving, error];
}
