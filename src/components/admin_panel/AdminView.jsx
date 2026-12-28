import PropTypes from 'prop-types';
import {productPageType} from "../../util/propTypes.js";
import ToDeleteForm from "./ToDeleteForm.jsx";
import FindAndEditForm from "./FindAndEditForm.jsx";

function AdminView({ initData, loadPageFunc }) {

    return (
        <>
            <ToDeleteForm
                initData={initData}
                loadPageFunc={loadPageFunc} />
            <FindAndEditForm />
        </>
    )
}

export default AdminView;
AdminView.propTypes = {
    initData: productPageType.isRequired,
    loadPageFunc: PropTypes.func.isRequired
};
