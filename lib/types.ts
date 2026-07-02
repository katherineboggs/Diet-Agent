export interface Macros {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface UserGoal extends Macros {
  updatedAt: string;
}

export interface LoggedMeal extends Macros {
  id: number;
  name: string;
  source: "manual" | "photo";
  loggedDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface RestaurantItem extends Macros {
  id: number;
  restaurant: string;
  itemName: string;
  doordashSearchUrl: string;
}

export interface RemainingMacros extends Macros {
  caloriesGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
}
