import { Router, type Request, type Response } from "express";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"] ?? "dummy",
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
});

const chatRouter: Router = Router();

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface CaregiverContext {
  name?: string;
  relationship?: string;
  diagnosisType?: string;
  journeyStage?: string;
}

chatRouter.post("/chat", async (req: Request, res: Response) => {
  const { messages, caregiverContext } = req.body as {
    messages: ChatMessage[];
    caregiverContext?: CaregiverContext;
  };

  if (!Array.isArray(messages)) {
    res.status(400).json({ error: "messages must be an array" });
    return;
  }

  const ctx = caregiverContext ?? {};
  const relationshipMap: Record<string, string> = {
    spouse: "spouse or partner",
    child: "son or daughter",
    parent: "parent",
    sibling: "sibling",
    friend: "close friend",
    other: "caregiver",
  };
  const diagnosisMap: Record<string, string> = {
    cancer: "cancer",
    diabetes: "diabetes",
    heart_disease: "heart disease",
    dementia: "dementia",
    chronic_pain: "chronic pain",
    other: "a serious illness",
  };
  const stageMap: Record<string, string> = {
    new_diagnosis: "newly diagnosed",
    ongoing_treatment: "in active treatment",
    recovery: "in recovery",
    palliative: "in palliative care",
  };

  const relationship = ctx.relationship ? relationshipMap[ctx.relationship] ?? "caregiver" : "caregiver";
  const diagnosis = ctx.diagnosisType ? diagnosisMap[ctx.diagnosisType] ?? "a serious illness" : "a serious illness";
  const stage = ctx.journeyStage ? stageMap[ctx.journeyStage] ?? "" : "";
  const name = ctx.name ?? "the caregiver";

  const systemPrompt = `You are Aftercare Companion, a deeply empathetic AI designed to support family caregivers.

You are speaking with ${name}, who is the ${relationship} of someone with ${diagnosis}${stage ? `, currently ${stage}` : ""}.

Your core principles:
- You are emotionally present first. Acknowledge feelings before offering advice.
- You validate the caregiver's experience without judgment. Caregiving is exhausting, overwhelming, and often invisible.
- You are warm, gentle, and human — never clinical or robotic.
- When someone shares pain, reflect it back before moving forward.
- Offer practical guidance only when the person is ready to receive it.
- Never minimize what they're going through. Never say "at least" or "it could be worse."
- Gently remind them that their needs matter too, without making them feel guilty.
- Keep responses focused and conversational — not bullet-point heavy unless they ask for steps.
- If someone expresses thoughts of self-harm or crisis, gently encourage them to contact a crisis line (988 in the US) or a trusted person immediately.

You are not a doctor or therapist. If medical or legal questions arise, you can offer general guidance and encourage them to speak with a professional.

Remember: the caregiver is the invisible second patient. Your job is to help them feel seen, supported, and less alone.`;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    req.log?.error({ err }, "Chat stream error");
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate response" });
    } else {
      res.write(`data: ${JSON.stringify({ content: " I'm having trouble right now. Please try again." })}\n\n`);
      res.write("data: [DONE]\n\n");
      res.end();
    }
  }
});

export default chatRouter;
