import PropTypes from 'prop-types';
import classes from './HomeContent.module.css';

const FEATURES = [
    {
        title: 'Zarządzaj swoją dietą w ramach wygodnego interfejsu podzielonego na tygodnie',
        image: '/week_days_view.png', width: 1280, height: 828, alt: 'Widok tygodnia: siedem kart dni z sumą kalorii i makroskładników',
    },
    {
        title: 'Dodawaj, edytuj i usuwaj produkty w ramach posiłków',
        image: '/meal_view.png', width: 677, height: 736, alt: 'Widok śniadania: lista produktów z ilością i wartościami odżywczymi',
    },
    {
        title: 'Dodawaj własne produkty',
        image: '/new_product_view.png', width: 521, height: 581, alt: 'Formularz nowego produktu',
    },
    {
        title: 'Podglądaj na bieżąco statystyki posiłku, dnia i tygodnia',
        image: '/week_stats_view.png', width: 882, height: 532, alt: 'Statystyki tygodnia: wykres kołowy i średnie wartości',
    },
];

function HomeContent({ heading }) {
    return (
        <div className={classes.content}>
            <h1>{heading}</h1>
            <ul className={classes.list}>
                {FEATURES.map(({title, image, alt, width, height}) => (
                    <li key={image}>
                        <h2 className={classes.feature}>{title}</h2>
                        <img className={classes.image} src={image} alt={alt} width={width} height={height}/>
                    </li>
                ))}
            </ul>
            <p className={classes.feature}>I wiele więcej...</p>
            <p className={classes.summary}>Zapanuj nad swoją dietą!</p>
        </div>
    )
}

export default HomeContent;
HomeContent.propTypes = {
    heading: PropTypes.string.isRequired
};
