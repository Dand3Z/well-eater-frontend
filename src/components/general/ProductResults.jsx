import PropTypes from 'prop-types';
import {productType} from "../../util/propTypes.js";
import classes from './ProductResults.module.css';
import PageButtons from "./PageButtons.jsx";

/** Everything below the search field: results of `useProductSearch`, their pages and messages. */
function ProductResults({ search, onSelect, notFoundText }) {
    return (
        <>
            {search.notFound && <p className={classes.message}>{notFoundText}</p>}
            {search.error && <p className={classes.message} role="alert">{search.error}</p>}
            {search.products.length > 0 && (
                <div>
                    <ul className={classes.results}>
                        {search.products.map((product) => (
                            <li key={product.id}>
                                <button type="button" onClick={() => onSelect(product)}>{product.name}</button>
                            </li>
                        ))}
                    </ul>
                    <PageButtons isFirstPage={search.isFirstPage} isLastPage={search.isLastPage}
                                 onPrevious={() => search.changePage(-1)} onNext={() => search.changePage(1)}/>
                </div>
            )}
        </>
    );
}

export default ProductResults;
ProductResults.propTypes = {
    search: PropTypes.shape({
        products: PropTypes.arrayOf(productType).isRequired,
        isFirstPage: PropTypes.bool.isRequired,
        isLastPage: PropTypes.bool.isRequired,
        notFound: PropTypes.bool.isRequired,
        error: PropTypes.string,
        changePage: PropTypes.func.isRequired,
    }).isRequired,
    onSelect: PropTypes.func.isRequired,
    notFoundText: PropTypes.string.isRequired
};
