-- Resets the disposable E2E database to a known state.
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE meal_foods;
TRUNCATE meals;
TRUNCATE diet_days;
TRUNCATE foods;
TRUNCATE macronutrients;
TRUNCATE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO macronutrients (id, kcal, proteins, fats, carbs) VALUES
    (1, 61, 4.3, 2, 6.2),
    (2, 73, 3.6, 3.1, 7.9),
    (3, 250, 8, 1.4, 49);
INSERT INTO foods (id, name, category, type, unit, added_by, macronutrients_id) VALUES
    (1, 'Jogurt naturalny', 'MILK', 'SIMPLE_PRODUCT', 'G', 'system', 1),
    (2, 'Jogurt żurawinowy', 'MILK', 'SIMPLE_PRODUCT', 'G', 'system', 2),
    (3, 'Chleb żytni', 'BREAD', 'SIMPLE_PRODUCT', 'G', 'system', 3);
