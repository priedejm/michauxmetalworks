import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HeroBackground from "../components/HeroBackground";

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

  const reorderableCategories = ['mobile-welding-slideshow', 'custom-fabrication'];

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
    try {
      const response = await fetch(`/list-images.php?category=${encodeURIComponent(selectedCategory)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.success) {
        setImages(data.images);
      } else {
        throw new Error(data.error || 'Failed to load images');
      }
    } catch (error) {
      console.error('Error loading images:', error);
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const loadGalleryImages = async () => {
    setGalleryLoading(true);
    try {
      const response = await fetch('/get-gallery-images.php');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.success) {
        setGalleryImages(data.images);
      } else {
        throw new Error(data.error || 'Failed to load gallery images');
      }
    } catch (error) {
      console.error('Error loading gallery images:', error);
      setGalleryImages([]);
    } finally {
      setGalleryLoading(false);
    }
  };

  const loadProjects = async () => {
    setProjectsLoading(true);
    try {
      const response = await fetch('/list-projects.php');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects);
      } else {
        throw new Error(data.error || 'Failed to load projects');
      }
    } catch (error) {
      console.error('Error loading projects:', error);
      setProjects([]);
    } finally {
      setProjectsLoading(false);
    }
  };

  const handleFileUpload = async (files: FileList | null, projectId?: string) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const category = projectId ? `project-${projectId}` : (activeTab === 'gallery' ? 'gallery' : selectedCategory);
    
    try {
      const formData = new FormData();
      Array.from(files).forEach((file, index) => {
        formData.append(`image${index}`, file);
      });
      formData.append('category', category);
      
      const response = await fetch('/upload-images.php', { method: 'POST', body: formData });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      
      if (result.success) {
        if (projectId) await loadProjects();
        else if (activeTab === 'gallery') await loadGalleryImages();
        else await loadImages();
        alert(`Successfully uploaded ${result.count} image(s)!`);
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imagePath: string, imageName: string) => {
    if (!confirm(`Delete "${imageName}"?`)) return;
    try {
      const response = await fetch('/delete-image.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: imagePath }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.success) {
        if (activeTab === 'projects') await loadProjects();
        else if (activeTab === 'gallery') await loadGalleryImages();
        else await loadImages();
      } else {
        throw new Error(result.error || 'Delete failed');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert(`Delete failed: ${error}`);
    }
  };

  const copyImageUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setDragOver(false); };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setDragOver(false); handleFileUpload(e.dataTransfer.files); };

  const handleProjectDragOver = (e: React.DragEvent, projectId: string) => { e.preventDefault(); setProjectDragOver(projectId); };
  const handleProjectDragLeave = () => { setProjectDragOver(null); };
  const handleProjectDrop = (e: React.DragEvent, projectId: string) => { e.preventDefault(); setProjectDragOver(null); handleFileUpload(e.dataTransfer.files, projectId); };

  const createProject = async () => {
    if (!newProjectTitle.trim()) { alert('Please enter a project title'); return; }
    try {
      const response = await fetch('/create-project.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newProjectTitle.trim(), instagramLink: newProjectLink.trim() || '' }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.success) {
        await loadProjects();
        setNewProjectTitle('');
        setNewProjectLink('');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      alert(`Error: ${error}`);
    }
  };

  const updateProject = async (projectId: string, title: string, instagramLink: string) => {
    if (!title.trim()) { alert('Please enter a project title'); return; }
    try {
      const response = await fetch('/update-project.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: projectId, title: title.trim(), instagramLink: instagramLink.trim() || '' }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.success) {
        await loadProjects();
        setEditingProject(null);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      alert(`Error: ${error}`);
    }
  };

  const deleteProject = async (projectId: string, title: string) => {
    if (!confirm(`Delete "${title}" and all its images?`)) return;
    try {
      const response = await fetch('/delete-project.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: projectId }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.success) {
        await loadProjects();
        if (selectedProject === projectId) setSelectedProject(null);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      alert(`Error: ${error}`);
    }
  };

  // Login screen
  if (!isAuthenticated) {
    return (
      <div className="relative min-h-screen">
        <HeroBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
          <div className="bg-white/95 backdrop-blur p-8 rounded-lg shadow-xl w-full max-w-md">
            <h1 className="text-2xl font-bold text-center mb-6">Admin Login</h1>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Password:</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin(e as any)}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <button onClick={handleLogin} className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600">
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-[-1]">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.3)), url('./assets/lowcountry3.webp')` }} />
      </div>

      <div className="relative z-10">
        <Navbar />
        
        <div className="mt-20 min-h-[calc(100vh-80px)]">
          <div className="container mx-auto py-8 px-4">
            <div className="bg-white/95 backdrop-blur rounded-lg shadow-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Content Manager</h1>
                <button onClick={() => setIsAuthenticated(false)} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
                  Logout
                </button>
              </div>
              
              {/* Tabs */}
              <div className="flex border-b mb-6">
                {[
                  { id: 'images', label: 'Image Manager', icon: 'lucide:image' },
                  { id: 'gallery', label: 'Gallery Manager', icon: 'lucide:layout-grid' },
                  { id: 'projects', label: 'Projects', icon: 'lucide:folder' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                      activeTab === tab.id ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon icon={tab.icon} className="w-5 h-5 inline mr-2" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* GALLERY TAB - Simple Button-Based Reordering */}
              {activeTab === 'gallery' && (
                <GalleryManager
                  images={galleryImages}
                  setImages={setGalleryImages}
                  loading={galleryLoading}
                  uploading={uploading}
                  dragOver={dragOver}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onUpload={handleFileUpload}
                  onDelete={handleDelete}
                />
              )}

              {/* IMAGES TAB */}
              {activeTab === 'images' && (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-medium mb-2">Category:</label>
                    <select 
                      value={selectedCategory} 
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="border rounded px-3 py-2 focus:ring-2 focus:ring-blue-400 bg-white"
                    >
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <UploadZone
                    dragOver={dragOver}
                    uploading={uploading}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onUpload={handleFileUpload}
                    inputId="file-upload"
                    label={`Uploading to: ${categories.find(c => c.value === selectedCategory)?.label}`}
                  />

                  {loading ? (
                    <LoadingSpinner text="Loading images..." />
                  ) : images.length === 0 ? (
                    <EmptyState icon="lucide:image" title="No images in this category" subtitle="Upload some images to get started" />
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {images.map((image, index) => (
                        <ImageCard
                          key={image.path}
                          image={image}
                          index={index}
                          showPosition={reorderableCategories.includes(selectedCategory)}
                          copiedUrl={copiedUrl}
                          onCopy={copyImageUrl}
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* PROJECTS TAB */}
              {activeTab === 'projects' && (
                <>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">Project Management</h2>
                    <p className="text-gray-600">Create and manage projects for your homepage.</p>
                  </div>

                  <div className="mb-8 p-4 bg-gray-50 rounded-lg border">
                    <h3 className="font-semibold mb-3">Add New Project</h3>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        placeholder="Project Title"
                        value={newProjectTitle}
                        onChange={(e) => setNewProjectTitle(e.target.value)}
                        className="flex-1 border rounded px-3 py-2 focus:ring-2 focus:ring-blue-400"
                      />
                      <input
                        type="text"
                        placeholder="Instagram Link (optional)"
                        value={newProjectLink}
                        onChange={(e) => setNewProjectLink(e.target.value)}
                        className="flex-1 border rounded px-3 py-2 focus:ring-2 focus:ring-blue-400"
                      />
                      <button onClick={createProject} className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">
                        <Icon icon="lucide:plus" className="w-5 h-5 inline mr-1" />
                        Add
                      </button>
                    </div>
                  </div>

                  {projectsLoading ? (
                    <LoadingSpinner text="Loading projects..." />
                  ) : projects.length === 0 ? (
                    <EmptyState icon="lucide:folder" title="No projects yet" subtitle="Create your first project above" />
                  ) : (
                    <div className="space-y-6">
                      {projects.map((project) => (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          isEditing={editingProject === project.id}
                          projectDragOver={projectDragOver}
                          copiedUrl={copiedUrl}
                          onEdit={() => setEditingProject(project.id)}
                          onCancelEdit={() => setEditingProject(null)}
                          onSave={(title, link) => updateProject(project.id, title, link)}
                          onDelete={() => deleteProject(project.id, project.title)}
                          onCopy={copyImageUrl}
                          onDeleteImage={handleDelete}
                          onDragOver={(e) => handleProjectDragOver(e, project.id)}
                          onDragLeave={handleProjectDragLeave}
                          onDrop={(e) => handleProjectDrop(e, project.id)}
                          onUpload={(files) => handleFileUpload(files, project.id)}
                        />
                      ))}
                    </div>
                  )}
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

// ============================================
// GALLERY MANAGER - Masonry grid with click-to-swap
// Click one image, click another, they swap!
// ============================================
const GalleryManager: React.FC<{
  images: ServerImage[];
  setImages: React.Dispatch<React.SetStateAction<ServerImage[]>>;
  loading: boolean;
  uploading: boolean;
  dragOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onUpload: (files: FileList | null) => void;
  onDelete: (path: string, name: string) => void;
}> = ({ images, setImages, loading, uploading, dragOver, onDragOver, onDragLeave, onDrop, onUpload, onDelete }) => {
  
  const [saving, setSaving] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  
  // Separate uploaded and static images
  const uploadedImages = useMemo(() => images.filter(img => img.source === 'uploaded'), [images]);
  const staticImages = useMemo(() => images.filter(img => img.source === 'static'), [images]);

  // Save order to server
  const saveOrder = useCallback(async (newUploaded: ServerImage[]) => {
    setSaving(true);
    try {
      const response = await fetch('/reorder-gallery.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageOrder: newUploaded.map(img => img.id),
          category: 'gallery'
        }),
      });
      const result = await response.json();
      if (!result.success) {
        console.error('Failed to save order');
      }
    } catch (error) {
      console.error('Error saving order:', error);
    } finally {
      setSaving(false);
    }
  }, []);

  // Handle clicking on an image
  const handleImageClick = useCallback((imageId: string) => {
    // Only allow selecting/swapping uploaded images
    const clickedImage = images.find(img => img.id === imageId);
    if (!clickedImage || clickedImage.source !== 'uploaded') return;

    if (selectedId === null) {
      // First click: select this image
      setSelectedId(imageId);
    } else if (selectedId === imageId) {
      // Clicked same image: deselect
      setSelectedId(null);
    } else {
      // Second click: swap the two images
      const selectedImage = images.find(img => img.id === selectedId);
      if (!selectedImage || selectedImage.source !== 'uploaded') {
        setSelectedId(imageId);
        return;
      }

      const newUploaded = [...uploadedImages];
      const index1 = newUploaded.findIndex(img => img.id === selectedId);
      const index2 = newUploaded.findIndex(img => img.id === imageId);
      
      if (index1 !== -1 && index2 !== -1) {
        // Swap them
        [newUploaded[index1], newUploaded[index2]] = [newUploaded[index2], newUploaded[index1]];
        setImages([...newUploaded, ...staticImages]);
        saveOrder(newUploaded);
      }
      
      setSelectedId(null);
    }
  }, [selectedId, images, uploadedImages, staticImages, setImages, saveOrder]);

  // Cancel selection with Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
        setShowDeleteConfirm(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle delete with confirmation
  const handleDeleteClick = useCallback((e: React.MouseEvent, image: ServerImage) => {
    e.stopPropagation();
    if (showDeleteConfirm === image.id) {
      // Second click - actually delete
      onDelete(image.path, image.name);
      setShowDeleteConfirm(null);
    } else {
      // First click - show confirm
      setShowDeleteConfirm(image.id);
      // Auto-hide after 3 seconds
      setTimeout(() => setShowDeleteConfirm(prev => prev === image.id ? null : prev), 3000);
    }
  }, [showDeleteConfirm, onDelete]);

  if (loading) {
    return <LoadingSpinner text="Loading gallery images..." />;
  }

  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Gallery Management</h2>
        <p className="text-gray-600">Click an image to select it, then click another to swap their positions.</p>
      </div>

      <UploadZone
        dragOver={dragOver}
        uploading={uploading}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onUpload={onUpload}
        inputId="gallery-upload"
        label="These images will appear in your gallery"
      />

      {images.length === 0 ? (
        <EmptyState icon="lucide:image" title="No gallery images yet" subtitle="Upload some images to get started" />
      ) : (
        <>
          {/* Status bar */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {selectedId ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 border border-blue-300 rounded-lg">
                  <Icon icon="lucide:move" className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-blue-800 font-medium">
                    Image selected — Click another to swap
                  </span>
                  <button 
                    onClick={() => setSelectedId(null)}
                    className="ml-2 text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-200 rounded"
                    title="Cancel (Esc)"
                  >
                    <Icon icon="lucide:x" className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <span className="text-sm text-gray-500">
                  {uploadedImages.length} uploaded images • Click any image to start reordering
                </span>
              )}
            </div>
            
            {saving && (
              <span className="text-sm text-blue-600 flex items-center">
                <Icon icon="lucide:loader" className="w-4 h-4 animate-spin mr-2" />
                Saving...
              </span>
            )}
          </div>

          {/* Masonry Grid - This is exactly what users see */}
          <div className="bg-gray-100 rounded-xl p-4">
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
              {images.map((image, index) => {
                const isSelected = selectedId === image.id;
                const isSwapTarget = selectedId !== null && selectedId !== image.id && image.source === 'uploaded';
                const isUploaded = image.source === 'uploaded';
                const isDeleteConfirm = showDeleteConfirm === image.id;
                
                return (
                  <div
                    key={image.id}
                    onClick={() => handleImageClick(image.id)}
                    className={`
                      relative break-inside-avoid mb-4 rounded-lg overflow-hidden transition-all duration-200
                      ${isUploaded ? 'cursor-pointer' : 'cursor-default'}
                      ${isSelected 
                        ? 'ring-4 ring-blue-500 shadow-xl scale-[1.02] z-10' 
                        : isSwapTarget
                          ? 'ring-2 ring-green-400 hover:ring-4 hover:ring-green-500 hover:shadow-lg'
                          : isUploaded 
                            ? 'hover:ring-2 hover:ring-gray-300 hover:shadow-md'
                            : 'opacity-60'
                      }
                    `}
                  >
                    <img 
                      src={image.url} 
                      alt="" 
                      className="w-full rounded-lg"
                      loading="lazy"
                      draggable={false}
                    />
                    
                    {/* Position badge */}
                    <div className={`
                      absolute top-2 left-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-lg
                      ${isSelected 
                        ? 'bg-blue-500 text-white' 
                        : isUploaded 
                          ? 'bg-white/90 text-gray-700' 
                          : 'bg-gray-400 text-white'
                      }
                    `}>
                      {index + 1}
                    </div>

                    {/* Selection/swap indicator */}
                    {isSelected && (
                      <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                        <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg">
                          Selected
                        </div>
                      </div>
                    )}
                    
                    {isSwapTarget && selectedId && (
                      <div className="absolute inset-0 bg-green-500/0 hover:bg-green-500/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg">
                          Click to swap
                        </div>
                      </div>
                    )}

                    {/* Delete button - only for uploaded images */}
                    {image.canDelete && (
                      <button
                        onClick={(e) => handleDeleteClick(e, image)}
                        className={`
                          absolute top-2 right-2 p-1.5 rounded-full shadow-lg transition-all
                          ${isDeleteConfirm 
                            ? 'bg-red-500 text-white scale-110' 
                            : 'bg-white/90 text-red-500 hover:bg-red-500 hover:text-white'
                          }
                        `}
                        title={isDeleteConfirm ? "Click again to confirm delete" : "Delete image"}
                      >
                        <Icon icon={isDeleteConfirm ? "lucide:check" : "lucide:trash-2"} className="w-4 h-4" />
                      </button>
                    )}

                    {/* Static image badge */}
                    {!isUploaded && (
                      <div className="absolute bottom-2 left-2 bg-gray-600/80 text-white px-2 py-0.5 rounded text-xs">
                        Static
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Help text */}
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">
              <Icon icon="lucide:info" className="w-4 h-4 inline mr-1" />
              How to reorder
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>Click an image</strong> to select it (turns blue)</li>
              <li>• <strong>Click another image</strong> to swap their positions</li>
              <li>• Press <strong>Escape</strong> to cancel selection</li>
              <li>• Changes save automatically</li>
              <li>• Gray "Static" images cannot be moved</li>
            </ul>
          </div>
        </>
      )}
    </>
  );
};

// ============================================
// REUSABLE COMPONENTS
// ============================================

const LoadingSpinner: React.FC<{ text: string }> = ({ text }) => (
  <div className="text-center py-8">
    <Icon icon="lucide:loader" className="w-8 h-8 mx-auto animate-spin text-blue-500" />
    <p className="mt-2 font-medium">{text}</p>
  </div>
);

const EmptyState: React.FC<{ icon: string; title: string; subtitle: string }> = ({ icon, title, subtitle }) => (
  <div className="text-center py-12 bg-gray-50 rounded-lg">
    <Icon icon={icon} className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <p className="text-lg font-medium">{title}</p>
    <p className="text-sm text-gray-500">{subtitle}</p>
  </div>
);

const UploadZone: React.FC<{
  dragOver: boolean;
  uploading: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onUpload: (files: FileList | null) => void;
  inputId: string;
  label: string;
}> = ({ dragOver, uploading, onDragOver, onDragLeave, onDrop, onUpload, inputId, label }) => (
  <div 
    className={`mb-8 p-6 border-2 border-dashed rounded-lg transition-colors ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-white/50'}`}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
  >
    <div className="text-center">
      <Icon icon="lucide:upload-cloud" className="w-12 h-12 mx-auto text-gray-500 mb-4" />
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => onUpload(e.target.files)}
        disabled={uploading}
        className="hidden"
        id={inputId}
      />
      <label 
        htmlFor={inputId}
        className={`inline-block bg-blue-500 text-white px-6 py-2 rounded cursor-pointer hover:bg-blue-600 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {uploading ? 'Uploading...' : 'Upload Images'}
      </label>
      <p className="text-gray-700 mt-2 font-medium">Or drag and drop images here</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  </div>
);

const ImageCard: React.FC<{
  image: ServerImage;
  index: number;
  showPosition: boolean;
  copiedUrl: string | null;
  onCopy: (url: string) => void;
  onDelete: (path: string, name: string) => void;
}> = ({ image, index, showPosition, copiedUrl, onCopy, onDelete }) => (
  <div className="relative group bg-white rounded-lg shadow overflow-hidden">
    <div className="aspect-square">
      <img src={image.url} alt={image.name} className="w-full h-full object-cover" loading="lazy" />
    </div>
    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
      <div className="flex gap-2">
        <button
          onClick={() => onCopy(image.url)}
          className={`p-2 rounded-full shadow ${copiedUrl === image.url ? 'bg-green-500 text-white' : 'bg-white hover:bg-gray-100'}`}
          title="Copy URL"
        >
          <Icon icon="lucide:copy" className="w-5 h-5" />
        </button>
        <button
          onClick={() => onDelete(image.path, image.name)}
          className="p-2 bg-red-500 text-white rounded-full shadow hover:bg-red-600"
          title="Delete"
        >
          <Icon icon="lucide:trash-2" className="w-5 h-5" />
        </button>
      </div>
    </div>
    {showPosition && (
      <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow">
        {index + 1}
      </div>
    )}
  </div>
);

const ProjectCard: React.FC<{
  project: Project;
  isEditing: boolean;
  projectDragOver: string | null;
  copiedUrl: string | null;
  onEdit: () => void;
  onCancelEdit: () => void;
  onSave: (title: string, link: string) => void;
  onDelete: () => void;
  onCopy: (url: string) => void;
  onDeleteImage: (path: string, name: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onUpload: (files: FileList | null) => void;
}> = ({ project, isEditing, projectDragOver, copiedUrl, onEdit, onCancelEdit, onSave, onDelete, onCopy, onDeleteImage, onDragOver, onDragLeave, onDrop, onUpload }) => {
  const titleRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border">
      <div className="p-4 bg-gray-50 border-b flex items-center justify-between">
        {isEditing ? (
          <div className="flex-1 flex gap-2">
            <input ref={titleRef} type="text" defaultValue={project.title} className="flex-1 border rounded px-3 py-1" placeholder="Title" />
            <input ref={linkRef} type="text" defaultValue={project.instagramLink} className="flex-1 border rounded px-3 py-1" placeholder="Instagram Link" />
          </div>
        ) : (
          <div className="flex-1">
            <h3 className="font-semibold">{project.title}</h3>
            {project.instagramLink && (
              <a href={project.instagramLink} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-500 hover:underline">
                <Icon icon="lucide:instagram" className="w-3 h-3 inline mr-1" />
                View on Instagram
              </a>
            )}
          </div>
        )}
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button onClick={() => onSave(titleRef.current?.value || '', linkRef.current?.value || '')} className="p-2 text-green-600 hover:bg-green-50 rounded">
                <Icon icon="lucide:check" className="w-4 h-4" />
              </button>
              <button onClick={onCancelEdit} className="p-2 text-gray-500 hover:bg-gray-100 rounded">
                <Icon icon="lucide:x" className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button onClick={onEdit} className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded">
                <Icon icon="lucide:edit-2" className="w-4 h-4" />
              </button>
              <button onClick={onDelete} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded">
                <Icon icon="lucide:trash-2" className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-gray-600">Images ({project.images.length})</span>
          <label className="cursor-pointer">
            <div className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm inline-flex items-center">
              <Icon icon="lucide:plus" className="w-4 h-4 mr-1" />
              Add Images
            </div>
            <input type="file" accept="image/*" multiple onChange={(e) => onUpload(e.target.files)} className="hidden" />
          </label>
        </div>
        
        {project.images.length === 0 ? (
          <div 
            className={`text-center py-8 border-2 border-dashed rounded-lg transition-colors ${projectDragOver === project.id ? 'border-blue-400 bg-blue-50' : 'border-gray-300'}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            <Icon icon="lucide:image" className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-500">Drag & drop images here</p>
          </div>
        ) : (
          <div 
            className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 p-3 border-2 border-dashed rounded-lg ${projectDragOver === project.id ? 'border-blue-400 bg-blue-50' : 'border-transparent'}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            {project.images.map((image, idx) => (
              <div key={idx} className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                <img src={image.url} alt={image.name} className="w-full h-full object-cover" />
                <div className="absolute top-1 right-1 flex gap-1">
                  <button
                    onClick={() => onCopy(image.url)}
                    className={`p-1 rounded shadow ${copiedUrl === image.url ? 'bg-green-500 text-white' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                  >
                    <Icon icon="lucide:copy" className="w-2 h-2" />
                  </button>
                  <button onClick={() => onDeleteImage(image.path, image.name)} className="p-1 bg-red-500 text-white rounded hover:bg-red-600 shadow">
                    <Icon icon="lucide:trash-2" className="w-2 h-2" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;