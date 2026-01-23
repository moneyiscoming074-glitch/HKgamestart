
import * as React from 'react';
import { useState } from 'react';
import { ChevronLeft, Shield, Scale, CreditCard, Lock, Eye, AlertCircle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export const Support: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();

  const sections = [
    {
      id: 'terms',
      icon: <Scale className="text-blue-500" size={20} />,
      title: language === 'zh' ? '服務條款 (Terms of Service)' : 'Terms of Service',
      content: language === 'zh' ? `
1. 平台性質：本應用程式僅作為體育活動組織者（場主）與參與者（用家）之間的媒介。
2. 用戶責任：用家需確保填寫的所有資料真實且準確。場主有責任維護活動品質，嚴禁發布虛假活動。
3. 行為規範：嚴禁任何形式的騷擾、歧視、賭博、商業廣告或詐騙行為。違反者將被永久封禁。
4. 爭議處理：若活動出現紛爭，平台將作為調停者，但最終民事責任由相關用戶承擔。` : `
1. Platform Role: This app acts as a bridge between sports organizers (Hosts) and participants (Users).
2. User Responsibility: Users must ensure all provided information is true. Hosts are responsible for the quality of the events.
3. Conduct: Any form of harassment, discrimination, gambling, commercial advertising, or fraud is strictly prohibited. Violators will be banned.
4. Dispute Resolution: The platform acts as a mediator, but civil liability remains with the involved parties.`
    },
    {
      id: 'payment',
      icon: <CreditCard className="text-green-500" size={20} />,
      title: language === 'zh' ? '支付與過帳政策' : 'Payment & Payout Policy',
      content: language === 'zh' ? `
1. 平台服務費：平台對每筆成功活動交易收取 5% 服務費，用於系統維護及支付網關支出。
2. 款項暫管：參加者付款後，款項由平台暫管。活動完成且參加者確認出席後，款項撥入場主帳戶。
3. 一鍵過帳：場主可於申請後的一個工作天內收到轉帳。
4. 退款及出席機制：
   - 參加者需於到達場地後手動按「確認出席」。
   - 如用家未有按「確認出席」，系統將於活動舉辦後 6 小時自動確認出席並撥款予場主。
   - 除非獲得場主同意，否則自動確認後不作退款。
   - 場主有權將未到場且未聯繫之玩家處理為 NO SHOW，這將影響玩家的誠信評分。
   - 13 小時以上取消：全額退款。12 小時內取消：預設不予退還。` : `
1. Platform Fee: A 5% service fee is deducted from each successful transaction.
2. Escrow: Payments are held until attendance is confirmed.
3. Payout: Funds arrive within 1 business day after request.
4. Refund & Attendance:
   - Participants must manually click "Confirm Attendance" at the venue.
   - If a user fails to click "Confirm Attendance", the system will auto-confirm 6 hours after the event starts.
   - No refunds will be issued after auto-confirmation unless agreed by the host.
   - Hosts reserve the right to mark players as NO SHOW if they fail to appear, affecting reliability scores.
   - Cancellation >13h: Full refund. <12h: Non-refundable by default.`
    },
    {
      id: 'aml',
      icon: <AlertCircle className="text-red-500" size={20} />,
      title: language === 'zh' ? '反洗錢及犯罪行為防治' : 'AML & Ethics Policy',
      content: language === 'zh' ? `
根據香港法律及國際反洗錢（AML）標準：
1. 洗錢定義：利用體育活動進行資金轉移、虚假交易或隱瞞非法所得來源。
2. 監測機制：平台會對異常高頻或大額交易進行審查，並保留延遲撥款的權利。
3. 措施：發現可疑行為將立即鎖定帳戶，並向香港聯合財富情報組（JFIU）舉報。` : `
In compliance with HK Laws:
1. AML: Using events for illegal fund transfers is prohibited.
2. Monitoring: Suspicious transactions trigger review and payout delays.
3. Measures: Suspicious accounts will be locked and reported to JFIU.`
    },
    {
      id: 'privacy',
      icon: <Eye className="text-purple-500" size={20} />,
      title: language === 'zh' ? '隱私與個人資料處理' : 'Privacy & Data Protection',
      content: language === 'zh' ? `
符合香港《個人資料（私隱）條例》（PCPD）：
1. 資料收集：僅用於活動辨識與通訊。
2. 數據權利：用家可隨時聯繫客服申請刪除帳戶及其關聯的所有個人數據。` : `
Compliant with HK PCPD:
1. Data: Collected only for event communication.
2. Rights: Users can request data deletion anytime.`
    }
  ];

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50 shadow-2xl border-x border-gray-200 relative pb-20 overflow-x-hidden">
      <div className="sticky top-0 bg-white z-20 border-b border-gray-100 p-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="font-black text-lg">{language === 'zh' ? '支援與條款' : 'Support & Legal'}</h1>
      </div>

      <div className="p-4 space-y-6">
        <div className="bg-secondary p-6 rounded-[2rem] text-white shadow-xl flex items-center gap-4">
            <div className="bg-white/10 p-4 rounded-3xl">
                <Shield size={32} className="text-primary" />
            </div>
            <div>
                <h2 className="font-black text-xl leading-tight">{language === 'zh' ? '安全第一' : 'Safety First'}</h2>
                <p className="text-xs text-blue-200 font-bold opacity-80">{language === 'zh' ? '了解我們的保障機制與法律條款' : 'Understand our protection and legal terms'}</p>
            </div>
        </div>

        <div className="space-y-4">
            {sections.map(section => (
                <details key={section.id} className="group bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <summary className="p-4 flex items-center justify-between cursor-pointer list-none hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                                {section.icon}
                            </div>
                            <span className="font-black text-gray-800">{section.title}</span>
                        </div>
                        <ChevronLeft size={20} className="text-gray-300 -rotate-90 group-open:rotate-90 transition-transform" />
                    </summary>
                    <div className="p-5 pt-0 border-t border-gray-50">
                        <div className="whitespace-pre-wrap text-sm text-gray-600 leading-relaxed font-medium">
                            {section.content}
                        </div>
                    </div>
                </details>
            ))}
        </div>

        <section>
          <h2 className="text-xl font-black mb-4 text-gray-800 px-2">{language === 'zh' ? '常見問題' : 'FAQ'}</h2>
          <div className="space-y-3">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <p className="font-bold text-gray-800 text-sm mb-1">{language === 'zh' ? '手續費是如何計算的？' : 'How is the platform fee calculated?'}</p>
              <p className="text-xs text-gray-500 leading-relaxed">
                  {language === 'zh' ? '系統會自動從場主的總收入中扣除 5%。例如活動收費 $100，場主實收 $95。' : 'The system automatically deducts 5% from the host total revenue. e.g. If fee is $100, host receives $95.'}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <p className="font-bold text-gray-800 text-sm mb-1">{language === 'zh' ? '忘記按確認出席怎麼辦？' : 'What if I forget to confirm attendance?'}</p>
              <p className="text-xs text-gray-500 leading-relaxed">
                  {language === 'zh' ? '系統將在活動開始 6 小時後自動為您確認。請注意，自動確認後將無法申請因「場主缺席」導致的退款。' : 'System auto-confirms 6 hours after event start. No "Host No-Show" refunds can be requested after auto-confirmation.'}
              </p>
            </div>
          </div>
        </section>

        <section className="bg-primary/10 border-2 border-primary/20 rounded-[2rem] p-6 text-center mb-10">
             <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-green-200">
                <FileText size={24} />
             </div>
             <h3 className="font-black text-gray-800 mb-2">{language === 'zh' ? '需要人工支援？' : 'Need Support?'}</h3>
             <p className="text-xs text-gray-500 font-bold mb-6">Email: support@hk-game-start.com</p>
             <button className="w-full py-3 bg-secondary text-white rounded-xl font-black text-sm uppercase tracking-widest active:scale-95 transition-transform shadow-md">
                 {language === 'zh' ? '聯絡官方 WhatsApp' : 'Contact official WhatsApp'}
             </button>
        </section>
        
        <div className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest pt-8 pb-4">
            © 2024 Hong Kong Game Start!<br/>
            Last Updated: March 2024
        </div>
      </div>
    </div>
  );
};
