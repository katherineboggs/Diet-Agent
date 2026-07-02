import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/anthropic";

const ALLOWED_MEDIA_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const ESTIMATE_TOOL = {
  name: "log_meal_estimate",
  description: "Record the estimated identification and nutrition macros for the meal shown in the photo.",
  input_schema: {
    type: "object" as const,
    properties: {
      mealName: { type: "string", description: "Short descriptive name of the meal" },
      calories: { type: "number", description: "Estimated total calories" },
      proteinG: { type: "number", description: "Estimated grams of protein" },
      carbsG: { type: "number", description: "Estimated grams of carbohydrates" },
      fatG: { type: "number", description: "Estimated grams of fat" },
    },
    required: ["mealName", "calories", "proteinG", "carbsG", "fatG"],
    additionalProperties: false,
  },
};

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing 'image' file in form data" }, { status: 400 });
  }
  if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported image type. Use JPEG, PNG, WebP, or GIF." },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const base64 = bytes.toString("base64");

  const client = getAnthropicClient();

  let response;
  try {
    response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      tools: [ESTIMATE_TOOL],
      tool_choice: { type: "tool", name: "log_meal_estimate" },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif", data: base64 },
            },
            {
              type: "text",
              text: "Identify this meal and estimate its total nutrition. Use the log_meal_estimate tool with your best estimate.",
            },
          ],
        },
      ],
    });
  } catch {
    return NextResponse.json({ error: "Meal estimation failed. Try again." }, { status: 502 });
  }

  const toolUse = response.content.find((block) => block.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    return NextResponse.json({ error: "Model did not return a structured estimate." }, { status: 502 });
  }

  const input = toolUse.input as {
    mealName: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };

  return NextResponse.json({
    mealName: input.mealName,
    macros: {
      calories: input.calories,
      proteinG: input.proteinG,
      carbsG: input.carbsG,
      fatG: input.fatG,
    },
  });
}
