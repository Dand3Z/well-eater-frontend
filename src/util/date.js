// Dates travel as 'YYYY-MM-DD' and mean calendar days, so they are never read as UTC:
// west of Greenwich `new Date('2026-12-28')` is still the 27th.

/** Local midnight of the given day, or null when the text is not an existing date. */
export function parseDate(text) {
    const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text ?? '') ?? [];
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return year && formatDate(date, 'YYYY-MM-DD') === text ? date : null;
}

export function formatDate(date, format='DD.MM.YYYY')  {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    switch (format) {
        case 'DD.MM.YYYY':
            return `${day}.${month}.${year}`;
        case 'YYYY-MM-DD':
            return `${year}-${month}-${day}`;
    }
}

/** Monday of the week with the given day; of the current week when the day is missing or invalid. */
export function calculateCurrentMonday(text) {
    const date = parseDate(text) ?? new Date();
    date.setDate(date.getDate() - (date.getDay() || 7) + 1);
    return formatDate(date, 'YYYY-MM-DD');
}

export function calculateDate(text, move) {
    const date = parseDate(text);
    date.setDate(date.getDate() + move);
    return formatDate(date, 'YYYY-MM-DD');
}

export function calculateCurrentSunday(currentMonday) {
    return calculateDate(currentMonday, 6);
}
