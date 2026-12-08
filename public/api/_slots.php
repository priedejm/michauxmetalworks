<?php
/**
 * Upload allow-list: the ONLY folders the admin may write to under /uploads.
 *
 * !! KEEP IN SYNC with MEDIA_SLOTS in src/content/media.ts.
 *
 *   single     - one image; an upload replaces the previous upload
 *   video      - one mp4/webm video; an upload replaces the previous upload
 *   list       - several images (add / delete / hide originals / reorder)
 *   video-list - several mp4/webm videos
 *   gallery    - several images and/or videos, mixed
 *   pool       - files referenced from text records (service photos, project photos)
 */
defined('CMS_OK') || exit;

return [
    'about-profile' => 'single',
    'mobile-welding' => 'list',
    'custom-fabrication' => 'gallery',
    'gallery' => 'gallery',
    'content' => 'pool',
];
