import PropTypes from 'prop-types';

export const macrosType = PropTypes.shape({
    carbs: PropTypes.number.isRequired,
    fats: PropTypes.number.isRequired,
    proteins: PropTypes.number.isRequired,
    kcal: PropTypes.number.isRequired,
});

export const productType = PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    unit: PropTypes.oneOf(['G', 'ML']).isRequired,
    macros: macrosType.isRequired,
});

export const productPageType = PropTypes.shape({
    content: PropTypes.arrayOf(productType).isRequired,
    first: PropTypes.bool.isRequired,
    last: PropTypes.bool.isRequired,
});

export const mealFoodType = PropTypes.shape({
    mealFoodId: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    unit: PropTypes.oneOf(['G', 'ML']).isRequired,
    category: PropTypes.string.isRequired,
    macros: macrosType.isRequired,
});

export const mealType = PropTypes.shape({
    mealId: PropTypes.number.isRequired,
    mealType: PropTypes.string.isRequired,
    stats: macrosType.isRequired,
    foods: PropTypes.arrayOf(mealFoodType),
});

export const dietDayType = PropTypes.shape({
    dietDayId: PropTypes.number.isRequired,
    stats: PropTypes.shape({ stats: macrosType.isRequired }).isRequired,
    meals: PropTypes.arrayOf(mealType),
});
