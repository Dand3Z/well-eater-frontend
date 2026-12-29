import {useProductSearch} from "../../util/useProductSearch.js";
import classes from "./ProductsView.module.css";
import {useState} from "react";
import ProductResults from "../general/ProductResults.jsx";

function ProductsView() {
    const search = useProductSearch(6);
    const [selectedFood, setSelectedFood] = useState(null);

    const handleSelectFood = (food) => {
        setSelectedFood(food);
        search.clear();
    };

    return (
        <section className={classes.catalogue}>
            <h1>Sprawdź czy mamy szukany przez Ciebie produkt w naszej bazie</h1>
            <input
                type="text"
                aria-label="Nazwa produktu"
                maxLength={60}
                value={search.text}
                onChange={(e) => search.changeText(e.target.value)}
                placeholder="Wpisz co najmniej 3 znaki..."
            />
            <ProductResults search={search} onSelect={handleSelectFood}
                            notFoundText="Niestety nie znaleźliśmy szukanego przez Ciebie produktu. Może chciałbyś go sam dodać? Możesz to zrobić z poziomu sekcji Moje Produkty widocznej po zalogowaniu :)"/>
            {selectedFood && (
                <div className={classes.selected}>
                    <h2>Wybrano: {selectedFood.name}</h2>
                    <p>Wartości referencyjne dla 100 {selectedFood.unit.toLowerCase()}</p>
                    <div className={classes.macros}>
                        <div><p>Węglowodany</p><p>{selectedFood.macros.carbs}</p></div>
                        <div><p>Tłuszcze</p><p>{selectedFood.macros.fats}</p></div>
                        <div><p>Białka</p><p>{selectedFood.macros.proteins}</p></div>
                        <div><p>Kcal</p><p>{selectedFood.macros.kcal}</p></div>
                    </div>
                </div>
            )}
        </section>
    )
}

export default ProductsView;
