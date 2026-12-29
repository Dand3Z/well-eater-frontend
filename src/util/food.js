export function calculateMacro(macroValue, amount) {
    const value = macroValue * amount / 100.00;
    return roundResult(value);
}

/** All four values of the given amount. */
export function calculateMacros(macros, amount) {
    return {
        carbs: calculateMacro(macros.carbs, amount),
        fats: calculateMacro(macros.fats, amount),
        proteins: calculateMacro(macros.proteins, amount),
        kcal: calculateMacro(macros.kcal, amount),
    };
}

function roundResult(value) {
    return Math.round(value * 100) / 100.0;
}

export function calculateMean(values) {
    const divider = values.length;
    let result = 0.0;
    values.map(value => result += value);
    return roundResult(result / divider);
}