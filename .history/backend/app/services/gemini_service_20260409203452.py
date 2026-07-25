import google.generativeai as genai
import os

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-pro")

def explain_code(code: str):
    prompt = f"""
    Analyze the following codebase and explain:
    - What the project does
    - Key components
    - Flow of execution

    Code:
    {code[:15000]}
    """

    response = model.generate_content(prompt)
    return response.text


def chat_with_code(query: str, context: str):
    prompt = f"""
    You are an AI assistant helping understand a codebase.

    Code Context:
    {context[:15000]}

    User Question:
    {query}
    """

    response = model.generate_content(prompt)
    return response.text