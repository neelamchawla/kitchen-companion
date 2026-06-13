import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ChefHat,
  Coffee,
  UtensilsCrossed,
  Soup,
  ShoppingBasket,
  Wallet,
  Lightbulb,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Replace,
  ListChecks,
} from "lucide-react";
import { generateCookingPlan, type CookingPlan } from "@/lib/cooking.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chef AI — Daily Cooking Planner" },
      { name: "description", content: "AI-powered cooking to-do list: personalized meals, grocery list, substitutions, and budget analysis for your day." },
      { property: "og:title", content: "Chef AI — Daily Cooking Planner" },
      { property: "og:description", content: "Generate a personalized cooking plan tailored to your schedule, preferences, and budget." },
    ],
  }),
  component: Index,
});

function Index() {
  const fn = useServerFn(generateCookingPlan);
  const [form, setForm] = useState({
    name: "",
    date: new Date().toISOString().slice(0, 10),
    cookingTime: "60 minutes",
    people: 2,
    breakfast: "",
    lunch: "",
    dinner: "",
    dietaryRestrictions: "",
    allergies: "",
    dietType: "non-vegetarian" as "vegetarian" | "vegan" | "non-vegetarian",
    cuisine: "",
    availableIngredients: "",
    budget: 25,
    currency: "USD",
    skillLevel: "intermediate" as "beginner" | "intermediate" | "advanced",
    appliances: "",
    nutritionGoal: "",
  });
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const mutation = useMutation({
    mutationFn: (data: typeof form) => fn({ data }),
    onError: (e: Error) => toast.error(e.message || "Failed to generate plan"),
    onSuccess: () => setChecked({}),
  });

  const plan = mutation.data as CookingPlan | undefined;

  const update = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
            <ChefHat className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold leading-tight">Chef AI</h1>
            <p className="text-xs text-muted-foreground">Your daily cooking planner</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-[380px_1fr] gap-8">
        <section>
          <Card>
            <CardHeader>
              <CardTitle>Plan your day</CardTitle>
              <CardDescription>Tell us about your day and preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name (optional)">
                  <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Alex" />
                </Field>
                <Field label="Date">
                  <Input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} />
                </Field>
                <Field label="Cooking time">
                  <Input value={form.cookingTime} onChange={(e) => update("cookingTime", e.target.value)} placeholder="60 minutes" />
                </Field>
                <Field label="People">
                  <Input type="number" min={1} value={form.people} onChange={(e) => update("people", Number(e.target.value) || 1)} />
                </Field>
              </div>

              <Field label="Breakfast preference">
                <Input value={form.breakfast} onChange={(e) => update("breakfast", e.target.value)} placeholder="Quick, high-protein" />
              </Field>
              <Field label="Lunch preference">
                <Input value={form.lunch} onChange={(e) => update("lunch", e.target.value)} placeholder="Light salad or wrap" />
              </Field>
              <Field label="Dinner preference">
                <Input value={form.dinner} onChange={(e) => update("dinner", e.target.value)} placeholder="Comfort food" />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Diet type">
                  <Select value={form.dietType} onValueChange={(v) => update("dietType", v as typeof form.dietType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vegetarian">Vegetarian</SelectItem>
                      <SelectItem value="vegan">Vegan</SelectItem>
                      <SelectItem value="non-vegetarian">Non-vegetarian</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Skill level">
                  <Select value={form.skillLevel} onValueChange={(v) => update("skillLevel", v as typeof form.skillLevel)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <Field label="Cuisine preference">
                <Input value={form.cuisine} onChange={(e) => update("cuisine", e.target.value)} placeholder="Italian, Indian, Mediterranean…" />
              </Field>
              <Field label="Dietary restrictions">
                <Input value={form.dietaryRestrictions} onChange={(e) => update("dietaryRestrictions", e.target.value)} placeholder="Gluten-free, low-carb…" />
              </Field>
              <Field label="Allergies">
                <Input value={form.allergies} onChange={(e) => update("allergies", e.target.value)} placeholder="Peanuts, shellfish…" />
              </Field>
              <Field label="Ingredients already at home">
                <Textarea rows={2} value={form.availableIngredients} onChange={(e) => update("availableIngredients", e.target.value)} placeholder="Rice, onions, eggs, tomatoes" />
              </Field>
              <Field label="Appliances available">
                <Input value={form.appliances} onChange={(e) => update("appliances", e.target.value)} placeholder="Oven, blender, air fryer" />
              </Field>
              <div className="grid grid-cols-[1fr_90px] gap-3">
                <Field label="Budget for the day">
                  <Input type="number" min={0} value={form.budget} onChange={(e) => update("budget", Number(e.target.value) || 0)} />
                </Field>
                <Field label="Currency">
                  <Input value={form.currency} onChange={(e) => update("currency", e.target.value.toUpperCase().slice(0, 4))} />
                </Field>
              </div>
              <Field label="Calories / nutrition goal (optional)">
                <Input value={form.nutritionGoal} onChange={(e) => update("nutritionGoal", e.target.value)} placeholder="~2000 kcal, high protein" />
              </Field>

              <Button
                className="w-full"
                size="lg"
                onClick={() => mutation.mutate(form)}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? (
                  <><Loader2 className="size-4 animate-spin" /> Generating plan…</>
                ) : (
                  <><ChefHat className="size-4" /> Generate cooking plan</>
                )}
              </Button>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-6">
          {!plan && !mutation.isPending && <EmptyState />}
          {mutation.isPending && <LoadingState />}
          {plan && (
            <>
              <Card className="border-primary/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><ChefHat className="size-5 text-primary" /> AI Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">{plan.summary}</p>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-3 gap-4">
                <MealCard icon={<Coffee className="size-5" />} title="Breakfast" meal={plan.meal_plan.breakfast} currency={plan.budget.currency} />
                <MealCard icon={<UtensilsCrossed className="size-5" />} title="Lunch" meal={plan.meal_plan.lunch} currency={plan.budget.currency} />
                <MealCard icon={<Soup className="size-5" />} title="Dinner" meal={plan.meal_plan.dinner} currency={plan.budget.currency} />
              </div>

              <BudgetCard budget={plan.budget} />

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><ListChecks className="size-5 text-primary" /> Cooking To-Do</CardTitle>
                  <CardDescription>
                    {Object.values(checked).filter(Boolean).length} / {plan.todo_list.length} done
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={(Object.values(checked).filter(Boolean).length / Math.max(1, plan.todo_list.length)) * 100} />
                  {(["Morning", "Afternoon", "Evening"] as const).map((period) => {
                    const items = plan.todo_list.map((t, i) => ({ ...t, i })).filter((t) => t.period === period);
                    if (!items.length) return null;
                    return (
                      <div key={period}>
                        <h4 className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{period}</h4>
                        <ul className="space-y-2">
                          {items.map((t) => (
                            <li key={t.i} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/60 transition">
                              <Checkbox
                                checked={!!checked[t.i]}
                                onCheckedChange={(v) => setChecked((c) => ({ ...c, [t.i]: !!v }))}
                                className="mt-0.5"
                              />
                              <div className="flex-1">
                                <p className={`text-sm ${checked[t.i] ? "line-through text-muted-foreground" : ""}`}>{t.task}</p>
                                <p className="text-xs text-muted-foreground">{t.time}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              <GroceryCard items={plan.grocery_list} currency={plan.budget.currency} />

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Replace className="size-5 text-primary" /> Ingredient Substitutions</CardTitle>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-3">
                  {plan.substitutions.map((s, i) => (
                    <div key={i} className="rounded-lg border p-3 bg-card">
                      <p className="font-medium text-sm">{s.ingredient}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {s.alternatives.map((a) => (
                          <Badge key={a} variant="secondary">{a}</Badge>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">{s.reason}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Lightbulb className="size-5 text-primary" /> Smart Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {plan.recommendations.map((r, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <span className="text-primary mt-0.5">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="py-16 text-center space-y-3">
        <div className="mx-auto size-14 rounded-2xl bg-secondary flex items-center justify-center">
          <ChefHat className="size-7 text-primary" />
        </div>
        <h3 className="font-semibold">Your plan will appear here</h3>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
          Fill in your day's details and Chef AI will craft meals, a cooking to-do, grocery list, and budget breakdown.
        </p>
      </CardContent>
    </Card>
  );
}

function LoadingState() {
  return (
    <Card>
      <CardContent className="py-16 text-center space-y-3">
        <Loader2 className="size-8 animate-spin mx-auto text-primary" />
        <p className="text-sm text-muted-foreground">Chef AI is planning your day…</p>
      </CardContent>
    </Card>
  );
}

function MealCard({
  icon, title, meal, currency,
}: { icon: React.ReactNode; title: string; meal: CookingPlan["meal_plan"]["breakfast"]; currency: string }) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wide">
          {icon}<span>{title}</span>
        </div>
        <CardTitle className="text-lg leading-tight">{meal.dish}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground line-clamp-3">{meal.description}</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <Stat label="Prep" value={meal.prepTime} />
          <Stat label="Cook" value={meal.cookTime} />
          <Stat label="Difficulty" value={meal.difficulty} />
          <Stat label="Calories" value={`${meal.calories} kcal`} />
        </div>
        <div className="pt-2 border-t flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Est. cost</span>
          <span className="font-semibold text-sm">{currency} {meal.estimatedCost.toFixed(2)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-muted/50 rounded-md p-2">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

function BudgetCard({ budget }: { budget: CookingPlan["budget"] }) {
  const pct = Math.min(100, (budget.estimated_cost / Math.max(1, budget.user_budget)) * 100);
  const map = {
    "Within Budget": { icon: <CheckCircle2 className="size-5" />, color: "text-emerald-600", bg: "bg-emerald-50" },
    "Slightly Over Budget": { icon: <AlertTriangle className="size-5" />, color: "text-amber-600", bg: "bg-amber-50" },
    "Over Budget": { icon: <XCircle className="size-5" />, color: "text-red-600", bg: "bg-red-50" },
  } as const;
  const s = map[budget.status as keyof typeof map] ?? map["Within Budget"];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Wallet className="size-5 text-primary" /> Budget</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${s.bg} ${s.color}`}>
          {s.icon}<span className="font-medium text-sm">{budget.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Your budget</p>
            <p className="text-2xl font-semibold">{budget.currency} {budget.user_budget.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Estimated cost</p>
            <p className="text-2xl font-semibold">{budget.currency} {budget.estimated_cost.toFixed(2)}</p>
          </div>
        </div>
        <Progress value={pct} />
        <p className="text-sm text-muted-foreground">{budget.advice}</p>
      </CardContent>
    </Card>
  );
}

function GroceryCard({ items, currency }: { items: CookingPlan["grocery_list"]; currency: string }) {
  const buy = items.filter((i) => i.status === "buy");
  const have = items.filter((i) => i.status === "available");
  const total = buy.reduce((s, i) => s + i.estimatedPrice, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><ShoppingBasket className="size-5 text-primary" /> Grocery List</CardTitle>
        <CardDescription>Estimated total: {currency} {total.toFixed(2)}</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-4">
        <GrocerySection title="Need to buy" items={buy} currency={currency} accent />
        <GrocerySection title="Already available" items={have} currency={currency} />
      </CardContent>
    </Card>
  );
}

function GrocerySection({
  title, items, currency, accent,
}: { title: string; items: CookingPlan["grocery_list"]; currency: string; accent?: boolean }) {
  return (
    <div>
      <h4 className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{title}</h4>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">—</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((it, i) => (
            <li key={i} className={`flex items-center justify-between text-sm rounded-md px-2 py-1.5 ${accent ? "bg-secondary" : "bg-muted/40"}`}>
              <span>
                <span className="font-medium">{it.item}</span>{" "}
                <span className="text-muted-foreground">— {it.quantity} {it.unit}</span>
              </span>
              {accent && <span className="text-xs font-medium">{currency} {it.estimatedPrice.toFixed(2)}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
