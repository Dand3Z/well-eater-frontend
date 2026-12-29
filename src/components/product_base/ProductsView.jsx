import {useProductSearch} from "../../util/useProductSearch.js";
import classes from "./ProductsView.module.css";
import {useState} from "react";
import {Form} from "react-router-dom";

function ProductsView() {
    const search = useProductSearch(6);
    const [selectedFood, setSelectedFood] = useState(null);

    const handleSelectFood = (food) => {
        setSelectedFood(food);
        search.clear();
    };

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>Sprawdź czy mamy szukany przez Ciebie produkt w naszej bazie</h4>
            <Form onSubmit={(e) => e.preventDefault()} className={classes.form}>
                <input
                    type="text"
                    aria-label="Nazwa produktu"
                    maxLength={60}
                    value={search.text}
                    onChange={(e) => search.changeText(e.target.value)}
                    placeholder="Wpisz co najmniej 3 znaki..."
                />
                {search.notFound && (
                    <h6>Niestety nie znaleźliśmy szukanego przez Ciebie produktu. Może chciałbyś go sam dodać? Możesz to zrobić z poziomu sekcji Moje Produkty widocznej po zalogowaniu :)</h6>
                )}
                {search.error && <h6 role="alert">{search.error}</h6>}
                {search.products.length > 0 && (
                    <>
                        <ul className={classes.searchResults}>
                            {search.products.map((food) => (
                                <li key={food.id}>
                                    <button type="button" onClick={() => handleSelectFood(food)}>{food.name}</button>
                                </li>
                            ))}
                        </ul>
                        <div className={classes.buttons}>
                            {!search.isFirstPage && (<button className={`${classes.actionBtn} ${classes.prevBtn}`} type={"button"}
                                                      onClick={() => search.changePage(-1)}>&larr;</button>)}
                            {!search.isLastPage && (<button className={`${classes.actionBtn} ${classes.nextBtn}`} type={"button"}
                                                     onClick={() => search.changePage(1)}>&rarr;</button>)}
                        </div>
                    </>
                )}
                {selectedFood && (
                    <div className={classes.selectedFood}>
                        <div className={classes.name}>
                            <p>Wybrano: {selectedFood.name}</p>
                        </div>
                        <div className={classes.stats}>
                            <p className={classes.formLabel}>Wartości referencyjne dla 100 {selectedFood.unit.toLowerCase()}</p>
                            <div className={classes.statsValues}>
                                <div className={classes.macro}>
                                    <p>Węglowodany</p>
                                    <p>{selectedFood.macros.carbs}</p>
                                </div>
                                <div className={classes.macro}>
                                    <p>Tłuszcze</p>
                                    <p>{selectedFood.macros.fats}</p>
                                </div>
                                <div className={classes.macro}>
                                    <p>Białka</p>
                                    <p>{selectedFood.macros.proteins}</p>
                                </div>
                                <div className={classes.macro}>
                                    <p>Kcal</p>
                                    <p>{selectedFood.macros.kcal}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Form>
        </div>
    )
}

export default ProductsView;
