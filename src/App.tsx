import React, { useState, useEffect } from 'react';
import { apiData } from './data/apiData';
import { Search, Info, DollarSign, Zap, CheckCircle2, Music, ExternalLink, RefreshCw, Lock, KeyRound } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from './firebase';
import { ref, onValue } from 'firebase/database';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('app_authenticated') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [actualPassword, setActualPassword] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isCheckingPassword, setIsCheckingPassword] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [isFetchingRate, setIsFetchingRate] = useState(true);

  useEffect(() => {
    const passwordRef = ref(db, 'globalConfig/currentPassword');
    const unsubscribe = onValue(passwordRef, (snapshot) => {
      setActualPassword(snapshot.val());
      setIsCheckingPassword(false);
    }, (error) => {
      console.error("Firebase read error:", error);
      setIsCheckingPassword(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchExchangeRate = async () => {
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await response.json();
        if (data && data.rates && data.rates.KRW) {
          setExchangeRate(data.rates.KRW);
        }
      } catch (error) {
        console.error('Failed to fetch exchange rate:', error);
      } finally {
        setIsFetchingRate(false);
      }
    };

    fetchExchangeRate();
  }, []);

  const formatWithExchangeRate = (text: string) => {
    if (!exchangeRate) return text;
    return text.replace(/\$(\d+(?:\.\d+)?)/g, (match, p1) => {
      const usd = parseFloat(p1);
      const krw = usd * exchangeRate;
      const formattedKrw = krw < 100 
        ? krw.toLocaleString('ko-KR', { maximumFractionDigits: 1 })
        : Math.round(krw).toLocaleString('ko-KR');
      return `₩${formattedKrw} (${match})`;
    });
  };

  const filteredData = apiData.filter(api => 
    api.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    api.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
    api.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === actualPassword) {
      setIsAuthenticated(true);
      sessionStorage.setItem('app_authenticated', 'true');
      setErrorMsg('');
    } else {
      setErrorMsg('비밀번호가 일치하지 않습니다.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full border border-gray-100"
        >
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">앱 잠금 해제</h2>
          <p className="text-center text-gray-500 mb-8 text-sm">
            이 앱에 접근하려면 비밀번호를 입력해주세요.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                  placeholder="비밀번호 입력"
                  disabled={isCheckingPassword}
                />
              </div>
              {errorMsg && (
                <p className="mt-2 text-sm text-red-600">{errorMsg}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={isCheckingPassword || !passwordInput}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isCheckingPassword ? '연결 중...' : '접속하기'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <span className="text-blue-600">AI</span> 음악 API 탐색기
              </h1>
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                구글, OpenAI, Suno 등 음악 생성 관련 AI API의 비용 및 할당량 정보
                {isFetchingRate ? (
                  <span className="inline-flex items-center text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> 환율 정보 불러오는 중...
                  </span>
                ) : exchangeRate ? (
                  <span className="inline-flex items-center text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    실시간 환율 적용됨 ($1 = ₩{Math.round(exchangeRate).toLocaleString()})
                  </span>
                ) : null}
              </p>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full md:w-80 pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                placeholder="API 이름, 제공자, 기능 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredData.map((api, index) => (
            <motion.div
              key={api.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              <div className={`p-6 border-b border-gray-100 ${api.bgColor}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${api.color} text-white shadow-sm`}>
                      <api.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{api.name}</h2>
                      <p className={`text-sm font-medium ${api.textColor}`}>{api.provider}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-600 shadow-sm">
                    {api.pricingType}
                  </span>
                </div>
                <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                  {api.description}
                </p>
              </div>

              <div className="p-6 flex-1 flex flex-col gap-5">
                {/* Quota & Cost Info */}
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 bg-green-100 p-1 rounded text-green-600">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">무료 할당량</h3>
                      <p className="text-sm font-medium text-gray-900 mt-0.5">{api.freeQuota}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 bg-blue-100 p-1 rounded text-blue-600">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">비용 (Cost)</h3>
                      <p className="text-sm font-medium text-gray-900 mt-0.5">{formatWithExchangeRate(api.costPerUnit)}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div className="mt-0.5 text-orange-500">
                      <Info className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">생성 가능량 (가성비)</h3>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">{formatWithExchangeRate(api.generationYield)}</p>
                    </div>
                  </div>
                </div>

                {/* Features */}
                <div className="mt-auto pt-4 border-t border-gray-100">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">주요 기능</h3>
                  <ul className="grid grid-cols-2 gap-2 mb-4">
                    {api.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <CheckCircle2 className={`w-3.5 h-3.5 ${api.textColor}`} />
                        <span className="truncate">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a 
                    href={api.websiteUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-colors border ${api.borderColor} ${api.textColor} hover:bg-gray-50`}
                  >
                    공식 사이트 방문 <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredData.length === 0 && (
          <div className="text-center py-20">
            <Music className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">검색 결과가 없습니다</h3>
            <p className="text-gray-500 mt-1">다른 검색어를 입력해 보세요.</p>
          </div>
        )}
      </main>
    </div>
  );
}
