'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Send, Loader2, Bot, User as UserIcon, MessageCircle, Paperclip } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import api from './request';
import { uploadFile } from '@/lib/uploadFile';
import { ChatApiRequest, ChatApiResponse, ChatMessage } from '@/types/chat';

interface ChatInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatInterface({ isOpen, onClose }: ChatInterfaceProps) {
  const t = useTranslations('chat');
  const locale = useLocale();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [coords, setCoords] = useState<{ lat?: number; long?: number }>({});
  const [threadId] = useState(() => crypto.randomUUID());
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!isOpen || coords.lat !== undefined || !('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (position) => setCoords({ lat: position.coords.latitude, long: position.coords.longitude }),
      (error) => console.error('Error getting location:', error)
    );
  }, [isOpen, coords.lat]);

  const sendMessage = useMutation({
    mutationFn: async ({ prompt, image }: { prompt: string; image?: string }) => {
      const payload: ChatApiRequest = {
        prompt,
        image,
        thread_id: threadId,
        language: locale,
        lat: coords.lat,
        long: coords.long,
      };
      const res = await api.post<ChatApiResponse>('/agent/chat', payload);
      return res.data;
    },
    onSuccess: (data) => {
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'assistant', content: data.reply }]);
    },
    onError: (error) => {
      console.error(error);
      toast.error(t('sendFailed'));
    },
  });

  const handleAttachImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const url = await uploadFile(file);
      setPendingImage(url);
    } catch (error) {
      console.error(error);
      toast.error(t('imageUploadFailed'));
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = input.trim();
    if ((!prompt && !pendingImage) || sendMessage.isPending || isUploadingImage) return;

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: 'user', content: prompt, image: pendingImage ?? undefined },
    ]);
    setInput('');
    sendMessage.mutate({ prompt, image: pendingImage ?? undefined });
    setPendingImage(null);
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-[9998] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <div
        className={`fixed top-0 right-0 w-full sm:w-[400px] h-[100vh] bg-white dark:bg-slate-900 shadow-2xl z-[9999] transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400">
              <MessageCircle size={20} />
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">{t('title')}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            aria-label={t('close')}
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-white dark:bg-slate-900">
          {messages.length === 0 && (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center mt-10">{t('welcomeMessage')}</p>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-end gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-7 h-7 shrink-0 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
                  <Bot size={14} />
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm font-medium whitespace-pre-wrap ${
                  message.role === 'user'
                    ? 'bg-brand-600 text-white rounded-br-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                {message.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={message.image} alt="" className="mb-2 rounded-xl max-h-40 w-auto" />
                )}
                {message.content}
              </div>
              {message.role === 'user' && (
                <div className="w-7 h-7 shrink-0 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
                  <UserIcon size={14} />
                </div>
              )}
            </div>
          ))}

          {sendMessage.isPending && (
            <div className="flex items-end gap-2 justify-start">
              <div className="w-7 h-7 shrink-0 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
                <Bot size={14} />
              </div>
              <div className="rounded-2xl rounded-bl-sm px-4 py-2.5 bg-slate-100 dark:bg-slate-800">
                <Loader2 size={16} className="animate-spin text-slate-400" />
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          {pendingImage && (
            <div className="relative inline-block mb-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pendingImage} alt="" className="h-16 w-16 object-cover rounded-lg" />
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                aria-label={t('removeImage')}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center rounded-full bg-slate-700 text-white"
              >
                <X size={12} />
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAttachImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingImage || sendMessage.isPending}
              className="flex items-center justify-center w-11 h-11 shrink-0 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-600 dark:text-slate-300 rounded-xl transition-all"
              aria-label={t('attachImage')}
            >
              {isUploadingImage ? <Loader2 size={18} className="animate-spin" /> : <Paperclip size={18} />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('inputPlaceholder')}
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 dark:text-white text-sm"
            />
            <button
              type="submit"
              disabled={(!input.trim() && !pendingImage) || sendMessage.isPending || isUploadingImage}
              className="flex items-center justify-center w-11 h-11 shrink-0 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white rounded-xl transition-all active:scale-95 shadow-lg shadow-brand-600/20 disabled:shadow-none"
              aria-label={t('send')}
            >
              <Send size={18} />
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
