import React, { useState, useEffect } from 'react';
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

interface ServerImage {
  id: string;
  name: string;
  originalName?: string;
  url: string;
  path: string;
  size: number;
  type: string;
  category: string;
  source?: string;
  canDelete?: boolean;
  lastModified?: string;
  width?: number;
  height?: number;
}

interface Project {
  id: string;
  title: string;
  instagramLink: string;
  images: ServerImage[];
}

const AdminPage: React.FC = () => {
  const [images, setImages] = useState<ServerImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('mobile-welding-slideshow');
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'images' | 'projects' | 'gallery'>('images');
  
  // Projects management state
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectLink, setNewProjectLink] = useState('');
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [projectDragOver, setProjectDragOver] = useState<string | null>(null);

  // Gallery management state
  const [galleryImages, setGalleryImages] = useState<ServerImage[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);

  // Simple password protection
  const ADMIN_PASSWORD = 'die4hark';

  const categories = [
    { value: 'mobile-welding-slideshow', label: 'Mobile Welding Slideshow' },
    { value: 'custom-fabrication', label: 'Custom Fabrication Grid' },
    { value: 'about-page', label: 'About Page Profile Picture' },
    { value: 'service-heavy-equipment', label: 'Service: Heavy Equipment' },
    { value: 'service-trailer-marine', label: 'Service: Trailer & Marine' },
    { value: 'service-structural', label: 'Service: Structural & Fabrication' },
    { value: 'service-industrial', label: 'Service: Industrial & Specialty' },
    { value: 'service-furniture', label: 'Service: Custom Furniture' },
    { value: 'service-painting', label: 'Service: Custom Painting' }
  ];

  // Categories that support reordering
  const reorderableCategories = ['mobile-welding-slideshow', 'custom-fabrication'];

  // Load data when authenticated or tab changes
  useEffect(() => {
    if (isAuthenticated) {
      if (activeTab === 'images') {
        loadImages();
      } else if (activeTab === 'projects') {
        loadProjects();
      } else if (activeTab === 'gallery') {
        loadGalleryImages();
      }
    }
  }, [selectedCategory, isAuthenticated, activeTab]);

  const handleLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert('Incorrect password');
    }
  };

  const loadImages = async () => {
    setLoading(true);
    console.log(`Loading images from server category: ${selectedCategory}`);
    
    try {
      const url = `/list-images.php?category=${encodeURIComponent(selectedCategory)}`;
      console.log(`Requesting: ${url}`);
      
      const response = await fetch(url);
      console.log(`Response status: ${response.status} ${response.statusText}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const responseText = await response.text();
      console.log(`Raw response (first 200 chars):`, responseText.substring(0, 200));
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        console.error('Full response text:', responseText);
        throw new Error(`Server returned invalid JSON. Response starts with: ${responseText.substring(0, 100)}...`);
      }
      
      if (data.success) {
        console.log(`Successfully loaded ${data.count} images from server`);
        setImages(data.images);
      } else {
        throw new Error(data.error || 'Failed to load images');
      }
    } catch (error) {
      console.error('Error loading images from server:', error);
      alert(`Error loading images: ${error}\n\nCheck the browser console for more details.`);
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const loadGalleryImages = async () => {
    setGalleryLoading(true);
    console.log('Loading gallery images for management...');
    
    try {
      const response = await fetch('/get-gallery-images.php');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        console.log(`Successfully loaded ${data.totalCount} gallery images`);
        setGalleryImages(data.images);
      } else {
        throw new Error(data.error || 'Failed to load gallery images');
      }
    } catch (error) {
      console.error('Error loading gallery images:', error);
      alert(`Error loading gallery images: ${error}`);
      setGalleryImages([]);
    } finally {
      setGalleryLoading(false);
    }
  };

  const moveImage = async (imageId: string, direction: 'up' | 'down', category: string = 'gallery') => {
    const imageList = category === 'gallery' ? galleryImages : images;
    const currentIndex = imageList.findIndex(img => img.id === imageId);
    if (currentIndex === -1) return;

    const imageToMove = imageList[currentIndex];
    if (imageToMove.source !== 'uploaded') {
      alert('Only uploaded images can be reordered');
      return;
    }

    if (category === 'gallery') {
      // For gallery: separate uploaded and static images, reorder only uploaded
      const uploadedImages = imageList.filter(img => img.source === 'uploaded');
      const staticImages = imageList.filter(img => img.source === 'static');
      
      const uploadedIndex = uploadedImages.findIndex(img => img.id === imageId);
      const newUploadedIndex = direction === 'up' ? uploadedIndex - 1 : uploadedIndex + 1;
      
      if (newUploadedIndex < 0 || newUploadedIndex >= uploadedImages.length) return;

      // Swap the images in uploaded array
      const newUploadedImages = [...uploadedImages];
      [newUploadedImages[uploadedIndex], newUploadedImages[newUploadedIndex]] = 
      [newUploadedImages[newUploadedIndex], newUploadedImages[uploadedIndex]];

      try {
        // Save the new order to backend
        const orderData = newUploadedImages.map(img => img.id);
        
        const response = await fetch('/reorder-gallery.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            imageOrder: orderData,
            category: 'gallery' 
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        if (result.success) {
          // Update local state - uploaded images first, then static
          setGalleryImages([...newUploadedImages, ...staticImages]);
        } else {
          throw new Error(result.error || 'Failed to save order');
        }
      } catch (error) {
        console.error('Error reordering gallery images:', error);
        alert(`Error reordering images: ${error}`);
      }
    } else {
      // For regular categories (mobile-welding-slideshow, custom-fabrication)
      // These categories should only have uploaded images
      const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (newIndex < 0 || newIndex >= imageList.length) return;

      // Swap the images
      const newImages = [...imageList];
      [newImages[currentIndex], newImages[newIndex]] = [newImages[newIndex], newImages[currentIndex]];

      try {
        // Save the new order to backend
        const orderData = newImages.map(img => img.id);
        
        const response = await fetch('/reorder-gallery.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            imageOrder: orderData,
            category: category 
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        if (result.success) {
          // Update local state
          setImages(newImages);
        } else {
          throw new Error(result.error || 'Failed to save order');
        }
      } catch (error) {
        console.error('Error reordering images:', error);
        alert(`Error reordering images: ${error}`);
      }
    }
  };

  const handleFileUpload = async (files: FileList | null, projectId?: string) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    const category = projectId ? `project-${projectId}` : (activeTab === 'gallery' ? 'gallery' : selectedCategory);
    console.log(`Starting server upload of ${files.length} files to category: ${category}`);
    
    try {
      const formData = new FormData();
      
      Array.from(files).forEach((file, index) => {
        console.log(`Adding file ${index}: ${file.name} (${file.size} bytes, ${file.type})`);
        formData.append(`image${index}`, file);
      });
      
      formData.append('category', category);
      
      console.log(`Uploading to: /upload-images.php`);
      const response = await fetch('/upload-images.php', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('Upload response:', result);
      
      if (result.success) {
        console.log(`Successfully uploaded ${result.count} images`);
        
        if (projectId) {
          await loadProjects();
        } else if (activeTab === 'gallery') {
          await loadGalleryImages();
        } else {
          await loadImages();
        }
        
        let message = `Successfully uploaded ${result.count} image(s)!`;
        if (result.errors && result.errors.length > 0) {
          message += `\n\nSome files had issues:\n${result.errors.join('\n')}`;
        }
        
        alert(message);
      } else {
        throw new Error(result.error || 'Upload failed');
      }
      
    } catch (error) {
      console.error('Server upload error:', error);
      alert(`Upload failed: ${error}\n\nCheck the console for more details.`);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imagePath: string, imageName: string) => {
    if (!confirm(`Are you sure you want to delete "${imageName}"?`)) return;
    
    try {
      console.log(`Deleting image: ${imagePath}`);
      
      const response = await fetch('/delete-image.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ path: imagePath }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        console.log('Image deleted successfully');
        if (activeTab === 'projects') {
          await loadProjects();
        } else if (activeTab === 'gallery') {
          await loadGalleryImages();
        } else {
          await loadImages();
        }
        alert('Image deleted successfully');
      } else {
        throw new Error(result.error || 'Delete failed');
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      alert(`Error deleting image: ${error}`);
    }
  };

  const copyImageUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
  };

  // Project-specific drag and drop handlers
  const handleProjectDragOver = (e: React.DragEvent, projectId: string) => {
    e.preventDefault();
    setProjectDragOver(projectId);
  };

  const handleProjectDragLeave = (e: React.DragEvent, projectId: string) => {
    e.preventDefault();
    setProjectDragOver(null);
  };

  const handleProjectDrop = (e: React.DragEvent, projectId: string) => {
    e.preventDefault();
    setProjectDragOver(null);
    handleFileUpload(e.dataTransfer.files, projectId);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Projects management functions
  const loadProjects = async () => {
    setProjectsLoading(true);
    console.log('Loading projects from server...');
    
    try {
      const response = await fetch('/list-projects.php');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        console.log(`Successfully loaded ${data.count} projects from server`);
        setProjects(data.projects);
      } else {
        throw new Error(data.error || 'Failed to load projects');
      }
    } catch (error) {
      console.error('Error loading projects from server:', error);
      alert(`Error loading projects: ${error}\n\nCheck the console for more details.`);
      setProjects([]);
    } finally {
      setProjectsLoading(false);
    }
  };

  const createProject = async () => {
    if (!newProjectTitle.trim()) {
      alert('Please enter a project title');
      return;
    }

    if (newProjectLink && !newProjectLink.includes('instagram.com/p/')) {
      alert('Please enter a valid Instagram post URL or leave it empty');
      return;
    }

    try {
      const response = await fetch('/create-project.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newProjectTitle.trim(),
          instagramLink: newProjectLink.trim() || ''
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        console.log('Project created successfully');
        await loadProjects();
        setNewProjectTitle('');
        setNewProjectLink('');
        alert('Project created successfully!');
      } else {
        throw new Error(result.error || 'Failed to create project');
      }
    } catch (error) {
      console.error('Error creating project:', error);
      alert(`Error creating project: ${error}`);
    }
  };

  const updateProject = async (projectId: string, title: string, instagramLink: string) => {
    if (!title.trim()) {
      alert('Please enter a project title');
      return;
    }

    if (instagramLink && !instagramLink.includes('instagram.com/p/')) {
      alert('Please enter a valid Instagram post URL or leave it empty');
      return;
    }

    try {
      const response = await fetch('/update-project.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: projectId,
          title: title.trim(),
          instagramLink: instagramLink.trim() || ''
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        console.log('Project updated successfully');
        await loadProjects();
        setEditingProject(null);
        alert('Project updated successfully!');
      } else {
        throw new Error(result.error || 'Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      alert(`Error updating project: ${error}`);
    }
  };

  const deleteProject = async (projectId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete the project "${title}" and all its images?`)) return;

    try {
      const response = await fetch('/delete-project.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: projectId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        console.log('Project deleted successfully');
        await loadProjects();
        if (selectedProject === projectId) {
          setSelectedProject(null);
        }
        alert('Project deleted successfully!');
      } else {
        throw new Error(result.error || 'Failed to delete project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      alert(`Error deleting project: ${error}`);
    }
  };

  // Login screen
  if (!isAuthenticated) {
    return (
      <div className="relative min-h-screen">
        <div className="fixed top-0 left-0 w-full h-full z-[-1]">
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center"
            style={{ 
              backgroundImage: `
                linear-gradient(to bottom, 
                  rgba(0, 0, 0, 0.5) 0%, 
                  rgba(0, 0, 0, 0.15) 30%, 
                  rgba(0, 0, 0, 0.05) 60%,
                  rgba(0, 0, 0, 0.3) 100%
                ),
                url('./assets/lowcountry3.webp')
              `
            }}
          />
        </div>

        <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
          <div className="bg-white bg-opacity-95 backdrop-blur-sm p-8 rounded-lg shadow-xl w-full max-w-md">
            <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">Admin Login</h1>
            <div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-700">Password:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin(e as any)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>
              <button
                onClick={handleLogin}
                className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <div className="fixed top-0 left-0 w-full h-full z-[-1]">
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{ 
            backgroundImage: `
              linear-gradient(to bottom, 
                rgba(0, 0, 0, 0.5) 0%, 
                rgba(0, 0, 0, 0.15) 30%, 
                rgba(0, 0, 0, 0.05) 60%,
                rgba(0, 0, 0, 0.3) 100%
              ),
              url('./assets/lowcountry3.webp')
            `
          }}
        />
      </div>

      <div className="relative z-10">
        <Navbar />
        
        <div className="mt-20 min-h-[calc(100vh-80px)]">
          <div className="container mx-auto py-8 px-4">
            <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Content Manager</h1>
                <button
                  onClick={() => setIsAuthenticated(false)}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
                >
                  Logout
                </button>
              </div>
              
              {/* Tab Navigation */}
              <div className="flex border-b border-gray-200 mb-6">
                <button
                  onClick={() => setActiveTab('images')}
                  className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                    activeTab === 'images'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon icon="lucide:image" className="w-5 h-5 inline mr-2" />
                  Image Manager
                </button>
                <button
                  onClick={() => setActiveTab('gallery')}
                  className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                    activeTab === 'gallery'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon icon="lucide:layout-grid" className="w-5 h-5 inline mr-2" />
                  Gallery Manager
                </button>
                <button
                  onClick={() => setActiveTab('projects')}
                  className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                    activeTab === 'projects'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon icon="lucide:folder" className="w-5 h-5 inline mr-2" />
                  Projects
                </button>
              </div>

              {/* Gallery Manager Tab Content */}
              {activeTab === 'gallery' && (
                <>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Gallery Management</h2>
                    <p className="text-gray-600 mb-4">Upload and manage images that appear in your main gallery. Uploaded images appear first and can be reordered.</p>
                  </div>

                  <div 
                    className={`mb-8 p-6 border-2 border-dashed rounded-lg transition-colors bg-white bg-opacity-50 ${
                      dragOver ? 'border-blue-400 bg-blue-50 bg-opacity-70' : 'border-gray-300'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="text-center">
                      <Icon icon="lucide:upload-cloud" className="w-12 h-12 mx-auto text-gray-500 mb-4" />
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleFileUpload(e.target.files)}
                        disabled={uploading}
                        className="hidden"
                        id="gallery-file-upload"
                      />
                      <label 
                        htmlFor="gallery-file-upload"
                        className={`inline-block bg-blue-500 text-white px-6 py-2 rounded cursor-pointer hover:bg-blue-600 transition-colors ${
                          uploading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {uploading ? 'Uploading...' : 'Upload Gallery Images'}
                      </label>
                      <p className="text-gray-700 mt-2 font-medium">
                        Or drag and drop images here
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        These images will appear in your main gallery page
                      </p>
                    </div>
                  </div>

                  {galleryLoading && (
                    <div className="text-center py-8">
                      <Icon icon="lucide:loader" className="w-8 h-8 mx-auto animate-spin text-blue-500" />
                      <p className="text-gray-700 mt-2 font-medium">Loading gallery images...</p>
                    </div>
                  )}

                  {!galleryLoading && (
                    <>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">
                          Gallery Images ({galleryImages.length})
                          {galleryImages.filter(img => img.source === 'uploaded').length > 0 && 
                            ` • ${galleryImages.filter(img => img.source === 'uploaded').length} uploaded`
                          }
                        </h3>
                        {galleryImages.filter(img => img.source === 'uploaded').length > 1 && (
                          <p className="text-sm text-gray-600">
                            Use ← → arrows to reorder uploaded images
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {galleryImages.map((image, index) => (
                          <motion.div 
                            key={image.id} 
                            className="relative bg-white bg-opacity-90 backdrop-blur-sm border rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <div className="aspect-square overflow-hidden">
                              <img
                                src={image.url}
                                alt={image.name}
                                className="w-full h-full object-cover transition-transform hover:scale-105"
                              />
                            </div>
                            
                            {/* Source badge */}
                            <div className={`absolute top-2 left-2 text-xs px-2 py-1 rounded-full z-20 ${
                              image.source === 'uploaded' 
                                ? 'bg-blue-500 text-white' 
                                : 'bg-gray-500 text-white'
                            }`}>
                              {image.source === 'uploaded' ? 'Uploaded' : 'Static'}
                            </div>

                            {/* Always visible action buttons - Top Right */}
                            <div className="absolute top-2 right-2 flex gap-1 z-30">
                              <button
                                onClick={() => copyImageUrl(image.url)}
                                className={`p-1 rounded transition-colors shadow-md ${
                                  copiedUrl === image.url 
                                    ? 'bg-green-500 text-white' 
                                    : 'bg-blue-500 text-white hover:bg-blue-600'
                                }`}
                                title={copiedUrl === image.url ? 'Copied!' : 'Copy URL'}
                              >
                                <Icon icon="lucide:copy" className="w-3 h-3" />
                              </button>
                              {image.canDelete && (
                                <button
                                  onClick={() => handleDelete(image.path, image.name)}
                                  className="p-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors shadow-md"
                                  title="Delete"
                                >
                                  <Icon icon="lucide:trash-2" className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {/* Reorder buttons for uploaded gallery images - Bottom Right */}
                            {image.source === 'uploaded' && (
                              <div className="absolute bottom-2 right-2 flex gap-1 z-30">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveImage(image.id, 'up', 'gallery');
                                  }}
                                  disabled={(() => {
                                    const uploadedImages = galleryImages.filter(img => img.source === 'uploaded');
                                    const uploadedIndex = uploadedImages.findIndex(img => img.id === image.id);
                                    return uploadedIndex === 0;
                                  })()}
                                  className={`p-1 rounded transition-colors shadow-md ${
                                    (() => {
                                      const uploadedImages = galleryImages.filter(img => img.source === 'uploaded');
                                      const uploadedIndex = uploadedImages.findIndex(img => img.id === image.id);
                                      return uploadedIndex === 0;
                                    })()
                                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                      : 'bg-blue-500 text-white hover:bg-blue-600'
                                  }`}
                                  title="Move left"
                                >
                                  <Icon icon="lucide:chevron-left" className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveImage(image.id, 'down', 'gallery');
                                  }}
                                  disabled={(() => {
                                    const uploadedImages = galleryImages.filter(img => img.source === 'uploaded');
                                    const uploadedIndex = uploadedImages.findIndex(img => img.id === image.id);
                                    return uploadedIndex === uploadedImages.length - 1;
                                  })()}
                                  className={`p-1 rounded transition-colors shadow-md ${
                                    (() => {
                                      const uploadedImages = galleryImages.filter(img => img.source === 'uploaded');
                                      const uploadedIndex = uploadedImages.findIndex(img => img.id === image.id);
                                      return uploadedIndex === uploadedImages.length - 1;
                                    })()
                                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                      : 'bg-blue-500 text-white hover:bg-blue-600'
                                  }`}
                                  title="Move right"
                                >
                                  <Icon icon="lucide:chevron-right" className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                            
                            <div className="p-2 bg-white bg-opacity-95">
                              <p className="text-xs text-gray-600 truncate font-medium" title={image.name}>
                                {image.originalName || image.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {formatFileSize(image.size)}
                                {image.width && image.height && ` • ${image.width}×${image.height}`}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {galleryImages.length === 0 && (
                        <div className="text-center text-gray-600 py-12 bg-white bg-opacity-50 rounded-lg">
                          <Icon icon="lucide:image" className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                          <p className="text-lg font-medium">No gallery images yet</p>
                          <p className="text-sm">Upload some images to get started</p>
                        </div>
                      )}

                      {/* Instructions */}
                      <div className="mt-8 p-4 bg-blue-50 bg-opacity-90 backdrop-blur-sm rounded-lg border border-blue-200">
                        <h3 className="font-bold mb-2 text-blue-800">Gallery Management Tips:</h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
                          <li>Uploaded images appear first in the gallery and can be reordered</li>
                          <li>Static images from your existing folders appear after uploaded images</li>
                          <li>Use the ← → arrows to change the order of uploaded images</li>
                          <li>Only uploaded images can be deleted through this interface</li>
                        </ul>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* Images Tab Content */}
              {activeTab === 'images' && (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-medium mb-2 text-gray-700">Category:</label>
                    <select 
                      value={selectedCategory} 
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    >
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div 
                    className={`mb-8 p-6 border-2 border-dashed rounded-lg transition-colors bg-white bg-opacity-50 ${
                      dragOver ? 'border-blue-400 bg-blue-50 bg-opacity-70' : 'border-gray-300'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="text-center">
                      <Icon icon="lucide:upload-cloud" className="w-12 h-12 mx-auto text-gray-500 mb-4" />
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleFileUpload(e.target.files)}
                        disabled={uploading}
                        className="hidden"
                        id="file-upload"
                      />
                      <label 
                        htmlFor="file-upload"
                        className={`inline-block bg-blue-500 text-white px-6 py-2 rounded cursor-pointer hover:bg-blue-600 transition-colors ${
                          uploading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {uploading ? 'Uploading...' : 'Choose Files'}
                      </label>
                      <p className="text-gray-700 mt-2 font-medium">
                        Or drag and drop images here
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Uploading to: {categories.find(c => c.value === selectedCategory)?.label}
                      </p>
                      {selectedCategory.startsWith('service-') && (
                        <p className="text-sm text-blue-600 mt-2 bg-blue-50 bg-opacity-70 p-2 rounded">
                          Tip: For service cards, upload just one image that represents this service best!
                        </p>
                      )}
                      {selectedCategory === 'about-page' && (
                        <p className="text-sm text-blue-600 mt-2 bg-blue-50 bg-opacity-70 p-2 rounded">
                          About Page Profile: Upload a professional photo that will appear on the About page. Only one image needed - newer uploads replace the previous image.
                        </p>
                      )}
                      {selectedCategory === 'mobile-welding-slideshow' && (
                        <p className="text-sm text-blue-600 mt-2 bg-blue-50 bg-opacity-70 p-2 rounded">
                          Mobile Welding Slideshow: Upload multiple images and use ← → arrows to reorder them!
                        </p>
                      )}
                      {selectedCategory === 'custom-fabrication' && (
                        <p className="text-sm text-blue-600 mt-2 bg-blue-50 bg-opacity-70 p-2 rounded">
                          Custom Fabrication: Upload multiple images and use ← → arrows to reorder them!
                        </p>
                      )}
                    </div>
                  </div>

                  {loading && (
                    <div className="text-center py-8">
                      <Icon icon="lucide:loader" className="w-8 h-8 mx-auto animate-spin text-blue-500" />
                      <p className="text-gray-700 mt-2 font-medium">Loading images...</p>
                    </div>
                  )}

                  {!loading && (
                    <>
                      {/* Show reordering info for reorderable categories */}
                      {reorderableCategories.includes(selectedCategory) && images.length > 1 && (
                        <div className="mb-4 p-3 bg-green-50 bg-opacity-90 backdrop-blur-sm rounded-lg border border-green-200">
                          <p className="text-green-800 text-sm">
                            <Icon icon="lucide:info" className="w-4 h-4 inline mr-2" />
                            You can reorder these {selectedCategory === 'mobile-welding-slideshow' ? 'Mobile Welding slideshow' : 'Custom Fabrication'} images using the ← → arrows. The order here determines the {selectedCategory === 'mobile-welding-slideshow' ? 'slideshow sequence' : 'display order'}.
                          </p>
                        </div>
                      )}

                      {/* About Profile special display */}
                      {selectedCategory === 'about-page' && images.length > 0 && (
                        <div className="mb-4 p-3 bg-blue-50 bg-opacity-90 backdrop-blur-sm rounded-lg border border-blue-200">
                          <p className="text-blue-800 text-sm">
                            <Icon icon="lucide:user" className="w-4 h-4 inline mr-2" />
                            Current About page profile picture. Upload a new image to replace it.
                          </p>
                        </div>
                      )}

                      <div className={`gap-4 ${
                        selectedCategory === 'about-page' 
                          ? 'flex justify-center' 
                          : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                      }`}>
                        {images.map((image, index) => (
                          <motion.div 
                            key={index} 
                            className={`relative bg-white bg-opacity-90 backdrop-blur-sm border rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 ${
                              selectedCategory === 'about-page' ? 'w-80' : ''
                            }`}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <div className={`overflow-hidden ${
                              selectedCategory === 'about-page' ? 'aspect-[3/4]' : 'aspect-square'
                            }`}>
                              <img
                                src={image.url}
                                alt={image.name}
                                className="w-full h-full object-cover transition-transform hover:scale-105"
                              />
                            </div>
                            
                            {/* Always visible action buttons - Top Right */}
                            <div className="absolute top-2 right-2 flex gap-1 z-30">
                              <button
                                onClick={() => copyImageUrl(image.url)}
                                className={`p-1 rounded transition-colors shadow-md ${
                                  copiedUrl === image.url 
                                    ? 'bg-green-500 text-white' 
                                    : 'bg-blue-500 text-white hover:bg-blue-600'
                                }`}
                                title={copiedUrl === image.url ? 'Copied!' : 'Copy URL'}
                              >
                                <Icon icon="lucide:copy" className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDelete(image.path, image.name)}
                                className="p-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors shadow-md"
                                title="Delete"
                              >
                                <Icon icon="lucide:trash-2" className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Reorder buttons for reorderable categories - Bottom Right */}
                            {reorderableCategories.includes(selectedCategory) && images.length > 1 && (
                              <div className="absolute bottom-2 right-2 flex gap-1 z-30">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveImage(image.id, 'up', selectedCategory);
                                  }}
                                  disabled={index === 0}
                                  className={`p-1 rounded transition-colors shadow-md ${
                                    index === 0
                                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                      : 'bg-blue-500 text-white hover:bg-blue-600'
                                  }`}
                                  title={`Move left in ${selectedCategory === 'mobile-welding-slideshow' ? 'slideshow' : 'display order'}`}
                                >
                                  <Icon icon="lucide:chevron-left" className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveImage(image.id, 'down', selectedCategory);
                                  }}
                                  disabled={index === images.length - 1}
                                  className={`p-1 rounded transition-colors shadow-md ${
                                    index === images.length - 1
                                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                      : 'bg-blue-500 text-white hover:bg-blue-600'
                                  }`}
                                  title={`Move right in ${selectedCategory === 'mobile-welding-slideshow' ? 'slideshow' : 'display order'}`}
                                >
                                  <Icon icon="lucide:chevron-right" className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                            
                            <div className="p-2 bg-white bg-opacity-95">
                              <p className="text-xs text-gray-600 truncate font-medium" title={image.name}>
                                {image.originalName || image.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {formatFileSize(image.size)}
                                {image.width && image.height && ` • ${image.width}×${image.height}`}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </>
                  )}

                  {!loading && images.length === 0 && (
                    <div className="text-center text-gray-600 py-12 bg-white bg-opacity-50 rounded-lg">
                      <Icon icon={selectedCategory === 'about-page' ? "lucide:user" : "lucide:image"} className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-lg font-medium">
                        {selectedCategory === 'about-page' 
                          ? 'No profile picture uploaded yet' 
                          : 'No images in this category yet'
                        }
                      </p>
                      <p className="text-sm">
                        {selectedCategory === 'about-page'
                          ? 'Upload a professional photo for your About page'
                          : 'Upload some images to get started'
                        }
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* Projects Tab Content */}
              {activeTab === 'projects' && (
                <>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Project Management</h2>
                    <p className="text-gray-600">Create and manage projects with images and Instagram links. These will be displayed on your homepage.</p>
                  </div>

                  {/* Create New Project */}
                  <div className="mb-8 p-6 bg-white bg-opacity-50 border border-gray-300 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Create New Project</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2 text-gray-700">
                          Project Title *
                        </label>
                        <input
                          type="text"
                          value={newProjectTitle}
                          onChange={(e) => setNewProjectTitle(e.target.value)}
                          placeholder="e.g., Custom Boot Brush"
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2 text-gray-700">
                          Instagram Link (Optional)
                        </label>
                        <input
                          type="url"
                          value={newProjectLink}
                          onChange={(e) => setNewProjectLink(e.target.value)}
                          placeholder="https://www.instagram.com/p/POST_ID/"
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <p className="text-sm text-gray-500 mt-1">
                          Add an Instagram post link to make the project clickable
                        </p>
                      </div>
                      <button
                        onClick={createProject}
                        disabled={!newProjectTitle.trim()}
                        className={`w-full sm:w-auto px-6 py-3 rounded-lg font-medium transition-colors ${
                          newProjectTitle.trim()
                            ? 'bg-blue-500 text-white hover:bg-blue-600'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        <Icon icon="lucide:plus" className="w-5 h-5 inline mr-2" />
                        Create Project
                      </button>
                    </div>
                  </div>

                  {/* Projects List */}
                  {projectsLoading && (
                    <div className="text-center py-8">
                      <Icon icon="lucide:loader" className="w-8 h-8 mx-auto animate-spin text-blue-500" />
                      <p className="text-gray-700 mt-2 font-medium">Loading projects...</p>
                    </div>
                  )}

                  {!projectsLoading && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">Current Projects ({projects.length})</h3>
                      
                      {projects.length === 0 ? (
                        <div className="text-center text-gray-600 py-12 bg-white bg-opacity-50 rounded-lg">
                          <Icon icon="lucide:folder" className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                          <p className="text-lg font-medium">No projects created yet</p>
                          <p className="text-sm">Create your first project above</p>
                        </div>
                      ) : (
                        projects.map((project, index) => (
                          <motion.div
                            key={project.id}
                            className="bg-white bg-opacity-90 backdrop-blur-sm border rounded-lg p-6 hover:shadow-md transition-shadow"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex-1">
                                {editingProject === project.id ? (
                                  <div className="space-y-3">
                                    <input
                                      type="text"
                                      defaultValue={project.title}
                                      id={`title-${project.id}`}
                                      className="text-xl font-bold bg-white border border-gray-300 rounded px-3 py-1 w-full max-w-md"
                                    />
                                    <input
                                      type="url"
                                      defaultValue={project.instagramLink}
                                      id={`link-${project.id}`}
                                      placeholder="Instagram link (optional)"
                                      className="bg-white border border-gray-300 rounded px-3 py-1 w-full max-w-lg text-sm"
                                    />
                                  </div>
                                ) : (
                                  <>
                                    <h4 className="text-xl font-bold text-gray-800 mb-2">{project.title}</h4>
                                    {project.instagramLink && (
                                      <a 
                                        href={project.instagramLink} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-blue-500 hover:text-blue-600 text-sm inline-flex items-center"
                                      >
                                        <Icon icon="lucide:external-link" className="w-4 h-4 mr-1" />
                                        View on Instagram
                                      </a>
                                    )}
                                  </>
                                )}
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {editingProject === project.id ? (
                                  <>
                                    <button
                                      onClick={() => {
                                        const titleInput = document.getElementById(`title-${project.id}`) as HTMLInputElement;
                                        const linkInput = document.getElementById(`link-${project.id}`) as HTMLInputElement;
                                        updateProject(project.id, titleInput.value, linkInput.value);
                                      }}
                                      className="p-2 text-green-600 hover:bg-green-50 rounded transition-colors"
                                      title="Save Changes"
                                    >
                                      <Icon icon="lucide:check" className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => setEditingProject(null)}
                                      className="p-2 text-gray-500 hover:bg-gray-50 rounded transition-colors"
                                      title="Cancel"
                                    >
                                      <Icon icon="lucide:x" className="w-4 h-4" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      onClick={() => setEditingProject(project.id)}
                                      className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded transition-colors"
                                      title="Edit Project"
                                    >
                                      <Icon icon="lucide:edit-2" className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => deleteProject(project.id, project.title)}
                                      className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                      title="Delete Project"
                                    >
                                      <Icon icon="lucide:trash-2" className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Project Images with Drag & Drop */}
                            <div>
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-sm font-medium text-gray-600">
                                  Images ({project.images.length})
                                </span>
                                <label htmlFor={`project-upload-${project.id}`} className="cursor-pointer">
                                  <div className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition-colors inline-flex items-center">
                                    <Icon icon="lucide:plus" className="w-4 h-4 mr-1" />
                                    Add Images
                                  </div>
                                  <input
                                    id={`project-upload-${project.id}`}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => handleFileUpload(e.target.files, project.id)}
                                    className="hidden"
                                  />
                                </label>
                              </div>
                              
                              {project.images.length === 0 ? (
                                <div 
                                  className={`text-center text-gray-500 py-8 border-2 border-dashed rounded-lg transition-colors ${
                                    projectDragOver === project.id ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
                                  }`}
                                  onDragOver={(e) => handleProjectDragOver(e, project.id)}
                                  onDragLeave={(e) => handleProjectDragLeave(e, project.id)}
                                  onDrop={(e) => handleProjectDrop(e, project.id)}
                                >
                                  <Icon icon="lucide:image" className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                  <p className="text-sm">No images uploaded yet</p>
                                  <p className="text-xs text-gray-400 mt-1">Drag & drop images here or use the button above</p>
                                </div>
                              ) : (
                                <div 
                                  className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 p-3 border-2 border-dashed rounded-lg transition-colors ${
                                    projectDragOver === project.id ? 'border-blue-400 bg-blue-50' : 'border-transparent'
                                  }`}
                                  onDragOver={(e) => handleProjectDragOver(e, project.id)}
                                  onDragLeave={(e) => handleProjectDragLeave(e, project.id)}
                                  onDrop={(e) => handleProjectDrop(e, project.id)}
                                >
                                  {project.images.map((image, imgIndex) => (
                                    <div
                                      key={imgIndex}
                                      className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                                    >
                                      <img
                                        src={image.url}
                                        alt={image.name}
                                        className="w-full h-full object-cover transition-transform hover:scale-105"
                                      />
                                      
                                      {/* Always visible project image buttons - Top Right */}
                                      <div className="absolute top-1 right-1 flex gap-1 z-30">
                                        <button
                                          onClick={() => copyImageUrl(image.url)}
                                          className={`p-1 rounded transition-colors shadow-md ${
                                            copiedUrl === image.url 
                                              ? 'bg-green-500 text-white' 
                                              : 'bg-blue-500 text-white hover:bg-blue-600'
                                          }`}
                                          title="Copy URL"
                                        >
                                          <Icon icon="lucide:copy" className="w-2 h-2" />
                                        </button>
                                        <button
                                          onClick={() => handleDelete(image.path, image.name)}
                                          className="p-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors shadow-md"
                                          title="Delete Image"
                                        >
                                          <Icon icon="lucide:trash-2" className="w-2 h-2" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                  
                                  {/* Drop zone indicator when dragging */}
                                  {projectDragOver === project.id && (
                                    <div className="col-span-full flex items-center justify-center py-4 border-2 border-dashed border-blue-400 bg-blue-50 rounded-lg">
                                      <div className="text-center">
                                        <Icon icon="lucide:upload" className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                                        <p className="text-blue-600 font-medium">Drop images here</p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Projects Instructions */}
                  <div className="mt-8 p-4 bg-green-50 bg-opacity-90 backdrop-blur-sm rounded-lg border border-green-200">
                    <h3 className="font-bold mb-2 text-green-800">How projects work:</h3>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-green-700">
                      <li>Add title for easy reference (only visible to you)</li>
                      <li>Add Instagram links to make projects clickable (recommended)</li>
                      <li>Upload multiple images to each project</li>
                      <li>Projects display on your homepage in a grid layout</li>
                      <li>Images within each project can cycle/slideshow</li>
                    </ol>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default AdminPage;