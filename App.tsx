import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Layers, Shirt, Download, Wand2, RefreshCw, X, Image as ImageIcon } from 'lucide-react';
import { EditMode, PresetOption } from './types';
import { BACKGROUND_PRESETS, CLOTHING_PRESETS } from './constants';
import { editImage } from './services/geminiService';
import Button from './components/Button';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<EditMode>(EditMode.NONE);
  const [selectedPreset, setSelectedPreset] = useState<PresetOption | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setOriginalImage(result);
        setCurrentImage(result);
        setEditMode(EditMode.NONE);
        setSelectedPreset(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!currentImage) return;
    
    let prompt = '';
    
    // Construct prompt based on mode
    if (editMode === EditMode.BACKGROUND) {
        const bgDesc = selectedPreset ? selectedPreset.value : customPrompt;
        if (!bgDesc) {
            setError('يرجى اختيار خلفية أو كتابة وصف.');
            return;
        }
        prompt = `Change the background of this image to ${bgDesc}. Keep the person in the foreground exactly as is, do not change the person. High quality, realistic.`;
    } else if (editMode === EditMode.CLOTHES) {
        const clothDesc = selectedPreset ? selectedPreset.value : customPrompt;
        if (!clothDesc) {
            setError('يرجى اختيار ملابس أو كتابة وصف.');
            return;
        }
        prompt = `Change the clothing of the person in this image to ${clothDesc}. Keep the face, pose, and background exactly as is. High quality, photorealistic texture.`;
    } else {
        return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Use original image as source to prevent degradation over multiple edits if possible, 
      // OR use currentImage to stack edits. Let's stack edits for better UX.
      const result = await editImage(currentImage, prompt);
      setCurrentImage(result);
      setEditMode(EditMode.NONE); // Return to view mode
      setSelectedPreset(null);
      setCustomPrompt('');
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء المعالجة");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setCurrentImage(originalImage);
    setEditMode(EditMode.NONE);
    setError(null);
  };

  const handleDownload = () => {
    if (currentImage) {
      const link = document.createElement('a');
      link.href = currentImage;
      link.download = `edited-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Render Functions
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6">
      <div className="bg-indigo-100 p-6 rounded-full mb-6 animate-bounce-slow">
        <Camera className="w-16 h-16 text-indigo-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">ابدأ بتحميل صورتك</h2>
      <p className="text-gray-500 mb-8 max-w-xs">غيّر خلفيتك أو جرب ملابس جديدة باستخدام الذكاء الاصطناعي</p>
      
      <Button onClick={() => fileInputRef.current?.click()} className="w-full max-w-xs text-lg">
        <Upload className="w-5 h-5 ml-2" />
        رفع صورة
      </Button>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />
    </div>
  );

  const renderEditor = () => (
    <div className="flex flex-col h-full">
      {/* Image Preview Area */}
      <div className="relative flex-1 bg-gray-100 rounded-b-[3rem] overflow-hidden shadow-inner flex items-center justify-center">
        {currentImage && (
            <img 
              src={currentImage} 
              alt="Preview" 
              className="max-h-full max-w-full object-contain"
            />
        )}
        
        {/* Top Actions */}
        <div className="absolute top-4 right-4 flex gap-2">
            <button onClick={handleReset} className="p-2 bg-white/80 backdrop-blur rounded-full text-gray-700 shadow-sm hover:bg-white transition-colors">
                <RefreshCw size={20} />
            </button>
            <button onClick={() => { setOriginalImage(null); setCurrentImage(null); }} className="p-2 bg-white/80 backdrop-blur rounded-full text-red-500 shadow-sm hover:bg-red-50 transition-colors">
                <X size={20} />
            </button>
        </div>
      </div>

      {/* Controls Area */}
      <div className="bg-white rounded-t-[2rem] -mt-6 pt-8 pb-6 px-6 shadow-2xl z-10 min-h-[40vh] flex flex-col">
        
        {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
                {error}
            </div>
        )}

        {editMode === EditMode.NONE ? (
             <div className="grid grid-cols-2 gap-4 mt-auto mb-auto">
                <button 
                    onClick={() => setEditMode(EditMode.BACKGROUND)}
                    className="flex flex-col items-center justify-center p-6 bg-blue-50 rounded-2xl border-2 border-blue-100 hover:border-blue-300 transition-all active:scale-95"
                >
                    <div className="p-4 bg-blue-500 text-white rounded-full mb-3 shadow-lg shadow-blue-200">
                        <Layers size={28} />
                    </div>
                    <span className="font-bold text-gray-700">تغيير الخلفية</span>
                </button>

                <button 
                    onClick={() => setEditMode(EditMode.CLOTHES)}
                    className="flex flex-col items-center justify-center p-6 bg-purple-50 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all active:scale-95"
                >
                    <div className="p-4 bg-purple-500 text-white rounded-full mb-3 shadow-lg shadow-purple-200">
                        <Shirt size={28} />
                    </div>
                    <span className="font-bold text-gray-700">تغيير الملابس</span>
                </button>
                
                <div className="col-span-2 mt-2">
                    <Button variant="outline" onClick={handleDownload} className="w-full border-gray-300 text-gray-600">
                        <Download className="w-5 h-5 ml-2" />
                        حفظ الصورة
                    </Button>
                </div>
             </div>
        ) : (
            <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-gray-800">
                        {editMode === EditMode.BACKGROUND ? 'اختر خلفية' : 'اختر مظهر'}
                    </h3>
                    <button onClick={() => setEditMode(EditMode.NONE)} className="text-sm text-gray-500 hover:text-gray-800">
                        إلغاء
                    </button>
                </div>

                {/* Horizontal Scrolling List */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar py-2 mb-4">
                    {/* Custom Option */}
                    <div 
                        className={`flex-shrink-0 w-24 h-24 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all
                        ${!selectedPreset && customPrompt ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 bg-gray-50'}`}
                        onClick={() => setSelectedPreset(null)}
                    >
                         <Wand2 className="text-gray-500 mb-1" />
                         <span className="text-xs text-gray-500 font-medium">مخصص</span>
                    </div>

                    {(editMode === EditMode.BACKGROUND ? BACKGROUND_PRESETS : CLOTHING_PRESETS).map((preset) => (
                        <div 
                            key={preset.id}
                            onClick={() => { setSelectedPreset(preset); setCustomPrompt(''); }}
                            className={`flex-shrink-0 w-24 h-24 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative
                                ${selectedPreset?.id === preset.id ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-transparent'}`}
                            style={{ backgroundColor: preset.color || '#f3f4f6' }}
                        >
                            {preset.color && <div className="absolute inset-0 opacity-20 bg-black/5" />}
                            <span className={`relative z-10 text-xs font-bold ${preset.color ? 'text-gray-800 bg-white/60 px-2 py-1 rounded-full' : 'text-gray-700'}`}>
                                {preset.label}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Custom Prompt Input if no preset selected or if user wants to type */}
                <div className="mb-4">
                    <input 
                        type="text" 
                        placeholder={editMode === EditMode.BACKGROUND ? "وصف الخلفية (مثلاً: فضاء خارجي)..." : "وصف الملابس (مثلاً: جاكيت جلد أحمر)..."}
                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-right"
                        value={customPrompt}
                        onChange={(e) => { setCustomPrompt(e.target.value); setSelectedPreset(null); }}
                    />
                </div>

                <div className="mt-auto">
                    <Button 
                        onClick={handleGenerate} 
                        isLoading={isProcessing} 
                        className="w-full text-lg shadow-xl shadow-indigo-200"
                        disabled={!selectedPreset && !customPrompt}
                    >
                        <Wand2 className="w-5 h-5 ml-2" />
                        {isProcessing ? 'جاري المعالجة...' : 'تطبيق التعديل'}
                    </Button>
                </div>
            </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen max-w-md mx-auto bg-white shadow-2xl overflow-hidden relative font-sans">
      {/* App Header */}
      {!originalImage && (
        <header className="absolute top-0 left-0 right-0 p-6 z-10">
            <h1 className="text-2xl font-extrabold text-gray-800 text-center">محرر الصور الذكي</h1>
        </header>
      )}

      {/* Main Content */}
      <main className="h-screen">
        {originalImage ? renderEditor() : renderEmptyState()}
      </main>
    </div>
  );
};

export default App;
