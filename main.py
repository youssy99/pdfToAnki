import fitz  # PyMuPDF
import genanki
import json
import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from pydantic import BaseModel
from typing import List

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

class Flashcard(BaseModel):
    front: str
    back: str

def extract_text_from_pdf(file_bytes: bytes) -> str:
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    return text

def generate_flashcards(text: str) -> List[dict]:
    truncated_text = text[:15000]
    
    prompt = f"""
    You are a university study assistant. Extract key concepts from the following text and generate rigorous flashcards for spaced repetition.
    Rules:
    1. Short and atomic questions.
    2. Concise yet comprehensive answers.
    3. Respond EXCLUSIVELY in JSON format with the following structure: {{"cards": [{{"front": "question", "back": "answer"}}]}}
    
    Text: {truncated_text}
    """
    
    completion = client.chat.completions.create(
        model="qwen/qwen3.8-27b",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0.2
    )
    
    try:
        data = json.loads(completion.choices[0].message.content)
        return data.get("cards", [])
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Error decoding JSON from LLM")

def create_anki_package(cards: List[dict], output_filename: str = "deck.apkg"):
    model_id = 1607392319 
    deck_id = 2059400110
    
    my_model = genanki.Model(
        model_id,
        'AI Generated Model',
        fields=[{'name': 'Question'}, {'name': 'Answer'}],
        templates=[{
            'name': 'Card 1',
            'qfmt': '<div style="font-family: Arial; font-size: 20px; text-align: center;">{{Question}}</div>',
            'afmt': '{{FrontSide}}<hr id="answer"><div style="font-family: Arial; font-size: 18px; text-align: left;">{{Answer}}</div>',
        }]
    )
    
    my_deck = genanki.Deck(deck_id, 'AI Generated - PDF')
    
    for card in cards:
        note = genanki.Note(
            model=my_model,
            fields=[card['front'], card['back']]
        )
        my_deck.add_note(note)
        
    genanki.Package(my_deck).write_to_file(output_filename)

@app.post("/api/generate")
async def generate_deck(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="The file must be a PDF")
        
    content = await file.read()
    text = extract_text_from_pdf(content)
    
    if not text.strip():
        raise HTTPException(status_code=400, detail="Unable to extract text from PDF (it might be scanned)")
        
    cards = generate_flashcards(text)
    
    output_path = f"/tmp/{file.filename}.apkg"
    create_anki_package(cards, output_path)
    
    return FileResponse(
        output_path, 
        media_type='application/octet-stream', 
        filename=f"anki_{file.filename}.apkg"
    )