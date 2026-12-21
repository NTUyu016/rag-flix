// Check-you-watched quizzes: 3 questions per main video/article item (flashcards have none).
// { q, a: [correct, wrong, wrong], at: seconds to jump back to (videos only), src: quote from the source that proves the answer }
// Options are shuffled when shown. Pass = 2 of 3 correct. Keep wrong options as long and as plausible as the correct one.
const QUIZ = {
  e1: [
    { q: '為什麼需要 RAG？', a: ['大部分資料是私有的，LLM 訓練時沒看過', '網路上的公開資料太少，不夠拿來訓練 LLM', '公開資料已經被 LLM 全部背下來了'], at: 30, src: "most of the world's data is private" },
    { q: '這集把 RAG 分成哪三個步驟？', a: ['Indexing、retrieval、generation', 'Chunking、routing、reranking', 'Embedding、fine-tuning、evaluation'], at: 120, src: 'there\'s a process of indexing of external data' },
    { q: '影片最後提到的 active RAG 在做什麼？', a: ['替文件和答案打分數，不及格就重來', '讓使用者自己挑選要放進 prompt 的文件', '一次檢索更多文件，提高找到的機率'], at: 300, src: 'grade documents grade answers' },
  ],
  e2: [
    { q: '為什麼文件要先切塊再做 embedding？', a: ['Embedding 模型一次能讀的長度有限', '切小塊後 embedding 的維度會降低', '向量庫規定每筆文字限 100 字內'], at: 480, src: 'split them because embedding models actually have limited context windows' },
    { q: '傳統的 sparse vector 記錄的是什麼？', a: ['每個詞在文件中出現的次數', '每個詞在句子中的位置', '整段文字壓縮後的語意'], at: 420, src: 'each value represents the number of occurrences' },
    { q: '影片中 OpenAI embedding 把文字變成多長的向量？', a: ['1536', '1024', '3072'], at: 570, src: 'vector of length 1536' },
  ],
  e3: [
    { q: '在 embedding 空間裡，兩份文件靠得很近代表什麼？', a: ['兩者語意相近', '兩者字數相近', '兩者用詞相同'], at: 720, src: 'documents in similar locations in space contain similar semantic information' },
    { q: '建 retriever 時的參數 k 是什麼？', a: ['要抓回幾個最近的文件', '每個文件要切成幾塊', 'Embedding 向量的維度'], at: 870, src: 'k tells you the number of nearby neighbors to fetch' },
    { q: '「找問題附近的文件」這種搜尋叫什麼？', a: ['KNN（k nearest neighbor）', 'BM25（best matching 關鍵字排序）', 'RRF（reciprocal rank fusion）'], at: 930, src: 'k nearest neighbor search' },
  ],
  e4: [
    { q: 'Generation 這一步主要在做什麼？', a: ['把找到的文件塞進 context，讓 LLM 回答', '用找到的文件即時微調 LLM，再讓它回答', '把問題轉成向量，找出距離最近的那些文件'], at: 990, src: 'stuffing them into the llm context window' },
    { q: '影片中的 prompt template 有哪兩個要填的欄位？', a: ['context 和 question', 'question 和 answer', 'document 和 score'], at: 1050, src: 'those keys can be like context and question' },
    { q: 'LangChain 用什麼把 prompt、LLM、parser 串成 chain？', a: ['LCEL（LangChain 表達式語言）', 'LangSmith（追蹤與除錯的平台）', 'LangGraph（建狀態機的框架）'], at: 1140, src: 'lang chain expression language' },
  ],
  e5: [
    { q: 'Multi-query 要解決什麼問題？', a: ['問題寫得不好，就找不到對的文件', '文件太長，embedding 放不下', '找到的文件太多，模型讀不完'], at: 1350, src: 'user queries um can be ambiguous' },
    { q: 'Multi-query 怎麼做？', a: ['把問題換幾種說法，各自去檢索', '把問題拆成子問題，依序回答', '把問題改得更抽象，再去檢索'], at: 1440, src: 'break it down into a few differently worded questions' },
    { q: '各個問法找回來的文件怎麼合併？', a: ['取聯集並去掉重複的', '只留每份都有的（交集）', '只留第一個問法的結果'], at: 1560, src: 'unique union of documents' },
  ],
  e6: [
    { q: 'RAG Fusion 和 multi-query 唯一的差別是什麼？', a: ['多了一步 RRF 排名融合', '多了一步把問題拆成子問題', '改用關鍵字搜尋取代向量'], at: 1770, src: "reciprocal rank fusion that's really the only difference" },
    { q: 'RRF 的輸入和輸出是什麼？', a: ['多份排名 → 一份合併排名', '一份排名 → 多份分組排名', '一個問題 → 多個改寫問題'], at: 1860, src: 'build a single consolidated list' },
    { q: '影片說 RRF 什麼時候特別好用？', a: ['很多份結果合併後，只想取前幾名', '只有一個向量庫、一種問法的時候', '想讓每份文件都平均被選到的時候'], at: 2010, src: 'only take the top three documents' },
  ],
  e7: [
    { q: 'Decomposition 在做什麼？', a: ['把一個問題拆成幾個子問題', '把一個問題換成幾種說法', '把一個問題改成更抽象的版本'], at: 2070, src: 'decompose it into a set of sub problems' },
    { q: '依序回答時，第二個子問題的 prompt 會多放什麼？', a: ['第一題的問答，加上這題的檢索結果', '前面各題檢索到的原文，加上這題的檢索結果', '只放原始問題，不放其他子問題'], at: 2310, src: 'question answer pair from the first question which we add to our prompt' },
    { q: '什麼情況適合「各自回答，再把答案串起來」？', a: ['子問題彼此獨立，答案互不依賴', '後面的子問題需要前面的答案', '只有一個子問題，不需要拆開'], at: 2370, src: "independent questions whose answers don't depend on each other" },
  ],
  e8: [
    { q: 'Step-back 和 decomposition 的方向有什麼不同？', a: ['Step-back 變抽象，decomposition 變具體', 'Step-back 變具體，decomposition 變抽象', '兩者都是把問題換幾種說法來檢索'], at: 2490, src: 'it tries to ask a more abstract question' },
    { q: '論文怎麼教模型產生 step-back 問題？', a: ['在 prompt 裡放幾個範例（few-shot）', '拿人工標好的問題資料微調模型（fine-tune）', '寫規則把問題裡的專有名詞換成較籠統的詞'], at: 2610, src: 'few shot examples from the paper' },
    { q: '最後拿什麼去檢索？', a: ['原始問題和 step-back 問題都檢索', '只檢索 step-back 產生的大問題', '只檢索原始問題，大問題只放 prompt'], at: 2760, src: 'we perform both retrievals' },
  ],
  e9: [
    { q: 'HyDE 的出發點是什麼？', a: ['問題和文件是很不一樣的文字', '文件太長，embedding 放不下', '使用者的問題常常拼錯字'], at: 2880, src: 'questions and documents are very different text objects' },
    { q: 'HyDE 拿什麼去檢索？', a: ['LLM 先寫出來的假設文件', '使用者原本輸入的那個問題', '從問題裡抽出來的幾個關鍵字'], at: 2910, src: 'translating raw questions into these hypothetical documents that are better suited for retrieval' },
    { q: '假設文件的內容是從哪裡來的？', a: ['LLM 本身的世界知識', '第一輪先檢索回來的文件', '網路搜尋找回來的結果'], at: 2970, src: 'embedded uh kind of world knowledge' },
  ],
  e10: [
    { q: 'Logical routing 怎麼決定問題要送去哪？', a: ['讓 LLM 依資料來源的描述推理決定', '比較問題和各來源的 embedding 距離', '統計問題裡出現哪些程式語言關鍵字'], at: 3150, src: 'give an llm knowledge of the various data sources' },
    { q: 'Semantic routing 怎麼決定用哪個 prompt？', a: ['問題和各 prompt 做 embedding，選最相似的', '讓 LLM 讀過各 prompt 的說明，再推理選擇', '把問題同時丟給每個 prompt，再挑最好的那份答案'], at: 3180, src: 'compute the similarity between our question and those prompts' },
    { q: '範例怎麼確保 LLM 只輸出三種文件來源之一？', a: ['把資料模型轉成 function schema 綁到 LLM', '先讓 LLM 自由回答，再用正規表示式把答案裡的來源名稱撈出來', '在 prompt 裡用粗體強調它只能回答三個選項之一'], at: 3240, src: 'classification plus function calling' },
  ],
  e11: [
    { q: 'Query construction 在做什麼？', a: ['把自然語言轉成資料庫的查詢語法', '把問題送到最適合的資料庫去查', '把問題改寫成幾種不同的說法'], at: 3570, src: 'taking natural language and converting it into particular domain specific language' },
    { q: '模型怎麼知道有哪些欄位可以篩選？', a: ['把 metadata 欄位寫成 schema 交給模型', '讓模型先讀過所有影片的完整內容，自己歸納出有哪些欄位', '先做一次語意搜尋，再從搜尋結果的文字裡挑出可用的欄位'], at: 3630, src: 'take the metadata fields that are present in our vector store' },
    { q: '問題裡提到日期時，產生的查詢會多出什麼？', a: ['發布日期的篩選條件', '依日期排序的結果', '一個日期的關鍵字'], at: 3810, src: 'search over for example publish date' },
  ],
  e12: [
    { q: 'Multi-representation indexing 的核心想法是什麼？', a: ['檢索用的單位和原始文件分開存', '同一份文件用兩種模型各做一次', '把文件切得越小，檢索就越準'], at: 3960, src: 'decoupling raw documents and the unit you use for retrieval' },
    { q: 'Vector store 裡 embed 的是什麼？', a: ['文件的摘要', '整份原文', '文件的標題'], at: 4020, src: 'you embed that summary' },
    { q: '找到摘要之後，交給 LLM 生成答案的是什麼？', a: ['完整的原始文件', '只有那段摘要', '摘要所在的 chunk'], at: 4050, src: 'return the full document for the llm to perform generation' },
  ],
  e13: [
    { q: 'RAPTOR 想解決什麼問題？', a: ['答案散在很多段落，超過 k 個 chunk', '文件太長，超過 embedding 的上限', '使用者的問題太短，找不到相關段落'], at: 4350, src: 'exceed you know the k parameter' },
    { q: 'RAPTOR 的樹是怎麼建出來的？', a: ['分群、每群做摘要，再對摘要重複', '依章節標題，從大到小切成一棵樹', '每份文件各做一次摘要，只做一層'], at: 4410, src: 'you cluster them and then you summarize each cluster' },
    { q: '最後放進索引的是什麼？', a: ['原始文件和各層摘要放在一起', '只放最上層那一份總摘要', '只放各層的摘要，不放原文'], at: 4680, src: "leaf text is all the raw documents and i'm appending to that all the summaries" },
  ],
  e14: [
    { q: 'ColBERT 對一般 embedding 的質疑是什麼？', a: ['整份文件壓成單一向量太受限', '向量的維度太高，計算太慢', '一般 embedding 無法同時處理問題和文件'], at: 4860, src: 'compressing a full document with all this nuance to single vector' },
    { q: 'ColBERT 的分數怎麼算？', a: ['每個問題 token 取最大相似度再加總', '所有 token 向量先平均，再算相似度', '只比問題和文件的第一個 token 向量'], at: 4950, src: 'the sum of the max similarities' },
    { q: '影片提醒 ColBERT 上線前要特別注意什麼？', a: ['延遲（latency）', '授權（license）', '準確度（accuracy）'], at: 4980, src: 'latency is definitely a question' },
  ],
  e15: [
    { q: 'CRAG 在檢索之後多做了什麼？', a: ['替每份文件打分數，看有沒有相關', '把每份文件做摘要，縮短 context', '把文件重新排序，只留前三名'], at: 5370, src: 'first you retrieve documents and then you grade them' },
    { q: '文件都不相關時，論文改用什麼？', a: ['網路搜尋（外部來源）', '直接回答「我不知道」並結束', '換另一個向量庫重新檢索'], at: 5430, src: 'you retrieve from an external source they use web search' },
    { q: 'LangGraph 把這種流程實作成什麼？', a: ['State machine（狀態機）', '一條固定順序的 LCEL chain', '一個自主決策的 ReAct agent'], at: 5310, src: 'this is known as we call a state machine' },
  ],
  e16: [
    { q: 'Adaptive RAG 結合了哪兩個想法？', a: ['Query analysis 加上流程中的即時檢查', 'Multi-query 加上 RRF 排名融合', 'RAPTOR 加上 ColBERT 細粒度比對'], at: 6450, src: 'tying together two ideas one is query analysis' },
    { q: '產生答案之後，檢查了哪兩件事？', a: ['有沒有幻覺、有沒有回答到問題', '有沒有附出處、語氣是否禮貌', '回答速度多快、花了多少 token'], at: 6450, src: 'check for hallucinations in my generation' },
    { q: 'Lance 怎麼比較 LangGraph 和 agent？', a: ['LangGraph 較不彈性，但很可靠', 'LangGraph 較彈性，但不太可靠', '兩者都很彈性，只是 agent 需要較大的模型'], at: 7740, src: 'less flexible but highly reliable' },
  ],
  e17: [
    { q: 'Multi-needle 實驗發現了什麼？', a: ['Needle 越多、要推理時，表現越差', 'Needle 越多，模型反而越容易找到', 'Context 越長，表現反而越來越好'], at: 8220, src: 'more facts is harder' },
    { q: '哪個位置的 needle 最容易被漏掉？', a: ['放在 context 開頭的', '放在 context 結尾的', '放在 context 正中間的'], at: 8370, src: 'needles towards the start of your context are harder to retrieve than towards the end' },
    { q: 'Lance 的結論是什麼？', a: ['RAG 不會死，但做法會改變（例如以整份文件為單位）', 'RAG 會被長 context 取代，只剩少數情境用得到', 'RAG 不會改變，繼續以小 chunk 檢索為主'], at: 8460, src: 'rag is not dead but it will change' },
  ],
  'not-vector': [
    { q: '作者認為 LLM 在搜尋裡最大的價值是什麼？', a: ['把問題翻成結構化的篩選條件', '算出比較好的 embedding 向量', '把找到的結果重新排序一次'], src: 'LLM 最大的價值不是拿來算 embedding，而是拿來做 query understanding' },
    { q: '「Embedding 擁擠」指的是什麼？', a: ['同領域文件擠在一起，相似度差不多', '向量維度太高，資料庫存不下來', '太多人同時查詢，搜尋變得很慢'], src: 'cosine similarity 可能都在 0.8-0.9 之間' },
    { q: 'Vector search 應該放在架構的哪個位置？', a: ['當 fallback，處理無法結構化的部分', '當第一關，先用它大範圍撈出所有可能的候選', '只適合用在文件很少、不需要篩選的小型資料集'], src: 'vector search 應該是 fallback，不是第一選擇' },
  ],
  parsing: [
    { q: '投影片說，RAG 一路往前追，最深的瓶頸在哪？', a: ['文件解析時，結構被丟掉了', '生成時，模型不夠聰明', '檢索時，embedding 不夠好'], src: '解析裡面，瓶頸是文件結構被丟掉了' },
    { q: 'DBS 美元存款的例子裡，模型為什麼答錯？', a: ['表格被攤平，模型抓錯了欄', '檢索時沒撈到對的那一頁', '模型自己編了一個數字'], src: '對的頁、錯的欄' },
    { q: '投影片認為投資報酬率最高的單一改動是什麼？', a: ['Cross-encoder reranking', '多加幾個 few-shot 範例到 prompt 裡', '把 top-k 調大，多撈幾份文件進 prompt'], src: '投資報酬率第一名: cross-encoder reranking' },
  ],
  chunking: [
    { q: '這份報告在哪個層級評估檢索？', a: ['Token 層級', '整份文件層級', '單一句子層級'], src: 'evaluating retrieval performance at the token level' },
    { q: '他們對熱門切塊工具的預設值有什麼發現？', a: ['有些預設值表現相對很差', '大部分預設值都比自訂設定差很多', '預設值表現普通，沒有特別好或差'], src: 'default settings for certain popular chunking strategies can lead to relatively poor performance' },
    { q: '減少 chunk overlap 對 IoU 有什麼影響？', a: ['IoU 提高，因為它懲罰重複資訊', 'IoU 下降，因為漏掉的資訊變多', '沒有影響，IoU 只看 chunk 大小'], src: 'reducing chunk overlap improves IoU scores' },
  ],
  contextual: [
    { q: '傳統 RAG 切塊後會遇到什麼問題？', a: ['Chunk 失去上下文，看不出在講誰', 'Chunk 太長，超過 embedding 上限', 'Chunk 太多，向量資料庫存不下'], src: "The company's revenue grew by 3% over the previous quarter." },
    { q: 'Contextual Retrieval 怎麼做？', a: ['替每個 chunk 加上一段說明再建索引', '替每份文件加上一段通用摘要再建索引', '先讓模型寫一個假答案，再拿去建索引'], src: 'usually 50-100 tokens, is prepended to the chunk' },
    { q: 'BM25 特別擅長哪種查詢？', a: ['精確的代碼，例如 "TS-999"', '意思相近、但用詞完全不同的問題', '答案需要整合很多份文件的問題'], src: 'Error code TS-999' },
  ],
  rerankers: [
    { q: '為什麼不能把 top_k 調很大，全部塞給 LLM？', a: ['塞太多，LLM 反而更難找到資訊', '向量資料庫一次只能回傳十筆', 'Embedding 模型會因此變得不準'], src: 'context stuffing is a bad idea' },
    { q: 'Reranker（cross-encoder）為什麼比 bi-encoder 準？', a: ['它把問題和文件一起讀，資訊損失少', '它的向量維度比較高，存的資訊多', '它事先把所有文件都算好了分數'], src: 'a reranker can receive the raw information directly into the large transformer computation' },
    { q: '為什麼要分兩階段，而不是全部都用 reranker？', a: ['Reranker 太慢，無法掃全部資料', 'Reranker 每次輸出都不穩定，結果會變', 'Reranker 只能處理英文，其他語言會失效'], src: "we'd be waiting more than 50 hours" },
  ],
  hybrid: [
    { q: 'Hybrid search 結合了哪兩種搜尋？', a: ['關鍵字搜尋和語意搜尋', '兩個不同的向量模型', '語意搜尋和圖片相似度搜尋'], src: 'combines full text search (searching by keyword) with semantic search' },
    { q: '關鍵字排第 3、語意排第 9，文中 RRF 範例算出的分數是？', a: ['1/3 + 1/9 ≈ 0.444', '1/(3 + 9) ≈ 0.083', '(3 + 9) / 2 = 6'], src: '1 3 + 1 9 = 0.444' },
    { q: '什麼情境用關鍵字搜尋就很理想？', a: ['在程式碼庫找確切的錯誤訊息', '在心理健康論壇找類似的經驗', '在購物網站找類似的推薦商品'], src: 'For a code repository where developers need to find exact lines of code or error messages' },
  ],
  'evals-faq': [
    { q: 'FAQ 說 evals 裡最重要的活動是什麼？', a: ['Error analysis（錯誤分析）', 'LLM-as-judge（讓模型當評審）', 'Benchmark（跑公開的標準測驗）'], src: 'Error analysis is the most important activity in evals' },
    { q: '為什麼建議用 pass/fail，而不是 1–5 分？', a: ['打分數時大家常選中間值', 'pass/fail 讓標註者不用看 trace 就能判斷', '二元標籤可以直接拿來訓練 reranker'], src: 'annotators often default to middle values' },
    { q: '把開放式筆記歸成「failure taxonomy」的步驟叫什麼？', a: ['Axial coding', 'Open coding', 'Theoretical saturation'], src: 'Axial coding is the most important step' },
  ],
  incremental: [
    { q: '你每天重跑一次索引，但大部分文件都沒改。Indexing API 怎麼知道哪些不用重算 embedding？', a: ['對每份文件算 hash（內容加 metadata），和上次存的比對', '比對檔案的修改時間，比上次索引早的就跳過', '把新算的 embedding 和舊的比相似度，太像就跳過'], src: 'the document hash (hash of both page content and metadata)' },
    { q: '文中的例子：原本 10 份文件，一小時後換掉 2 份再重跑。實際做了哪些工作？', a: ['新增 2 筆、刪除 2 筆，其餘 8 筆跳過', '10 筆全部刪掉，再重新寫入 10 筆', '新增 2 筆，舊的 2 筆留著等人工清理'], src: 'the actual work we did was 2 additions and 2 deletions' },
    { q: '要讓 ChatLangChain 的資料每天保持最新，他們怎麼做？', a: ['用排程的 GitHub Action，每天跑一次 ingestion 腳本', '使用者每次提問時，即時重新抓取所有文件', '每週手動把整個向量資料庫刪掉重建'], src: 'Set up a scheduled Github Action to run the ingestion script daily' },
  ],
  'model-migration': [
    { q: '你想把 embedding 換成更好的模型。已經存好的舊向量怎麼辦？', a: ['全部用新模型重新算一次', '留著不動，只有新進的文件用新模型算', '用一個線性轉換，把舊向量對到新的空間'], src: 'Switching models requires re-embedding all vectors in your collection' },
    { q: 'Blue-green 遷移做到一半時，使用者的搜尋要查哪裡？', a: ['繼續查舊的 collection，新資料同時寫進兩邊', '直接查新的 collection，還沒算完的先找不到', '先暫停搜尋服務，等新的 collection 算完'], src: 'you keep searching the old collection while writing any data updates to both collections' },
    { q: '向量庫裡只存了向量，沒有存原文。換模型時會卡在哪裡？', a: ['重算需要原始資料，沒有原文就算不出新向量', '新模型的維度不同，舊索引的設定沒辦法沿用', '沒有原文，就沒辦法把新資料同時寫進兩邊'], src: 'Re-embedding requires access to the original data used to create the embeddings' },
  ],
  quantization: [
    { q: '你要放 2.5 億筆 1024 維的 float32 向量。光是放進記憶體，大約要多少？', a: ['約 1TB', '約 100GB', '約 10TB'], src: 'you would therefore need around 1TB of memory' },
    { q: '把 float32 向量轉成 binary（每個值只留 1 bit），記憶體和儲存空間可以省幾倍？', a: ['32 倍', '8 倍', '4 倍'], src: 'resulting in a 32x reduction in memory and storage usage' },
    { q: '先用 binary 向量撈候選，再用 float32 的 query 重新打分數（rescoring）。大約能保留多少檢索效果？', a: ['約 96%', '約 75%', '約 50%'], src: 'preserve up to ~96% of the total retrieval performance' },
  ],
  'search-frontier': [
    { q: '講者說 hybrid search 在多數組織是什麼地位？', a: ['已經是基本盤', '還在實驗階段', '已經被淘汰了'], src: '混合搜尋現在已經是「他接觸到的多數組織的 state of the art」' },
    { q: '傳統 RAG 和 agentic search 最大的差別是什麼？', a: ['Agentic 結果不好時，可以改寫查詢再搜一次', 'Agentic 只靠關鍵字，傳統 RAG 才用向量', 'Agentic 會把結果自動整理成報告，傳統 RAG 不會'], src: '傳統 RAG 只跑一次就定生死，agentic search 有迴圈可以自我修正' },
    { q: '如果只能先做一件事，講者建議做什麼？', a: ['Signals boosting', 'Learning to rank', 'Late interaction'], src: '就先做 signals boosting' },
  ],
  'attention-3b1b': [
    { q: '「mole」這個例子想說明什麼？', a: ['同一個字在不同上下文意思不同', '不常見的字需要更多 token 表示', '同一個字的向量在每層都會一樣'], at: 120, src: 'the word mole has different meanings in each one of these, based on the context' },
    { q: 'Query 和 key 的點積經過 softmax 後，得到的表格叫什麼？', a: ['Attention pattern', 'Embedding matrix', 'Positional encoding'], at: 600, src: 'We call this grid an attention pattern' },
    { q: '為什麼要做 masking？', a: ['不讓後面的 token 影響前面的', '不讓前面的 token 影響後面的', '不讓不重要的 token 佔用記憶體'], at: 720, src: 'prevent later tokens from influencing earlier ones' },
  ],
  'attention-lee-1': [
    { q: 'Self-attention 要處理的是哪種輸入？', a: ['一排向量，數量會改變', '一張圖，大小固定不變', '一個向量，長度固定不變'], at: 0, src: '我們說輸入是一排向量呢而且這個輸入的向量的數目是會改變的' },
    { q: '最常用的方法怎麼算兩個向量的關聯度 α？', a: ['q 和 k 做 dot product', 'q 和 k 串接後過 tanh', 'q 和 v 做 dot product'], at: 1320, src: '把q跟k做dot product以後得到一個 scalar這個scalar就是α' },
    { q: 'b1 是怎麼算出來的？', a: ['每個 v 乘上 α′ 再加總', '只取 α′ 最大的那個 v', '每個 k 乘上 α′ 再加總'], at: 1620, src: '我們就是把這邊的每一個v都乘上α\'得到b1' },
  ],
  'attention-lee-2': [
    { q: '為什麼需要 multi-head？', a: ['「相關」有很多種，各 head 負責一種', '一個 head 太大，要拆開才能平行算', '每個 head 負責句子中的不同位置'], at: 960, src: '不同的 q 負責不同的不同種類的相關性' },
    { q: '為什麼需要 positional encoding？', a: ['Self-attention 本身沒有位置資訊', 'Self-attention 只能看左邊的輸入', 'Self-attention 的輸入長度要固定'], at: 1260, src: '它根本就沒有位置的資訊' },
    { q: 'Self-attention 比 RNN 有效率，主要原因是什麼？', a: ['所有輸出可以平行計算', '它的參數量比較少', '它只需要看相鄰的輸入'], at: 2340, src: '它可以平行處理所有的輸出' },
  ],
  illustrated: [
    { q: '算出 attention 分數後，為什麼要除以 8？', a: ['8 是 key 維度 64 的平方根', '因為模型有 8 個 attention head', '因為 encoder 疊了 8 層'], src: 'divide the scores by 8 (the square root of the dimension of the key vectors' },
    { q: '論文的 Transformer 用了幾個 attention head？', a: ['8 個', '6 個', '12 個'], src: 'the Transformer uses eight attention heads' },
    { q: 'Encoder 裡每個 sub-layer 外面還包了什麼？', a: ['Residual connection 加 layer normalization', 'Dropout layer 加 batch normalization', 'Max pooling layer 加 layer normalization'], src: 'has a residual connection around it, and is followed by a layer-normalization step' },
  ],
  paper: [
    { q: 'Transformer 架構最大的特點是什麼？', a: ['只用 attention，不用 RNN 和 CNN', '用 attention 加強 RNN 的記憶力', '用 CNN 取代 RNN，再加上 attention'], src: 'dispensing with recurrence and convolutions entirely' },
    { q: 'RNN 的哪個特性讓它很難平行化？', a: ['必須一步一步依序計算', '參數量比 Transformer 大', '無法處理長度會變的輸入'], src: 'This inherently sequential nature precludes parallelization' },
    { q: '為什麼點積要乘上 1/√d_k？', a: ['避免點積太大，讓 softmax 梯度變很小', '避免點積太小，讓 softmax 輸出全一樣', '讓每個 head 的輸出加總起來剛好是 1'], src: 'pushing the softmax function into regions where it has extremely small gradients' },
  ],
};
