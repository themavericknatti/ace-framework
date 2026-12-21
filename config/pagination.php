<?php

return [
    // Maximum items per page accepted by paginate() / QueryFilter.
    'max_per_page' => (int) ($_ENV['PAGINATION_MAX_PER_PAGE'] ?? 100),
];
