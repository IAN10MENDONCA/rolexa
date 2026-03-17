export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { name, jobTitle, companyName, cvText, jobDescription } = body;

    const prompt = `
You are an expert UK CV writer, ATS optimisation specialist, and interview coach.

Using the candidate information below, return:
1. ATS score out of 100
2. Missing keywords
3. Specific CV improvement suggestions
4. 5 rewritten CV bullet points
5. An improved professional summary
6. A tailored UK-style cover letter
7. 7 likely interview questions
8. Short preparation tips

Rules:
- Do not invent fake experience
- Keep it professional and realistic
- Optimise for UK hiring standards

Candidate name: ${name || ""}
Target role: ${jobTitle || ""}
Company: ${companyName || ""}

CV:
${cvText || ""}

Job description:
${jobDescription || ""}
`;

    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${context.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: prompt
          }
        ]
      })
    });

    const data = await openaiResponse.json();

    return new Response(
      JSON.stringify({
        output: data?.choices?.[0]?.message?.content || "No output returned."
      }),
      {
        headers: { "Content-Type": "application/json" },
        status: 200
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Something went wrong.",
        details: String(error)
      }),
      {
        headers: { "Content-Type": "application/json" },
        status: 500
      }
    );
  }
}
