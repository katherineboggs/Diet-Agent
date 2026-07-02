export interface FoodSearchResult {
  fdcId: number;
  description: string;
  brandName?: string;
  servingDescription: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

const NUTRIENT_IDS = {
  ENERGY_KCAL: 1008,
  PROTEIN: 1003,
  CARBS: 1005,
  FAT: 1004,
};

interface FdcNutrient {
  nutrientId: number;
  value: number;
}

interface FdcFood {
  fdcId: number;
  description: string;
  brandName?: string;
  brandOwner?: string;
  dataType: string;
  servingSize?: number;
  servingSizeUnit?: string;
  householdServingFullText?: string;
  foodNutrients: FdcNutrient[];
  labelNutrients?: {
    calories?: { value: number };
    protein?: { value: number };
    carbohydrates?: { value: number };
    fat?: { value: number };
  };
}

function extractFromFoodNutrients(nutrients: FdcNutrient[]) {
  const find = (id: number) => nutrients.find((n) => n.nutrientId === id)?.value ?? 0;
  return {
    calories: find(NUTRIENT_IDS.ENERGY_KCAL),
    proteinG: find(NUTRIENT_IDS.PROTEIN),
    carbsG: find(NUTRIENT_IDS.CARBS),
    fatG: find(NUTRIENT_IDS.FAT),
  };
}

export async function searchFoods(query: string): Promise<FoodSearchResult[]> {
  const apiKey = process.env.FDC_API_KEY || "DEMO_KEY";
  const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  url.searchParams.set("query", query);
  url.searchParams.set("pageSize", "10");
  url.searchParams.set("api_key", apiKey);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`FoodData Central request failed: ${res.status}`);
  }
  const data = (await res.json()) as { foods?: FdcFood[] };
  const foods = data.foods ?? [];

  return foods.map((food) => {
    if (food.dataType === "Branded" && food.labelNutrients) {
      const serving = food.householdServingFullText
        ? food.householdServingFullText
        : food.servingSize && food.servingSizeUnit
          ? `${food.servingSize}${food.servingSizeUnit}`
          : "1 serving";
      return {
        fdcId: food.fdcId,
        description: food.description,
        brandName: food.brandName || food.brandOwner,
        servingDescription: serving,
        calories: Math.round(food.labelNutrients.calories?.value ?? 0),
        proteinG: Math.round((food.labelNutrients.protein?.value ?? 0) * 10) / 10,
        carbsG: Math.round((food.labelNutrients.carbohydrates?.value ?? 0) * 10) / 10,
        fatG: Math.round((food.labelNutrients.fat?.value ?? 0) * 10) / 10,
      };
    }

    const per100g = extractFromFoodNutrients(food.foodNutrients || []);
    return {
      fdcId: food.fdcId,
      description: food.description,
      brandName: food.brandName,
      servingDescription: "per 100g",
      calories: Math.round(per100g.calories),
      proteinG: Math.round(per100g.proteinG * 10) / 10,
      carbsG: Math.round(per100g.carbsG * 10) / 10,
      fatG: Math.round(per100g.fatG * 10) / 10,
    };
  });
}
