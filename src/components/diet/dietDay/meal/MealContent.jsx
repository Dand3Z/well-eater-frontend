import PropTypes from 'prop-types';
import {mealType} from "../../../../util/propTypes.js";
import classes from './MealContent.module.css';
import StatsHeader from "../StatsHeader.jsx";
import {categoryMapper, mealTypeMapper} from "../../../../util/nameMappers.js";
import {useState} from "react";
import EditFoodForm from "./EditFoodForm.jsx";
import {calculateMacro} from "../../../../util/food.js";
import DeleteFoodForm from "./DeleteFoodForm.jsx";
import AddFoodForm from "./AddFoodForm.jsx";
import {addFoodToMeal, changeFoodAmount, removeFoodFromMeal} from "../../../../api/diet.js";
import Icon from "../../../general/ImportIcons.jsx";

function MealContent( {...props } ) {
    const [mealData, setMealData] = useState(props.responseData);
    const [currentFood, setCurrentFood] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);
    const [showDeleteForm, setShowDeleteForm] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);

    const mondayDate = props.mondayDate;
    const dietDayId = props.dietDayId;
    const data = mealData;

    function handleEditClick(food) {
        setCurrentFood(food);
        setShowEditForm(true);
    }

    async function handleEditSubmit(mealFoodId, newAmount) {
        const newMealData = await changeFoodAmount(mealFoodId, newAmount);
        sortFoodsInMeal(newMealData);
        setMealData(newMealData);
        setShowEditForm(false);
    }

    function handleDeleteClick(food) {
        setCurrentFood(food);
        setShowDeleteForm(true);
    }

    async function handleDeleteSubmit(mealFoodId) {
        const newMealData = await removeFoodFromMeal(mealFoodId);
        sortFoodsInMeal(newMealData);
        setMealData(newMealData);
        setShowDeleteForm(false);
    }

    function handleAddClick() {
        setShowAddForm(true);
    }

    async function handleAddSubmit(mealId, foodId, amount) {
        const newMealData = await addFoodToMeal(mealId, foodId, amount);
        sortFoodsInMeal(newMealData);
        setMealData(newMealData);
        setShowAddForm(false);
    }

    return (
        <>
            <StatsHeader title="Statystyki dania" stats={data.stats}
                         backTo={`/diet/${mondayDate}/day/${dietDayId}`} backLabel="Wróć do dnia"/>
            <section className={classes.meal}>
                <div className={classes.mealHeader}>
                    <Icon className={'bigIcon'} type={'MEAL'} value={data.mealType} />
                    <h2>{mealTypeMapper(data.mealType)}</h2>
                </div>
                <ul className={classes.foods}>
                    {data.foods.map((food) => (
                        <li key={food.mealFoodId} className={classes.food}>
                            <div>
                                <h3>{food.name}</h3>
                                <p>Ilość: {food.amount} {food.unit.toLowerCase()}</p>
                            </div>
                            <p className={classes.category}>
                                {categoryMapper(food.category)}
                                {food.category !== 'OTHER' && <Icon className={'smallIcon'} type={'CATEGORY'} value={food.category}/>}
                            </p>
                            <div className={classes.macros}>
                                <p><span>Węglowodany</span> <span>{calculateMacro(food.macros.carbs, food.amount)} g</span></p>
                                <p><span>Tłuszcze</span> <span>{calculateMacro(food.macros.fats, food.amount)} g</span></p>
                                <p><span>Białka</span> <span>{calculateMacro(food.macros.proteins, food.amount)} g</span></p>
                                <p><span>Kcal</span> <span>{calculateMacro(food.macros.kcal, food.amount)}</span></p>
                            </div>
                            <div className={classes.foodActions}>
                                <button type="button" onClick={() => handleEditClick(food)}>Edytuj</button>
                                <button type="button" onClick={() => handleDeleteClick(food)}>Usuń</button>
                            </div>
                        </li>
                    ))}
                </ul>
                <button type="button" className={classes.add} onClick={handleAddClick}>+ Dodaj produkt</button>
            </section>
            {showEditForm && (
                <EditFoodForm
                    food={currentFood}
                    onSubmit={handleEditSubmit}
                    onCancel={() => setShowEditForm(false)}
                />
            )}
            {showDeleteForm && (
                <DeleteFoodForm
                    food={currentFood}
                    onSubmit={handleDeleteSubmit}
                    onCancel={() => setShowDeleteForm(false)}
                />
            )}
            {showAddForm && (
                <AddFoodForm
                    mealId={data.mealId}
                    onSubmit={handleAddSubmit}
                    onCancel={() => setShowAddForm(false)}
                />
            )}
        </>
    )
}

export default MealContent;

function sortFoodsInMeal(mealData) {
    mealData.foods.sort((a, b) => a.name.localeCompare(b.name));
}
MealContent.propTypes = {
    responseData: mealType.isRequired,
    mondayDate: PropTypes.string.isRequired,
    dietDayId: PropTypes.string.isRequired
};
