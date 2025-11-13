import { useState, useEffect } from 'react';

interface WebsiteImages {
  gallery: string[];
  mobileWeldingSlideshow: string[];
  customFabrication: string[];
  aboutProfile: string; // Added profile image support
  services: {
    heavyEquipment: string;
    trailerMarine: string;
    structural: string;
    industrial: string;
    furniture: string;
    painting: string;
  };
  projects: Array<{
    id: string;
    title: string;
    instagramLink: string;
    images: string[];
  }>;
}

const useWebsiteImages = () => {
  const [images, setImages] = useState<WebsiteImages | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        console.log('Fetching website images...');
        
        // Add timestamp to prevent caching
        const response = await fetch(`/get-website-images.php?t=${Date.now()}`);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
          console.log('Successfully loaded website images');
          console.log('About profile image:', data.images.aboutProfile);
          setImages(data.images);
          setError(null);
        } else {
          throw new Error(data.error || 'Failed to load images');
        }
      } catch (err) {
        console.error('Error fetching website images:', err);
        setError(err instanceof Error ? err.message : 'Failed to load images');
        
        // Only use fallback images if there's a real error, not just missing images
        // This prevents overriding valid API responses with defaults
        console.warn('Using fallback images due to API error:', err);
        
        setImages({
          gallery: [],
          mobileWeldingSlideshow: [
            '/assets/MobileWelding/mobileWelding.jpg',
            '/assets/MobileWelding/mobileWelding2.webp',
            '/assets/MobileWelding/mobileWelding3.webp',
            '/assets/MobileWelding/mobileWelding4.webp',
            '/assets/MobileWelding/mobileWelding5.webp'
          ],
          customFabrication: [
            '/assets/CustomFabrication/customFab1.webp',
            '/assets/CustomFabrication/customFab2.webp',
            '/assets/CustomFabrication/customFab3.webp',
            '/assets/CustomFabrication/customFab4.webp',
            '/assets/CustomFabrication/customFab5.webp',
            '/assets/CustomFabrication/customFab6.webp',
            '/assets/CustomFabrication/customFab7.webp',
            '/assets/CustomFabrication/customFab8.webp'
          ],
          aboutProfile: '/assets/default-about.webp', // Default profile image
          services: {
            heavyEquipment: '/assets/equipmentRepair2.webp',
            trailerMarine: '/assets/DT 2.jpg',
            structural: '/assets/Embed.webp',
            industrial: '/assets/industrial.webp',
            furniture: '/assets/MM Side Table.jpeg',
            painting: '/assets/painting.JPG'
          },
          projects: [
            {
              id: 'fallback-1',
              title: 'Custom Boot Brush',
              instagramLink: 'https://www.instagram.com/p/DJMJiiBOCNB/',
              images: ['/assets/Project1/image1.jpg', '/assets/Project1/image2.jpg']
            },
            {
              id: 'fallback-2',
              title: 'Cast Aluminum Crack Repair',
              instagramLink: 'https://www.instagram.com/p/DHoKPDCOGQ0/',
              images: ['/assets/Project2/image1.jpg', '/assets/Project2/image2.jpg', '/assets/Project2/image3.jpg']
            },
            {
              id: 'fallback-3',
              title: 'Mobile Boat Trailer Repair',
              instagramLink: 'https://www.instagram.com/p/DH1setKScr9/',
              images: ['/assets/Project3/image1.jpg', '/assets/Project3/image2.jpg', '/assets/Project3/image3.jpg']
            },
            {
              id: 'fallback-4',
              title: 'Flat Bar Picture Frame',
              instagramLink: 'https://www.instagram.com/p/DH_8zKESVcs/',
              images: ['/assets/Project4/image1.jpg']
            },
            {
              id: 'fallback-5',
              title: 'Wrought Iron Rebuild',
              instagramLink: 'https://www.instagram.com/p/DJFIWmROGFc/',
              images: ['/assets/Project5/image1.jpg', '/assets/Project5/image2.jpg', '/assets/Project5/image3.jpg', '/assets/Project5/image4.jpg', '/assets/Project5/image5.jpg']
            }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, []);

  return { images, loading, error };
};

export default useWebsiteImages;