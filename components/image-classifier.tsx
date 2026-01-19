'use client';

import { useState, useRef } from 'react';
import { Upload, X, Loader2, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface ImageClassifierProps {
  isOpen: boolean;
  onClose: () => void;
  onClassify: (result: string) => void;
}

export function ImageClassifier({ isOpen, onClose, onClassify }: ImageClassifierProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageUrl = event.target?.result as string;
      setSelectedImage(imageUrl);
      await classifyImage(imageUrl);
    };
    reader.readAsDataURL(file);
  };

  const classifyImage = async (imageUrl: string) => {
    setIsLoading(true);
    try {
      // Dynamically import TensorFlow.js to avoid SSR issues
      const tf = await import('@tensorflow/tfjs');
      const mobilenet = await import('@tensorflow-models/mobilenet');
      
      // Load the model with better configuration
      const model = await mobilenet.load({
        version: 2,
        alpha: 1.0,
      });
      
      // Create image element with proper sizing
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = imageUrl;
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // Classify with top 5 predictions for better accuracy
      const predictions = await model.classify(img, 5);
      
      if (predictions && predictions.length > 0) {
        // Analyze all predictions to find waste-related items
        const wasteRelatedTerms = [
          'bottle', 'can', 'plastic', 'paper', 'glass', 'metal', 'container',
          'bag', 'box', 'carton', 'cup', 'plate', 'wrapper', 'package',
          'phone', 'computer', 'electronic', 'battery', 'cable',
          'food', 'fruit', 'vegetable', 'organic', 'peel',
          'tissue', 'napkin', 'cardboard', 'aluminum', 'steel',
          'clothing', 'shoe', 'fabric', 'textile'
        ];

        // Find the best waste-related prediction
        let bestPrediction = predictions[0];
        let bestScore = 0;
        
        for (const pred of predictions) {
          const lowerClassName = pred.className.toLowerCase();
          for (const term of wasteRelatedTerms) {
            if (lowerClassName.includes(term)) {
              const score = pred.probability * 2; // Boost waste-related items
              if (score > bestScore) {
                bestScore = score;
                bestPrediction = pred;
              }
            }
          }
        }

        // Clean up the prediction name
        let itemName = bestPrediction.className;
        
        // Remove common prefixes from ImageNet classifications
        itemName = itemName.replace(/^(water |plastic |glass |pop |soda |beer )/i, '');
        
        // Map common misclassifications to correct waste terms
        const mappings: Record<string, string> = {
          'water bottle': 'plastic bottle',
          'pop bottle': 'plastic bottle',
          'soda bottle': 'plastic bottle',
          'beer bottle': 'glass bottle',
          'pop': 'aluminum can',
          'soda can': 'aluminum can',
          'coke': 'aluminum can',
          'pepsi': 'aluminum can',
          'milk can': 'milk carton',
          'coffee mug': 'cup',
          'paper towel': 'paper',
          'tissue': 'paper tissue',
          'cellular telephone': 'smartphone',
          'mobile phone': 'smartphone',
          'notebook': 'paper notebook',
          'envelope': 'paper envelope',
          'banana': 'banana peel',
          'orange': 'orange peel',
        };

        // Apply mappings
        for (const [key, value] of Object.entries(mappings)) {
          if (itemName.toLowerCase().includes(key.toLowerCase())) {
            itemName = value;
            break;
          }
        }

        setPrediction(itemName);
        
        // Provide context with confidence level
        const confidence = Math.round(bestPrediction.probability * 100);
        const confidenceText = confidence > 70 ? 'high confidence' : confidence > 40 ? 'medium confidence' : 'low confidence';
        
        // Map prediction to waste query
        const query = `How do I dispose of ${itemName}?`;
        toast.success(`Identified: ${itemName} (${confidenceText})`, { 
          icon: '🖼️',
          duration: 4000 
        });
        onClassify(query);
      } else {
        toast.error('Could not classify image. Try a clearer photo.');
      }
    } catch (error) {
      console.error('Classification error:', error);
      toast.error('Failed to classify image. Ensure good lighting and clear view of the item.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedImage(null);
    setPrediction(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-lg w-full relative"
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Camera className="w-6 h-6 text-green-500" />
            AI Image Classification
          </h3>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />

          {!selectedImage ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-12 text-center cursor-pointer hover:border-green-500 transition-all"
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Click to upload waste item image
              </p>
              <p className="text-sm text-gray-500">
                AI will identify the object and suggest disposal method
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={selectedImage}
                  alt="Selected"
                  className="w-full h-64 object-cover rounded-xl"
                />
                {isLoading && (
                  <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
              </div>

              {prediction && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border-2 border-green-200 dark:border-green-800">
                  <p className="text-sm font-semibold text-green-700 dark:text-green-300 mb-1">
                    Detected Object:
                  </p>
                  <p className="text-lg font-bold text-green-900 dark:text-green-100">
                    {prediction}
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                >
                  Try Another
                </button>
                <button
                  onClick={handleClose}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-medium hover:from-green-600 hover:to-green-700 transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-gray-500 text-center mt-4">
            Powered by TensorFlow.js - runs locally in your browser
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
