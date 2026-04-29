import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { pipeline } from '@xenova/transformers';

const app = express();
app.use(express.json());

const PORT = process.env.AI_PORT ? Number(process.env.AI_PORT) : 3000;
const MODEL_ID = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
const DEBUG = process.env.AI_DEBUG === '1';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_RESULTS = 3;
const CHITCHAT_THRESHOLD = 0.78;
const MIN_SCORE = 0.33;

const SEMANTIC_WEIGHT = 0.65;
const LEXICAL_WEIGHT = 0.25;

const CODE_MATCH_BOOST = 0.6;
const CATEGORY_MATCH_BOOST = 0.12;
const COLOR_MATCH_BOOST = 0.06;
const MATERIAL_MATCH_BOOST = 0.05;
const PRICE_MATCH_BOOST = 0.08;

const STOPWORDS = new Set([
    'va', 'la', 'toi', 'ban', 'cua', 'cho', 'voi', 've', 'duoc', 'can', 'muon', 'tim', 'mua',
    'loai', 'san', 'pham', 'noi', 'that', 'co', 'khong', 'mot', 'nhung', 'nhieu', 'it', 'de',
    'tu', 'theo', 'giup', 'ho', 'to', 'thich', 'minh'
]);

const PRODUCT_HINTS = new Set([
    'sofa', 'couch', 'ghe', 'giuong', 'chair', 'table', 'bed', 'cabinet', 'wardrobe', 'shelf',
    'gia', 'mau', 'kich', 'thuoc', 'goi', 'y', 'mua', 'tim'
]);

const CATEGORY_KEYWORDS = [
    { category: 'sofa', keywords: ['sofa', 'ghe sofa', 'sofa goc', 'sofa chu l', 'sectional'] },
    { category: 'table', keywords: ['table', 'ban an', 'ban tra', 'ban ca phe', 'ban lam viec', 'ban dung', 'coffee table', 'standing desk'] },
    { category: 'chair', keywords: ['chair', 'armchair', 'ghe', 'ghe ngoi', 'ghe salon', 'lounge chair'] },
    { category: 'bed', keywords: ['bed', 'giuong', 'khung giuong'] },
    { category: 'cabinet', keywords: ['cabinet', 'wardrobe', 'closet', 'tu ao', 'tu quan ao', 'tu do', 'tu giay'] },
    { category: 'shelf', keywords: ['shelf', 'bookshelf', 'ke sach', 'ke do'] }
];

const COLOR_TOKENS = ['den', 'trang', 'xam', 'vang', 'xanh', 'nau', 'do', 'be', 'kem', 'hong'];
const MATERIAL_TOKENS = ['go', 'kim loai', 'thep', 'kinh', 'da', 'vai', 'nhung', 'da cam thach', 'granite', 'mdf', 'tre'];

const FIELD_WEIGHTS = {
    code: 7,
    name: 5,
    category: 4,
    description: 2,
    material: 2,
    color: 2,
    dimensions: 1
};

let embedder;
let products = [];
let productVectors = [];
let lexicalDocs = [];
let lexicalStats = { idf: new Map(), avgDocLen: 1, docCount: 0 };
let priceScale = { million: 1000, thousand: 1 };
let isReady = false;

// ==========================================
// TRUNG TAM CAM XUC (CHIT-CHAT DATABASE)
// ==========================================
const chitChatDB = [
    {
        intent: 'greeting',
        triggers: ['chào', 'xin chào', 'hello', 'hi', 'có ai ở đó không', 'chào bạn'],
        responses: [
            'Dạ FUZZY xin chào ạ! Hôm nay bạn muốn tìm món đồ nội thất xinh xắn nào nè? 😊',
            'Hello bạn nha! Mình đang ngóng bạn nãy giờ. Bạn cần tìm ghế, bàn hay sofa ạ? ✨',
            'Chào đằng ấy! Trợ lý AI của FUZZY sẵn sàng phục vụ, bạn cứ miêu tả món đồ bạn thích nhé! ❤️'
        ],
        normalizedTriggers: [],
        triggerVectors: []
    },
    {
        intent: 'thanks',
        triggers: ['cảm ơn', 'thank you', 'tuyệt vời', 'ok rồi', 'đẹp lắm', 'cảm ơn bạn'],
        responses: [
            'Dạ không có chi nè! Thấy bạn ưng ý là mình vui lắm rồi. Cần gì nữa cứ gọi mình nha! 🥰',
            'Hihi, phục vụ bạn là niềm vinh hạnh của mình. Chúc bạn một ngày thật vui vẻ nhé! 🌸'
        ],
        normalizedTriggers: [],
        triggerVectors: []
    }
];

function logDebug(...args) {
    if (DEBUG) {
        console.log(...args);
    }
}

function removeDiacritics(value) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D');
}

function normalizeText(value) {
    if (!value) return '';
    return removeDiacritics(String(value).toLowerCase())
        .replace(/[^a-z0-9\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function normalizeCode(value) {
    if (!value) return '';
    return normalizeText(value).replace(/[^a-z0-9]/g, '');
}

function tokenize(value) {
    if (!value) return [];
    return value
        .split(' ')
        .map(token => token.trim())
        .filter(token => token.length > 1 && !STOPWORDS.has(token));
}

function addTerms(freqMap, terms, weight) {
    for (const term of terms) {
        freqMap.set(term, (freqMap.get(term) || 0) + weight);
    }
}

function calculateCosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] ** 2;
        normB += vecB[i] ** 2;
    }
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

function buildProductText(item) {
    return [
        item.Name,
        item.Category,
        item.Description,
        item.Material,
        item.Color,
        item.Dimensions,
        item.Code
    ].filter(Boolean).join('. ');
}

function buildProductMeta(item) {
    return {
        categoryNorm: normalizeText(item.Category),
        codeNorm: normalizeCode(item.Code),
        colorNorm: normalizeText(item.Color),
        materialNorm: normalizeText(item.Material)
    };
}

function buildLexicalDoc(item) {
    const termFreq = new Map();

    addTerms(termFreq, tokenize(normalizeText(item.Name)), FIELD_WEIGHTS.name);
    addTerms(termFreq, tokenize(normalizeText(item.Category)), FIELD_WEIGHTS.category);
    addTerms(termFreq, tokenize(normalizeText(item.Description)), FIELD_WEIGHTS.description);
    addTerms(termFreq, tokenize(normalizeText(item.Material)), FIELD_WEIGHTS.material);
    addTerms(termFreq, tokenize(normalizeText(item.Color)), FIELD_WEIGHTS.color);
    addTerms(termFreq, tokenize(normalizeText(item.Dimensions)), FIELD_WEIGHTS.dimensions);

    const codeTokens = tokenize(normalizeText(item.Code));
    const codeCompact = normalizeCode(item.Code);
    addTerms(termFreq, codeTokens, FIELD_WEIGHTS.code);
    if (codeCompact && !codeTokens.includes(codeCompact)) {
        addTerms(termFreq, [codeCompact], FIELD_WEIGHTS.code);
    }

    const docLen = Array.from(termFreq.values()).reduce((sum, value) => sum + value, 0) || 1;
    return { termFreq, docLen, meta: buildProductMeta(item) };
}

function bm25Score(queryTerms, doc) {
    if (!queryTerms.length) return 0;
    const k1 = 1.2;
    const b = 0.75;
    let score = 0;

    for (const term of queryTerms) {
        const tf = doc.termFreq.get(term) || 0;
        if (!tf) continue;
        const idf = lexicalStats.idf.get(term) || 0;
        const denom = tf + k1 * (1 - b + b * (doc.docLen / lexicalStats.avgDocLen));
        score += idf * ((tf * (k1 + 1)) / denom);
    }

    return score;
}

function inferPriceScale(items) {
    const maxPrice = items.reduce((max, item) => Math.max(max, Number(item.Price) || 0), 0);
    if (maxPrice < 10000) {
        return { million: 1000, thousand: 1 };
    }
    return { million: 1000000, thousand: 1000 };
}

function parseNumber(value) {
    if (!value) return null;
    const parsed = Number(String(value).replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
}

function unitMultiplier(unit) {
    if (!unit) return 1;
    if (unit === 'k' || unit === 'nghin' || unit === 'ngan') return priceScale.thousand;
    if (unit === 'trieu' || unit === 'tr' || unit === 't') return priceScale.million;
    return 1;
}

function extractPriceRange(queryNorm) {
    const rangePattern = /(\d+(?:[.,]\d+)?)\s*(trieu|tr|t|k|nghin|ngan)?\s*(?:-|den|toi)\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|t|k|nghin|ngan)?/;
    const maxPattern = /(duoi|<=|<)\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|t|k|nghin|ngan)?/;
    const minPattern = /(tren|>=|>)\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|t|k|nghin|ngan)?/;

    const rangeMatch = queryNorm.match(rangePattern);
    if (rangeMatch) {
        const minValue = parseNumber(rangeMatch[1]);
        const maxValue = parseNumber(rangeMatch[3]);
        if (minValue !== null && maxValue !== null) {
            const min = minValue * unitMultiplier(rangeMatch[2]);
            const max = maxValue * unitMultiplier(rangeMatch[4] || rangeMatch[2]);
            return { min: Math.min(min, max), max: Math.max(min, max) };
        }
    }

    const maxMatch = queryNorm.match(maxPattern);
    if (maxMatch) {
        const maxValue = parseNumber(maxMatch[2]);
        if (maxValue !== null) {
            return { max: maxValue * unitMultiplier(maxMatch[3]) };
        }
    }

    const minMatch = queryNorm.match(minPattern);
    if (minMatch) {
        const minValue = parseNumber(minMatch[2]);
        if (minValue !== null) {
            return { min: minValue * unitMultiplier(minMatch[3]) };
        }
    }

    return null;
}

function detectProductCode(rawQuery) {
    if (!rawQuery) return null;
    const match = String(rawQuery).toUpperCase().match(/[A-Z]{2,4}[- ]?\d{2,6}/);
    return match ? match[0] : null;
}

function detectCategories(queryNorm, queryTokens) {
    const categories = new Set();
    const tokenSet = new Set(queryTokens);
    for (const entry of CATEGORY_KEYWORDS) {
        for (const keyword of entry.keywords) {
            if (keyword.includes(' ')) {
                if (queryNorm.includes(keyword)) {
                    categories.add(entry.category);
                    break;
                }
            } else if (tokenSet.has(keyword)) {
                categories.add(entry.category);
                break;
            }
        }
    }
    return Array.from(categories);
}

function detectColors(queryNorm) {
    return COLOR_TOKENS.filter(token => queryNorm.includes(token));
}

function detectMaterials(queryNorm) {
    return MATERIAL_TOKENS.filter(token => queryNorm.includes(token));
}

function expandQueryTokens(tokens, constraints, queryCodeNorm) {
    const expanded = new Set(tokens);
    for (const category of constraints.categories) expanded.add(category);
    for (const color of constraints.colors) expanded.add(color);
    for (const material of constraints.materials) expanded.add(material);
    if (queryCodeNorm) expanded.add(queryCodeNorm);
    return Array.from(expanded);
}

function priceInRange(price, range) {
    if (!range) return false;
    const value = Number(price) || 0;
    if (range.min !== undefined && value < range.min) return false;
    if (range.max !== undefined && value > range.max) return false;
    return true;
}

function isLikelySearchQuery(queryTokens, constraints, queryCode) {
    if (queryCode) return true;
    if (constraints.categories.length) return true;
    if (constraints.colors.length) return true;
    if (constraints.materials.length) return true;
    if (constraints.priceRange) return true;
    return queryTokens.some(token => PRODUCT_HINTS.has(token));
}

function detectChitChat(queryVector, queryNorm, queryTokens, constraints, queryCode) {
    if (isLikelySearchQuery(queryTokens, constraints, queryCode)) return null;

    for (const chat of chitChatDB) {
        if (chat.normalizedTriggers.some(trigger => queryNorm.includes(trigger))) {
            return chat;
        }
        for (const tVec of chat.triggerVectors) {
            const score = calculateCosineSimilarity(queryVector, tVec);
            if (score > CHITCHAT_THRESHOLD) {
                return chat;
            }
        }
    }

    return null;
}

function applyConstraintFilter(indices, constraints) {
    let filtered = indices;

    if (constraints.categories.length) {
        const byCategory = filtered.filter(index => constraints.categories.includes(lexicalDocs[index].meta.categoryNorm));
        if (byCategory.length) filtered = byCategory;
    }

    if (constraints.colors.length) {
        const byColor = filtered.filter(index => constraints.colors.some(color => lexicalDocs[index].meta.colorNorm.includes(color)));
        if (byColor.length) filtered = byColor;
    }

    if (constraints.materials.length) {
        const byMaterial = filtered.filter(index => constraints.materials.some(material => lexicalDocs[index].meta.materialNorm.includes(material)));
        if (byMaterial.length) filtered = byMaterial;
    }

    if (constraints.priceRange) {
        const byPrice = filtered.filter(index => priceInRange(products[index].Price, constraints.priceRange));
        if (byPrice.length) filtered = byPrice;
    }

    return filtered;
}

function computeHeuristicBoost(meta, constraints, queryCodeNorm, item) {
    let boost = 0;
    if (queryCodeNorm && meta.codeNorm === queryCodeNorm) boost += CODE_MATCH_BOOST;
    if (constraints.categories.length && constraints.categories.includes(meta.categoryNorm)) boost += CATEGORY_MATCH_BOOST;
    if (constraints.colors.length && constraints.colors.some(color => meta.colorNorm.includes(color))) boost += COLOR_MATCH_BOOST;
    if (constraints.materials.length && constraints.materials.some(material => meta.materialNorm.includes(material))) boost += MATERIAL_MATCH_BOOST;
    if (constraints.priceRange && priceInRange(item.Price, constraints.priceRange)) boost += PRICE_MATCH_BOOST;
    return boost;
}

function rankProducts(queryVector, queryTokens, constraints, queryCodeNorm) {
    const indices = Array.from({ length: products.length }, (_, index) => index);
    const candidateIndices = applyConstraintFilter(indices, constraints);
    const expandedTokens = expandQueryTokens(queryTokens, constraints, queryCodeNorm);

    const scored = [];
    let maxSemantic = 0;
    let maxLexical = 0;

    for (const index of candidateIndices) {
        const semantic = Math.max(0, calculateCosineSimilarity(queryVector, productVectors[index]));
        const lexical = bm25Score(expandedTokens, lexicalDocs[index]);
        maxSemantic = Math.max(maxSemantic, semantic);
        maxLexical = Math.max(maxLexical, lexical);
        scored.push({ index, semantic, lexical });
    }

    for (const item of scored) {
        const semanticNorm = maxSemantic > 0 ? item.semantic / maxSemantic : 0;
        const lexicalNorm = maxLexical > 0 ? item.lexical / maxLexical : 0;
        const meta = lexicalDocs[item.index].meta;
        const heuristics = computeHeuristicBoost(meta, constraints, queryCodeNorm, products[item.index]);
        const finalScore = (SEMANTIC_WEIGHT * semanticNorm) + (LEXICAL_WEIGHT * lexicalNorm) + heuristics;
        item.score = Math.max(0, finalScore);
    }

    scored.sort((a, b) => b.score - a.score);
    const filtered = scored.filter(item => item.score >= MIN_SCORE);
    const finalResults = (filtered.length ? filtered : scored).slice(0, MAX_RESULTS);

    return finalResults.map(item => ({
        id: products[item.index].Id,
        score: Number(item.score.toFixed(4))
    }));
}

async function buildIndex(items) {
    const vectors = [];
    const docs = [];
    const docFreq = new Map();
    let totalDocLen = 0;

    for (const item of items) {
        const productText = buildProductText(item);
        const vectorRaw = await embedder(productText, { pooling: 'mean', normalize: true });
        vectors.push(Array.from(vectorRaw.data));

        const doc = buildLexicalDoc(item);
        docs.push(doc);
        totalDocLen += doc.docLen;
        for (const term of doc.termFreq.keys()) {
            docFreq.set(term, (docFreq.get(term) || 0) + 1);
        }
    }

    const avgDocLen = docs.length ? totalDocLen / docs.length : 1;
    const idf = new Map();
    const docCount = docs.length || 1;

    for (const [term, df] of docFreq.entries()) {
        idf.set(term, Math.log(1 + (docCount - df + 0.5) / (df + 0.5)));
    }

    return { vectors, docs, idf, avgDocLen, docCount };
}

async function initializeEngine() {
    try {
        console.log('AI engine starting...');
        embedder = await pipeline('feature-extraction', MODEL_ID);

        for (const chat of chitChatDB) {
            chat.normalizedTriggers = chat.triggers.map(trigger => normalizeText(trigger));
            chat.triggerVectors = [];
            for (const trigger of chat.triggers) {
                const raw = await embedder(trigger, { pooling: 'mean', normalize: true });
                chat.triggerVectors.push(Array.from(raw.data));
            }
        }

        const dataPath = path.join(__dirname, 'products_data.json');
        const dataRaw = await fs.readFile(dataPath, 'utf-8');
        products = JSON.parse(dataRaw);
        priceScale = inferPriceScale(products);

        const index = await buildIndex(products);
        productVectors = index.vectors;
        lexicalDocs = index.docs;
        lexicalStats = { idf: index.idf, avgDocLen: index.avgDocLen, docCount: index.docCount };

        isReady = true;
        console.log(`AI engine ready on port ${PORT}.`);
    } catch (error) {
        console.error('AI engine init failed:', error);
    }
}

app.post('/api/ask-ai', async (req, res) => {
    if (!isReady) {
        return res.status(503).json({ success: false, message: 'AI đang khởi động, vui lòng thử lại.' });
    }

    try {
        const userQuery = String(req.body?.question ?? '').trim();
        if (!userQuery) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập câu hỏi.' });
        }

        logDebug(`User query: ${userQuery}`);

        const queryNorm = normalizeText(userQuery);
        const queryTokens = tokenize(queryNorm);
        const queryCode = detectProductCode(userQuery);
        const queryCodeNorm = queryCode ? normalizeCode(queryCode) : '';
        const constraints = {
            categories: detectCategories(queryNorm, queryTokens),
            colors: detectColors(queryNorm),
            materials: detectMaterials(queryNorm),
            priceRange: extractPriceRange(queryNorm)
        };

        const queryVectorRaw = await embedder(userQuery, { pooling: 'mean', normalize: true });
        const queryVector = Array.from(queryVectorRaw.data);

        const chatIntent = detectChitChat(queryVector, queryNorm, queryTokens, constraints, queryCode);
        if (chatIntent) {
            const randomResponse = chatIntent.responses[Math.floor(Math.random() * chatIntent.responses.length)];
            return res.json({
                success: true,
                isChitChat: true,
                message: randomResponse,
                data: []
            });
        }

        const results = rankProducts(queryVector, queryTokens, constraints, queryCodeNorm);
        const message = results.length
            ? `Tìm thấy ${results.length} sản phẩm phù hợp nhất.`
            : 'Chưa tìm thấy sản phẩm phù hợp.';

        return res.json({
            success: true,
            isChitChat: false,
            message,
            data: results
        });
    } catch (error) {
        console.error('AI error:', error);
        return res.status(500).json({ success: false, message: 'Lỗi AI nội bộ' });
    }
});

app.listen(PORT, () => {
    initializeEngine();
});