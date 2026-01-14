import os
from operator import itemgetter
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.llms import Ollama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

KNOWLEDGE_BASE_PATH = "data/knowledge_base.md"
PERSIST_DIRECTORY = "data/chroma_db"

vectorstore = None
retriever = None

def initialize_rag():
    """RAG sistemini hazırlar (Embeddings oluşturur ve Vektör DB'ye yazar)"""
    global vectorstore, retriever
    
    if not os.path.exists(KNOWLEDGE_BASE_PATH):
        print("Bilgi bankası bulunamadı!")
        return

    print("RAG Sistemi Başlatılıyor... (Lütfen bekleyiniz, model yükleniyor)")
e
    loader = TextLoader(KNOWLEDGE_BASE_PATH, encoding="utf-8")
    docs = loader.load()

    text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    splits = text_splitter.split_documents(docs)

    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

    vectorstore = Chroma.from_documents(
        documents=splits, 
        embedding=embeddings, 
        persist_directory=PERSIST_DIRECTORY
    )
    
    retriever = vectorstore.as_retriever(search_kwargs={"k": 2})
    print("✅ RAG Sistemi Hazır!")

def analyze_with_rag(symbol: str, indicators: dict):
    """
    Ollama + RAG kullanarak analiz yapar.
    """
    global vectorstore, retriever
    
    if not vectorstore:
        initialize_rag()

    llm = Ollama(model="mistral", base_url="http://host.docker.internal:11434") 
    
    template = """
    Sen uzman bir kripto para analistisin. Aşağıdaki "Bağlam" (Context) içindeki stratejileri kullanarak, 
    verilen teknik verileri yorumla.

    Bağlam (Bilgi Bankasından):
    {context}

    Analiz Edilecek Veriler:
    - Sembol: {symbol}
    - Fiyat: {price}
    - RSI: {rsi}
    - SMA (50): {sma_50}

    Soru: Bu verilere göre teknik durum nedir? Yatırım tavsiyesi vermeden riskleri ve fırsatları yorumla.
    Cevap:
    """
    
    prompt = ChatPromptTemplate.from_template(template)

    chain = (
        {
            "context": itemgetter("symbol") | retriever, 
            "symbol": itemgetter("symbol"), 
            "price": itemgetter("price"), 
            "rsi": itemgetter("rsi"), 
            "sma_50": itemgetter("sma_50")
        }
        | prompt
        | llm
        | StrOutputParser()
    )

    try:
        response = chain.invoke({
            "symbol": symbol,
            "price": str(indicators['close_price']),
            "rsi": str(indicators['rsi']),
            "sma_50": str(indicators['sma_50'])
        })
        return response
    except Exception as e:
        return f"Ollama Hatası (Modelin yüklü olduğundan emin olun 'ollama pull mistral'): {e}"
