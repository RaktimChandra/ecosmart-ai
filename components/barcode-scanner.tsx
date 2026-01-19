'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface BarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
}

export function BarcodeScanner({ isOpen, onClose, onScan }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const startScanner = async () => {
      try {
        scannerRef.current = new Html5Qrcode('barcode-reader');
        
        await scannerRef.current.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          (decodedText) => {
            onScan(decodedText);
            toast.success('Barcode scanned!');
            stopScanner();
          },
          (errorMessage) => {
            // Ignore decode errors
          }
        );
        
        setIsScanning(true);
      } catch (err) {
        console.error('Scanner error:', err);
        toast.error('Camera access denied or not available');
        onClose();
      }
    };

    const stopScanner = async () => {
      if (scannerRef.current && isScanning) {
        try {
          await scannerRef.current.stop();
          scannerRef.current.clear();
        } catch (err) {
          console.error('Stop scanner error:', err);
        }
      }
      setIsScanning(false);
      onClose();
    };

    startScanner();

    return () => {
      if (scannerRef.current) {
        stopScanner();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-md w-full relative"
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h3 className="text-xl font-bold mb-4">Scan Barcode</h3>
          
          <div id="barcode-reader" className="w-full rounded-lg overflow-hidden mb-4"></div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            Point your camera at a product barcode to identify packaging type
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
