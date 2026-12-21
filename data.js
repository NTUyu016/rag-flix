// Single source of site content. Add or edit resources here only.
// Item: { id, title, source, type: video|article|link|card, url, mins, why, note, qs, img, yt, start, end, lang, links }
//   article = rendered in an iframe; link = site blocks framing, so it opens in a new tab.

const RAG_VIDEO = 'sVcwVQRHIc8';
const RAG_VIDEO_END = 9191;
const NOTEBOOK = n => `https://github.com/langchain-ai/rag-from-scratch/blob/main/rag_from_scratch_${n <= 4 ? '1_to_4' : n <= 9 ? '5_to_9' : n <= 11 ? '10_and_11' : n <= 14 ? '12_to_14' : '15_to_18'}.ipynb`;

// [start seconds, title, why, questions]
const EPISODES = [
  [0, 'Overview：RAG 全貌', '先看懂整張地圖：索引、檢索、生成三步。', ['Indexing → retrieval → generation 三段，各自的輸入和輸出是什麼？']],
  [353, 'Indexing：把文件變成可以搜尋的東西', '文件怎麼切塊、變成向量、存起來。', ['這一步的輸入和輸出是什麼？']],
  [640, 'Retrieval：找出相關的段落', '問題也變成向量，再找最接近的段落。', ['這一步的輸入和輸出是什麼？']],
  [952, 'Generation：根據資料回答', '把找到的段落放進 prompt，讓模型回答。', ['這一步的輸入和輸出是什麼？']],
  [1334, 'Multi-Query：一個問題換幾種問法', '使用者問得不好時，多問幾種版本再一起找。', ['Multi-query 在解決什麼問題？']],
  [1700, 'RAG Fusion：合併多份排名', '多種問法各有一份結果，用 RRF 合成一份排名。', ['RAG-Fusion 和 multi-query 差在哪？', 'RRF 怎麼合併排名？']],
  [2037, 'Decomposition：大問題拆成小問題', '複雜的問題先拆開，再逐一解決。', ['什麼樣的問題適合拆開？']],
  [2431, 'Step Back：先退一步問大方向', '先問更抽象的問題，拿到背景知識再回答。', ['它和 decomposition 的方向有什麼不同？']],
  [2844, 'HyDE：先編一個假答案再去找', '用假設的答案去搜尋，常常比用問題搜尋更接近文件。', ['HyDE 在解決什麼問題？']],
  [3127, 'Routing：把問題送到對的地方', '決定該查哪個資料庫、用哪個 prompt。', ['Routing 是什麼？什麼情況需要它？']],
  [3548, 'Query Construction：自然語言變查詢條件', '把「去年的影片」變成真正的 metadata 篩選。', ['它和 text-to-SQL 哪裡像？']],
  [3905, 'Multi Representation：用摘要找、用全文答', '搜尋用的內容和給模型看的內容可以不一樣。', ['為什麼要把搜尋用的和回答用的內容分開？']],
  [4299, 'RAPTOR：一層一層往上做摘要', '把文件摘要成樹狀，大問題小問題都找得到。', ['它適合回答哪一種問題？']],
  [4759, 'ColBERT：每個 token 都留一個向量', '比「一段文字一個向量」更細的比對方式。', ['它比一般 embedding 多花了什麼成本？']],
  [5192, 'CRAG：找錯了就自己修正', '先檢查找到的資料有沒有用，沒用就換方法找。', ['模型怎麼判斷找到的資料不夠好？']],
  [6249, 'Adaptive RAG：看問題決定怎麼做', '簡單的問題走捷徑，難的問題多跑幾步。', ['它和固定流程的 RAG 差在哪？']],
  [7922, 'RAG 的未來', 'Context 越來越長，RAG 還需要嗎？', ['Long context 會取代 RAG 嗎？你的看法是？']],
];

const ARTICLES = [
  { id: 'not-vector', title: 'RAG 不等於向量搜尋', source: 'ihower', type: 'article', mins: 20, url: 'https://blog.aihao.tw/2026/02/19/rag-not-vector-search/', img: 'https://blog.aihao.tw/assets/images/rag-not-vector-search.png', why: '破除「RAG 就是向量資料庫」的迷思。', qs: ['除了向量搜尋，RAG 還可以用哪些檢索方式？'] },
  { id: 'parsing', title: '瓶頸在文件解析', source: 'ihower', type: 'article', mins: 20, url: 'https://blog.aihao.tw/2026/07/26/beyond-rag-llamaindex-workshop/', img: 'https://blog.aihao.tw/assets/images/beyond-rag-llamaindex/cover.png', why: '實務上最常卡的是文件解析，不是模型。', qs: ['為什麼說文件解析是瓶頸？', '爬網頁時，HTML 要清掉哪些東西？'] },
  { id: 'chunking', title: 'Evaluating Chunking Strategies', source: 'Chroma', type: 'article', mins: 30, url: 'https://www.trychroma.com/research/evaluating-chunking', img: 'https://www.trychroma.com/img/evaluating_chunking/card.png', why: '用數據說明 chunking 策略的影響；預設參數常常很差。', qs: ['他們用什麼指標評估 chunking？', 'Chunk 大小和 overlap 怎麼影響結果？預設值有什麼問題？', '中文部落格文章，用標題切分好，還是用固定長度切分好？'] },
  { id: 'contextual', title: 'Contextual Retrieval', source: 'Anthropic', type: 'link', mins: 30, url: 'https://www.anthropic.com/engineering/contextual-retrieval', img: 'https://assets.claude.com/e81642c949d3942e998d6ba331abf4074dd5050a.jpg', why: '一次看懂 embedding + BM25 + rerank 怎麼疊加，附具體數字（失敗率 5.7% → 加 BM25 後 2.9% → 再加 rerank 後 1.9%）。', qs: ['Contextual embedding 是什麼？成本在哪？', 'Embedding + BM25 + rerank 三者疊加，各自降低了多少失敗率？'] },
  { id: 'rerankers', title: 'Rerankers and Two-Stage Retrieval', source: 'Pinecone', type: 'article', mins: 20, url: 'https://www.pinecone.io/learn/series/rag/rerankers/', img: 'https://www.pinecone.io/api/og/?title=Rerankers%20and%20Two-Stage%20Retrieval&category=Learn', why: 'Bi-encoder 和 cross-encoder 的差別，以及為什麼要分兩階段。', qs: ['Bi-encoder 和 cross-encoder 的差別？', '為什麼要分兩階段，而不是全部都用 cross-encoder？'] },
  { id: 'hybrid', title: 'Hybrid Search（pgvector + RRF）', source: 'Supabase', type: 'link', mins: 20, url: 'https://supabase.com/docs/guides/ai/hybrid-search', why: '用 Postgres 實作 hybrid search 的範本，會 SQL 就看得懂。', qs: ['RRF 的 SQL：1 / (k + rank) 中的 k 有什麼作用？', 'Postgres 內建的全文檢索遇到中文會有什麼問題？（提示：斷詞）'] },
  { id: 'evals-faq', title: 'AI Evals FAQ（挑著讀）', source: 'Hamel Husain & Shreya Shankar', type: 'article', mins: 40, url: 'https://hamel.dev/blog/posts/evals-faq/', img: 'https://hamel.dev/blog/posts/evals-faq/images/eval_faq-social.jpg', why: '教你怎麼從 trace 找出 failure mode。', qs: ['怎麼從 trace 找出 failure mode？', '為什麼他不建議一開始就用通用的指標？'] },
  { id: 'search-frontier', title: 'AI 搜尋前沿技術總覽', source: 'ihower', type: 'article', mins: 20, url: 'https://blog.aihao.tw/2026/08/25/new-frontier-ai-search/', img: 'https://blog.aihao.tw/assets/images/new-frontier-ai-search/cover.jpg', why: '哪些該做、哪些先知道就好。', qs: ['哪些技術值得先做？選一個你最想試的。'] },
];

const LLM = [
  { id: 'attention-3b1b', title: 'Attention，用看的就懂', source: '3Blue1Brown', type: 'video', yt: 'eMlx5fFNoYc', mins: 26, why: '最清楚的視覺化解釋，先建立直覺。', qs: ['Q、K、V 各自在做什麼？'] },
  { id: 'attention-lee-1', title: '自注意力機制（上）', source: '李宏毅', type: 'video', lang: 'zh', yt: 'hYdO9CscNes', mins: 28, why: '中文講解，可以和 3Blue1Brown 擇一。', qs: ['Self-attention 的輸入和輸出是什麼？'] },
  { id: 'attention-lee-2', title: '自注意力機制（下）', source: '李宏毅', type: 'video', lang: 'zh', yt: 'gmsMY5kc-zw', mins: 46, why: '接續上集，講到 multi-head 和 positional encoding。', qs: ['為什麼需要 multi-head？', '為什麼需要 positional encoding？'] },
  { id: 'illustrated', title: 'The Illustrated Transformer', source: 'Jay Alammar', type: 'article', mins: 40, url: 'https://jalammar.github.io/illustrated-transformer/', why: '讀論文前的圖解導覽。', qs: ['為什麼要除以 √d_k？'] },
  { id: 'paper', title: 'Attention Is All You Need', source: 'Vaswani et al., 2017', type: 'article', url: 'https://arxiv.org/html/1706.03762', why: '論文本人。先看過前面的再來讀。', qs: ['為什麼 Transformer 能取代 RNN？'] },
];

const EXTRAS = [
  { id: 'x-hybrid-zh', title: '中文 RAG 怎麼做好 Hybrid Search？', source: 'iThome', type: 'link', url: 'https://ithelp.ithome.com.tw/articles/10407666', why: '中文 BM25 要先斷詞，做中文 RAG 一定會遇到。' },
  { id: 'x-codelab', title: '進階 RAG 方法（實作）', source: 'Google Codelab', type: 'link', url: 'https://codelabs.developers.google.com/codelabs/production-ready-ai-with-gc/8-advanced-rag-methods/advanced-rag-methods?hl=zh-tw', why: 'Chunking、reranker、query 轉換，有實作。' },
  { id: 'x-agent-evals', title: 'Agent Eval 怎麼做？', source: 'ihower', type: 'article', url: 'https://blog.aihao.tw/2026/08/22/agent-evals-two-approaches/', img: 'https://blog.aihao.tw/assets/images/agent-evals-two-approaches.png', why: '兩大方法論的交鋒與共識。' },
  { id: 'x-evals-mistakes', title: 'Evals 自動化的三個常見錯誤', source: 'ihower', type: 'article', url: 'https://blog.aihao.tw/2026/08/24/automate-ai-evals-correctly/', img: 'https://blog.aihao.tw/assets/images/automate-ai-evals-correctly/cover.jpg', why: 'Shreya Shankar 演講整理。' },
  { id: 'x-ragas', title: 'RAG evaluation with Ragas', source: 'DataCamp', type: 'link', url: 'https://www.datacamp.com/tutorial/rag-evaluation-with-ragas', why: '用 Ragas 評估 RAG 的教學。' },
  { id: 'x-semantic', title: 'Is Semantic Chunking Worth It?', source: 'arXiv', type: 'article', url: 'https://arxiv.org/html/2410.13070v1', why: '語意切分的成本划算嗎？' },
  { id: 'x-agentic', title: 'Agentic RAG', source: 'LangGraph', type: 'link', url: 'https://docs.langchain.com/oss/python/langgraph/agentic-rag', why: '官方教學：讓模型自己決定要不要檢索。' },
  { id: 'x-graphrag', title: 'GraphRAG 論文', source: 'Microsoft', type: 'article', url: 'https://arxiv.org/html/2404.16130', why: 'From Local to Global：回答「整批文件在講什麼」。' },
  { id: 'x-code', title: 'rag-from-scratch 程式碼', source: 'GitHub', type: 'link', url: 'https://github.com/langchain-ai/rag-from-scratch', why: '17 集影片的配套 notebook。' },
  { id: 'x-jason', title: 'Systematically Improving Your RAG', source: 'Jason Liu', type: 'article', url: 'https://jxnl.co/writing/2024/05/22/systematically-improving-your-rag/', why: '用資料和 eval 驅動的改善方法論。' },
  { id: 'x-course', title: 'RAG 完整課程', source: 'DeepLearning.AI', type: 'link', url: 'https://www.deeplearning.ai/courses/retrieval-augmented-generation', why: '約 26 小時，第一個模組免費。想深入再看。' },
];

const OPS = [
  { id: 'incremental', title: '資料一直在變，怎麼只重算有變的？', source: 'LangChain', type: 'link', mins: 4, url: 'https://www.langchain.com/blog/syncing-data-sources-to-vector-stores', why: '向量庫版的增量載入：用 hash 判斷哪些文件變了，只重算有變的部分，並清掉過時的資料。', note: '2023 年的文章，程式碼的 import 路徑已經過時，看觀念就好', qs: ['Record manager 記了哪些東西？', '來源文件被刪掉時，向量庫裡的舊資料怎麼辦？'] },
  { id: 'model-migration', title: '換 embedding 模型，不停機', source: 'Qdrant', type: 'link', mins: 40, url: 'https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/', why: '換模型就是一次 backfill：兩套 collection 並行、新資料兩邊都寫，算完再切流量。', note: '標示 40 分鐘是跟著做完的時間；只看觀念的話，讀到 Option 2 約 5 分鐘', qs: ['為什麼舊向量不能和新向量混在一起用？', '切換之前，要怎麼確認新模型真的比較好？'] },
  { id: 'quantization', title: '向量太占記憶體？用量化省 32 倍', source: 'Hugging Face', type: 'link', mins: 25, url: 'https://huggingface.co/blog/embedding-quantization', why: '向量太占記憶體時，先降低精度（binary、int8），再重新打分數，成本可以少一個數量級，準確度還留得住。', qs: ['Binary 和 int8 量化各省多少？各掉多少準確度？', 'Rescoring 在做什麼？'] },
];

const INTERVIEW = [
  {"title": "Chunking", "qEn": "How do you choose a chunking strategy?", "aEn": "It depends on the documents and the questions. I start with a simple recursive splitter, around 300 to 500 tokens with some overlap. I keep structure like headings, so each chunk has context. Then I measure retrieval recall on a test set. Semantic chunking costs more, and studies show the gain is not always worth it. So I only change the strategy when the eval shows a problem.", "qZh": "你怎麼選 chunking 策略？", "aZh": "取決於文件和問題的類型。我會先用簡單的遞迴切分，大約 300–500 tokens，加一點重疊。保留標題之類的結構，讓每個 chunk 都帶有上下文。接著在測試集上量 retrieval recall。語意切分成本比較高，研究也顯示效果不一定值得，所以只有 eval 顯示有問題時，我才會換策略。", "links": [["Chroma 報告", "https://research.trychroma.com/evaluating-chunking"], ["Is Semantic Chunking Worth the Computational Cost?（arXiv）", "https://arxiv.org/html/2410.13070v1"]]},
  {"title": "Hybrid Search 與 RRF", "qEn": "What is hybrid search, and why use it?", "aEn": "Hybrid search runs keyword search, like BM25, and vector search together. Vector search is good at meaning. Keyword search is good at exact terms, like product codes or names. I merge the two ranked lists with Reciprocal Rank Fusion. RRF uses ranks, not scores, so I don't need to normalize two different score scales.", "qZh": "什麼是 hybrid search？為什麼要用？", "aZh": "Hybrid search 是同時跑關鍵字檢索（例如 BM25）和向量檢索。向量檢索擅長抓語意，關鍵字檢索擅長抓精確的詞，例如產品型號或人名。我用 Reciprocal Rank Fusion 合併兩邊的排名。RRF 只看名次、不看分數，所以不用把兩種尺度不同的分數做正規化。", "links": [["Supabase hybrid search", "https://supabase.com/docs/guides/ai/hybrid-search"], ["iThome：中文 RAG 怎麼做好 Hybrid Search？", "https://ithelp.ithome.com.tw/articles/10407666"]]},
  {"title": "Reranking", "qEn": "Why add a reranker? What is the trade-off?", "aEn": "An embedding model encodes the query and the document separately, so it is fast but less accurate. A reranker is a cross-encoder. It reads the query and the document together, so it is more accurate but slower. So I use two stages. First, I retrieve maybe 50 candidates quickly. Then the reranker picks the top 5. The trade-off is extra latency and cost.", "qZh": "為什麼要加 reranker？取捨是什麼？", "aZh": "Embedding 模型把 query 和文件分開編碼，速度快但比較不準。Reranker 是 cross-encoder，會把 query 和文件放在一起讀，比較準但比較慢。所以分兩階段：先快速撈大約 50 個候選，再讓 reranker 挑出前 5 名。代價是多了延遲和成本。", "links": [["Pinecone rerankers", "https://www.pinecone.io/learn/series/rag/rerankers/"]]},
  {"title": "RAG 評估", "qEn": "How do you evaluate a RAG system?", "aEn": "I evaluate retrieval and generation separately. For retrieval, I use a labeled question set and measure recall and precision of the retrieved chunks. For generation, I check faithfulness, which means the answer is supported by the context, and answer relevance. I use an LLM judge, but I first check that it agrees with my own labels. I also read real traces to find failure modes.", "qZh": "你怎麼評估一個 RAG 系統？", "aZh": "我會把檢索和生成分開評估。檢索的部分，用標註好的問題集量撈回來的 chunk 的 recall 和 precision。生成的部分，看 faithfulness（答案有沒有根據 context）和 answer relevance。我會用 LLM 當評審，但會先確認它的判斷和我自己的標註一致。另外也會讀真實的 trace，找出失敗模式。", "links": [["Hamel evals FAQ", "https://hamel.dev/blog/posts/evals-faq/"], ["DataCamp：RAG evaluation with Ragas", "https://www.datacamp.com/tutorial/rag-evaluation-with-ragas"], ["ihower：Evals 自動化的三個常見錯誤", "https://blog.aihao.tw/2026/08/24/automate-ai-evals-correctly/"]]},
  {"title": "文件解析", "qEn": "What is the hardest part of RAG in production?", "aEn": "Often it is document parsing, not the model. Real documents have tables, PDFs, headers, and images. If parsing breaks a table, retrieval cannot fix it later. So I check parsed output by eye early, and I keep metadata like the title, source, and date with each chunk.", "qZh": "RAG 上線後最難的部分是什麼？", "aZh": "很多時候是文件解析，而不是模型。真實的文件有表格、PDF、頁首、圖片。如果解析時把表格弄壞了，後面的檢索也救不回來。所以我會在早期親自看過解析結果，並在每個 chunk 上保留標題、來源、日期等 metadata。", "links": [["ihower：瓶頸在文件解析", "https://blog.aihao.tw/2026/07/26/beyond-rag-llamaindex-workshop/"]]},
  {"title": "RAG、Fine-tuning、Long Context 怎麼選", "qEn": "When do you use RAG instead of fine-tuning or long context?", "aEn": "RAG is for knowledge that changes often or needs citations. Fine-tuning is for style, format, or a special task, not for adding facts. Long context works for a few documents, but it is expensive and slow at scale. In practice I often combine them, for example RAG with a long-context model.", "qZh": "什麼時候用 RAG，而不是 fine-tuning 或 long context？", "aZh": "RAG 適合經常變動、或需要附引用來源的知識。Fine-tuning 適合調整風格、格式或特定任務，不適合拿來加知識。Long context 在文件少的時候可行，但規模一大就又貴又慢。實務上常常混合使用，例如 RAG 搭配長 context 的模型。", "links": []},
  {"title": "Agentic RAG", "qEn": "What is agentic RAG, and when is it worth it?", "aEn": "In normal RAG, we always retrieve once and then answer. In agentic RAG, the model decides. It can skip retrieval, rewrite the query, retrieve again, or check its own answer. It helps with complex or multi-step questions. But it adds latency and is harder to debug, so I use it only when simple RAG fails on those questions.", "qZh": "什麼是 agentic RAG？什麼時候值得用？", "aZh": "一般的 RAG 固定先檢索一次再回答。Agentic RAG 則由模型自己決定：可以不檢索、改寫 query、再檢索一次，或檢查自己的答案。它對複雜或需要多步驟的問題有幫助，但會增加延遲，也比較難除錯，所以只有簡單的 RAG 在這類問題上失敗時，我才會用。", "links": [["LangGraph 官方：Agentic RAG", "https://docs.langchain.com/oss/python/langgraph/agentic-rag"]]},
  {"title": "GraphRAG", "qEn": "What problem does GraphRAG solve?", "aEn": "Normal RAG is good at local questions, where the answer is in a few chunks. It is bad at global questions, like \"What are the main themes in all these documents?\" GraphRAG uses an LLM to build an entity graph and summaries of related groups. Then it answers from those summaries. The cost is that indexing is expensive.", "qZh": "GraphRAG 解決什麼問題？", "aZh": "一般的 RAG 擅長局部問題，也就是答案只在少數幾個 chunk 裡。但它不擅長全域問題，例如「這些文件的主要主題是什麼？」GraphRAG 用 LLM 建立實體關係圖，並幫相關的群組寫摘要，再根據這些摘要回答。代價是建索引很貴。", "links": [["Microsoft：From Local to Global（GraphRAG 論文）", "https://arxiv.org/abs/2404.16130"]]},
  {"title": "幻覺（Hallucination）", "qEn": "How do you reduce hallucination in a RAG system?", "aEn": "First, improve retrieval, because many hallucinations come from missing context. Second, tell the model to answer only from the context, and to say \"I don't know\" when the context is not enough. Third, show citations, so users can check. Finally, measure faithfulness in the eval set.", "qZh": "怎麼降低 RAG 系統的幻覺？", "aZh": "第一，先改善檢索，因為很多幻覺來自 context 裡缺資料。第二，要求模型只根據 context 回答，資料不足時就說「不知道」。第三，附上引用來源，讓使用者可以查證。最後，在 eval 集上量 faithfulness。", "links": []},
  {"title": "增量更新", "qEn": "Your data changes every day. How do you keep the vector store fresh without re-embedding everything?", "aEn": "I treat it like an incremental load. For each chunk I store a hash of its content and metadata, plus its source id. On each scheduled run, chunks with an unchanged hash are skipped, so no embedding call. Changed chunks are re-embedded and written. Old chunks from a source that no longer exist are deleted. It is the same as an ETL upsert plus cleanup of stale rows. The only extra step is embedding, and that is the expensive step.", "qZh": "資料每天都在變。你怎麼讓向量庫保持最新，又不用每天全部重算？", "aZh": "把它當成增量載入來做。每個 chunk 存一個 hash（內容加 metadata）和來源 id。每次排程重跑時，hash 沒變的就跳過，不重算 embedding；有變的才重算、寫入；同一個來源裡已經不存在的舊 chunk 就刪掉。這和 ETL 的 upsert 加上清掉過時資料是同一件事，只是多了 embedding 這一步，而它正是最花錢的一步。", "links": [["LangChain：Syncing data sources to vector stores", "https://www.langchain.com/blog/syncing-data-sources-to-vector-stores"]]},
  {"title": "換 embedding 模型", "qEn": "A new embedding model is more accurate. How do you switch to it without hurting the live service?", "aEn": "Old and new vectors live in different spaces, so they cannot be mixed. Everything must be re-embedded, like a backfill. I use blue-green: create a new collection, write new data to both, and re-embed old data in the background. Before switching, I compare retrieval quality on my own test queries. I switch traffic only if the new model is better, and I keep the old collection for a quick rollback. This needs the original text, so I always store it.", "qZh": "新的 embedding 模型比較準。你要怎麼換上去，又不影響線上服務？", "aZh": "舊向量和新向量不在同一個空間，不能混用，所以全部都要重算，等於一次 backfill。我會用 blue-green：開一個新的 collection，新資料兩邊都寫，背景再把舊資料用新模型重算。切換前，先用自己的測試問題比較兩邊的檢索品質，確定新的比較好才切流量；舊的先留著，出問題可以馬上切回來。前提是原文要存著，沒有原文就沒辦法重算。", "links": [["Qdrant：Migrate to a New Embedding Model", "https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/"]]},
  {"title": "Recall@k 與 MRR（附算例）", "qEn": "You say retrieval got better. What numbers prove it? Walk me through an example.", "aEn": "I use a labeled question set and two metrics. Recall@k asks whether the right chunk is in the top k, because the model only sees the top k. MRR takes the rank of the first right chunk, inverts it, and averages, so it shows how high the right chunk ranks. Example: 3 questions, each with 1 right chunk, ranked 1st, 3rd, and not in the top 5. Recall@1 = 1/3 ≈ 0.33. Recall@5 = 2/3 ≈ 0.67. MRR = (1 + 1/3 + 0) / 3 ≈ 0.44, where a miss counts as 0. After a change, I rerun the same questions. Only higher numbers count as better.", "qZh": "你說檢索變好了，要用什麼數字證明？舉個例子算給我看。", "aZh": "我會用標註好的問題集，看兩個指標。Recall@k：正確的段落有沒有出現在前 k 名，因為模型只看得到前 k 名。MRR：第一個正確段落排第幾名，取倒數再平均，看它排得夠不夠前面。例子：3 個問題，各有 1 個正確段落，分別排第 1 名、第 3 名、沒進前 5 名。Recall@1 = 1/3 ≈ 0.33，Recall@5 = 2/3 ≈ 0.67，MRR = (1 + 1/3 + 0) / 3 ≈ 0.44（沒進前 5 名的算 0）。改完之後在同一組問題上重算，數字變高才算真的變好。", "links": []}
];

const SECTIONS = [
  { id: 'video', title: 'RAG From Scratch', sub: '17 集：前 14 集每集 5–8 分鐘，最後 3 集較長', tag: '必修', goal: '學完能講：RAG 的三個步驟，以及每種改善檢索的方法在解決什麼問題', hue: 12, main: true,
    items: EPISODES.map(([start, title, why, qs], i) => {
      const end = EPISODES[i + 1]?.[0];
      return { id: `e${i + 1}`, title, why, qs, type: 'video', source: 'Lance Martin（freeCodeCamp）',
        yt: RAG_VIDEO, start, end, mins: Math.round(((end ?? RAG_VIDEO_END) - start) / 60),
        links: [['這集的程式碼（Jupyter notebook）', NOTEBOOK(i + 1)]] };
    }) },
  { id: 'articles', title: '關鍵文章', sub: '一篇解決一個環節', tag: '加深', goal: '學完能講：解析、切塊、hybrid、rerank、評估這些上線關鍵，各有數字可以引用', hue: 265, main: true, items: ARTICLES },
  { id: 'ops', title: '上線與維運', sub: '資料工程的老問題，換成向量版', tag: '加深', goal: '學完能講：資料更新時怎麼只重算有變的部分、換 embedding 模型怎麼不停機、向量太占記憶體怎麼省', hue: 40, main: true, items: OPS },
  { id: 'interview', title: '面試翻卡', sub: '先自己講一次，再翻答案', tag: '面試', goal: '學完能講：12 題常見 RAG 面試題的完整回答', hue: 160, main: true,
    items: INTERVIEW.map((c, i) => ({ ...c, id: `q${i + 1}`, type: 'card', source: '面試翻卡', mins: 2, why: c.qZh })) },
  { id: 'llm', title: 'LLM 基礎', sub: '從直覺到論文', tag: '選修', goal: '學完能講：attention 和 Transformer 在做什麼。不是看懂 RAG 的前提，想深入再看', hue: 210, main: true, items: LLM },
  { id: 'extras', title: '選讀', sub: '有興趣再看', hue: 320, main: false, items: EXTRAS },
];

// One-line teaser per main item, shown on the home hero, watch page and map.
const HOOKS = {e1:'世界上大部分的資料是私有的，LLM 從沒讀過。怎麼讓它回答？',e2:'電腦不懂文字的意思，怎麼知道哪份文件和你的問題有關？',e3:'把每段文字變成空間裡的一個點，找資料就變成了量距離。',e4:'找到資料只做了一半。怎麼讓模型照著資料回答？',e5:'問題問得不好，就找不到對的資料。換幾種問法會怎樣？',e6:'四種問法，四份不同的搜尋結果，到底該聽誰的？',e7:'把大問題拆成小問題，前一題的答案還能幫下一題。',e8:'問得太細反而找不到。為什麼先問籠統一點會有用？',e9:'先讓 AI 編一個假答案，再拿去搜尋，為什麼可能找得更準？',e10:'資料放在三個不同的地方，誰來決定該去哪裡找？',e11:'「找 2024 年後的影片」，怎麼變成資料庫看得懂的條件？',e12:'拿摘要去搜尋，卻把整份文件交給模型。為什麼要分開？',e13:'答案散落在五、六段文字裡，只抓前幾段就會漏。怎麼辦？',e14:'一整段文字壓成一個向量，細節會不會不見？',e15:'找回來的資料沒用，能不能讓它自己發現，再重找一次？',e16:'不是每個問題都要查資料。能不能先看題目再決定？',e17:'模型一次能讀上百萬 token 了，RAG 是不是該淘汰了？',
'not-vector':'門檻設 0.8，搜「法國首都」找得到，搜「法國所有城市」卻漏掉正確答案。為什麼？',parsing:'正確的那一頁明明就在 prompt 裡，模型還是答錯數字。問題出在哪？',chunking:'只是換個切法，recall 最多差 9%。而你用的預設值，可能正是比較差的那種。',contextual:'「公司營收成長 3%」。哪家公司？哪一季？一段話離開原文，還看得懂嗎？',rerankers:'Pinecone 估算：準的方法掃 4 千萬筆要 50 小時以上，快的不到 0.1 秒。怎麼兩個都要？',hybrid:'關鍵字和語意搜尋各給一份排名。一段 SQL 怎麼把它們合成一份？','evals-faq':'他們把 60–80% 的開發時間花在錯誤分析和評估上。到底在看什麼？',incremental:'每天重跑一次索引，10 份文件只改了 2 份。另外 8 份的 embedding 也要重算嗎？','model-migration':'換一個更準的 embedding 模型，舊的向量還能用嗎？上線中的搜尋要停多久？',quantization:'2.5 億筆向量光放進記憶體就要 1TB。能不能省 32 倍，準確度還留住九成以上？',
'search-frontier':'18 種搜尋技術，兩位做了快二十年的老手告訴你：哪些現在就該做。',
q1:'「chunk 要切多大？」先別報數字，好答案的第一句是什麼？',q2:'語意搜尋那麼強，為什麼遇到產品型號可能失手？',q3:'已經搜尋過一次了，為什麼還要花時間再排一次？',q4:'RAG 答錯了，是沒找到資料，還是找到了卻答錯？',q5:'上線後最難的常常不是模型，那會是什麼？',q6:'想讓模型學會新知識，為什麼不該先想到 fine-tuning？',q7:'讓模型自己決定要不要查資料，什麼時候不值得？',q8:'「這批文件在講什麼？」為什麼會難倒一般的 RAG？',q9:'模型亂編答案，第一個該修的為什麼不是模型？',q10:'資料每天都在變，向量庫要每天全部重算一次嗎？',q11:'新模型比較準，但舊的向量有幾百萬筆。怎麼換才不用停機？',q12:'「檢索變好了」要用什麼數字證明？3 個問題就能算給你看。',
'attention-3b1b':'同一個字放在不同句子裡，意思就不一樣。模型怎麼看懂上下文？','attention-lee-1':'每句話長短不一，神經網路怎麼吃得下長度會變的輸入？','attention-lee-2':'CNN 其實是 self-attention 的特例？這集告訴你為什麼。',illustrated:'The animal didn\'t cross the street because it was too tired. 模型怎麼知道 it 是誰？',paper:'八顆 GPU、3.5 天，2017 年的一篇論文完全拿掉了 RNN。憑什麼？'};

// "You already know X" bridge for data/ML people, shown on the map page.
const BRIDGE = [
  ['切塊（chunking）', 'ETL 的 transform：把大文件切成一筆筆可以索引的紀錄'],
  ['Embedding', '由文字算出來的特徵向量（衍生欄位）。和 TF-IDF 一樣是向量，但是稠密、而且懂語意'],
  ['向量資料庫', '專門找「最近的點」的索引，就像 B-tree 之於 WHERE'],
  ['BM25', '改良版 TF-IDF：比對關鍵字，型號、代碼這類精確字串靠它'],
  ['換 embedding 模型', 'backfill：舊向量不能混用，全部要重算'],
  ['Retrieval 評估', '排序評估：recall@k、MRR，和推薦系統一樣'],
  ['Rerank', '兩階段：先用快的方法召回，再用準的方法精排，像推薦系統的召回 → 排序'],
];
const FAST_TRACK = ['e1', 'e2', 'e3', 'e4', 'parsing', 'chunking', 'hybrid', 'rerankers', 'evals-faq', 'q1', 'q4'];
