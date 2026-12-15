# RetroChatbot 🕹️ ✨

Kendini 1990'larda sanan bir sohbet botu. Üstteki **Modernleştir** düğmesine basınca
hem arayüz hem de bot 2030'lara ışınlanır.

| Mod | Bot | Karakter |
|-----|-----|----------|
| 1990 | **RetroBot 3000** | Kendini 1998'de sanır; dial-up modem, ICQ, mIRC, disketler... 1999 sonrasını bilmez. |
| 2030 | **NeoBot 2030** | Kendini 2032'de sanır; holografik ekranlar, nöro-arayüzler... akıllı telefonları "eski teknoloji" sayar. |

## Teknolojiler

- **Backend:** Python, FastAPI
- **Yapay zeka:** Google Gemini API (`google-genai`)
- **Frontend:** HTML, CSS, JavaScript

## Kurulum

```bash
python -m venv .venv
.venv\Scripts\activate        # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

`.env.example` dosyasını `.env` adıyla kopyalayın ve Gemini API anahtarınızı yazın
(anahtarı https://aistudio.google.com/apikey adresinden alabilirsiniz):

```
GEMINI_API_KEY=anahtariniz
GEMINI_MODEL=gemini-3.5-flash-lite
```

## Çalıştırma

```bash
uvicorn app.main:app --reload
```

Tarayıcıda http://localhost:8000 adresini açın.

## Proje yapısı

```
app/
  main.py      # FastAPI uygulaması, /chat ve /health uç noktaları
  prompts.py   # RetroBot (1990) ve NeoBot (2030) karakter talimatları
static/
  index.html   # Sayfa iskeleti
  style.css    # 1990 ve 2030 temaları
  script.js    # Sohbet, çağ değiştirme ve ziyaretçi sayacı
```
