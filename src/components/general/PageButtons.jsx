import PropTypes from 'prop-types';
import classes from './PageButtons.module.css';

/** Buttons for the previous and the next page of a list; hidden where there is nothing more. */
function PageButtons({ isFirstPage, isLastPage, onPrevious, onNext }) {
    if (isFirstPage && isLastPage) {
        return null;
    }
    return (
        <div className={classes.buttons}>
            {!isFirstPage && <button type="button" aria-label="Poprzednia strona" onClick={onPrevious}>&larr;</button>}
            {!isLastPage && <button type="button" aria-label="Następna strona" className={classes.next} onClick={onNext}>&rarr;</button>}
        </div>
    );
}

export default PageButtons;
PageButtons.propTypes = {
    isFirstPage: PropTypes.bool.isRequired,
    isLastPage: PropTypes.bool.isRequired,
    onPrevious: PropTypes.func.isRequired,
    onNext: PropTypes.func.isRequired
};
