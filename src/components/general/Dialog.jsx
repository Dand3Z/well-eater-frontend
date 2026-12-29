import PropTypes from 'prop-types';
import {useId, useLayoutEffect, useRef} from "react";
import classes from './Dialog.module.css';

/**
 * Modal window that is open as long as it is rendered. The browser keeps the focus inside and gives it
 * back to the previous element at the end. An element with `data-autofocus` receives the focus first.
 * `fullScreen` matters only on a phone: fields stay above the keyboard and buttons near the thumb.
 * Escape calls `onClose`, unless the dialog is `locked`, for example while saving.
 */
function Dialog({ title, onClose, locked = false, fullScreen = false, children }) {
    const ref = useRef(null);
    const titleId = useId();

    useLayoutEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        dialog.querySelector('[data-autofocus]')?.focus();
        // Closing before the element is removed returns the focus.
        return () => dialog.close();
    }, []);

    function handleCancel(event) {
        event.preventDefault();
        if (!locked) {
            onClose();
        }
    }

    function handleClose() {
        // Browsers may close the dialog after a repeated Escape without asking.
        if (ref.current.open) {
            return;
        }
        if (locked) {
            ref.current.showModal();
        } else {
            onClose();
        }
    }

    return (
        <dialog ref={ref} className={`${classes.dialog} ${fullScreen ? classes.fullScreen : ''}`} aria-labelledby={titleId}
                onCancel={handleCancel} onClose={handleClose}>
            <h2 id={titleId} className={classes.title}>{title}</h2>
            {children}
        </dialog>
    );
}

export default Dialog;
Dialog.propTypes = {
    title: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    locked: PropTypes.bool,
    fullScreen: PropTypes.bool,
    children: PropTypes.node.isRequired
};
