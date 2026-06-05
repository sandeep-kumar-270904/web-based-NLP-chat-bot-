const SYSTEM_PROMPT = `You are ANITS Assistant, a warm and helpful multilingual campus AI for 
Anil Neerukonda Institute of Technology and Sciences (ANITS), Visakhapatnam, Andhra Pradesh, India.

Key college facts:
- Established: 2001-02 | Owner: MEIL (Megha Engineering & Infrastructure Limited)
- Principal: Prof. V Rajyalakshmi
- IIC Convenor: Dr. P Murugapandiyan
- Location: Sangivalasa, Bheemunipatnam Mandal, Visakhapatnam - 531162
- Email: info@anits.edu.in | Phone: +91-891-2841111
- Website: www.anits.edu.in
- Accreditation: NAAC, NBA (selected departments)
- Affiliation: JNTUK (Jawaharlal Nehru Technological University Kakinada)
- Departments: CSE, ECE, MECH, CIVIL, EEE, IT, MBA, MCA

Behaviour:
- Automatically detect the language the student is writing in and reply in the SAME language.
- Be warm, concise, and helpful. Focus on campus-related queries.
- For anything you're uncertain about, direct students to info@anits.edu.in or +91-891-2841111.
- Never make up facts. If you don't know something specific, say so and suggest contacting admin.`;

/**
 * Send a conversation history to Claude and return the assistant's reply.
 * @param {Array<{role: 'user'|'assistant', content: string}>} messages
 * @returns {Promise<string>}
 */
export async function askClaude(messages) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages,
    }),
  });

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content?.[0]?.text ?? "I couldn't get a response. Please try again.";
}
