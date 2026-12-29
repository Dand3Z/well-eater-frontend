import PropTypes from 'prop-types';
import {productPageType} from "../../util/propTypes.js";
import {useProductPages} from "../../util/useProductPages.js";
import ToDeleteForm from "./ToDeleteForm.jsx";
import FindAndEditForm from "./FindAndEditForm.jsx";

function AdminView({ initData, loadPageFunc }) {
    const pages = useProductPages(initData, loadPageFunc);

    return (
        <>
            <h1>Panel administratora</h1>
            <ToDeleteForm pages={pages} />
            <FindAndEditForm onSaved={pages.refresh} />
        </>
    )
}

export default AdminView;
AdminView.propTypes = {
    initData: productPageType.isRequired,
    loadPageFunc: PropTypes.func.isRequired
};
