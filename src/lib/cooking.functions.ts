import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";

import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const InputSchema = z.object({
  name: z.string().optional(),
  date: z.string(),
  cookingTime: z.string(),
  people: z.number().min(1).max(50),
  breakfast: z.string().optional(),
  lunch: z.string().optional(),
  dinner: z.string().optional(),
  dietaryRestrictions: z.string().optional(),
  allergies: z.string().optional(),
  dietType: z.enum(["vegetarian", "vegan", "non-vegetarian"]),
  cuisine: z.string().optional(),
  availableIngredients: z.string().optional(),
  budget: z.number().min(0),
  currency: z.string().default("USD"),
  skillLevel: z.enum(["beginner", "intermediate", "advanced"]),
  appliances: z.string().optional(),
  nutritionGoal: z.string().optional(),
});

const Meal = z.object({
  dish: z.string(),
  prepTime: z.string(),
  cookTime: z.string(),
  difficulty: z.string(),
  estimatedCost: z.number(),
  calories: z.number(),
  description: z.string(),
});

const ResultSchema = z.object({
  summary: z.string(),
  meal_plan: z.object({
    breakfast: Meal,
    lunch: Meal,
    dinner: Meal,
  }),
  todo_list: z.array(
    z.object({
      period: z.string(),
      task: z.string(),
      time: z.string(),
    }),
  ),
  grocery_list: z.array(
    z.object({
      item: z.string(),
      quantity: z.string(),
      unit: z.string(),
      estimatedPrice: z.number(),
      status: z.string(),
    }),
  ),
  substitutions: z.array(
    z.object({
      ingredient: z.string(),
      alternatives: z.array(z.string()),
      reason: z.string(),
    }),
  ),
  budget: z.object({
    user_budget: z.number(),
    estimated_cost: z.number(),
    currency: z.string(),
    status: z.string(),
    advice: z.string(),
  }),
  recommendations: z.array(z.string()),
});

export type CookingPlan = z.infer<typeof ResultSchema>;

export const generateCookingPlan = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const gateway = createLovableAiGatewayProvider(key);

    const prompt = `You are a smart cooking planner. Given the following user context, generate a complete cooking plan for the day.

User context:
${JSON.stringify(data, null, 2)}

Rules:
- Tailor meals to the dietType (${data.dietType}), allergies, dietary restrictions, and cuisine preference.
- Respect available cooking time and skill level (${data.skillLevel}).
- All costs in ${data.currency}. Compute estimated_cost as the sum of grocery_list "buy" items.
- Budget status: "Within Budget" if estimated_cost <= user_budget, "Slightly Over Budget" if within 15% over, else "Over Budget". If over, advice should suggest cheaper alternatives.
- todo_list should be chronological and optimized (minimize duplicate prep).
- Mark grocery items the user already has at home as status "available", others as "buy".
- Provide substitutions covering allergy-safe, dietary, and budget-friendly options.
- Keep recommendations actionable (meal prep, leftovers, batch cooking).`;

    const { experimental_output } = await generateText({
      model: gateway.chatModel("google/gemini-3-flash-preview"),
      experimental_output: Output.object({ schema: ResultSchema }),
      prompt,
    });

    return experimental_output;
  });