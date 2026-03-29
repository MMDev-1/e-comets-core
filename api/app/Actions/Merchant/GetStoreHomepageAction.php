<?php

namespace App\Actions\Merchant;

use App\Models\Store;
use App\Services\Storefront\HomepageSectionsResolver;

final class GetStoreHomepageAction
{
    public function __construct(
        private readonly HomepageSectionsResolver $homepageSections,
    ) {}

    /**
     * @return list<array<string, mixed>>
     */
    public function execute(Store $store): array
    {
        return $this->homepageSections->forMerchant($store);
    }
}
