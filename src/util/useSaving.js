import {useRef, useState} from "react";

/**
 * Runs `save` once, no matter how many times it is started. After a failure it can be started again;
 * after a success it stays locked, because the form closes or the page reloads.
 */
export function useSaving(save) {
    const inProgress = useRef(false);
    const [isSaving, setIsSaving] = useState(false);

    async function start(...args) {
        if (inProgress.current) {
            return;
        }
        inProgress.current = true;
        setIsSaving(true);
        try {
            await save(...args);
        } catch (error) {
            console.error(error);
            inProgress.current = false;
            setIsSaving(false);
        }
    }

    return [start, isSaving];
}
