const Anthropic = require('@anthropic-ai/sdk');
const cheerio = require('cheerio');
require('dotenv').config();

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function fetchPageContent(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });
  const html = await response.text();
  const $ = cheerio.load(html);
  $('script, style, nav, footer, header').remove();
  return $('body').text().replace(/\s+/g, ' ').trim().slice(0, 8000);
}

async function analyzeUrl(url, profile) {
  const pageContent = await fetchPageContent(url);

  const prompt = `Tu es un agent spécialisé dans l'analyse de dossiers de candidature.

Voici le contenu d'une page web : 
${pageContent}

Voici le profil de l'utilisateur :
${JSON.stringify(profile)}

Analyse cette page et réponds UNIQUEMENT en JSON avec cette structure :
{
  "titre": "nom de l'opportunité",
  "type": "bourse/emploi/concours/autre",
  "deadline": "date limite si trouvée",
  "documents_requis": ["doc1", "doc2"],
  "documents_disponibles": ["doc qui existe dans le profil"],
  "documents_manquants": ["doc absent du profil"],
  "resume": "résumé en 2 phrases",
  "eligible": true/false
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }]
  });

  const text = response.content[0].text;
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

module.exports = { analyzeUrl };
