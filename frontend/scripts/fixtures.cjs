const id = (n) => String(n).padStart(24, '0');
function fixtures() {
  return {
    customers: [
      {
        _id: id(1),
        name: 'Alex Morgan',
        email: 'alex@example.test',
        phone: '555 0101',
        age: 28,
        gender: 'Other',
        subscription: 'Monthly',
        startDate: '2026-10-01',
        endDate: '2026-11-01',
        goal: 'Maintenance',
        height: 175,
        weight: 70,
        emergencyContact: { name: 'Jordan', phone: '555 0102' },
        medicalConditions: 'None',
        dietPreference: 'Veg',
      },
    ],
    nutrition: [
      {
        _id: id(2),
        foodItem: 'Rolled oats',
        servingSize: '100 g',
        protein: 13,
        carbs: 68,
        fats: 7,
        calories: 379,
        fiber: 10,
        sugar: 1,
        foodType: 'Veg',
        category: 'Grains',
        dietaryRestrictions: ['Vegetarian'],
        micronutrients: { calcium: 52, iron: 4.3 },
      },
    ],
    dietcategory: [
      { _id: id(3), name: 'Maintenance', description: 'Balanced everyday meals.' },
      { _id: id(4), name: 'Weight Gain', description: 'Meals for a considered gain plan.' },
      { _id: id(5), name: 'Weight Loss', description: 'Meals for a considered loss plan.' },
    ],
    diets: [
      {
        _id: id(6),
        foodItem: 'Morning oats',
        mealType: 'Breakfast',
        servingSize: '1 bowl',
        protein: 24,
        carbs: 50,
        fats: 8,
        calories: 370,
        fiber: 7,
        notes: 'With yogurt and berries.',
        category: id(3),
      },
      {
        _id: id(7),
        foodItem: 'Lentil bowl',
        mealType: 'Lunch',
        servingSize: '1 bowl',
        protein: 28,
        carbs: 60,
        fats: 10,
        calories: 440,
        fiber: 9,
        category: id(4),
      },
    ],
  };
}
module.exports = { fixtures, id };
