'use client'

import { useState } from 'react'
import { Star, MessageSquareText } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/components/request'
import { useTranslations } from 'next-intl'

const StarRatingInput = ({ value, onChange, size = 24 }: { value: number, onChange: (v: number) => void, size?: number }) => {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110"
        >
          <Star
            size={size}
            className={(hover || value) >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-700'}
          />
        </button>
      ))}
    </div>
  )
}

export const SubmittedReview = ({ review }: { review: any }) => {
  const t = useTranslations('reviewForm')
  return (
  <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-sm font-semibold text-gray-900 dark:text-white">{t('yourReview')}</span>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} size={14} className={review.rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-700'} />
        ))}
      </div>
    </div>
    {review.text && <p className="text-sm text-gray-500 dark:text-gray-400">{review.text}</p>}
  </div>
  )
}

type ReviewFormItem = {
  itemId?: string
  name: string
}

function ReviewForm({
  subOrderId,
  restaurantId,
  items,
  isDelivery,
}: {
  subOrderId: string
  restaurantId: string
  items: ReviewFormItem[]
  isDelivery: boolean
}) {
  const t = useTranslations('reviewForm')
  const queryClient = useQueryClient()
  const [rating, setRating] = useState(0)
  const [deliveryRating, setDeliveryRating] = useState(0)
  const [text, setText] = useState('')
  const [itemRatings, setItemRatings] = useState<Record<string, number>>({})

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const reviewItems = items
        .filter((item) => item.itemId && itemRatings[item.itemId] > 0)
        .map((item) => ({
          item: item.itemId,
          item_name: item.name,
          rating: itemRatings[item.itemId as string],
        }))

      const res = await api.post('/reviews/create', {
        restaurant: restaurantId,
        order: subOrderId,
        rating,
        delivery_rating: isDelivery && deliveryRating > 0 ? deliveryRating : undefined,
        text: text || undefined,
        items: reviewItems,
      })
      return res.data
    },
    onSuccess: () => {
      toast.success(t('thanksForReview'))
      queryClient.invalidateQueries({ queryKey: ['order-reviews'] })
    },
    onError: (err: any) => {
      toast.error(err?.detail || err?.message || t('failedToSubmit'))
    },
  })

  return (
    <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 space-y-5">
      <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <MessageSquareText className="w-4 h-4" /> {t('rateYourOrder')}
      </p>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1.5">{t('overallExperience')}</p>
          <StarRatingInput value={rating} onChange={setRating} />
        </div>

        {isDelivery && (
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1.5">{t('deliveryExperience')}</p>
            <StarRatingInput value={deliveryRating} onChange={setDeliveryRating} />
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{t('rateItems')}</p>
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={item.itemId || idx} className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{item.name}</span>
                <StarRatingInput
                  size={16}
                  value={item.itemId ? itemRatings[item.itemId] || 0 : 0}
                  onChange={(v) => item.itemId && setItemRatings((prev) => ({ ...prev, [item.itemId as string]: v }))}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('shareDetailsPlaceholder')}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all resize-none"
        />
      </div>

      <button
        onClick={() => mutate()}
        disabled={rating === 0 || isPending}
        className="w-full sm:w-auto px-6 py-2.5 bg-brand-600 text-white rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? t('submitting') : t('submitReview')}
      </button>
    </div>
  )
}

export default ReviewForm
