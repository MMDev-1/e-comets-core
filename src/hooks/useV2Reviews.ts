// V2 Reviews Hook - Wire product reviews to Supabase
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ProductReview {
  id: string;
  productId: string;
  customerId?: string;
  customerName: string;
  customerEmail?: string;
  rating: number;
  title?: string;
  content: string;
  images?: string[];
  isVerified: boolean;
  isApproved: boolean;
  createdAt: Date;
  helpfulCount: number;
}

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<number, number>;
}

interface UseV2ReviewsOptions {
  productId: string;
  storeId: string;
  limit?: number;
}

interface UseV2ReviewsReturn {
  reviews: ProductReview[];
  stats: ReviewStats;
  isLoading: boolean;
  error: Error | null;
  hasMore: boolean;
  loadMore: () => void;
  submitReview: (review: Omit<ProductReview, 'id' | 'createdAt' | 'isVerified' | 'isApproved' | 'helpfulCount'>) => Promise<boolean>;
  markHelpful: (reviewId: string) => Promise<void>;
}

// Note: This assumes a product_reviews table exists. 
// If not, you'll need to create a migration for it.
export function useV2Reviews({
  productId,
  storeId,
  limit = 10,
}: UseV2ReviewsOptions): UseV2ReviewsReturn {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // For now, return mock data since product_reviews table may not exist
  useEffect(() => {
    setIsLoading(false);
    // Mock reviews for demo
    setReviews([
      {
        id: '1',
        productId,
        customerName: 'John D.',
        rating: 5,
        title: 'Excellent product!',
        content: 'Really happy with this purchase. Quality exceeded my expectations.',
        isVerified: true,
        isApproved: true,
        createdAt: new Date(Date.now() - 86400000 * 3),
        helpfulCount: 12,
      },
      {
        id: '2',
        productId,
        customerName: 'Sarah M.',
        rating: 4,
        title: 'Great value',
        content: 'Good product for the price. Shipping was fast too.',
        isVerified: true,
        isApproved: true,
        createdAt: new Date(Date.now() - 86400000 * 7),
        helpfulCount: 5,
      },
    ]);
    setStats({
      averageRating: 4.5,
      totalReviews: 2,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 },
    });
  }, [productId]);

  const loadMore = useCallback(() => {
    setPage((p) => p + 1);
    // Would fetch more reviews here
  }, []);

  const submitReview = useCallback(async (
    review: Omit<ProductReview, 'id' | 'createdAt' | 'isVerified' | 'isApproved' | 'helpfulCount'>
  ): Promise<boolean> => {
    // Mock submission - would insert to product_reviews table
    const newReview: ProductReview = {
      ...review,
      id: `review-${Date.now()}`,
      createdAt: new Date(),
      isVerified: false,
      isApproved: false,
      helpfulCount: 0,
    };
    setReviews((prev) => [newReview, ...prev]);
    return true;
  }, []);

  const markHelpful = useCallback(async (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
      )
    );
  }, []);

  return {
    reviews,
    stats,
    isLoading,
    error,
    hasMore,
    loadMore,
    submitReview,
    markHelpful,
  };
}
