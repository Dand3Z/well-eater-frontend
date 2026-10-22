export const yogurt = {
  id: 12,
  name: 'Jogurt naturalny',
  category: 'MILK',
  type: 'SIMPLE_PRODUCT',
  unit: 'G',
  macros: { kcal: 60, proteins: 4, fats: 2, carbs: 6 },
};

export const yogurtPage = {
  content: [yogurt],
  first: true,
  last: true,
  number: 0,
  size: 6,
  totalElements: 1,
  totalPages: 1,
};
