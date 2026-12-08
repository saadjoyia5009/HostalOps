import { resolveMealPhoto } from './mealImages'

const meal = (dish: string, mealType: 'breakfast' | 'lunch' | 'dinner') => ({
  dish,
  items: [dish],
  calories: 500,
  veg: false,
  photo: resolveMealPhoto(dish, mealType),
})

const week = (rows: [string, string, string][]) =>
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => ({
    day,
    breakfast: meal(rows[index][0], 'breakfast'),
    lunch: meal(rows[index][1], 'lunch'),
    dinner: meal(rows[index][2], 'dinner'),
  }))

export const defaultMessPlans = [
  {
    slug: 'standard',
    name: 'Standard',
    monthlyFee: 5200,
    days: week([
      ['Aloo Paratha + Chai', 'Daal Chana + Roti + Salad', 'Chicken Curry + Roti'],
      ['Boiled Egg + Paratha + Chai', 'Aloo Palak + Roti + Raita', 'Vegetable Pulao + Raita'],
      ['Chana + Paratha + Chai', 'Daal Mash + Roti', 'Aloo Keema + Roti'],
      ['Omelette + Paratha + Chai', 'Seasonal Sabzi + Roti', 'Chicken Biryani + Raita'],
      ['Halwa Puri + Chana + Chai', 'Daal Maash + Rice', 'Mix Sabzi + Roti'],
      ['Aloo Paratha + Chai', 'Chana Daal + Roti', 'Chicken Shorba + Roti'],
      ['Anda Paratha + Chai', 'Vegetable Pulao + Raita', 'Daal Fry + Roti + Salad'],
    ]),
  },
  {
    slug: 'premium',
    name: 'Premium',
    monthlyFee: 6000,
    days: week([
      ['Cheese Omelette + Paratha + Chai', 'Chicken Pulao + Raita', 'Daal Makhni + Roti'],
      ['Chana + Aloo Paratha + Chai', 'Chicken Karahi + Roti', 'Vegetable Fried Rice + Shami Kebab'],
      ['Boiled Eggs + Paratha + Chai', 'Beef/Chicken Keema + Roti', 'Chana Pulao + Raita'],
      ['French Toast + Chai', 'Chicken Biryani + Raita', 'Palak Paneer + Roti'],
      ['Chicken Cheese Roll', 'Daal Chawal + Kachumber', 'Chicken White Karahi + Roti'],
      ['Omelette + Cheese Paratha + Chai', 'Chicken Jalfrezi + Rice', 'Aloo Gosht + Roti'],
      ['Poori + Chana + Chai', 'Chicken Pulao + Raita', 'Mix Vegetable + Shami Kebab + Roti'],
    ]),
  },
  {
    slug: 'deluxe',
    name: 'Deluxe',
    monthlyFee: 7000,
    days: week([
      ['Cheese Omelette + Paratha + Fresh Juice', 'Chicken Handi + Roti + Salad', 'Beef Pulao + Raita'],
      ['French Toast + Boiled Eggs + Chai', 'Chicken Malai Boti + Rice', 'Shahi Daal + Roti + Salad'],
      ['Chicken Sandwich + Chai', 'Beef Keema + Paratha', 'Chicken Fried Rice + Manchurian'],
      ['Cheese Paratha + Omelette + Chai', 'Fish Masala + Rice', 'Chicken White Handi + Roti'],
      ['Waffles + Scrambled Eggs', 'Chicken Peshawari Karahi + Naan', 'BBQ Chicken Tikka + Naan'],
      ['Pancakes + Omelette + Juice', 'Beef Kofta Curry + Roti', 'Chicken Chow Mein'],
      ['Special Breakfast Platter + Chai', 'Chicken Achari Handi + Naan', 'Mutton/Beef Pulao + Raita'],
    ]),
  },
]
